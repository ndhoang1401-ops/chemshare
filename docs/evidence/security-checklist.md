# Danh mục rà soát bảo mật (tham chiếu OWASP Top 10)

> **Lưu ý trung thực:** Đây là bảng rà soát mã nguồn và kiểm thử cục bộ của dự án, **không phải** báo cáo kiểm thử xâm nhập (penetration test) độc lập.

Ngày rà soát: 2026-12-19

| Nhóm OWASP | Hạng mục kiểm tra | Cách làm / Tệp liên quan | Kết quả thật | Bằng chứng / Ghi chú |
|---|---|---|---|---|
| A01 Broken Access Control | Chặn truy cập tài liệu chưa duyệt qua URL trực tiếp & API | `src/lib/document-access.ts`, `src/app/(public)/documents/[slug]/page.tsx`, `src/app/api/documents/[id]/download/route.ts` | Đạt (unit + mã nguồn) / Chưa chạy E2E | `tests/document-access.test.ts` pass; trả `404` ở trang chi tiết và `403` ở API tải. E2E cần DB local (`[CẦN SỐ LIỆU THẬT]`). |
| A01 Broken Access Control | Phân quyền 3 vai trò (USER / MODERATOR / ADMIN) | `src/auth.config.ts`, `src/app/(admin)/layout.tsx`, `src/lib/auth-guards.ts`, API `/api/admin/**` | Đạt (mã nguồn) / Chưa chạy E2E | Có bảo vệ cả tầng `proxy.ts` lẫn layout/API handler. |
| A01 Broken Access Control | Tắt chat 1–1 mặc định cho học sinh THCS | `src/lib/features.ts`, `src/app/(dashboard)/messages/page.tsx`, `src/app/api/messages/**` | Đạt (unit + mã nguồn) / Chưa chạy E2E | `tests/safety-features.test.ts` pass; tất cả API chat trả `403 chat_disabled`. |
| A01 / CSRF | Kiểm tra Origin/Referer cho POST/PUT/PATCH/DELETE | `src/lib/csrf.ts`, `src/proxy.ts` | Đạt (mã nguồn) | So khớp `Origin` (fallback `Referer`) với `X-Forwarded-Host` / `Host`. |
| A02 Cryptographic Failures | Băm mật khẩu bằng Argon2id & không lưu plain text | `src/lib/password.ts` | Đạt (unit) | `tests/password.test.ts` pass (cả hash mới lẫn xác minh hash cũ). |
| A03 Injection | Truy vấn SQL tham số hóa (Prisma + `Prisma.sql`) | `src/lib/search.ts`, `src/app/api/**` | Đạt (mã nguồn) | Không nối chuỗi trực tiếp vào SQL. |
| A04 Insecure Design | Checklist bắt buộc 5 mục & khai báo bản quyền khi đăng | `src/lib/validators/document.ts`, `src/app/api/documents/[id]/review/route.ts` | Đạt (unit + mã nguồn) | `tests/moderation-checklist.test.ts` pass; ép kiểm tra phía server. |
| A05 Security Misconfiguration | Security headers (CSP, XFO, XCTO, Referrer, Permissions, HSTS) | `next.config.ts` | Đạt (mã nguồn) | Có loại trừ CSP/XFO riêng cho `/api/files` để iframe xem PDF hoạt động. **Hạn chế:** CSP hiện dùng `'unsafe-inline'` do App Router không bật nonce. |
| A07 Auth Failures / Brute force | Giới hạn tốc độ đăng nhập, đăng ký, upload, tải, báo cáo | `src/lib/rate-limit.ts`, `src/lib/rate-limit-postgres.ts`, `src/proxy.ts` | Đạt (một phần — có hạn chế) | `tests/rate-limit.test.ts` pass. Mặc định dùng in-memory (không chia sẻ giữa nhiều instance serverless); đã cung cấp store tùy chọn PostgreSQL (`RATE_LIMIT_STORE=postgres`). Chưa test tải thực tế (`[CẦN SỐ LIỆU THẬT]`). |
| A08 Software & Data Integrity | Kiểm tra magic bytes tệp tải lên (chống đổi đuôi tệp độc hại) | `src/app/api/documents/route.ts` (`file-type`) | Đạt (mã nguồn) / Chưa chạy E2E | Chỉ chấp nhận MIME thật PDF/DOCX/PPTX, giới hạn `UPLOAD_MAX_SIZE_MB` (mặc định 25MB), dọn file mồ côi khi tạo DB lỗi. |
| A09 Logging & Monitoring | Nhật ký kiểm duyệt & xử lý báo cáo | `src/lib/activity-log.ts`, `/admin/logs` | Đạt (mã nguồn) | Ghi `document.approve` (kèm checklist), `document.reject`, `document.report_create`, `report.*`. |
| A10 SSRF / Token | Xác minh token theo dõi hỗ trợ & escape HTML email | `src/lib/support-ticket-token.ts` | Đạt (unit) | `tests/support-ticket-token.test.ts` pass. |
