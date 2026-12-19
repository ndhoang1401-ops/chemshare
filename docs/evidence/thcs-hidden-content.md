# Danh sách nội dung ngoài phạm vi THCS

## Trạng thái

- Migration `20261219151200_thcs_content_visibility` đã được viết.
- Chưa có `E2E_DATABASE_URL` trong môi trường hiện tại; migration chưa được áp
  dụng vào PostgreSQL local và tuyệt đối chưa chạy trên Neon/production.
- Vì chưa truy vấn DB local, danh sách bản ghi và số lượng tài liệu chưa thể
  xác nhận: **[CẦN SỐ LIỆU THẬT]**.

## Quy tắc ẩn có thể hoàn tác

Migration thêm `is_public` cho danh mục và tài liệu, không xóa dữ liệu. Danh
mục ngoài danh sách THCS được đặt `is_public = false`. Tài liệu có lớp 10–12
hoặc thuộc danh mục ẩn được đặt `is_public = false`. Admin có thể xem các mục
đang ẩn tại `/admin/documents?visibility=hidden`; có thể hiện lại tài liệu
thuộc danh mục công khai và lớp 6–9.

## Danh mục cũ dự kiến bị ẩn

Danh sách lấy từ cấu hình danh mục trước khi chuyển phạm vi; đây không phải
danh sách các bản ghi thực tế trong cơ sở dữ liệu:

- `hoa-10`, `hoa-11`, `hoa-12`
- `hoa-dai-cuong`, `hoa-huu-co`, `hoa-vo-co`, `hoa-phan-tich`, `hoa-ly`,
  `hoa-sinh`
- `de-thi`, `chuyen-de-olympic`

`tai-lieu-giao-vien` được giữ công khai vì vẫn thuộc đối tượng giáo viên THCS.

## Bản ghi cần bổ sung sau kiểm tra local

- Thời điểm chạy migration:
- Database local test/e2e:
- Lệnh và trạng thái migration:
- Số danh mục bị ẩn:
- Số tài liệu bị ẩn:
- Danh sách ID/tiêu đề tài liệu bị ẩn:
- Người kiểm tra:
