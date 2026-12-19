import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { canViewDocument } from "@/lib/document-access";
import { readLocalFile, storageMode } from "@/lib/storage";

/**
 * Chỉ thực sự phục vụ file khi storage đang ở chế độ "local" (chưa cấu
 * hình R2/S3 — xem lib/storage.ts). Ở chế độ "cloud", tải file luôn đi
 * qua presigned URL trực tiếp từ R2/S3, route này sẽ không được gọi tới.
 *
 * Kiểm tra lại quyền từ record tài liệu ở mỗi request để tài liệu đã ẩn
 * không thể truy cập bằng URL file cũ. Cloud presigned URL vẫn có hiệu lực
 * tới khi hết hạn (tối đa vài phút) sau thời điểm tạo.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ key: string[] }> },
) {
  if (storageMode !== "local") {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const { key } = await params;

  const fileKey = key.join("/");
  const document = await prisma.document.findFirst({
    where: { fileUrl: fileKey },
    select: { status: true, isPublic: true, uploaderId: true },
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

  try {
    const buffer = await readLocalFile(fileKey);
    const fileName = key[key.length - 1] ?? "file";
    const lowerName = fileName.toLowerCase();
    const contentType = lowerName.endsWith(".pdf")
      ? "application/pdf"
      : lowerName.endsWith(".docx")
        ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        : lowerName.endsWith(".pptx")
          ? "application/vnd.openxmlformats-officedocument.presentationml.presentation"
          : "application/octet-stream";
    const download = new URL(request.url).searchParams.get("download") === "1";
    const disposition = download ? "attachment" : "inline";

    // Header Content-Disposition phải an toàn: filename có thể chứa ký tự
    // đặc biệt (dấu quote, xuống dòng) — nếu không strip sẽ phá vỡ cú pháp
    // header (header injection) — lib/storage.ts đã làm tương tự cho nhánh
    // cloud (sanitizeResponseFileName).
    const safeFileName =
      fileName.replace(/[\r\n"]/g, "").slice(0, 180) || "tai-lieu";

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
              "Content-Disposition": `${disposition}; filename="${encodeURIComponent(safeFileName)}"`,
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
        "Content-Disposition": `${disposition}; filename="${encodeURIComponent(safeFileName)}"`,
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch (error) {
    console.error("[api/files]", error);
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
}
