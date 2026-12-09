-- Composite indexes for public document lists and filtered searches.
CREATE INDEX IF NOT EXISTS "documents_status_created_at_idx"
  ON "documents"("status", "created_at");

CREATE INDEX IF NOT EXISTS "documents_status_download_count_idx"
  ON "documents"("status", "download_count");

CREATE INDEX IF NOT EXISTS "documents_status_category_id_grade_idx"
  ON "documents"("status", "category_id", "grade");
