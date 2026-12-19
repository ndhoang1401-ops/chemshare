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
- Việc đã làm: Đọc yêu cầu nâng cấp; kiểm tra trạng thái Git và lịch sử commit;
  tạo nhánh `feature/thcs-upgrade`. Worktree đã có các thay đổi chuẩn hóa dữ
  liệu Hóa học từ trước khi bắt đầu nhiệm vụ này; các thay đổi đó chưa được
  đưa vào commit của nhiệm vụ. Chạy `npm run lint`, `npm run test:unit` và
  `npm run build` trên Windows, Node.js/npm trong môi trường dự án.
- Kết quả: Nhánh `feature/thcs-upgrade` đã được tạo. Lint và build thoát mã 0;
  unit tests: 24 pass, 0 fail, 0 skipped. Build Next.js 16.5.1 hoàn tất.
  Đây là baseline local, không phải xác minh production.
- Lỗi/vướng mắc: Chưa có.
- Quyết định tiếp theo: Bắt đầu nhiệm vụ P0 tiếp theo sau khi commit riêng
  baseline; không đưa các thay đổi Hóa học có sẵn vào commit này.
- Tệp bằng chứng: `docs/evidence/baseline-20261219.txt`; commit cơ sở tại thời
  điểm chạy baseline: `9d9edf3`.
