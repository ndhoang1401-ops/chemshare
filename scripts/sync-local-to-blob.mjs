import dotenv from "dotenv";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { BlobNotFoundError, head, put } from "@vercel/blob";

dotenv.config({ path: ".env.local" });
dotenv.config();

const LOCAL_STORAGE_DIR = path.join(process.cwd(), "storage-local");

function inferContentType(fileName) {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".docx")) {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  if (lower.endsWith(".pptx")) {
    return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
  }
  return "application/octet-stream";
}

async function walkFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(fullPath)));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.error(
      "Thiếu BLOB_READ_WRITE_TOKEN. Hãy chạy `npx vercel env pull .env.local` hoặc đặt biến môi trường rồi thử lại.",
    );
    process.exit(1);
  }

  let files;
  try {
    files = await walkFiles(LOCAL_STORAGE_DIR);
  } catch {
    console.log("Không tìm thấy thư mục storage-local/.");
    return;
  }

  if (files.length === 0) {
    console.log("Không có file nào trong storage-local/.");
    return;
  }

  let uploaded = 0;
  let skipped = 0;

  for (const fullPath of files) {
    const relKey = path
      .relative(LOCAL_STORAGE_DIR, fullPath)
      .replace(/\\/g, "/");
    try {
      await head(relKey);
      console.log(`⏭️  Đã có trên Blob, bỏ qua: ${relKey}`);
      skipped += 1;
      continue;
    } catch (error) {
      if (!(error instanceof BlobNotFoundError)) {
        throw error;
      }
      // Chưa tồn tại — tiếp tục upload.
    }

    const buffer = await readFile(fullPath);
    await put(relKey, buffer, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType: inferContentType(relKey),
    });
    console.log(`✅ Đã đẩy lên Blob: ${relKey} (${buffer.length} bytes)`);
    uploaded += 1;
  }

  console.log(
    `\nHoàn tất: ${uploaded} file đã đẩy, ${skipped} file đã tồn tại.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
