import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { ACCEPTED_DOCUMENT_TYPES } from "@/lib/constants";
import { rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { storageProvider } from "@/lib/storage";

const MAX_SIZE_BYTES =
  (Number(process.env.UPLOAD_MAX_SIZE_MB) || 25) * 1024 * 1024;

function isAllowedUploadPathname(pathname: string, userId: string): boolean {
  if (pathname.includes("..")) return false;
  if (!pathname.startsWith(`documents/${userId}/`)) return false;
  return /^documents\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9._-]+\.(pdf|docx|pptx)$/i.test(
    pathname,
  );
}

export async function POST(request: Request) {
  if (storageProvider !== "vercel-blob") {
    return NextResponse.json({ error: "blob_not_configured" }, { status: 400 });
  }

  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const limited = rateLimit(
    `upload-token:${session.user.id}`,
    RATE_LIMITS.upload,
  );
  if (!limited.allowed) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message:
          "Bạn đã đăng quá nhiều tài liệu trong thời gian ngắn, vui lòng thử lại sau.",
        retryAfterSeconds: limited.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSeconds) },
      },
    );
  }

  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!isAllowedUploadPathname(pathname, session.user.id)) {
          throw new Error("invalid_pathname");
        }
        return {
          allowedContentTypes: [
            ...ACCEPTED_DOCUMENT_TYPES,
            "application/octet-stream",
          ],
          maximumSizeInBytes: MAX_SIZE_BYTES,
          addRandomSuffix: true,
        };
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "invalid_pathname") {
      return NextResponse.json({ error: "invalid_pathname" }, { status: 400 });
    }
    console.error("[api/documents/blob]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
