-- CreateEnum
CREATE TYPE "report_reason" AS ENUM (
  'WRONG_CONTENT',
  'INAPPROPRIATE',
  'DANGEROUS_EXPERIMENT',
  'COPYRIGHT',
  'PERSONAL_DATA',
  'OTHER'
);

-- CreateEnum
CREATE TYPE "report_status" AS ENUM ('OPEN', 'RESOLVED', 'DISMISSED');

-- AlterTable: chỉ lưu cờ thời điểm đồng ý, không thu thập thêm dữ liệu cá nhân.
ALTER TABLE "users"
  ADD COLUMN "terms_accepted_at" TIMESTAMP(3),
  ADD COLUMN "parental_consent_confirmed_at" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "content_reports" (
  "id" TEXT NOT NULL,
  "document_id" TEXT NOT NULL,
  "reporter_id" TEXT NOT NULL,
  "reason" "report_reason" NOT NULL,
  "details" VARCHAR(1000),
  "status" "report_status" NOT NULL DEFAULT 'OPEN',
  "resolution_note" VARCHAR(1000),
  "handled_by_id" TEXT,
  "handled_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "content_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "content_reports_status_created_at_idx" ON "content_reports"("status", "created_at");
CREATE INDEX "content_reports_document_id_idx" ON "content_reports"("document_id");
CREATE INDEX "content_reports_reporter_id_idx" ON "content_reports"("reporter_id");

-- AddForeignKey
ALTER TABLE "content_reports"
  ADD CONSTRAINT "content_reports_document_id_fkey"
  FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "content_reports"
  ADD CONSTRAINT "content_reports_reporter_id_fkey"
  FOREIGN KEY ("reporter_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "content_reports"
  ADD CONSTRAINT "content_reports_handled_by_id_fkey"
  FOREIGN KEY ("handled_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
