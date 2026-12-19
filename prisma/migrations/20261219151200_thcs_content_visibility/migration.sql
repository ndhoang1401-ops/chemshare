ALTER TYPE "grade" ADD VALUE IF NOT EXISTS 'GRADE_6';
ALTER TYPE "grade" ADD VALUE IF NOT EXISTS 'GRADE_7';

ALTER TABLE "categories"
ADD COLUMN "is_public" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "documents"
ADD COLUMN "is_public" BOOLEAN NOT NULL DEFAULT true;

INSERT INTO "categories" ("id", "name", "slug", "tile", "group", "is_public")
VALUES
  ('thcs-khtn', 'Khoa học tự nhiên', 'khtn', 'KHT', 'FIELD', true),
  ('thcs-hoa-8', 'Hóa 8', 'hoa-8', 'H8', 'GRADE', true),
  ('thcs-hoa-9', 'Hóa 9', 'hoa-9', 'H9', 'GRADE', true),
  ('thcs-de-kiem-tra', 'Đề kiểm tra', 'de-kiem-tra', 'ĐK', 'RESOURCE', true),
  ('thcs-bai-tap', 'Bài tập', 'bai-tap', 'BT', 'RESOURCE', true),
  ('thcs-tai-lieu-giao-vien', 'Tài liệu giáo viên', 'tai-lieu-giao-vien', 'Gv', 'RESOURCE', true)
ON CONFLICT ("slug") DO UPDATE SET
  "name" = EXCLUDED."name",
  "tile" = EXCLUDED."tile",
  "group" = EXCLUDED."group",
  "is_public" = true;

UPDATE "categories"
SET "is_public" = "slug" IN (
  'khtn',
  'hoa-8',
  'hoa-9',
  'de-kiem-tra',
  'bai-tap',
  'tai-lieu-giao-vien'
);

UPDATE "documents" AS document
SET "is_public" = false
FROM "categories" AS category
WHERE document."category_id" = category."id"
  AND (
    document."grade" IN ('GRADE_10', 'GRADE_11', 'GRADE_12')
    OR NOT category."is_public"
  );
