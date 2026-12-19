-- CreateEnum
CREATE TYPE "document_source_type" AS ENUM ('SELF_CREATED', 'LICENSED_SOURCE', 'OTHER');

-- AlterTable: bổ sung nguồn gốc, cam kết bản quyền và băm SHA-256 phát hiện trùng lặp.
ALTER TABLE "documents"
  ADD COLUMN "file_hash" TEXT,
  ADD COLUMN "source_type" "document_source_type",
  ADD COLUMN "source_detail" VARCHAR(500),
  ADD COLUMN "copyright_confirmed_at" TIMESTAMP(3);

CREATE INDEX "documents_file_hash_idx" ON "documents"("file_hash");

-- AlterTable: lưu kết quả checklist 5 tiêu chí khi phê duyệt.
ALTER TABLE "reviews"
  ADD COLUMN "checklist" JSONB;
