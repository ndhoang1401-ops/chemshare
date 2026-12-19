# Kế hoạch thí điểm với học sinh và giáo viên THCS (CẦN NHÀ TRƯỜNG DUYỆT)

- **Mục tiêu:** Đánh giá khả năng sử dụng, tính hữu ích và hiệu quả quy trình kiểm duyệt của nền tảng Nguyên Tố trong môi trường THCS thật.
- **Đối tượng dự kiến:** 1–2 lớp học sinh THCS (ưu tiên lớp 8–9) và 2–3 giáo viên KHTN/Hóa học. *(Quy mô cụ thể do nhà trường phê duyệt.)*
- **Thời lượng:** 2–4 tuần.
- **Quy trình:**
  1. Xin phép Ban Giám hiệu và phát `MAU_PHIEU_DONG_Y_PHU_HUYNH.md` trước khi bắt đầu.
  2. Hướng dẫn học sinh/giáo viên tạo tài khoản (dùng biệt danh) và mở file hướng dẫn sử dụng ở đầu trang chủ.
  3. Giao 5 nhiệm vụ thao tác (`NHIEM_VU_THAO_TAC_CHO_HOC_SINH.md`) và ghi lại thời gian hoàn thành + tỉ lệ thành công.
  4. Giáo viên duyệt thật các tài liệu gửi lên bằng `docs/KIEM_DUYET_CHECKLIST.md`.
  5. Cuối đợt, phát `PHIEU_KHAO_SAT_SUS_THCS.md` và chạy `scripts/export-pilot-metrics.mjs --exclude-sample` để xuất số liệu thật.
- **Chỉ số cần thu thập:** Tỉ lệ hoàn thành 5 nhiệm vụ, thời gian TB mỗi nhiệm vụ, số tài liệu gửi/duyệt/từ chối, thời gian duyệt TB, số báo cáo nội dung, điểm SUS rút gọn TB. *(Hiện tất cả là `[CẦN SỐ LIỆU THẬT]`.)*
- **Rủi ro & giảm thiểu:**
  - Học sinh đăng tài liệu có bản quyền hoặc thí nghiệm không an toàn → chặn bằng checklist 5 mục bắt buộc trước khi công khai.
  - Lộ thông tin cá nhân → khuyến khích dùng biệt danh, không hiển thị email công khai, tắt chat 1–1.
  - Mất mạng khi demo → chuẩn bị video quay màn hình dự phòng và PDF tài liệu mẫu.
