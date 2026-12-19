/**
 * Cờ tính năng tập trung cho toàn bộ ứng dụng.
 *
 * CHAT_ENABLED mặc định TẮT để bảo vệ học sinh THCS (đối tượng trẻ em):
 * tránh tin nhắn 1–1 không kiểm duyệt giữa các tài khoản. Chỉ bật lại khi
 * có quy trình giám sát, lọc nội dung và phê duyệt của nhà trường bằng biến
 * môi trường `CHAT_ENABLED=true`.
 */
export function isChatEnabled(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return env.CHAT_ENABLED === "true";
}

/**
 * Tùy chọn dùng bảng rate_limit_buckets trong PostgreSQL để chia sẻ bộ đếm
 * giữa nhiều instance serverless. Mặc định tắt (dùng bộ nhớ cục bộ) khi
 * chưa áp migration; bật bằng `RATE_LIMIT_STORE=postgres`.
 */
export function isPostgresRateLimitEnabled(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return env.RATE_LIMIT_STORE === "postgres";
}
