# Đánh giá tìm kiếm tiếng Việt có dấu / không dấu

- Ngày chạy: `2026-12-19T12:57:47.146Z`
- Lệnh: `node scripts/eval-search.mjs`
- Nguồn truy vấn: `docs/evidence/search-queries.json` (33 truy vấn tìm kiếm + 1 truy vấn kiểm tra tài liệu chờ duyệt)
- **Lưu ý trung thực:** Kết quả dưới đây là **đánh giá mô phỏng logic chuẩn hóa token** (chưa truy vấn PostgreSQL local vì máy hiện chưa cài `psql`/Docker). Số liệu trên PostgreSQL thật (`search_vector` + `fold_vn`): **[CẦN SỐ LIỆU THẬT]**.

| Phiên bản | Top-1 | Top-5 | Tài liệu PENDING lọt kết quả |
|---|---:|---:|---:|
| Trước (`simple` có dấu) | 16/33 (48.5%) | 16/33 (48.5%) | 0 |
| Sau (`simple` + `fold_vn` không dấu) | 31/33 (93.9%) | 31/33 (93.9%) | 0 |
