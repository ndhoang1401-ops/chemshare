import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isPostgresRateLimitEnabled } from "@/lib/features";
import {
  rateLimit,
  type RateLimitConfig,
  type RateLimitResult,
} from "@/lib/rate-limit";

/**
 * Rate limit dùng chung giữa các instance serverless bằng bảng
 * `rate_limit_buckets` trong PostgreSQL khi bật `RATE_LIMIT_STORE=postgres`.
 * Nếu cờ tắt (mặc định), rơi về `rateLimit()` in-memory hiện có.
 */
export async function rateLimitShared(
  key: string,
  config: RateLimitConfig,
): Promise<RateLimitResult> {
  if (!isPostgresRateLimitEnabled()) {
    return rateLimit(key, config);
  }

  const now = new Date();
  const nextReset = new Date(now.getTime() + config.windowSeconds * 1000);

  const rows = await prisma.$queryRaw<{ count: number; resetAt: Date }[]>(
    Prisma.sql`
      INSERT INTO "rate_limit_buckets" ("key", "count", "reset_at")
      VALUES (${key}, 1, ${nextReset})
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE
          WHEN "rate_limit_buckets"."reset_at" <= ${now} THEN 1
          ELSE "rate_limit_buckets"."count" + 1
        END,
        "reset_at" = CASE
          WHEN "rate_limit_buckets"."reset_at" <= ${now} THEN ${nextReset}
          ELSE "rate_limit_buckets"."reset_at"
        END
      RETURNING "count", "reset_at" AS "resetAt"
    `,
  );

  const row = rows[0];
  if (!row) return { allowed: true };

  if (row.count > config.max) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((new Date(row.resetAt).getTime() - now.getTime()) / 1000),
      ),
    };
  }

  return { allowed: true };
}
