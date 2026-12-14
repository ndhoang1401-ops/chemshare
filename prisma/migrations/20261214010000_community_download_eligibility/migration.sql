ALTER TABLE "downloads"
ADD COLUMN "community_eligible" BOOLEAN NOT NULL DEFAULT false;

UPDATE "downloads" AS download
SET "community_eligible" = true
FROM "documents" AS document, "users" AS downloader
WHERE download."document_id" = document."id"
  AND download."user_id" = downloader."id"
  AND document."status" = 'APPROVED'
  AND downloader."role" = 'USER'
  AND download."user_id" <> document."uploader_id"
  AND EXISTS (
    SELECT 1
    FROM "reviews" AS review
    WHERE review."document_id" = document."id"
      AND review."status" = 'APPROVED'
      AND review."reviewed_at" <= download."downloaded_at"
  );

CREATE INDEX "downloads_document_id_community_eligible_user_id_idx"
ON "downloads"("document_id", "community_eligible", "user_id");

DELETE FROM "reward_events" AS reward
WHERE reward."reason" = 'document_popular'
  AND NOT EXISTS (
    SELECT 1
    FROM (
      SELECT download."document_id"
      FROM "downloads" AS download
      WHERE download."community_eligible" = true
      GROUP BY download."document_id"
      HAVING COUNT(DISTINCT download."user_id") >= 10
    ) AS eligible_documents
    WHERE eligible_documents."document_id" = reward."source_id"
  );
