import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { canViewDocument } from "@/lib/document-access";
import { getBlobFile, readLocalFile, storageProvider } from "@/lib/storage";

/**
 * Phục vụ file trực tiếp cho 2 chế độ:
 * - `"vercel-blob"`: stream từ Vercel Blob private store (sau khi kiểm
 *   tra quyền `canViewDocument`).
 * - `"local"`: đọc từ thư mục `storage-local/` trên ổ đĩa cục bộ.
 * Ở chế độ `"s3"` (R2/S3), tải/xem file đi qua presigned URL trực tiếp nên
 * route này trả 404.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ key: string[] }> },
) {
  if (storageProvider === "s3") {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const { key } = await params;

  const fileKey = key.join("/");
  const document = await prisma.document.findFirst({
    where: { fileUrl: fileKey },
    select: {
      status: true,
      isPublic: true,
      uploaderId: true,
      fileName: true,
      fileType: true,
    },
  });
  if (!document) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const session = await auth();
  if (
    !canViewDocument({
      status: document.status,
      isPublic: document.isPublic,
      uploaderId: document.uploaderId,
      userId: session?.user?.id,
      userRole: session?.user?.role,
    })
  ) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const fileName = document.fileName || key[key.length - 1] || "file";
  const lowerName = (key[key.length - 1] ?? fileName).toLowerCase();
  const contentType =
    document.fileType ||
    (lowerName.endsWith(".pdf")
      ? "application/pdf"
      : lowerName.endsWith(".docx")
        ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        : lowerName.endsWith(".pptx")
          ? "application/vnd.openxmlformats-officedocument.presentationml.presentation"
          : "application/octet-stream");
  const download = new URL(request.url).searchParams.get("download") === "1";
  const disposition = download ? "attachment" : "inline";
  const safeFileName =
    fileName.replace(/[\r\n"]/g, "").slice(0, 180) || "tai-lieu";
  const contentDisposition = `${disposition}; filename="${encodeURIComponent(safeFileName)}"`;

  try {
    if (storageProvider === "vercel-blob") {
      const blobResult = await getBlobFile(fileKey);
      if (blobResult?.statusCode !== 200) {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
      }

      const headers: Record<string, string> = {
        "Content-Type": contentType,
        "Content-Disposition": contentDisposition,
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff",
      };
      if (blobResult.blob.size > 0) {
        headers["Content-Length"] = String(blobResult.blob.size);
      }

      return new NextResponse(blobResult.stream, { headers });
    }

    const buffer = await readLocalFile(fileKey);

    const range = request.headers.get("range");
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match) {
        const start = match[1] ? Number(match[1]) : 0;
        const end = match[2] ? Number(match[2]) : buffer.length - 1;
        if (
          Number.isInteger(start) &&
          Number.isInteger(end) &&
          start >= 0 &&
          end >= start &&
          start < buffer.length
        ) {
          const safeEnd = Math.min(end, buffer.length - 1);
          const chunk = buffer.subarray(start, safeEnd + 1);
          return new NextResponse(new Uint8Array(chunk), {
            status: 206,
            headers: {
              "Content-Type": contentType,
              "Content-Length": String(chunk.length),
              "Content-Range": `bytes ${start}-${safeEnd}/${buffer.length}`,
              "Accept-Ranges": "bytes",
              "Content-Disposition": contentDisposition,
              "Cache-Control": "private, max-age=300",
            },
          });
        }
      }
    }

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(buffer.length),
        "Accept-Ranges": "bytes",
        "Content-Disposition": contentDisposition,
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch (error) {
    console.error("[api/files]", error);
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
}
