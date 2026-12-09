import { NextResponse } from "next/server";
import { readLocalFile, storageMode } from "@/lib/storage";

/**
 * Chỉ thực sự phục vụ file khi storage đang ở chế độ "local" (chưa cấu
 * hình R2/S3 — xem lib/storage.ts). Ở chế độ "cloud", tải file luôn đi
 * qua presigned URL trực tiếp từ R2/S3, route này sẽ không được gọi tới.
 *
 * CỐ Ý không kiểm tra đăng nhập ở đây: một presigned URL S3/R2 thật, một
 * khi đã được server sinh ra, cũng không tự xác thực lại danh tính người
 * bấm vào link — quyền truy cập được quyết định ở NƠI GỌI
 * `getDownloadUrl()` (vd. trang chi tiết tài liệu chỉ gọi hàm này cho
 * tài liệu đã duyệt hoặc khi người dùng có quyền xem; API tải xuống chỉ
 * gọi hàm này sau khi đã xác thực đăng nhập). Route này chỉ đóng vai trò
 * tương đương "ổ chứa" — bảo vệ bằng key ngẫu nhiên 96-bit không đoán
 * được (xem lib/storage.ts), không phải bằng session ở bước phục vụ.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ key: string[] }> },
) {
  if (storageMode !== "local") {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const { key } = await params;

  try {
    const buffer = await readLocalFile(key.join("/"));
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
  } catch {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
}
