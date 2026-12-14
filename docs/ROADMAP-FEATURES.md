# Lộ trình tính năng Nguyên Tố

## Đã triển khai trong đợt này

- Quiz trắc nghiệm cho tài liệu đã duyệt; tác giả tài liệu có thể soạn câu hỏi, 2–6 lựa chọn, đáp án đúng và lời giải. Kết quả được chấm ở server và lưu attempt.
- Gợi ý tài liệu theo chuyên mục, lớp, từ khóa và lịch sử tải của thành viên; giao diện hiện lý do gợi ý.
- Điểm thưởng: +20 khi tài liệu được duyệt; +10 một lần cho từng tài liệu khi đạt ít nhất 10 lượt tải từ thành viên khác. Bảng sổ cái có unique key để không cộng lặp.
- Huy hiệu theo mốc đóng góp; hồ sơ riêng và hồ sơ công khai hiển thị điểm/huy hiệu. Có lịch sử điểm và quiz gần đây ở hồ sơ riêng.
- Web app có manifest + service worker cơ bản, trang ngoại tuyến và cache chỉ cho static assets. Không cache HTML, API, file ký hoặc trang riêng tư.

## Nguyên tắc tiếp tục

1. Kiểm duyệt nội dung quiz trước khi mở rộng tạo câu hỏi bởi thành viên khác; hiện tác giả tài liệu có quyền quản lý quiz của chính họ và câu hỏi công khai ngay.
2. Thêm công cụ báo cáo/sửa câu sai, versioning và audit trail cho nội dung quiz; có thể cân nhắc workflow moderator.
3. Nâng gợi ý từ rule-based lên event-based/collaborative ranking sau khi tích lũy đủ lượt xem, tải và quiz; cho phép giải thích, tắt cá nhân hóa và không dùng dữ liệu nhạy cảm.
4. Chống gian lận điểm: hiện đếm lượt tải đã đăng nhập của người khác, không thưởng lượt tự tải. Trước khi triển khai có thưởng có giá trị quy đổi, thêm giới hạn theo người tải/ngày và kiểm soát tài khoản phối hợp.
5. Web app/PWA là bước đầu cho trải nghiệm mobile. Native iOS/Android vẫn là dự án riêng: chọn React Native/Expo sau khi xác thực nhu cầu, tái sử dụng REST API, bổ sung push notification, deep links, quy trình phát hành store và chính sách dữ liệu. Không cất PDF riêng tư/offline khi chưa có mã hóa và luồng xóa dữ liệu thiết bị.

## Ranh giới hiện tại

- PWA service worker chỉ cung cấp trang ngoại tuyến và cache static bundle; chưa bật cài đặt offline tài liệu, thông báo đẩy, hay đồng bộ nền.
- Hệ thống gợi ý hiện là content-based, không phải mô hình AI/ML và không gửi dữ liệu ra dịch vụ bên ngoài.
- Quiz hiện do tác giả tài liệu soạn, không tự sinh AI; nội dung phải được rà soát trước khi đăng.
