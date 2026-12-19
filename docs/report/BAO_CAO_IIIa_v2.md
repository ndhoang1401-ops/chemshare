# Báo cáo dự án (Bản nháp IIIa v2 — không ghi đè bản gốc)

- **Tên đề tài:** Nền tảng chia sẻ tài liệu hóa học dành cho học sinh THCS (Nguyên Tố / ChemShare)
- **Lĩnh vực dự thi:** Phần mềm tin học (hệ thống phần mềm)
- **Đối tượng phục vụ:** Học sinh THCS lớp 6–9 (trọng tâm Hóa học 8–9) và giáo viên THCS
- **Ngày cập nhật:** 2026-12-19
- **Nhánh mã nguồn tham chiếu:** `feature/thcs-upgrade`

> **Nguyên tắc trung thực dữ liệu:** Mọi số liệu dưới đây chỉ trích từ `docs/evidence/`. Các chỉ số chưa đo được trên môi trường thật hoặc chưa thí điểm với học sinh thật đều ghi rõ **`[CẦN SỐ LIỆU THẬT]`**.

## 1. Vấn đề đặt ra *(tiêu chí xác định nhu cầu & phạm vi)*
Học sinh THCS (lớp 6–9) hiện thường tìm và chia sẻ tài liệu Khoa học tự nhiên/Hóa học qua nhiều kênh rời rạc (nhóm trò chuyện, thư mục chia sẻ chung). Các hạn chế thường gặp gồm: khó lọc theo lớp và chủ đề, không có bước kiểm duyệt chuyên môn và an toàn thí nghiệm trước khi công khai, thiếu khai báo nguồn/bản quyền, khó tìm bằng tiếng Việt không dấu, và tiềm ẩn rủi ro giao tiếp tự do 1–1 đối với học sinh nhỏ tuổi.

## 2. Tiêu chí thiết kế đo được *(tiêu chí mục tiêu kỹ thuật)*
- 100% tài liệu mới gửi lên ở trạng thái `PENDING` và không xuất hiện trong tìm kiếm công khai cho tới khi được phê duyệt.
- Checklist kiểm duyệt 5 tiêu chí bắt buộc được ép kiểm tra ở cả giao diện lẫn API server (`reviews.checklist`).
- Chat 1–1 tắt mặc định (`CHAT_ENABLED=false`) để bảo vệ học sinh THCS.
- Tìm kiếm hỗ trợ tiếng Việt có dấu và không dấu; tài liệu `PENDING` có **0** trường hợp lọt kết quả.
- Hồ sơ công khai không hiển thị email hay thông tin liên hệ.
- Tỉ lệ hoàn thành 5 nhiệm vụ thao tác và điểm SUS rút gọn từ lớp thí điểm thật: **`[CẦN SỐ LIỆU THẬT]`**.

## 3. So sánh phương án *(tiêu chí lựa chọn giải pháp)*
Xem bảng so sánh kiểm chứng được tại `docs/report/SO_SANH_GIAI_PHAP.md`. Các quyết định kỹ thuật chính (không dùng extension `unaccent` để tương thích Neon; băm SHA-256 thay vì chặn cứng khi trùng tệp; kho rate limit tùy chọn trên PostgreSQL thay vì thêm Redis) được ghi nhận trong `docs/DECISIONS.md`.

## 4. Thiết kế hệ thống *(tiêu chí thiết kế & an toàn)*
- **Kiến trúc:** Next.js 16.5.1 (App Router, Turbopack), TypeScript, Prisma 7, PostgreSQL, Auth.js v5, lưu trữ R2/S3 (hỗ trợ local storage khi test), triển khai hướng tới Cloudflare Workers / OpenNext.
- **Cấu hình định vị tập trung:** `project.config.json` là nguồn duy nhất cho tên đề tài, khẩu hiệu, mô tả và đối tượng.
- **An toàn trẻ em:** Tắt chat 1–1 mặc định, khuyến khích dùng biệt danh, chỉ lưu thời điểm đồng ý điều khoản và cam kết phụ huynh/giáo viên (`terms_accepted_at`, `parental_consent_confirmed_at`), trang `/terms` và `/privacy` (ghi rõ cần nhà trường/luật sư rà soát), nút **Báo cáo nội dung** (`/admin/reports`).
- **Tài liệu & i18n:** Giao diện chính là tiếng Việt; **i18n VI/EN mới hoàn thiện một phần** (thanh điều hướng, trang chủ, nhãn cơ bản), chưa dịch toàn bộ các trang quản trị/biểu mẫu chi tiết.
- **Công cụ Hóa học THCS:** Bảng tuần hoàn 118 nguyên tố (dữ liệu tham chiếu), tính khối lượng mol, cân bằng phương trình, tra cứu công thức, đổi nồng độ.

