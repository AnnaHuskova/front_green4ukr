
import { createClient } from "@supabase/supabase-js";
import {
  S3Client,
  GetObjectCommand,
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
    // 1. Verify authentication

    const authorization = req.headers.get("Authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return json({ error: "Authentication required" }, 401);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      {
        global: {
          headers: {
            Authorization: authorization,
          },
        },
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );

    const token = authorization.slice(7);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return json({ error: "Invalid session" }, 401);
    }

    // 2. Verify participant approval

    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("role, status")
        .eq("id", user.id)
        .single();

    if (
      profileError ||
      !profile ||
      profile.status !== "approved"
    ) {
      return json({ error: "Access not approved" }, 403);
    }

    // 3. Validate request

    let body;

    try {
      body = await req.json();
    } catch {
      return json({ error: "Invalid JSON body" }, 400);
    }

    const lectureId = body?.lecture_id;
    const materialType = body?.material_type;

    if (
      typeof lectureId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        .test(lectureId)
    ) {
      return json({ error: "Invalid lecture ID" }, 400);
    }

    if (
      materialType !== "video" &&
      materialType !== "presentation"
    ) {
      return json({ error: "Invalid material type" }, 400);
    }

    // 4. Retrieve lecture from database

    const { data: lecture, error: lectureError } =
      await supabase
        .from("lectures")
        .select(
          "id, is_published, video_key, presentation_key",
        )
        .eq("id", lectureId)
        .single();

    if (lectureError || !lecture) {
      return json({ error: "Lecture not found" }, 404);
    }

    if (
      !lecture.is_published &&
      profile.role !== "admin"
    ) {
      return json({ error: "Lecture not published" }, 403);
    }

    // 5. Select requested material

    const objectKey =
      materialType === "video"
        ? lecture.video_key
        : lecture.presentation_key;

    if (
      typeof objectKey !== "string" ||
      !objectKey.trim()
    ) {
      return json({ error: "Material not available" }, 404);
    }

    // 6. Generate temporary private R2 URL

    const expiresIn =
      materialType === "video" ? 7200 : 900;

    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      ResponseContentDisposition: "inline",
    });

    const url = await getSignedUrl(r2, command, {
      expiresIn,
    });

    // 7. Return authorised material URL

    return json({
      lecture_id: lectureId,
      material_type: materialType,
      url,
      expires_in: expiresIn,
    });

  } catch (error) {
    console.error("get-material-url failed", {
      name: error instanceof Error ? error.name : "UnknownError",
    });

    return json(
      { error: "Unable to access material" },
      500,
    );
  }
});
