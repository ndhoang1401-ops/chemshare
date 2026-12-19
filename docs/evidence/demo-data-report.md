# Báo cáo lỗi hiển thị và dữ liệu mẫu ("Quản trị viên Demo")

Ngày kiểm tra: 2026-12-19

## 1. Nguyên nhân và cách sửa lỗi hiển thị

### Lượt xem / lượt tải chưa cập nhật hoặc hiển thị thiếu nhãn
- **Trang chi tiết tài liệu (`src/app/(public)/documents/[slug]/page.tsx`)**:
  - Trước đây: hàm `prisma.document.update({ data: { viewCount: { increment: 1 } } })` chạy song song rồi bị bỏ qua kết quả (`void viewCountUpdate`), nên giao diện vẫn hiển thị giá trị `viewCount` cũ trước khi tăng (dễ thấy `0` ở lần mở đầu). Hai số `viewCount` và `downloadCount` chỉ kèm icon, không có nhãn chữ `lượt xem` / `lượt tải`.
  - Đã sửa: dùng trực tiếp `viewCountUpdate?.viewCount ?? document.viewCount` và hiển thị rõ nhãn `lượt xem`, `lượt tải` với định dạng số `vi-VN`.
- **Cache sau khi tải (`src/app/api/documents/[id]/download/route.ts`)**:
  - Trước đây: tăng `downloadCount` trong DB nhưng không vô hiệu hóa cache tag `documents`/`search`, khiến trang chủ và trang tìm kiếm giữ số liệu cũ tới 60 giây.
  - Đã sửa: gọi `revalidateTag("documents", "max")` và `revalidateTag("search", "max")` sau mỗi lượt tải.

### Tiêu đề bị lặp hoặc ghép song ngữ
- **`src/app/(public)/search/page.tsx`**:
  - Trước đây: `metadata.title` ghép song ngữ `"Tìm tài liệu Hóa học THCS | Lower secondary chemistry resources"` (và `layout.tsx` nối thêm `· Nguyên Tố`), đồng thời thẻ `<h1>` lặp lại nguyên tên đầy đủ của đề tài giống `<title>` trang chủ.
  - Đã sửa: rút gọn `metadata.title` thành `"Tìm tài liệu Hóa học THCS"` và `<h1>` thành `"Tìm kiếm tài liệu THCS"`.

## 2. Xử lý dữ liệu "Quản trị viên Demo" (không xóa)

- Đã thêm trường `is_sample` (`isSample Boolean @default(false)`) vào model `Document` và viết migration `prisma/migrations/20261219163000_thcs_sample_flag/migration.sql` (chưa áp lên DB thật).
- Migration tự động gắn cờ `is_sample = true` (hoàn tác được) cho tài liệu do `admin@nguyento.dev`, `kiemduyet@nguyento.dev`, `thanhvien@nguyento.dev` hoặc tài khoản có `display_name` chứa `Demo` đăng tải.
- Hiển thị nhãn **Tài liệu mẫu** trên `DocumentCard`, trang chi tiết tài liệu và `/admin/documents`; thêm bộ lọc `Thật & mẫu / Chỉ dữ liệu thật / Chỉ tài liệu mẫu` cho Admin.
- Thống kê trang chủ (`documentCount`, `downloadTotal`, `userCount`) và `/admin/stats` loại trừ tài liệu/tài khoản mẫu và ghi chú rõ trên giao diện.

## 3. Danh sách bản ghi thực tế bị gắn cờ `is_sample`

- Chưa truy vấn PostgreSQL thật (tuân thủ quy tắc không thao tác Neon/production; máy hiện chưa cài PostgreSQL local): **[CẦN SỐ LIỆU THẬT]**.
- Sau khi áp migration lên DB local test/e2e hoặc kiểm tra an toàn theo quy trình của chủ dự án, chạy truy vấn chỉ đọc để xuất danh sách ID/tiêu đề vào đây.
