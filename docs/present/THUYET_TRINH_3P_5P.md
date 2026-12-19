# Kịch bản thuyết trình (3 phút & 5 phút) + Kịch bản Demo

## Bản 3 phút (nhanh, súc tích)
- **0:00–0:35 (Vấn đề):** Nêu khó khăn thật của học sinh THCS khi tìm tài liệu KHTN/Hóa 8–9 trên mạng xã hội/Drive: rời rạc, khó tìm không dấu, không rõ nguồn/bản quyền, không có duyệt an toàn thí nghiệm và rủi ro nhắn tin lạ.
- **0:35–1:25 (Giải pháp):** Giới thiệu **Nguyên Tố** chỉ dành cho THCS (lớp 6–9). Nêu 3 lớp bảo vệ: (1) khai báo nguồn + magic bytes + cảnh báo trùng SHA-256, (2) checklist 5 mục bắt buộc trước khi duyệt, (3) tắt chat 1–1 mặc định, biệt danh, nút báo cáo nội dung.
- **1:25–2:20 (Demo nhanh):** Trang chủ (thẻ hướng dẫn sử dụng đầu trang) → tìm không dấu `axit bazo` → công cụ cân bằng phương trình → form đăng tải có cam kết bản quyền → màn hình duyệt 5 tiêu chí.
- **2:20–3:00 (Bằng chứng & Trung thực hạn chế):** Nêu rõ kết quả hiện có (lint, 32/32 unit test, mô phỏng tìm kiếm 16/33 → 31/33, 0 tài liệu chờ duyệt lọt) và thành thật nêu các phần đang chờ đo thật (E2E trên Postgres local, thí điểm lớp học thật).

## Bản 5 phút (đầy đủ hơn)
- Bổ sung 1 phút trình bày sơ đồ kiến trúc (Next.js 16, PostgreSQL, Auth.js, R2/S3), so sánh với Google Drive/Zalo, và 1 phút trình bày kế hoạch thí điểm 2–4 tuần với phụ huynh/nhà trường.

## Kịch bản Demo trực tiếp & Dự phòng mất mạng
1. Mở trang chủ `/` → chỉ vào thẻ **ảnh minh họa Hướng dẫn sử dụng** ngay đầu trang.
2. Vào `/search` → gõ từ khóa không dấu, lọc lớp 8/9.
3. Mở `/tools/equation-balancer` → thử `Fe + O2 -> Fe3O4`.
4. Đăng nhập tài khoản thành viên → mở `/upload` (chỉ phần nguồn gốc, cam kết bản quyền, quy tắc an toàn) và chỉ menu **Tin nhắn** đã ẩn.
5. Đăng nhập Kiểm duyệt viên → mở `/admin/approvals` (chỉ checklist 5 mục và nút Phê duyệt bị khóa nếu chưa tích đủ).
6. Mở `/terms` và `/privacy` → chỉ rõ cảnh báo cần nhà trường/luật sư rà soát.

**Phương án dự phòng khi mất mạng:**
- Chuẩn bị sẵn **video quay màn hình 2–3 phút** (lưu offline trên USB/máy tính).
- Chuẩn bị ảnh chụp màn hình từng bước (trang chủ, tìm kiếm, upload, checklist duyệt, báo cáo nội dung) và file PDF hướng dẫn `public/huong-dan-su-dung-nguyen-to.pdf`.
- Nếu cần demo offline hoàn toàn, chạy app local trỏ vào PostgreSQL local test/e2e đã seed sẵn dữ liệu tổng hợp.
