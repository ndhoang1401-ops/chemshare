-- Bảng kho đếm rate limit dùng chung giữa các instance serverless (tùy chọn).
-- Chỉ được dùng khi đặt biến môi trường `RATE_LIMIT_STORE=postgres`.
CREATE TABLE IF NOT EXISTS "rate_limit_buckets" (
  "key" TEXT NOT NULL,
  "count" INTEGER NOT NULL DEFAULT 1,
  "reset_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "rate_limit_buckets_pkey" PRIMARY KEY ("key")
);

CREATE INDEX IF NOT EXISTS "rate_limit_buckets_reset_at_idx"
ON "rate_limit_buckets"("reset_at");
