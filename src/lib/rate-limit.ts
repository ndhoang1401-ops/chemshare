/**
 * Rate limiting dạng in-memory, thuật toán "fixed window" — đơn giản,
 * không cần dependency ngoài hay Redis, đủ dùng cho quy mô 1 instance
 * Node hiện tại của dự án.
 *
 * ⚠️ Giới hạn đã biết: state chỉ tồn tại trong bộ nhớ của MỘT process.
 * Nếu sau này scale ra nhiều container/instance chạy song song (load
 * balancer nhiều bản sao app), mỗi instance sẽ đếm riêng — người dùng có
 * thể vượt giới hạn thật gấp N lần (N = số instance) vì request rải ra
 * nhiều process khác nhau. Lúc đó cần chuyển sang store dùng chung (Redis
 * INCR + EXPIRE là lựa chọn phổ biến nhất) — không đụng tới chỗ khác vì
 * `rateLimit()` bên dưới được gọi qua interface hàm thuần, chỉ cần viết
 * lại phần lưu trữ.
 *
 * Dùng globalThis để sống sót qua hot-reload dev (giống pattern
 * lib/prisma.ts) — nếu không, mỗi lần sửa file bất kỳ trong lúc `next dev`
 * chạy sẽ tạo lại Map rỗng, mất hết bộ đếm đang có (vô tình "reset" giới
 * hạn liên tục, khiến rate limit trông như không hoạt động lúc dev).
 */

interface Bucket {
  count: number;
  /** Epoch ms khi cửa sổ đếm hiện tại kết thúc. */
  resetAt: number;
}

const globalForRateLimit = globalThis as unknown as {
  rateLimitStore: Map<string, Bucket> | undefined;
  rateLimitCleanupScheduled: boolean | undefined;
};

const store = globalForRateLimit.rateLimitStore ?? new Map<string, Bucket>();

if (process.env.NODE_ENV !== "production") {
  globalForRateLimit.rateLimitStore = store;
}

/**
 * Dọn các bucket đã hết hạn định kỳ để Map không phình to vô hạn theo
 * thời gian (mỗi IP/user mới đụng 1 endpoint sẽ tạo 1 entry mới). Chỉ
 * lên lịch một lần bất kể module bị load lại bao nhiêu lần (hot-reload).
 */
function scheduleCleanup() {
  if (globalForRateLimit.rateLimitCleanupScheduled) return;
  globalForRateLimit.rateLimitCleanupScheduled = true;

  const CLEANUP_INTERVAL_MS = 10 * 60 * 1000;
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of store) {
      if (bucket.resetAt < now) store.delete(key);
    }
  }, CLEANUP_INTERVAL_MS);
  // Không giữ process Node sống chỉ vì timer này (quan trọng cho script/
  // test ngắn hạn; không ảnh hưởng server `next start` chạy dài hạn).
  timer.unref?.();
}
scheduleCleanup();

export interface RateLimitConfig {
  /** Độ dài cửa sổ đếm, tính bằng giây. */
  windowSeconds: number;
  /** Số lượt tối đa được phép trong 1 cửa sổ. */
  max: number;
}

export interface RateLimitResult {
  allowed: boolean;
  /** Chỉ có giá trị khi `allowed = false`. */
  retryAfterSeconds?: number;
}

/**
 * Kiểm tra + ghi nhận 1 lượt request cho `key` theo `config`. Fixed
 * window nghĩa là: lần request đầu tiên trong 1 khoảng `windowSeconds` mở
 * ra 1 cửa sổ mới, mọi request tiếp theo trong cùng cửa sổ dùng chung bộ
 * đếm đó tới khi cửa sổ kết thúc rồi mới reset — đơn giản hơn sliding
 * window/token bucket nhưng đủ chính xác cho mục đích chống spam/brute-
 * force ở quy mô hiện tại (không cần giới hạn tuyệt đối chính xác tới
 * từng mili-giây).
 */
export function rateLimit(
  key: string,
  { windowSeconds, max }: RateLimitConfig,
): RateLimitResult {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const bucket = store.get(key);

  if (!bucket || bucket.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }

  if (bucket.count >= max) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  bucket.count += 1;
  return { allowed: true };
}

