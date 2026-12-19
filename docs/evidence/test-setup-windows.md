# Hướng dẫn cài đặt môi trường kiểm thử trên Windows

Đường dẫn dự án: `C:\Users\DoanHoang\newbie code\chemshare`

Kết quả kiểm tra máy ngày **2026-12-19**:
- **Đã có:** `node` (`v26.12.1`), `npm`, cache Chromium Playwright (`chromium-1248`, `chromium-1255` tại `%LOCALAPPDATA%\ms-playwright`).
- **Còn thiếu:** `psql`, `pg_dump`, `pg_restore` (PostgreSQL local), `docker`, và `chromium_headless_shell-1259` (cho phiên bản Playwright hiện tại).

## 1. Cài PostgreSQL local (chứa `psql`, `pg_dump`, `pg_restore`)

1. Tải bộ cài **PostgreSQL 16/17 cho Windows** từ trang chính thức: https://www.postgresql.org/download/windows/
2. Trong quá trình cài, chọn **PostgreSQL Server** và **Command Line Tools**.
3. Đặt mật khẩu user `postgres` (ví dụ chỉ dùng trên máy cá nhân; **không ghi mật khẩu vào git**).
4. Thêm thư mục `bin` vào `PATH` (thường là `C:\Program Files\PostgreSQL\17\bin` hoặc bản `16\bin`).
5. Mở PowerShell mới và kiểm tra:
   ```powershell
   psql --version
   pg_dump --version
   pg_restore --version
   ```

## 2. Tạo database local riêng cho kiểm thử (tuyệt đối không dùng Neon)

```powershell
psql -U postgres -h localhost -c "CREATE DATABASE chemshare_e2e;"
psql -U postgres -h localhost -c "CREATE DATABASE chemshare_restore_test;"
```

## 3. Áp migration lên DB test local

```powershell
cd "C:\Users\DoanHoang\newbie code\chemshare"
$env:DATABASE_URL="postgresql://postgres:<MAT_KHAU_LOCAL>@localhost:5432/chemshare_e2e"
$env:DIRECT_URL=$env:DATABASE_URL
npx prisma migrate deploy
```

> Lưu ý: Kiểm tra kỹ host là `localhost` và tên DB có `test` hoặc `e2e` trước khi chạy. Không bao giờ trỏ vào `neon.tech`.

## 4. Cài đúng bản Chromium cho Playwright

```powershell
cd "C:\Users\DoanHoang\newbie code\chemshare"
npx playwright install chromium
```

Sau bước này, bạn cũng có thể chạy lại 2 script xuất PDF:
```powershell
npm run generate:legal-pdf
npm run generate:user-guide-pdf
```

## 5. Chạy kiểm thử E2E và thu thập bằng chứng

```powershell
cd "C:\Users\DoanHoang\newbie code\chemshare"
$env:E2E_DATABASE_URL="postgresql://postgres:<MAT_KHAU_LOCAL>@localhost:5432/chemshare_e2e"
npm run test:e2e
node scripts/collect-evidence.mjs
```
