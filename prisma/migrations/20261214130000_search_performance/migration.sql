-- Keep the weighted full-text vector current without relying on a generated
-- column expression, which PostgreSQL requires to use only immutable functions.
ALTER TABLE "documents"
ADD COLUMN "search_vector" tsvector;

CREATE FUNCTION "documents_make_search_vector"(
  document_title text,
  document_keywords text[],
  document_author text,
  document_description text
) RETURNS tsvector
LANGUAGE sql
AS $$
  SELECT
    setweight(to_tsvector('simple'::regconfig, coalesce(document_title, '')), 'A') ||
    setweight(to_tsvector('simple'::regconfig, coalesce(array_to_string(document_keywords, ' '), '')), 'B') ||
    setweight(to_tsvector('simple'::regconfig, coalesce(document_author, '')), 'B') ||
    setweight(to_tsvector('simple'::regconfig, coalesce(document_description, '')), 'C')
$$;

CREATE FUNCTION "documents_update_search_vector"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW."search_vector" := "documents_make_search_vector"(
    NEW."title",
    NEW."keywords",
    NEW."author",
    NEW."description"
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER "documents_search_vector_insert"
BEFORE INSERT ON "documents"
FOR EACH ROW
EXECUTE FUNCTION "documents_update_search_vector"();

CREATE TRIGGER "documents_search_vector_update"
BEFORE UPDATE OF "title", "keywords", "author", "description" ON "documents"
FOR EACH ROW
EXECUTE FUNCTION "documents_update_search_vector"();

UPDATE "documents"
SET "search_vector" = "documents_make_search_vector"(
  "title",
  "keywords",
  "author",
  "description"
);

ALTER TABLE "documents"
ALTER COLUMN "search_vector" SET NOT NULL;

CREATE INDEX "documents_search_vector_idx"
ON "documents" USING GIN ("search_vector");