/**
 * Cấu hình riêng cho từng endpoint nhạy cảm. Endpoint càng dễ bị lạm dụng
 * (dò mật khẩu, spam tài khoản/email) thì giới hạn càng chặt.
 *
 * `default` đọc từ `.env` (`RATE_LIMIT_WINDOW_SECONDS` /
 * `RATE_LIMIT_MAX_REQUESTS`, xem `.env.example`) — dùng cho các route
 * khác trong tương lai chưa có cấu hình riêng ở đây, không cần sửa code
 * để chỉnh giới hạn mặc định.
 */
export const RATE_LIMITS = {
  /** Đăng nhập — mục tiêu dò mật khẩu (brute-force) phổ biến nhất. */
  login: { windowSeconds: 5 * 60, max: 8 } satisfies RateLimitConfig,
  /** Đăng ký — chặn tạo hàng loạt tài khoản rác / spam email xác thực. */
  register: { windowSeconds: 60 * 60, max: 5 } satisfies RateLimitConfig,
  /** Gửi lại email xác thực — giới hạn theo cả IP và địa chỉ email. */
  resendVerification: {
    windowSeconds: 60 * 60,
    max: 3,
  } satisfies RateLimitConfig,
  /** Quên mật khẩu — chặn spam email đặt lại mật khẩu tới 1 hộp thư. */
  forgotPassword: { windowSeconds: 60 * 60, max: 5 } satisfies RateLimitConfig,
  /** Đăng nhập hộp thư nội bộ — tách giới hạn khỏi đăng nhập website. */
  mailboxLogin: { windowSeconds: 5 * 60, max: 8 } satisfies RateLimitConfig,
  /** Đặt lại mật khẩu — giới hạn cả lần thử với token không hợp lệ. */
  passwordReset: {
    windowSeconds: 60 * 60,
    max: 10,
  } satisfies RateLimitConfig,
  /** Yêu cầu khôi phục hộp thư gửi tới quản trị viên. */
  mailboxSupport: {
    windowSeconds: 60 * 60,
    max: 3,
  } satisfies RateLimitConfig,
  /** Thiết lập/đổi mật khẩu hộp thư khi đang đăng nhập website. */
  mailboxPassword: {
    windowSeconds: 60 * 60,
    max: 5,
  } satisfies RateLimitConfig,
  /** Upload — chặn spam tài liệu rác vào hàng chờ duyệt. */
  upload: { windowSeconds: 60 * 60, max: 20 } satisfies RateLimitConfig,
  /** Tải xuống — nới hơn nhiều, đây là thao tác bình thường của người
   * dùng đã đăng nhập, chỉ cần chặn kịch bản script tải hàng loạt. */
  download: { windowSeconds: 10 * 60, max: 60 } satisfies RateLimitConfig,
  /** Gửi tin nhắn — giới hạn spam từ tài khoản đã đăng nhập. */
  messageSend: { windowSeconds: 10 * 60, max: 60 } satisfies RateLimitConfig,
  /** Tạo/mở cuộc trò chuyện — chặn tạo hàng loạt hội thoại rỗng. */
  messageConversation: {
    windowSeconds: 10 * 60,
    max: 30,
  } satisfies RateLimitConfig,
  /** Nộp bài quiz — hạn chế spam attempt nhưng cho phép học lại bình thường. */
  quizAttempt: { windowSeconds: 10 * 60, max: 30 } satisfies RateLimitConfig,
  default: {
    windowSeconds: Number(process.env.RATE_LIMIT_WINDOW_SECONDS) || 60,
    max: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 30,
  } satisfies RateLimitConfig,
} as const;

/**
 * Chỉ đọc một header IP do nền tảng/proxy đáng tin cậy ghi đè. Không dùng
 * `x-forwarded-for`: client có thể tự gửi giá trị giả trong chuỗi này.
 * Khi không có header đáng tin cậy, dùng một bucket chung thay vì tin IP
 * do client cung cấp.
 */
export function getClientIp(request: Request): string {
  const trustedHeader = process.env.RATE_LIMIT_TRUSTED_IP_HEADER;
  const header =
    trustedHeader === "cf-connecting-ip" || trustedHeader === "x-real-ip"
      ? trustedHeader
      : process.env.VERCEL === "1"
        ? "x-real-ip"
        : null;
  if (!header) return "unknown";

  const ip = request.headers.get(header)?.trim();
  if (ip && ip.length <= 64 && !ip.includes(",")) return ip;

  return "unknown";
}
