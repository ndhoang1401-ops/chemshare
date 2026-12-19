# Nhật ký quyết định

Các quyết định dưới đây chỉ ghi nhận phạm vi và ràng buộc được nêu trong yêu
cầu nâng cấp. Các quyết định sản phẩm cần khảo sát hoặc xác minh sẽ được đánh
dấu rõ, không xem là kết quả nghiên cứu.

## 2026-12-19 — Phạm vi nâng cấp THCS

- Định vị mục tiêu của đợt nâng cấp là học sinh THCS lớp 6–9, trọng tâm Hóa
  học lớp 8–9, cùng giáo viên THCS.
- Không xóa tài liệu ngoài phạm vi; nếu cần ẩn thì dùng trạng thái/bộ lọc có
  thể hoàn tác và lưu danh sách những mục đã ẩn.
- Chuyên mục cụ thể theo chương trình THCS cần được kiểm tra với chương trình
  và giáo viên trước khi coi là danh mục chính thức.
- Đây là quyết định phạm vi theo yêu cầu của chủ dự án, chưa phải kết quả
  khảo sát người dùng.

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
