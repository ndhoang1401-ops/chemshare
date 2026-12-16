DROP TABLE IF EXISTS "verification_tokens";

ALTER TABLE "users" DROP COLUMN IF EXISTS "email_verified_at";

DROP TYPE IF EXISTS "token_type";
