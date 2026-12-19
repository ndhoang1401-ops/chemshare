# So sánh giải pháp và điểm mới

> Chỉ so sánh trên các tiêu chí kỹ thuật có thể kiểm chứng được; không đánh giá cảm tính. Các cột `[GIẢI PHÁP KHÁC]` dùng ví dụ phổ biến để học sinh tự đối chiếu hoặc thay thế bằng khảo sát thực tế.

| Tiêu chí kiểm chứng | Nguyên Tố (nhánh `feature/thcs-upgrade`) | Google Drive (thư mục chia sẻ) | Nhóm Zalo / Facebook |
|---|---|---|---|
| Lọc chuyên biệt lớp 6–9 & chủ đề KHTN/Hóa 8–9 | Có (cơ sở dữ liệu + bộ lọc trang `/search`) | Không có sẵn (phải đặt tên thư mục thủ công) | Không (tin nhắn trôi theo thời gian) |
| Bắt buộc kiểm duyệt trước khi công khai | Có (`PENDING` → checklist 5 mục mới `APPROVED`) | Không có quy trình checklist chuyên môn tích hợp | Không (bài đăng hiển thị ngay hoặc chỉ duyệt thô) |
| Khai báo nguồn gốc & cam kết bản quyền theo từng file | Có (`source_type`, `source_detail`, `copyright_confirmed_at`) | Không bắt buộc | Không |
| Cảnh báo trùng nội dung tệp bằng mã băm SHA-256 | Có (hiển thị cho Kiểm duyệt viên) | Không hiển thị đối chiếu kiểm duyệt | Không |
| Tìm kiếm tiếng Việt không dấu (thiết kế DB) | Có (`public.fold_vn` + GIN index; chờ đo DB thật) | Có | Hạn chế theo tìm tin nhắn |
| Kiểm tra định dạng thật bằng magic bytes | Có (`file-type` PDF/DOCX/PPTX) | Có quét riêng của nền tảng | Hạn chế |
| Tắt nhắn tin 1–1 mặc định để bảo vệ học sinh THCS | Có (`CHAT_ENABLED=false`) | Không áp dụng | Không (bản chất là ứng dụng chat/MXH) |
| Công cụ Hóa học tích hợp (bảng tuần hoàn, cân bằng PT...) | Có (5 công cụ tại `/tools`) | Không | Không |
| Nút báo cáo nội dung + nhật ký xử lý | Có (`/admin/reports`, `activity_logs`) | Báo cáo chung của nền tảng | Báo cáo chung của nền tảng |

## 1–2 điểm mới có thể bảo vệ được
1. **Quy trình kiểm duyệt học đường an toàn 3 lớp dành riêng cho THCS:** (1) khai báo nguồn/bản quyền khi gửi, (2) cảnh báo trùng lặp bằng SHA-256 + checklist bắt buộc 5 tiêu chí (gồm an toàn thí nghiệm) ép kiểm tra ở server trước khi công khai, và (3) tắt chat 1–1 mặc định kèm nút báo cáo nội dung sau khi đăng.
2. **Kết hợp thư viện có kiểm duyệt và bộ công cụ Hóa học THCS trong một giao diện thống nhất**, giúp học sinh vừa tìm tài liệu bằng tiếng Việt không dấu vừa tự kiểm tra khối lượng mol/cân bằng phương trình ngay trên cùng nền tảng.

## Phân chia phạm vi (đóng băng tính năng mới trước khi thi)
- **Lõi dự thi (đã hoàn thiện mã nguồn):** Xác thực & phân quyền 3 vai trò, tải lên kiểm tra magic bytes + SHA-256, kiểm duyệt 5 mục, tìm kiếm không dấu, báo cáo nội dung, tắt chat mặc định, trang điều khoản/quyền riêng tư, 5 công cụ Hóa học THCS, thẻ ảnh hướng dẫn sử dụng ở đầu trang chủ.
- **Mở rộng chưa kiểm chứng / cần hoàn thiện sau:** i18n EN toàn trang, CSP nonce, kho rate limit Postgres bật trên production, thống kê nâng cao sau thí điểm.
