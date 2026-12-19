# Checklist 20 tiêu chí / yêu cầu nâng cấp

| # | Hạng mục yêu cầu | Hiện trạng | Tệp bằng chứng | Việc còn thiếu |
|---:|---|---|---|---|
| 1 | Khởi tạo nhánh, log, DECISIONS, baseline | Đã xong | `docs/RESEARCH_LOG.md`, `docs/DECISIONS.md`, `docs/evidence/baseline-20261219.txt` | Không |
| 2 | Định vị THCS (lớp 6–9, config tập trung, layout hướng dẫn đầu trang) | Đã xong (code + migration) | `project.config.json`, `public/images/user-guide-banner.svg`, `docs/evidence/thcs-hidden-content.md` | Áp migration local, xuất danh sách bản ghi ẩn thật (`[CẦN SỐ LIỆU THẬT]`), xuất lại PDF khi cài Chromium 1259 |
| 3 | Tắt chat 1–1 mặc định (`CHAT_ENABLED=false`) | Đã xong | `src/lib/features.ts`, `tests/safety-features.test.ts` | Chạy E2E trên DB local |
| 4 | Hồ sơ công khai tối thiểu + dùng biệt danh | Đã xong | `src/app/(public)/members/[id]/page.tsx`, `src/components/auth/register-form.tsx` | Không |
| 5 | Xác nhận điều khoản + đồng ý phụ huynh khi đăng ký | Đã xong | `src/lib/validators/auth.ts`, `prisma/migrations/20261219160000_thcs_safety_and_reports` | Áp migration local |
| 6 | Trang `/terms` và `/privacy` (có cảnh báo rà soát pháp lý) | Đã xong | `src/app/(public)/terms/page.tsx`, `src/app/(public)/privacy/page.tsx` | Nhà trường/luật sư rà soát thật |
| 7 | Nút báo cáo nội dung + trang `/admin/reports` | Đã xong | `src/app/api/documents/[id]/report/route.ts`, `src/app/(admin)/admin/reports/page.tsx` | Áp migration local + chạy E2E |
| 8 | Checklist kiểm duyệt 5 mục bắt buộc + lưu log | Đã xong | `docs/KIEM_DUYET_CHECKLIST.md`, `tests/moderation-checklist.test.ts` | Giáo viên Hóa dùng duyệt thật |
| 9 | Khai báo nguồn/bản quyền trên form đăng tải | Đã xong | `src/components/documents/upload-form.tsx`, `src/lib/validators/document.ts` | Chạy E2E upload |
| 10 | Phát hiện trùng lặp tệp bằng SHA-256 | Đã xong | `src/app/api/documents/route.ts`, `src/app/(admin)/admin/approvals/page.tsx` | Áp migration local + thử trùng file |
| 11 | Sửa lỗi lượt xem/tải & tiêu đề lặp/ghép | Đã xong | `docs/evidence/demo-data-report.md` | Kiểm chứng trực tiếp trên UI có dữ liệu thật |
| 12 | Cờ "Tài liệu mẫu" & loại khỏi thống kê công bố | Đã xong | `prisma/migrations/20261219163000_thcs_sample_flag` | Áp migration local, xuất danh sách mẫu thật (`[CẦN SỐ LIỆU THẬT]`) |
| 13 | Bộ E2E Playwright & script `collect-evidence.mjs` | Đã viết xong; E2E chưa chạy | `e2e/thcs-security-and-moderation.spec.ts`, `docs/evidence/test-summary-20261219.md` | Cài PostgreSQL local + Chromium để chạy E2E thật |
| 14 | Tìm kiếm tiếng Việt không dấu + đánh giá top-1/top-5 | Đã xong code + mô phỏng logic | `src/lib/search-normalize.ts`, `docs/evidence/search-eval-20261219.md` | Chạy đánh giá trực tiếp trên PostgreSQL thật (`[CẦN SỐ LIỆU THẬT]`) |
| 15 | Rà soát bảo mật OWASP + kho rate limit PostgreSQL tùy chọn | Đã xong | `docs/evidence/security-checklist.md`, `src/lib/rate-limit-postgres.ts` | Test động trên local (`[CẦN SỐ LIỆU THẬT]`) |
| 16 | Kịch bản tải hiệu năng (`k6`) | Đã viết sẵn | `scripts/load-test.k6.js`, `docs/evidence/perf-results.md` | Cài `k6`/DB local và đo thật (`[CẦN SỐ LIỆU THẬT]`) |
| 17 | Runbook sao lưu & khôi phục | Đã viết sẵn | `docs/RUNBOOK_PHUC_HOI.md`, `docs/evidence/backup-restore-20261219.md` | Cài `pg_dump`/`pg_restore` và diễn tập thật (`[CẦN SỐ LIỆU THẬT]`) |
| 18 | Bộ công cụ thí điểm & khảo sát SUS rút gọn | Đã sẵn sàng | `docs/pilot/`, `scripts/export-pilot-metrics.mjs` | Xin phép trường/phụ huynh và thí điểm thật (`[CẦN SỐ LIỆU THẬT]`) |
| 19 | Báo cáo v2 & bảng so sánh giải pháp | Đã tạo bản nháp | `docs/report/BAO_CAO_IIIa_v2.md`, `BAO_CAO_IIIb_v2.md`, `SO_SANH_GIAI_PHAP.md` | Điền số liệu thật sau thí điểm; xuất `.docx` nếu cần |
| 20 | Bộ poster, thuyết trình, demo, phỏng vấn & bàn giao | Đã tạo xong | `docs/present/`, `docs/HANDOVER.md` | Quay video demo dự phòng, in poster, tập trả lời |
