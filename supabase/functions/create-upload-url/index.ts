
import { createClient } from "@supabase/supabase-js";
import {
  S3Client,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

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

// Private bucket: videos and presentations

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

// Public bucket: event photos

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
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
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
      return json({ error: "Administrator access required" }, 403);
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
      content_type,
      file_size,
    } = body;

    // 4. Event photo upload

    if (material_type === "event_photo") {
      if (
        typeof event_id !== "string" ||
        !uuidPattern.test(event_id)
      ) {
        return json({ error: "Invalid event ID" }, 400);
      }

      if (
        typeof content_type !== "string" ||
        !Object.hasOwn(photoFormats, content_type)
      ) {
        return json({ error: "Unsupported image format" }, 400);
      }

      const extension = photoFormats[content_type];
      const maxFileSize = 20 * 1024 * 1024;

      if (
        !Number.isSafeInteger(file_size) ||
        file_size <= 0 ||
        file_size > maxFileSize
      ) {
        return json({ error: "Invalid image size" }, 400);
      }

      const { data: event, error: eventError } =
        await supabase
          .from("events")
          .select("id")
          .eq("id", event_id)
          .single();

      if (eventError || !event) {
        return json({ error: "Event not found" }, 404);
      }

      const objectKey =
        `events/${event_id}/${crypto.randomUUID()}.${extension}`;

      const publicBucket =
        Deno.env.get("R2_PUBLIC_BUCKET_NAME")!;

      const command = new PutObjectCommand({
        Bucket: publicBucket,
        Key: objectKey,
        ContentType: content_type,
      });

      const uploadUrl = await getSignedUrl(
        getPublicR2(),
        command,
        {
          expiresIn: 3600,
          signableHeaders: new Set(["content-type"]),
        },
      );

      return json({
        event_id,
        material_type,
        object_key: objectKey,
        upload_url: uploadUrl,
        content_type,
        expires_in: 3600,
      });
    }

    // 5. Existing lecture material upload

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

    const isVideo = material_type === "video";

    const expectedContentType = isVideo
      ? "video/mp4"
      : "application/pdf";

    const maxFileSize = isVideo
      ? 4 * 1024 * 1024 * 1024
      : 100 * 1024 * 1024;

    if (content_type !== expectedContentType) {
      return json({ error: "Unsupported file format" }, 400);
    }

    if (
      !Number.isSafeInteger(file_size) ||
      file_size <= 0 ||
      file_size > maxFileSize
    ) {
      return json({ error: "Invalid file size" }, 400);
    }

    // 6. Check lecture exists

    const { data: lecture, error: lectureError } =
      await supabase
        .from("lectures")
        .select("id")
        .eq("id", lecture_id)
        .single();

    if (lectureError || !lecture) {
      return json({ error: "Lecture not found" }, 404);
    }

    // 7. Generate unique R2 object key

    const folder = isVideo ? "videos" : "presentations";
    const extension = isVideo ? "mp4" : "pdf";

    const objectKey =
      `${folder}/${lecture_id}/${crypto.randomUUID()}.${extension}`;

    // 8. Generate presigned upload URL

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      ContentType: expectedContentType,
    });

    const uploadUrl = await getSignedUrl(
      r2,
      command,
      {
        expiresIn: 3600,
        signableHeaders: new Set(["content-type"]),
      },
    );

    // 9. Return upload details

    return json({
      lecture_id,
      material_type,
      object_key: objectKey,
      upload_url: uploadUrl,
      content_type: expectedContentType,
      expires_in: 3600,
    });

  } catch (error) {
    console.error("Create upload URL error:", error);

    return json(
      { error: "Unable to create upload URL" },
      500,
    );
  }
});
