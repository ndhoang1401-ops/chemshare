# Nội dung Poster dự thi (định dạng gợi ý A0 dọc)

## Khối 1 — Đầu trang (Header)
- **Tên đề tài:** Nền tảng chia sẻ tài liệu hóa học dành cho học sinh THCS (Nguyên Tố)
- **Lĩnh vực:** Phần mềm tin học (hệ thống phần mềm)
- **Khẩu hiệu:** Tìm, học và chia sẻ tài liệu Hóa học THCS
- **Gợi ý mã QR (góc phải trên):** Trỏ về trang chủ demo hoặc video demo quay sẵn dự phòng.

## Khối 2 — Vấn đề & Đối tượng
- Học sinh THCS (lớp 6–9, trọng tâm Hóa 8–9) tìm tài liệu qua nhiều kênh rời rạc, khó kiểm soát độ chính xác, bản quyền và an toàn thí nghiệm.
- Mục tiêu: xây thư viện tập trung, **kiểm duyệt trước khi công khai** và **an toàn cho trẻ em**.

## Khối 3 — Sơ đồ kiến trúc (1 hình chính)
```text
[Trình duyệt HS / GV]
        │  (CSP + CSRF Origin check + Rate Limit)
        ▼
[Next.js 16 + TypeScript + Auth.js v5]
   ├── Kiểm tra magic bytes + SHA-256 ──► [R2 / S3 / Local Storage]
   ├── Checklist kiểm duyệt 5 mục + Báo cáo ──► [PostgreSQL + Prisma 7]
   └── Tìm kiếm không dấu (fold_vn + GIN) ──► [Chỉ trả APPROVED & public]
```

## Khối 4 — Tính năng lõi an toàn cho THCS
- Khai báo nguồn gốc & cam kết bản quyền + cảnh báo trùng tệp SHA-256.
- Checklist 5 mục bắt buộc khi duyệt (gồm an toàn thí nghiệm).
- Tắt chat 1–1 mặc định (`CHAT_ENABLED=false`), dùng biệt danh, không lộ email.
- Thẻ hướng dẫn sử dụng có hình minh họa ngay đầu trang chủ + 5 công cụ Hóa học THCS.

## Khối 5 — Kết quả kiểm chứng (chỉ dùng số liệu thật)
- **Lint & Build:** Đạt (Next.js 16.5.1, `docs/evidence/test-summary-20261219.md`).
- **Unit test:** **32/32** đạt (sau NV7; snapshot `test-summary-20261219.md` trước NV7 ghi 31/31).
- **Mô phỏng tìm kiếm không dấu (`scripts/eval-search.mjs`):** `16/33` (48.5%) → `31/33` (93.9%), `0` tài liệu chờ duyệt lọt kết quả. *(DB PostgreSQL thật: `[CẦN SỐ LIỆU THẬT]`.)*
- **E2E Playwright / Hiệu năng / Backup-Restore / Thí điểm lớp học:** `[CẦN SỐ LIỆU THẬT]` (điền sau khi chạy thật, không dùng số giả!).

## Khối 6 — Hạn chế & Hướng phát triển
- Cần thí điểm 2–4 tuần với lớp THCS thật, rà soát pháp lý điều khoản/quyền riêng tư, chạy đủ E2E trên PostgreSQL local và bật `RATE_LIMIT_STORE=postgres` khi mở rộng.
