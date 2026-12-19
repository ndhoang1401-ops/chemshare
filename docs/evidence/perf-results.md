# Kết quả đo hiệu năng (tải đồng thời)

Ngày tạo: 2026-12-19

## Trạng thái

- Đã viết kịch bản tải tại `scripts/load-test.k6.js` cho 3 trang: trang chủ (`/`), tìm kiếm (`/search?q=hoa+hoc+8`), và chi tiết tài liệu (`/documents/<slug>`).
- **Chưa chạy thực tế** vì máy hiện thiếu `k6`/`autocannon` và PostgreSQL local (`psql`/Docker): **[CẦN SỐ LIỆU THẬT]**.
- **Lưu ý quan trọng:** Số liệu đo trên máy local **không đại diện** cho hiệu năng production (Cloudflare Workers / Neon / mạng thực tế).

## Cách chạy trên local Windows

1. Cài `k6` (ví dụ `winget install k6.k6`) hoặc `npm i -g autocannon`.
2. Khởi chạy app trỏ tới PostgreSQL local test/e2e tại `http://127.0.0.1:3100`.
3. Chạy:
   ```powershell
   k6 run -e BASE_URL=http://127.0.0.1:3100 -e DOC_SLUG=<slug-tai-lieu-test> scripts/load-test.k6.js
   ```
   Hoặc dùng `autocannon` ở mức 10 / 50 / 100 kết nối đồng thời:
   ```powershell
   autocannon -c 10 -d 15 http://127.0.0.1:3100/
   autocannon -c 50 -d 15 http://127.0.0.1:3100/search?q=hoa+hoc+8
   autocannon -c 100 -d 15 http://127.0.0.1:3100/
   ```

## Bảng kết quả (chờ chạy thật)

| Mức đồng thời | Endpoint | p50 (ms) | p95 (ms) | Tỉ lệ lỗi |
|---:|---|---:|---:|---:|
| 10 VU | `/` | [CẦN SỐ LIỆU THẬT] | [CẦN SỐ LIỆU THẬT] | [CẦN SỐ LIỆU THẬT] |
| 10 VU | `/search?q=hoa+hoc+8` | [CẦN SỐ LIỆU THẬT] | [CẦN SỐ LIỆU THẬT] | [CẦN SỐ LIỆU THẬT] |
| 50 VU | `/` | [CẦN SỐ LIỆU THẬT] | [CẦN SỐ LIỆU THẬT] | [CẦN SỐ LIỆU THẬT] |
| 50 VU | `/search?q=hoa+hoc+8` | [CẦN SỐ LIỆU THẬT] | [CẦN SỐ LIỆU THẬT] | [CẦN SỐ LIỆU THẬT] |
| 100 VU | `/` | [CẦN SỐ LIỆU THẬT] | [CẦN SỐ LIỆU THẬT] | [CẦN SỐ LIỆU THẬT] |
| 100 VU | `/documents/<slug>` | [CẦN SỐ LIỆU THẬT] | [CẦN SỐ LIỆU THẬT] | [CẦN SỐ LIỆU THẬT] |
