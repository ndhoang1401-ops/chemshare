import "dotenv/config";
import pg from "pg";

/**
 * Script CHỈ ĐỌC để xuất số liệu thí điểm thật từ PostgreSQL.
 *
 * Bảo vệ an toàn: chỉ cho phép kết nối khi truyền `PILOT_DATABASE_URL` (hoặc
 * xác nhận rõ bằng `--allow-readonly`), không bao giờ ghi/xóa dữ liệu.
 *
 * Ví dụ:
 *   $env:PILOT_DATABASE_URL="postgresql://postgres:<PASS>@localhost:5432/chemshare_e2e"
 *   node scripts/export-pilot-metrics.mjs --from=2026-12-01 --to=2026-12-31 --exclude-sample
 */
const args = process.argv.slice(2);
const getArg = (name) =>
  args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ?? null;

const fromDate = getArg("from");
const toDate = getArg("to");
const excludeSample = args.includes("--exclude-sample");
const dbUrl = process.env.PILOT_DATABASE_URL;

if (!dbUrl) {
  console.error(
    "Thiếu PILOT_DATABASE_URL. Không tự động đọc DATABASE_URL để tránh truy vấn nhầm production/Neon.",
  );
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: dbUrl });

try {
  await pool.query("SET TRANSACTION READ ONLY");
  const conditions = [];
  const params = [];

  if (fromDate) {
    params.push(fromDate);
    conditions.push(`d."created_at" >= $${params.length}::timestamp`);
  }
  if (toDate) {
    params.push(toDate);
    conditions.push(`d."created_at" <= $${params.length}::timestamp`);
  }
  if (excludeSample) {
    conditions.push(`d."is_sample" = false`);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const summary = await pool.query(
    `
    SELECT
      COUNT(*)::int AS total_submitted,
      COUNT(*) FILTER (WHERE d."status" = 'APPROVED')::int AS total_approved,
      COUNT(*) FILTER (WHERE d."status" = 'REJECTED')::int AS total_rejected,
      COUNT(*) FILTER (WHERE d."status" = 'PENDING')::int AS total_pending,
      COALESCE(SUM(d."view_count"), 0)::int AS total_views,
      COALESCE(SUM(d."download_count"), 0)::int AS total_downloads
    FROM "documents" d
    ${whereSql}
    `,
    params,
  );

  const avgReview = await pool.query(
    `
    SELECT
      ROUND(AVG(EXTRACT(EPOCH FROM (r."reviewed_at" - d."created_at")) / 60)::numeric, 2) AS avg_review_minutes
    FROM "reviews" r
    INNER JOIN "documents" d ON d."id" = r."document_id"
    ${whereSql}
    `,
    params,
  );

  const rejectReasons = await pool.query(
    `
    SELECT r."note", COUNT(*)::int AS count
    FROM "reviews" r
    INNER JOIN "documents" d ON d."id" = r."document_id"
    ${whereSql ? `${whereSql} AND r."status" = 'REJECTED'` : `WHERE r."status" = 'REJECTED'`}
    GROUP BY r."note"
    ORDER BY count DESC
    LIMIT 20
    `,
    params,
  );

  const reports = await pool.query(
    `
    SELECT COUNT(*)::int AS total_reports
    FROM "content_reports" cr
    INNER JOIN "documents" d ON d."id" = cr."document_id"
    ${whereSql}
    `,
    params,
  );

  const output = {
    generatedAt: new Date().toISOString(),
    filters: { from: fromDate, to: toDate, excludeSample },
    documents: summary.rows[0],
    averageReviewMinutes: avgReview.rows[0]?.avg_review_minutes ?? null,
    rejectReasons: rejectReasons.rows,
    contentReports: reports.rows[0]?.total_reports ?? 0,
  };

  console.log(JSON.stringify(output, null, 2));
} finally {
  await pool.end();
}
