-- AlterTable: thêm cờ is_sample để đánh dấu tài liệu mẫu (không xóa dữ liệu).
ALTER TABLE "documents"
  ADD COLUMN "is_sample" BOOLEAN NOT NULL DEFAULT false;

-- Đánh dấu hoàn tác được cho tài liệu do tài khoản Demo tạo ra.
UPDATE "documents" d
SET "is_sample" = true
FROM "users" u
WHERE d."uploader_id" = u."id"
  AND (
    u."email" IN ('admin@nguyento.dev', 'kiemduyet@nguyento.dev', 'thanhvien@nguyento.dev')
    OR u."display_name" ILIKE '%Demo%'
  );

CREATE INDEX "documents_is_sample_idx" ON "documents"("is_sample");
