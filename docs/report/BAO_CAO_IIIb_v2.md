# Báo cáo tóm tắt (Bản nháp IIIb v2 — không ghi đè bản gốc)

- **Tên đề tài:** Nền tảng chia sẻ tài liệu hóa học dành cho học sinh THCS (Nguyên Tố)
- **Lĩnh vực dự thi:** Phần mềm tin học (hệ thống phần mềm)
- **Ngày cập nhật:** 2026-12-19

## Tóm tắt
Nguyên Tố là nền tảng web chia sẻ tài liệu Hóa học/Khoa học tự nhiên có kiểm duyệt dành riêng cho học sinh THCS (lớp 6–9) và giáo viên THCS. Mọi tài liệu gửi lên đều yêu cầu khai báo nguồn gốc, cam kết bản quyền và đi qua checklist kiểm duyệt 5 tiêu chí bắt buộc trước khi công khai. Hệ thống ưu tiên an toàn trẻ em (tắt chat 1–1 mặc định, khuyến khích dùng biệt danh, không công khai email, có nút báo cáo nội dung), đồng thời cung cấp bộ công cụ Hóa học cơ bản (bảng tuần hoàn, cân bằng phương trình, tính khối lượng mol, tra cứu công thức, đổi nồng độ) và hướng dẫn sử dụng trực quan ngay đầu trang chủ.

## Điểm nổi bật đã hoàn thiện trong mã nguồn
1. **Định vị THCS rõ ràng và không xóa dữ liệu cũ:** Giới hạn lớp 6–9, ẩn hoàn tác được (`is_public`) cho nội dung ngoài phạm vi.
2. **Quy trình an toàn học sinh & kiểm duyệt 5 mục:** `CHAT_ENABLED=false`, xác nhận điều khoản và phụ huynh/giáo viên khi đăng ký, báo cáo nội dung (`/admin/reports`), checklist 5 mục bắt buộc khi duyệt, cảnh báo trùng tệp SHA-256.
3. **Tìm kiếm tiếng Việt không dấu tương thích Neon:** Hàm `public.fold_vn` + GIN index; đánh giá mô phỏng tăng từ `16/33` lên `31/33` truy vấn Top-1, `0` tài liệu chờ duyệt lọt kết quả (`docs/evidence/search-eval-20261219.md`). Số liệu PostgreSQL thật: `[CẦN SỐ LIỆU THẬT]`.
4. **Sửa lỗi hiển thị và tách dữ liệu mẫu:** Đồng bộ lượt xem/tải, sửa tiêu đề lặp ở `/search`, gắn cờ `is_sample` và loại khỏi thống kê công bố.

## Bằng chứng kiểm thử hiện có & còn thiếu
- **Đạt (chạy thật):** ESLint, Unit test **32/32** (sau NV7), Production build Next.js 16.5.1 (`docs/evidence/test-summary-20261219.md` lưu bản chụp trước NV7 với 31/31).
- **Chưa chạy (`[CẦN SỐ LIỆU THẬT]`):** E2E Playwright trên PostgreSQL local, tìm kiếm trên DB thật, đo tải `k6`/`autocannon`, diễn tập backup/restore, thí điểm & khảo sát SUS rút gọn với học sinh/giáo viên thật.

## Đề xuất mở rộng (chưa triển khai / chưa kiểm chứng)
- Đóng băng tính năng mới trước kỳ thi; chỉ tập trung chạy E2E thật, thí điểm thực tế, rà soát pháp lý và hoàn thiện i18n EN.
