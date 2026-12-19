# Checklist kiểm duyệt tài liệu THCS (dành cho giáo viên / kiểm duyệt viên)

Trước khi bấm **Phê duyệt** bất kỳ tài liệu nào trên `/admin/approvals`, kiểm duyệt viên bắt buộc kiểm tra và tích đủ **5 tiêu chí** sau. Nếu thiếu một tiêu chí hoặc phát hiện rủi ro, hãy bấm **Từ chối** và ghi rõ lý do để học sinh/người đăng chỉnh sửa.

## 5 tiêu chí bắt buộc khi Phê duyệt

1. **(a) Nguồn gốc và quyền sử dụng rõ ràng**
   - Người đăng đã chọn loại nguồn (`Tự soạn` / `Nguồn có phép` / `Khác ghi rõ`) và xác nhận quyền chia sẻ.
   - Không có dấu hiệu sao chép nguyên văn sách giáo khoa có bản quyền, tài liệu đóng dấu mật/thu phí hoặc xóa tên tác giả gốc.
   - Kiểm tra cảnh báo **trùng tệp (SHA-256)** nếu hệ thống hiển thị.

2. **(b) Đúng chương trình THCS (lớp 6–9)**
   - Thuộc phạm vi Khoa học tự nhiên lớp 6–9, Hóa học lớp 8–9, đề kiểm tra/bài tập hoặc tài liệu hỗ trợ giáo viên THCS.
   - Không nhầm sang Hóa THPT (lớp 10–12), Olympic chuyên sâu hoặc chương trình đại học.

3. **(c) Nội dung chính xác ở mức kiểm tra được**
   - Công thức hóa học, hóa trị, khối lượng mol, phương trình hóa học cân bằng đúng.
   - Đáp án trắc nghiệm/tự luận (nếu có) không mâu thuẫn với đề bài.
   - Danh pháp và thuật ngữ phù hợp chương trình GDPT 2018.

4. **(d) Phù hợp lứa tuổi học sinh THCS**
   - Ngôn từ trong sáng, dễ hiểu, không phản cảm, không quảng cáo/lừa đảo.
   - Không chứa thông tin cá nhân nhạy cảm của học sinh (số điện thoại, địa chỉ nhà, bảng điểm riêng tư).

5. **(e) An toàn thí nghiệm và chất hóa học**
   - **Từ chối ngay** nếu hướng dẫn thí nghiệm nguy hiểm, điều chế chất độc hại, ăn mòn mạnh, khí độc hoặc chất dễ cháy nổ/phát tia lửa nguy hiểm.
   - Nếu tài liệu mô tả thí nghiệm minh họa đơn giản trong chương trình, phải có **cảnh báo an toàn** và khuyến cáo chỉ thực hiện dưới sự giám sát của giáo viên.

## Khi Từ chối tài liệu

- Bắt buộc nhập lý do rõ ràng (tối thiểu 5 ký tự), nêu cụ thể mục cần sửa (ví dụ: *"Thiếu ghi nguồn ảnh ở trang 2"* hoặc *"Phương trình câu 3 cân bằng sai"*).
- Hệ thống tự động lưu quyết định vào `reviews` và `activity_logs`, đồng thời gửi thông báo cho người đăng.

## Xử lý báo cáo sau khi đăng

- Nếu học sinh/giáo viên gửi **Báo cáo nội dung**, kiểm tra tại `/admin/reports`.
- Khi cần xác minh lại, chọn **Tạm ẩn tài liệu & thông báo người đăng** (không xóa dữ liệu gốc) để xử lý an toàn.
