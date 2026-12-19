# Giải thích 1 phút từng tính năng lõi (để học sinh tự trình bày)

1. **Xác thực & phân quyền (Auth.js v5 + Argon2id):** Mật khẩu không lưu chữ rõ mà băm bằng thuật toán Argon2id. Người dùng chia 3 vai trò (`USER`, `MODERATOR`, `ADMIN`); mọi API nhạy cảm kiểm tra lại quyền ở server, không chỉ ẩn nút trên giao diện.
2. **Kiểm tra tệp tải lên (magic bytes + SHA-256):** Khi học sinh tải file, server không tin đuôi `.pdf` hay `Content-Type` mà đọc byte đầu của nội dung file bằng `file-type`. Ngoài ra server tính mã băm SHA-256 để cảnh báo kiểm duyệt viên nếu có file trùng.
3. **Phân quyền xem tài liệu chưa duyệt:** Tài liệu mới luôn là `PENDING`. Nếu người khác gõ đúng URL hoặc gọi API tải, server trả `404` (trang) hoặc `403` (API), chỉ chủ tài liệu và kiểm duyệt viên mới xem được.
4. **Tìm kiếm tiếng Việt không dấu (`fold_vn`):** Bộ tìm kiếm giữ cả chỉ mục có dấu (trọng số ×2) lẫn chỉ mục đã bỏ dấu bằng hàm SQL `public.fold_vn` thuần `translate()`, giúp học sinh gõ `de kiem tra` vẫn tìm thấy `Đề kiểm tra`, và không bao giờ trả tài liệu chờ duyệt.
5. **Kiểm duyệt 5 mục & Báo cáo nội dung:** Nút **Phê duyệt** chỉ bật khi kiểm duyệt viên tích đủ 5 tiêu chí (nguồn, đúng THCS, chính xác, phù hợp tuổi, an toàn thí nghiệm); server cũng kiểm tra lại. Sau khi đăng, ai thấy sai sót đều bấm **Báo cáo nội dung** được.