## 5. Chế tạo và các giai đoạn nâng cấp *(tiêu chí triển khai)*
- Đã hoàn thiện các giai đoạn nền tảng trước đó (tới giai đoạn 27 trong lịch sử phát triển repo) và **giai đoạn nâng cấp THCS** trên nhánh `feature/thcs-upgrade`:
  - Lọc lớp 6–9, ẩn hoàn tác được (`is_public`) cho danh mục/tài liệu ngoài phạm vi THCS (không xóa dữ liệu).
  - Thẻ ảnh minh họa **Hướng dẫn sử dụng website** đặt nổi bật ngay đầu trang chủ (`public/images/user-guide-banner.svg`).
  - Tính năng tắt chat 1–1, điều khoản/quyền riêng tư, báo cáo nội dung, checklist kiểm duyệt 5 mục, khai báo bản quyền, cảnh báo trùng tệp SHA-256.
  - Sửa lỗi hiển thị lượt xem/tải, sửa tiêu đề lặp/ghép ở trang `/search`, gắn cờ tài liệu mẫu (`is_sample`) và loại khỏi thống kê công bố.
  - Tìm kiếm tiếng Việt không dấu bằng hàm SQL `public.fold_vn` + GIN index.
  - Kho rate limit tùy chọn trên PostgreSQL (`RATE_LIMIT_STORE=postgres`).
- **Lưu ý dữ liệu & kiểm định an toàn:** Chưa chạy migration mới lên Neon/production; chưa công bố tuyên bố "đã bảo đảm tuyệt đối an toàn, có nguồn gốc" vì cần giáo viên kiểm duyệt thật và rà soát pháp lý.

## 6. Thử nghiệm và kết quả *(tiêu chí kiểm chứng)*
- **Unit tests & Lint & Build (chạy thật):** Xem `docs/evidence/test-summary-20261219.md` — `npm run lint` đạt, `npm run test:unit` đạt **32/32** (chưa bao gồm `tests/search-normalize.test.ts` trong lần snapshot `test-summary-20261219.md` trước NV7; sau NV7 đã chạy đạt 32/32), `npm run build` đạt.
- **Đánh giá tìm kiếm (mô phỏng logic token, chưa chạy PostgreSQL thật):** Xem `docs/evidence/search-eval-20261219.md` — trước `16/33 (48.5%)`, sau `31/33 (93.9%)`, tài liệu `PENDING` lọt kết quả `0`. Số liệu trên PostgreSQL thật: **`[CẦN SỐ LIỆU THẬT]`**.
- **E2E Playwright:** Đã viết bộ kịch bản trong `e2e/critical-flows.spec.ts` và `e2e/thcs-security-and-moderation.spec.ts`, nhưng **chưa chạy được** do máy hiện chưa cài PostgreSQL local (`psql`/Docker) và `chromium_headless_shell-1259`. Kết quả E2E: **`[CẦN SỐ LIỆU THẬT]`**.
- **Hiệu năng tải & Sao lưu/khôi phục:** Đã chuẩn bị `scripts/load-test.k6.js` và `docs/RUNBOOK_PHUC_HOI.md`, nhưng chưa chạy thực tế: **`[CẦN SỐ LIỆU THẬT]`**.
- **Thí điểm lớp học & khảo sát SUS rút gọn:** Đã chuẩn bị bộ công cụ tại `docs/pilot/`; chưa có học sinh/giáo viên thật dùng thử: **`[CẦN SỐ LIỆU THẬT]`**.

## 7. Giới hạn hiện tại *(tiêu chí trung thực & đánh giá)*
1. Chưa có PostgreSQL local trên máy phát triển để chạy E2E, diễn tập backup/restore và đánh giá tìm kiếm trực tiếp trên DB.
2. Rate limit mặc định còn lưu in-memory trong một process; cần bật `RATE_LIMIT_STORE=postgres` khi chạy nhiều instance serverless.
3. CSP vẫn dùng `'unsafe-inline'` do App Router chưa bật nonce.
4. i18n tiếng Anh mới phủ một phần giao diện.
5. Chưa có dữ liệu thí điểm và khảo sát người dùng thật; điều khoản/quyền riêng tư cần nhà trường và luật sư rà soát.
6. Danh sách thực tế tài liệu lớp 10+ và tài liệu mẫu trên DB production chưa truy vấn (`[CẦN SỐ LIỆU THẬT]`).

## 8. Hướng phát triển
- Hoàn tất cài PostgreSQL local, chạy đủ E2E, diễn tập backup/restore và đo tải cục bộ.
- Thực hiện thí điểm 2–4 tuần với 1–2 lớp THCS và giáo viên Hóa sau khi được nhà trường phê duyệt.
- Hoàn thiện i18n VI/EN toàn bộ trang, cân nhắc bật CSP nonce và mở rộng tìm kiếm gợi ý từ khóa.
