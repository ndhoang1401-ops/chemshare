# Nhật ký quyết định

Các quyết định dưới đây chỉ ghi nhận phạm vi và ràng buộc được nêu trong yêu
cầu nâng cấp. Các quyết định sản phẩm cần khảo sát hoặc xác minh sẽ được đánh
dấu rõ, không xem là kết quả nghiên cứu.

## 2026-12-19 — Phạm vi nâng cấp THCS

- Định vị mục tiêu của đợt nâng cấp là học sinh THCS lớp 6–9, trọng tâm Hóa
  học lớp 8–9, cùng giáo viên THCS.
- Danh mục dự kiến: Khoa học tự nhiên, Hóa 8, Hóa 9, Đề kiểm tra, Bài tập và
  Tài liệu giáo viên. Danh mục này cần giáo viên đối chiếu chương trình trước
  khi coi là phân loại chuyên môn chính thức.
- Không xóa tài liệu ngoài phạm vi; nếu cần ẩn thì dùng trạng thái/bộ lọc có
  thể hoàn tác và lưu danh sách những mục đã ẩn.
- Chuyên mục cụ thể theo chương trình THCS cần được kiểm tra với chương trình
  và giáo viên trước khi coi là danh mục chính thức.
- Tên đề tài, khẩu hiệu, đối tượng và mô tả sản phẩm lấy duy nhất từ
  `project.config.json`; phần nội dung định vị sẽ không bị lặp lại thành một
  cấu hình riêng.
- Hướng dẫn sử dụng được đặt thành thẻ nổi bật ngay khu vực đầu trang chủ để
  học sinh nhìn thấy trước khi tìm/tải tài liệu; footer giữ liên kết dự phòng.
- Đây là quyết định phạm vi theo yêu cầu của chủ dự án, chưa phải kết quả
  khảo sát người dùng.

## 2026-12-19 — Baseline và worktree ban đầu
- Nhánh `feature/thcs-upgrade` đã tồn tại khi bắt đầu phiên này; không tạo lại.
- Worktree ban đầu có nhiều chỉnh sửa và migration chưa commit. Không thể xác
  định chắc chắn thay đổi nào thuộc phiên này, nên giữ nguyên, tránh commit
  nhầm tệp người dùng; chỉ commit thay đổi có thể tách biệt an toàn.
- Baseline đầu tiên lưu tại `docs/evidence/baseline-20261219.txt`. Lần lint đầu
  tìm thấy lỗi cú pháp trong endpoint quản trị danh mục; đã bỏ dấu phẩy cuối,
  sau đó lint đạt. Không chạy lệnh cơ sở dữ liệu và không kết nối Neon.
- Unit test xác nhận 25 pass, 0 fail, 0 skipped; kết quả build cuối được bổ
  sung sau khi lệnh build chạy xong.

## 2026-12-19 — Môi trường và bằng chứng

- Không chạy migration, seed, backup hoặc thao tác dữ liệu trên Neon hay
  production. Chỉ dùng PostgreSQL local có tên chứa `test` hoặc `e2e`.
- Không ghi số liệu người dùng, khảo sát, hiệu năng hay kết quả kiểm thử khi
  chưa có đầu ra thật; mục chưa đo được phải ghi `[CẦN SỐ LIỆU THẬT]`.
- Không ghi secrets hoặc connection string vào tài liệu, log hay commit.

## 2026-12-19 — Tài liệu báo cáo

- Không sửa đè hai báo cáo IIIa/IIIb gốc.
- Chỉ tạo bản báo cáo mới ở giai đoạn tài liệu; nội dung kết quả phải truy
  được về bằng chứng đã lưu trong `docs/evidence/`.
