
-- Persist the weighted full-text vector so queries can use a GIN index
-- instead of rebuilding four vectors for every approved document.
ALTER TABLE "documents"
ADD COLUMN "search_vector" tsvector
GENERATED ALWAYS AS (
  setweight(to_tsvector('simple', coalesce("title", '')), 'A') ||
  setweight(to_tsvector('simple', coalesce(array_to_string("keywords", ' '), '')), 'B') ||
  setweight(to_tsvector('simple', coalesce("author", '')), 'B') ||
  setweight(to_tsvector('simple', coalesce("description", '')), 'C')
) STORED;

CREATE INDEX "documents_search_vector_idx"
ON "documents" USING GIN ("search_vector");
