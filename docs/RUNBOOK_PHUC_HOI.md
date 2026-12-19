# Runbook sao lưu và khôi phục PostgreSQL

> **Nguyên tắc an toàn:** Tuyệt đối chỉ diễn tập khôi phục trên PostgreSQL **local** có tên chứa `test` hoặc `e2e`. Không chạy lệnh `pg_restore --clean` hoặc xóa bảng lên Neon/production.

## 1. Sao lưu bằng `scripts/backup-postgres.mjs`

Script có sẵn kiểm tra tốt:
- Từ chối chạy nếu thư mục sao lưu nằm trong repo Git (`CHEMSHARE_BACKUP_DIR` mặc định ở `~/.chemshare/backups`).
- Gọi `pg_dump --format=custom --no-owner --no-acl` và truyền mật khẩu qua biến môi trường `PGPASSWORD` (không lộ trên dòng lệnh).
- Kiểm tra file backup > 0 byte; tự xóa file hỏng nếu thất bại.

Lệnh chạy trên Windows PowerShell (DB test local):
```powershell
cd "C:\Users\DoanHoang\newbie code\chemshare"
$env:DIRECT_URL="postgresql://postgres:<MAT_KHAU_LOCAL>@localhost:5432/chemshare_e2e"
npm run backup:db
```

## 2. Khôi phục sang một database rỗng khác để kiểm tra

```powershell
# 1. Tạo DB rỗng riêng
psql -U postgres -h localhost -c "CREATE DATABASE chemshare_restore_test;"

# 2. Khôi phục file .dump vừa tạo
pg_restore -U postgres -h localhost -d chemshare_restore_test --no-owner --no-acl "<DUONG_DAN_FILE.dump>"

# 3. Kiểm tra số bảng và số bản ghi chính
psql -U postgres -h localhost -d chemshare_restore_test -c "\dt" -c "SELECT 'users' AS tbl, COUNT(*) FROM users UNION ALL SELECT 'categories', COUNT(*) FROM categories UNION ALL SELECT 'documents', COUNT(*) FROM documents;"

# 4. Kiểm tra health endpoint khi app trỏ tới DB vừa khôi phục
$env:DATABASE_URL="postgresql://postgres:<MAT_KHAU_LOCAL>@localhost:5432/chemshare_restore_test"
$env:DIRECT_URL=$env:DATABASE_URL
npm run health:check
```

## 3. Khôi phục khi có sự cố thật (do quản trị viên thực hiện)

1. Bật chế độ bảo trì / ngừng ghi mới.
2. Xác định bản backup hợp lệ gần nhất và kích thước file > 0 byte.
3. Khôi phục vào **một database mới tách biệt** trước (không ghi đè thẳng lên DB lỗi).
4. Đối chiếu số bản ghi các bảng `users`, `documents`, `reviews`, `activity_logs`, `content_reports`.
5. Kiểm tra `/api/health`, đăng nhập, tìm kiếm tài liệu đã duyệt và tải thử 1 file PDF.
6. Khi đã xác nhận ổn định mới chuyển biến môi trường `DATABASE_URL` / `DIRECT_URL` sang DB mới và giữ DB cũ thêm ít nhất 7 ngày để đối chiếu.
