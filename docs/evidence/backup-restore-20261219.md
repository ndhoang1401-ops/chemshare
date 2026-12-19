# Biên bản diễn tập sao lưu và khôi phục (2026-12-19)

## Trạng thái

- Đã rà soát mã nguồn `scripts/backup-postgres.mjs` (đạt yêu cầu bảo mật: từ chối lưu trong repo, dùng `PGPASSWORD` qua env thay vì argv, kiểm tra file > 0 byte, định dạng `custom`).
- **Chưa chạy diễn tập thực tế** vì máy Windows hiện chưa cài `pg_dump` / `pg_restore` / PostgreSQL local (xem hướng dẫn cài đặt tại `docs/evidence/test-setup-windows.md`).

## Bảng kết quả (chờ chạy thật trên DB test local)

| Hạng mục | Giá trị |
|---|---|
| DB nguồn (local test) | `chemshare_e2e` |
| DB đích (local rỗng) | `chemshare_restore_test` |
| Kích thước file `.dump` | [CẦN SỐ LIỆU THẬT] |
| Thời gian `pg_dump` | [CẦN SỐ LIỆU THẬT] |
| Thời gian `pg_restore` | [CẦN SỐ LIỆU THẬT] |
| Số bản ghi khớp nguồn ↔ đích (`users`, `categories`, `documents`) | [CẦN SỐ LIỆU THẬT] |
| Kết quả `/api/health` sau khôi phục | [CẦN SỐ LIỆU THẬT] |
