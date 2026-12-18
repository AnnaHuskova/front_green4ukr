import { createClient } from "@supabase/supabase-js";
import {
  S3Client,
  HeadObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

// Private R2: videos and presentations

const r2 = new S3Client({
  region: "auto",
  endpoint:
    `https://${Deno.env.get("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: Deno.env.get("R2_ACCESS_KEY_ID")!,
    secretAccessKey: Deno.env.get("R2_SECRET_ACCESS_KEY")!,
  },
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

const bucket = Deno.env.get("R2_BUCKET_NAME")!;

// Public R2: event photos

function getPublicR2() {
  return new S3Client({
    region: "auto",
    endpoint:
      `https://${Deno.env.get("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: Deno.env.get("R2_PUBLIC_ACCESS_KEY_ID")!,
      secretAccessKey: Deno.env.get("R2_PUBLIC_SECRET_ACCESS_KEY")!,
    },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
}

const photoFormats: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    // 1. Authenticate user

    const authorization = req.headers.get("Authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return json({ error: "Unauthorized" }, 401);
    }

    const token = authorization.slice(7);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      {
        global: {
          headers: { Authorization: authorization },
        },
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return json({ error: "Unauthorized" }, 401);
    }

    // 2. Check administrator permissions

    const { data: isAdmin, error: adminError } =
      await supabase.rpc("is_admin");

    if (adminError || isAdmin !== true) {
      return json(
        { error: "Administrator access required" },
        403,
      );
    }

    // 3. Validate request

    let body;

    try {
      body = await req.json();
    } catch {
      return json({ error: "Invalid JSON" }, 400);
    }

    if (!body || typeof body !== "object") {
      return json({ error: "Invalid request" }, 400);
    }

    const {
      lecture_id,
      event_id,
      material_type,
      object_key,
      action = "complete",
      photo_id,
    } = body;

    // Delete event photo from public R2 and Supabase

if (action === "delete") {
  if (material_type !== "event_photo") {
    return json({ error: "Invalid material type" }, 400);
  }

  if (
    typeof event_id !== "string" ||
    !uuidPattern.test(event_id) ||
    typeof photo_id !== "string" ||
    !uuidPattern.test(photo_id)
  ) {
    return json({ error: "Invalid event or photo ID" }, 400);
  }

  // Find the photo in Supabase

  const { data: photo, error: photoError } =
    await supabase
      .from("event_photos")
      .select("id, event_id, object_key, is_cover")
      .eq("id", photo_id)
      .eq("event_id", event_id)
      .maybeSingle();

  if (photoError) {
    console.error("Photo lookup error:", photoError);

    return json(
      { error: "Unable to retrieve photo" },
      500,
    );
  }

  if (!photo) {
    return json({
      success: true,
      event_id,
      photo_id,
      already_deleted: true,
    });
  }

  // Validate stored R2 object path

  const parts = photo.object_key.split("/");
  const fileName = parts[2] ?? "";
  const extension = fileName.split(".").pop() ?? "";
  const fileId = fileName.replace(/\.[^.]+$/, "");

  if (
    parts.length !== 3 ||
    parts[0] !== "events" ||
    parts[1] !== event_id ||
    !Object.hasOwn(photoFormats, extension) ||
    !uuidPattern.test(fileId) ||
    fileName !== `${fileId}.${extension}`
  ) {
    return json({ error: "Invalid photo path" }, 400);
  }

  const publicBucket =
    Deno.env.get("R2_PUBLIC_BUCKET_NAME");

  if (!publicBucket) {
    return json(
      { error: "Public R2 configuration missing" },
      500,
    );
  }

  // Delete physical file from public R2

  try {
    await getPublicR2().send(
      new DeleteObjectCommand({
        Bucket: publicBucket,
        Key: photo.object_key,
      }),
    );
  } catch (error) {
    console.error("R2 photo deletion error:", error);

    return json(
      { error: "Unable to delete photo from R2" },
      500,
    );
  }

  // Delete photo metadata from Supabase

    const { error: deleteError } =
      await supabase
        .from("event_photos")
        .delete()
        .eq("id", photo_id)
        .eq("event_id", event_id);

    if (deleteError) {
      console.error("Photo metadata deletion error:", deleteError);

      return json(
        {
          error: "Unable to delete photo metadata",
          retry_required: true,
        },
        500,
      );
    }

    return json({
      success: true,
      event_id,
      photo_id,
      object_key: photo.object_key,
      was_cover: photo.is_cover,
    });
  }

  if (action !== "complete") {
    return json({ error: "Invalid action" }, 400);
  }

    // 4. Complete event photo upload

    if (material_type === "event_photo") {
      if (
        typeof event_id !== "string" ||
        !uuidPattern.test(event_id)
      ) {
        return json({ error: "Invalid event ID" }, 400);
      }

      if (typeof object_key !== "string") {
        return json({ error: "Invalid object key" }, 400);
      }

      const parts = object_key.split("/");
      const fileName = parts[2] ?? "";
      const extension = fileName.split(".").pop() ?? "";
      const fileId = fileName.replace(/\.[^.]+$/, "");

      if (
        parts.length !== 3 ||
        parts[0] !== "events" ||
        parts[1] !== event_id ||
        !Object.hasOwn(photoFormats, extension) ||
        !uuidPattern.test(fileId) ||
        fileName !== `${fileId}.${extension}`
      ) {
        return json({ error: "Invalid photo path" }, 400);
      }

      const {
        caption_en = "",
        caption_uk = "",
        is_cover = false,
        sort_order = 0,
      } = body;

      if (
        typeof caption_en !== "string" ||
        typeof caption_uk !== "string" ||
        typeof is_cover !== "boolean" ||
        !Number.isSafeInteger(sort_order) ||
        sort_order < 0 ||
        sort_order > 2147483647
      ) {
        return json(
          { error: "Invalid photo metadata" },
          400,
        );
      }

      // Check event exists

      const { data: event, error: eventError } =
        await supabase
          .from("events")
          .select("id")
          .eq("id", event_id)
          .single();

      if (eventError || !event) {
        return json({ error: "Event not found" }, 404);
      }

      // Verify photo in public R2

      const publicBucket =
        Deno.env.get("R2_PUBLIC_BUCKET_NAME")!;

      const baseUrl =
        Deno.env.get("R2_PUBLIC_BASE_URL");

      if (!publicBucket || !baseUrl) {
        return json(
          { error: "Public R2 configuration missing" },
          500,
        );
      }

      const command = new HeadObjectCommand({
        Bucket: publicBucket,
        Key: object_key,
      });

      const object = await getPublicR2().send(command);

      const fileSize = object.ContentLength ?? 0;
      const contentType = object.ContentType ?? "";
      const maxFileSize = 20 * 1024 * 1024;

      if (fileSize <= 0 || fileSize > maxFileSize) {
        return json(
          { error: "Invalid uploaded image size" },
          400,
        );
      }

      if (contentType !== photoFormats[extension]) {
        return json(
          { error: "Invalid uploaded image type" },
          400,
        );
      }

      // Save photo metadata

      const { data: photo, error: photoError } =
        await supabase
          .from("event_photos")
          .insert({
            event_id,
            object_key,
            caption_en,
            caption_uk,
            is_cover,
            sort_order,
          })
          .select()
          .single();

      if (photoError || !photo) {
        console.error("Photo insert error:", photoError);

        return json(
          { error: "Unable to save event photo" },
          500,
        );
      }

      return json({
        success: true,
        event_id,
        material_type,
        object_key,
        file_size: fileSize,
        content_type: contentType,
        public_url:
          `${baseUrl.replace(/\/+$/, "")}/${object_key}`,
        photo,
      });
    }

    // 5. Existing lecture material validation

    if (
      typeof lecture_id !== "string" ||
      !uuidPattern.test(lecture_id)
    ) {
      return json({ error: "Invalid lecture ID" }, 400);
    }

    if (
      material_type !== "video" &&
      material_type !== "presentation"
    ) {
      return json({ error: "Invalid material type" }, 400);
    }

    if (typeof object_key !== "string") {
      return json({ error: "Invalid object key" }, 400);
    }

    const isVideo = material_type === "video";

    const folder = isVideo
      ? "videos"
      : "presentations";

    const extension = isVideo ? "mp4" : "pdf";

    const expectedContentType = isVideo
      ? "video/mp4"
      : "application/pdf";

    const maxFileSize = isVideo
      ? 4 * 1024 * 1024 * 1024
      : 100 * 1024 * 1024;

    // 6. Validate R2 object path

    const parts = object_key.split("/");

    if (
      parts.length !== 3 ||
      parts[0] !== folder ||
      parts[1] !== lecture_id ||
      !parts[2].endsWith(`.${extension}`) ||
      !uuidPattern.test(
        parts[2].slice(0, -(extension.length + 1)),
      )
    ) {
      return json({ error: "Invalid object path" }, 400);
    }

    // 7. Check lecture exists

    const { data: lecture, error: lectureError } =
      await supabase
        .from("lectures")
        .select("id")
        .eq("id", lecture_id)
        .single();

    if (lectureError || !lecture) {
      return json({ error: "Lecture not found" }, 404);
    }

    // 8. Verify uploaded object in private R2

    const command = new HeadObjectCommand({
      Bucket: bucket,
      Key: object_key,
    });

    const object = await r2.send(command);

    const fileSize = object.ContentLength ?? 0;
    const contentType = object.ContentType ?? "";

    if (fileSize <= 0 || fileSize > maxFileSize) {
      return json(
        { error: "Invalid uploaded file size" },
        400,
      );
    }

    if (contentType !== expectedContentType) {
      return json(
        { error: "Invalid uploaded content type" },
        400,
      );
    }

    // 9. Update only the corresponding material

    const updates = isVideo
      ? { video_key: object_key }
      : { presentation_key: object_key };

    const { data: updatedLecture, error: updateError } =
      await supabase
        .from("lectures")
        .update(updates)
        .eq("id", lecture_id)
        .select()
        .single();

    if (updateError || !updatedLecture) {
      console.error("Lecture update error:", updateError);

      return json(
        { error: "Unable to update lecture" },
        500,
      );
    }

    // 10. Return updated lecture

    return json({
      success: true,
      lecture_id,
      material_type,
      object_key,
      file_size: fileSize,
      content_type: contentType,
      lecture: updatedLecture,
    });

  } catch (error) {
    console.error("Complete upload error:", error);

    return json(
      { error: "Unable to complete upload" },
      500,
    );
  }
});