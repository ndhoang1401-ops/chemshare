# Nhật ký nghiên cứu và triển khai

Nhật ký chỉ ghi các hoạt động thực sự thực hiện từ ngày bắt đầu; không bổ
sung ngược các hoạt động trước đó.

## Mẫu bản ghi

- Ngày giờ:
- Người thực hiện:
- Mục tiêu:
- Việc đã làm:
- Kết quả:
- Lỗi/vướng mắc:
- Quyết định tiếp theo:
- Tệp bằng chứng:

## Bản ghi

- Ngày giờ: 2026-12-19
- Người thực hiện: Người phát triển dự án
- Mục tiêu: Khởi tạo công việc nâng cấp định vị THCS theo yêu cầu mới.
- Việc đã làm: Kiểm tra trạng thái Git, nhánh và commit; xác nhận nhánh
  `feature/thcs-upgrade` đã tồn tại. Worktree ban đầu có thay đổi chưa commit ở
  nhiều tệp, bao gồm các chỉnh sửa THCS và migration; giữ nguyên, không đưa các
  thay đổi đó vào commit khởi tạo. Chạy lint, unit test và build trên local.
- Kết quả: Lint thành công; `npm run test:unit` đạt 25/25; build Next.js
 16.5.1 đã được chạy, kết quả cuối cần ghi sau khi hoàn tất. Bằng chứng baseline
  lưu tại `docs/evidence/baseline-20261219.txt`.
- Lỗi/vướng mắc: Lần lint đầu tiên phát hiện lỗi cú pháp dấu phẩy cuối trong
  `src/app/api/admin/categories/[id]/route.ts`; đã sửa tối thiểu và lint chạy lại
  thành công. Không thực hiện thao tác nào với cơ sở dữ liệu.
- Quyết định tiếp theo: Các thay đổi đã có sẵn trong worktree không được tự ý
  commit chung; thực hiện tiếp các nhiệm vụ theo ưu tiên và tách commit theo
  phạm vi khi có thể xác định quyền sở hữu thay đổi.
- Tệp bằng chứng: `docs/evidence/baseline-20261219.txt`; commit lúc bắt đầu
  phiên: `be30564180780b7e07f56a893bcbc5a49b6219a6`.

- Ngày giờ: 2026-12-19 19:50 +07:00
- Người thực hiện: Agent (cùng chủ dự án)
- Mục tiêu: Hoàn tất Nhiệm vụ 2 (định vị THCS, bố cục hero trang chủ có thẻ ảnh hướng dẫn sử dụng bấm mở trực tiếp).
- Việc đã làm: Kiểm tra các thay đổi định vị THCS đã có trên worktree (`project.config.json`, `is_public` cho danh mục/tài liệu, lọc lớp 6–9, chuyên đề THCS, migration `20261219151200_thcs_content_visibility` chưa áp lên DB). Thiết kế ảnh minh họa `public/images/user-guide-banner.svg`, nâng cấp bố cục hero trang chủ thành 2 cột với thẻ hướng dẫn sử dụng có hình minh họa bấm mở PDF ngay đầu trang, và thêm nút "Hướng dẫn" trên thanh điều hướng desktop.
- Kết quả: Chờ xác nhận lint/unit/build sau chỉnh sửa cuối của Nhiệm vụ 2. Migration chưa áp lên PostgreSQL do máy chưa cài `psql`/Docker; chưa thao tác Neon/production.
- Lỗi/vướng mắc: `generate:legal-pdf` và `generate:user-guide-pdf` báo thiếu `chromium_headless_shell-1259` trong cache Playwright local (máy có bản 1248/1255). Chưa cập nhật lại file PDF nhị phân trong `public/`.
- Quyết định tiếp theo: Commit Nhiệm vụ 2 sau khi lint/unit/build đạt, sau đó chuyển ngay sang Nhiệm vụ 3 (an toàn học sinh THCS).
- Tệp bằng chứng: `docs/evidence/thcs-hidden-content.md`, `public/images/user-guide-banner.svg`.

- Ngày giờ: 2026-12-19 19:54 +07:00
- Người thực hiện: Agent (cùng chủ dự án)
- Mục tiêu: Hoàn thành Nhiệm vụ 3 (an toàn cho học sinh THCS: tắt chat 1–1 mặc định, hồ sơ tối thiểu, đồng ý phụ huynh/điều khoản, trang `/terms` và `/privacy`, báo cáo nội dung).
- Việc đã làm: Tạo `src/lib/features.ts` với `CHAT_ENABLED` mặc định tắt; chặn 4 API `/api/messages/**` và `/messages`, ẩn menu/nút chat. Cập nhật đăng ký cho phép biệt danh và bắt buộc tích đồng ý điều khoản + phụ huynh/giáo viên (lưu timestamp `terms_accepted_at`, `parental_consent_confirmed_at`). Viết trang `/terms`, `/privacy` và gắn ở footer/form đăng ký. Thêm model `ContentReport`, migration `20261219160000_thcs_safety_and_reports` (chưa áp DB), nút báo cáo trên trang tài liệu và trang xử lý `/admin/reports`.
- Kết quả: Chờ kiểm chứng lint, unit test (thêm `safety-features.test.ts`), và `next build` sau khi chạy `prisma generate`.
- Lỗi/vướng mắc: Migration chưa áp lên PostgreSQL do chưa có DB local test/e2e.
- Quyết định tiếp theo: Commit Nhiệm vụ 3, chuyển sang Nhiệm vụ 4 (checklist kiểm duyệt, bản quyền, phát hiện trùng lặp bằng SHA-256).
- Tệp bằng chứng: `docs/DECISIONS.md`, `prisma/migrations/20261219160000_thcs_safety_and_reports/migration.sql`.
