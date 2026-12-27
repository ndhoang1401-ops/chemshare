import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { del, get, put } from "@vercel/blob";

/**
 * Lớp trừu tượng lưu trữ file — hỗ trợ 3 chế độ theo biến môi trường:
 * 1. `"s3"`: Cloudflare R2 hoặc AWS S3 khi cấu hình đủ 4 biến `STORAGE_*`.
 * 2. `"vercel-blob"`: Vercel Blob (store `private`) khi có `BLOB_READ_WRITE_TOKEN`
 *    (hoặc cặp OIDC `VERCEL_OIDC_TOKEN` + `BLOB_STORE_ID`), phục vụ qua
 *    `app/api/files/[...key]/route.ts` sau khi kiểm tra phân quyền.
 * 3. `"local"`: lưu vào ổ đĩa cục bộ (`storage-local/`, đã gitignore) và
 *    phục vụ qua `app/api/files/[...key]/route.ts` để test local.
 */

const REQUIRED_CLOUD_VARS = [
  "STORAGE_ENDPOINT",
  "STORAGE_BUCKET",
  "STORAGE_ACCESS_KEY_ID",
  "STORAGE_SECRET_ACCESS_KEY",
] as const;

const isS3Configured = REQUIRED_CLOUD_VARS.every((key) => !!process.env[key]);
const isVercelBlobConfigured = Boolean(
  process.env.BLOB_READ_WRITE_TOKEN ||
  (process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID),
);

export type StorageProvider = "s3" | "vercel-blob" | "local";

export const storageProvider: StorageProvider = isS3Configured
  ? "s3"
  : isVercelBlobConfigured
    ? "vercel-blob"
    : "local";

export const storageMode: "cloud" | "local" =
  storageProvider === "local" ? "local" : "cloud";

const LOCAL_STORAGE_DIR = path.join(process.cwd(), "storage-local");

let cachedClient: S3Client | null = null;
function getClient(): S3Client {
  if (!cachedClient) {
    cachedClient = new S3Client({
      region: process.env.STORAGE_REGION || "auto",
      endpoint: process.env.STORAGE_ENDPOINT,
      credentials: {
        accessKeyId: process.env.STORAGE_ACCESS_KEY_ID!,
        secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY!,
      },
      // Bắt buộc cho R2 và phần lớn dịch vụ S3-compatible khác.
      forcePathStyle: true,
    });
  }
  return cachedClient;
}

function localPathFor(key: string): string {
  const resolved = path.join(LOCAL_STORAGE_DIR, key);
  // Chống path traversal (vd. key chứa "../../etc/passwd").
  if (!resolved.startsWith(LOCAL_STORAGE_DIR + path.sep)) {
    throw new Error("Đường dẫn file không hợp lệ");
  }
  return resolved;
}

/** Upload buffer lên storage, trả về storage key đã lưu (lưu vào cột fileUrl trong DB). */
export async function uploadFile(
  key: string,
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  if (storageProvider === "s3") {
    await getClient().send(
      new PutObjectCommand({
        Bucket: process.env.STORAGE_BUCKET!,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      }),
    );
    return key;
  }

  if (storageProvider === "vercel-blob") {
    await put(key, buffer, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType,
    });
    return key;
  }

  const filePath = localPathFor(key);
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, buffer);
  return key;
}

/**
 * Trả về URL để tải/xem file (presigned URL có hạn dùng nếu dùng R2/S3, hoặc
 * route nội bộ có kiểm tra quyền nếu đang ở chế độ Vercel Blob / local).
 */
export async function getDownloadUrl(
  key: string,
  expiresInSeconds = 300,
  disposition: "inline" | "attachment" = "attachment",
  fileName?: string,
): Promise<string> {
  if (storageProvider === "s3") {
    const command = new GetObjectCommand({
      Bucket: process.env.STORAGE_BUCKET!,
      Key: key,
      ResponseContentDisposition: `${disposition}; filename="${sanitizeResponseFileName(fileName)}"`,
      ResponseContentType: inferMimeType(fileName ?? key),
    });
    return getSignedUrl(getClient(), command, {
      expiresIn: expiresInSeconds,
    });
  }

  const query = disposition === "attachment" ? "?download=1" : "";
  return `/api/files/${key}${query}`;
}

function inferMimeType(fileName: string): string | undefined {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".docx"))
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (lower.endsWith(".pptx"))
    return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
  return undefined;
}

function sanitizeResponseFileName(fileName?: string): string {
  if (!fileName) return "tai-lieu";
  return (
    fileName
      .replace(/[\r\n"]/g, "")
      .replace(/[^\u0020-\u007E\u00A0-\u024F]/g, "_")
      .slice(0, 180) || "tai-lieu"
  );
}

/** Lấy stream file từ Vercel Blob private store — dùng bởi app/api/files/[...key]. */
export async function getBlobFile(key: string) {
  return get(key, { access: "private" });
}

/** Đọc toàn bộ buffer file vừa upload lên Vercel Blob để kiểm tra magic bytes và SHA-256. */
export async function readBlobBuffer(
  key: string,
  maxBytes?: number,
): Promise<Buffer> {
  const result = await get(key, { access: "private", useCache: false });
  if (result?.statusCode !== 200) {
    throw new Error("blob_not_found");
  }
  if (maxBytes !== undefined && result.blob.size > maxBytes) {
    await result.stream.cancel().catch(() => {});
    throw new Error("blob_too_large");
  }
  const buffer = Buffer.from(await new Response(result.stream).arrayBuffer());
  if (maxBytes !== undefined && buffer.length > maxBytes) {
    throw new Error("blob_too_large");
  }
  return buffer;
}

/** Đọc file trực tiếp từ ổ đĩa cục bộ — chỉ dùng bởi app/api/files/[...key], không dùng ở chế độ cloud. */
export async function readLocalFile(key: string): Promise<Buffer> {
  const filePath = localPathFor(key);
  return readFile(filePath);
}

export async function deleteFile(key: string): Promise<void> {
  if (storageProvider === "s3") {
    await getClient().send(
      new DeleteObjectCommand({
        Bucket: process.env.STORAGE_BUCKET!,
        Key: key,
      }),
    );
    return;
  }

  if (storageProvider === "vercel-blob") {
    await del(key).catch(() => {
      // Không tồn tại thì thôi, không cần báo lỗi.
    });
    return;
  }

  await unlink(localPathFor(key)).catch(() => {
    // Không tồn tại thì thôi, không cần báo lỗi.
  });
}
