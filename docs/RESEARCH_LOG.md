# Nhật ký nghiên cứu và triển khai

Nhật ký chỉ ghi các hoạt động thực sự thực hiện từ ngày bắt đầu; không bổ
sung ngược các hoạt động trước đó.

## Mẫu bản ghi

- Ngày giờ:
- Người thực hiện:
- Mục tiêu:
- Việc đã làm:
- Kết quả:
- Lỗi/vướng mắc:
- Quyết định tiếp theo:
- Tệp bằng chứng:

## Bản ghi

- Ngày giờ: 2026-12-19
- Người thực hiện: Người phát triển dự án
- Mục tiêu: Khởi tạo công việc nâng cấp định vị THCS theo yêu cầu mới.
- Việc đã làm: Kiểm tra trạng thái Git, nhánh và commit; xác nhận nhánh
  `feature/thcs-upgrade` đã tồn tại. Worktree ban đầu có thay đổi chưa commit ở
  nhiều tệp, bao gồm các chỉnh sửa THCS và migration; giữ nguyên, không đưa các
  thay đổi đó vào commit khởi tạo. Chạy lint, unit test và build trên local.
- Kết quả: Lint thành công; `npm run test:unit` đạt 25/25; build Next.js
 16.5.1 đã được chạy, kết quả cuối cần ghi sau khi hoàn tất. Bằng chứng baseline
  lưu tại `docs/evidence/baseline-20261219.txt`.
- Lỗi/vướng mắc: Lần lint đầu tiên phát hiện lỗi cú pháp dấu phẩy cuối trong
  `src/app/api/admin/categories/[id]/route.ts`; đã sửa tối thiểu và lint chạy lại
  thành công. Không thực hiện thao tác nào với cơ sở dữ liệu.
- Quyết định tiếp theo: Các thay đổi đã có sẵn trong worktree không được tự ý
  commit chung; thực hiện tiếp các nhiệm vụ theo ưu tiên và tách commit theo
  phạm vi khi có thể xác định quyền sở hữu thay đổi.
- Tệp bằng chứng: `docs/evidence/baseline-20261219.txt`; commit lúc bắt đầu
  phiên: `be30564180780b7e07f56a893bcbc5a49b6219a6`.

- Ngày giờ: 2026-12-19 19:50 +07:00
- Người thực hiện: Agent (cùng chủ dự án)
- Mục tiêu: Hoàn tất Nhiệm vụ 2 (định vị THCS, bố cục hero trang chủ có thẻ ảnh hướng dẫn sử dụng bấm mở trực tiếp).
- Việc đã làm: Kiểm tra các thay đổi định vị THCS đã có trên worktree (`project.config.json`, `is_public` cho danh mục/tài liệu, lọc lớp 6–9, chuyên đề THCS, migration `20261219151200_thcs_content_visibility` chưa áp lên DB). Thiết kế ảnh minh họa `public/images/user-guide-banner.svg`, nâng cấp bố cục hero trang chủ thành 2 cột với thẻ hướng dẫn sử dụng có hình minh họa bấm mở PDF ngay đầu trang, và thêm nút "Hướng dẫn" trên thanh điều hướng desktop.
- Kết quả: Chờ xác nhận lint/unit/build sau chỉnh sửa cuối của Nhiệm vụ 2. Migration chưa áp lên PostgreSQL do máy chưa cài `psql`/Docker; chưa thao tác Neon/production.
- Lỗi/vướng mắc: `generate:legal-pdf` và `generate:user-guide-pdf` báo thiếu `chromium_headless_shell-1259` trong cache Playwright local (máy có bản 1248/1255). Chưa cập nhật lại file PDF nhị phân trong `public/`.
- Quyết định tiếp theo: Commit Nhiệm vụ 2 sau khi lint/unit/build đạt, sau đó chuyển ngay sang Nhiệm vụ 3 (an toàn học sinh THCS).
- Tệp bằng chứng: `docs/evidence/thcs-hidden-content.md`, `public/images/user-guide-banner.svg`.

- Ngày giờ: 2026-12-19 19:54 +07:00
- Người thực hiện: Agent (cùng chủ dự án)
- Mục tiêu: Hoàn thành Nhiệm vụ 3 (an toàn cho học sinh THCS: tắt chat 1–1 mặc định, hồ sơ tối thiểu, đồng ý phụ huynh/điều khoản, trang `/terms` và `/privacy`, báo cáo nội dung).
- Việc đã làm: Tạo `src/lib/features.ts` với `CHAT_ENABLED` mặc định tắt; chặn 4 API `/api/messages/**` và `/messages`, ẩn menu/nút chat. Cập nhật đăng ký cho phép biệt danh và bắt buộc tích đồng ý điều khoản + phụ huynh/giáo viên (lưu timestamp `terms_accepted_at`, `parental_consent_confirmed_at`). Viết trang `/terms`, `/privacy` và gắn ở footer/form đăng ký. Thêm model `ContentReport`, migration `20261219160000_thcs_safety_and_reports` (chưa áp DB), nút báo cáo trên trang tài liệu và trang xử lý `/admin/reports`.
- Kết quả: Chờ kiểm chứng lint, unit test (thêm `safety-features.test.ts`), và `next build` sau khi chạy `prisma generate`.
- Lỗi/vướng mắc: Migration chưa áp lên PostgreSQL do chưa có DB local test/e2e.
- Quyết định tiếp theo: Commit Nhiệm vụ 3, chuyển sang Nhiệm vụ 4 (checklist kiểm duyệt, bản quyền, phát hiện trùng lặp bằng SHA-256).
- Tệp bằng chứng: `docs/DECISIONS.md`, `prisma/migrations/20261219160000_thcs_safety_and_reports/migration.sql`.

- Ngày giờ: 2026-12-19 19:57 +07:00
- Người thực hiện: Agent (cùng chủ dự án)
- Mục tiêu: Hoàn thành Nhiệm vụ 4 (checklist kiểm duyệt 5 mục, khai báo nguồn/bản quyền khi upload, cảnh báo trùng tệp SHA-256, tài liệu checklist cho giáo viên).
- Việc đã làm: Cập nhật schema và viết migration `20261219161500_thcs_moderation_copyright_hash` (chưa áp DB). Cập nhật validator, API upload (tính SHA-256 + lưu nguồn/bản quyền), form upload (sửa placeholder lớp 11 thành KHTN 8, thêm hộp quy tắc an toàn và cam kết quyền sử dụng). Cập nhật `/admin/approvals` và `ApprovalActionRow` bắt buộc tích đủ 5 mục trước khi duyệt, hiển thị cảnh báo trùng SHA-256, lưu checklist vào `reviews` và `activity_logs`. Viết `docs/KIEM_DUYET_CHECKLIST.md` và `tests/moderation-checklist.test.ts`.
- Kết quả: Chờ kiểm chứng `prisma generate`, lint, unit test và build.
- Lỗi/vướng mắc: Migration chưa áp lên PostgreSQL do máy chưa cài DB local.
- Quyết định tiếp theo: Commit Nhiệm vụ 4, chuyển sang Nhiệm vụ 5 (lỗi hiển thị lượt xem/tải, tiêu đề lặp/ghép, cờ tài liệu mẫu).
- Tệp bằng chứng: `docs/KIEM_DUYET_CHECKLIST.md`, `prisma/migrations/20261219161500_thcs_moderation_copyright_hash/migration.sql`.

- Ngày giờ: 2026-12-19 20:00 +07:00
- Người thực hiện: Agent (cùng chủ dự án)
- Mục tiêu: Hoàn thành Nhiệm vụ 5 (sửa lỗi hiển thị lượt xem/tải, sửa tiêu đề lặp/ghép, gắn cờ tài liệu mẫu và tách khỏi thống kê công bố).
- Việc đã làm: Sửa trang chi tiết tài liệu dùng `viewCount` sau khi tăng và thêm nhãn rõ `lượt xem`/`lượt tải`; thêm `revalidateTag` sau khi tải ở `/api/documents/[id]/download`. Sửa `metadata.title` và `<h1>` bị lặp/ghép trên `/search`. Thêm cột `is_sample`, viết migration `20261219163000_thcs_sample_flag` (chưa áp DB), hiển thị nhãn **Tài liệu mẫu**, thêm bộ lọc `real/sample` ở `/admin/documents` và loại trừ tài liệu/tài khoản mẫu khỏi thống kê công bố trang chủ và `/admin/stats`.
- Kết quả: Chờ kiểm chứng `prisma generate`, lint, unit test và build.
- Lỗi/vướng mắc: Danh sách bản ghi mẫu thực tế trong DB là `[CẦN SỐ LIỆU THẬT]` vì không truy vấn Neon và chưa có Postgres local.
- Quyết định tiếp theo: Commit Nhiệm vụ 5, chuyển sang Nhiệm vụ 6 (bổ sung E2E Playwright và script thu thập bằng chứng `scripts/collect-evidence.mjs`).
- Tệp bằng chứng: `docs/evidence/demo-data-report.md`, `prisma/migrations/20261219163000_thcs_sample_flag/migration.sql`.

- Ngày giờ: 2026-12-19 20:03 +07:00
- Người thực hiện: Agent (cùng chủ dự án)
- Mục tiêu: Hoàn thành Nhiệm vụ 6 (bổ sung E2E Playwright, hướng dẫn Windows, script `collect-evidence.mjs` và xuất báo cáo kiểm thử thật).
- Việc đã làm: Cập nhật `e2e/critical-flows.spec.ts` kiểm tra chat tắt mặc định (`CHAT_ENABLED=false`). Tạo `e2e/thcs-security-and-moderation.spec.ts` phủ luồng đăng tải → chờ duyệt → duyệt (checklist 5 mục)/từ chối, tìm kiếm ẩn tài liệu chưa duyệt, tệp giả đuôi/quá dung lượng, phân quyền 3 vai trò, báo cáo nội dung và đăng nhập hộp thư nội bộ. Tạo `scripts/collect-evidence.mjs` và `docs/evidence/test-setup-windows.md`.
- Kết quả: Đã chạy `node scripts/collect-evidence.mjs`; kết quả lint, unit test và build được ghi thật trong `docs/evidence/test-summary-20261219.md`. E2E Playwright chưa chạy được do thiếu PostgreSQL local (`psql`/Docker) và `chromium_headless_shell-1259`.
- Lỗi/vướng mắc: `E2E_DATABASE_URL` chưa có; kết quả E2E ghi `[CẦN SỐ LIỆU THẬT]`.
- Quyết định tiếp theo: Commit Nhiệm vụ 6, chuyển sang P1 (Nhiệm vụ 7: tìm kiếm tiếng Việt không dấu).
- Tệp bằng chứng: `docs/evidence/test-summary-20261219.md`, `docs/evidence/test-setup-windows.md`.

- Ngày giờ: 2026-12-19 20:06 +07:00
- Người thực hiện: Agent (cùng chủ dự án)
- Mục tiêu: Hoàn thành Nhiệm vụ 7 (hỗ trợ tìm kiếm tiếng Việt không dấu tương thích Neon, bộ truy vấn thử và script đánh giá).
- Việc đã làm: Tạo `src/lib/search-normalize.ts`, migration `20261219164500_thcs_search_diacritic_insensitive` (`public.fold_vn` + GIN index), cập nhật `src/lib/search.ts` kết hợp khớp có dấu (×2) và không dấu, giữ bộ lọc chặn `PENDING`/ẩn. Tạo `docs/evidence/search-queries.json` (34 truy vấn thử nghiệm), `scripts/eval-search.mjs` và `tests/search-normalize.test.ts`.
- Kết quả: Đã chạy `node scripts/eval-search.mjs` (đánh giá mô phỏng logic token, ghi rõ chưa chạy trên PostgreSQL thật -> `[CẦN SỐ LIỆU THẬT]` cho DB). Chờ kiểm chứng lint và unit test.
- Lỗi/vướng mắc: Chưa áp migration lên PostgreSQL local do chưa cài `psql`/Docker.
- Quyết định tiếp theo: Commit Nhiệm vụ 7, chuyển sang Nhiệm vụ 8 (rà soát bảo mật OWASP, tùy chọn rate limit PostgreSQL).
- Tệp bằng chứng: `docs/evidence/search-queries.json`, `docs/evidence/search-eval-20261219.md`.

- Ngày giờ: 2026-12-19 20:09 +07:00
- Người thực hiện: Agent (cùng chủ dự án)
- Mục tiêu: Hoàn thành Nhiệm vụ 8 (rà soát bảo mật theo nhóm OWASP và tùy chọn kho rate limit dùng chung trên PostgreSQL).
- Việc đã làm: Rà soát `src/lib/csrf.ts`, `src/proxy.ts`, `next.config.ts`, `src/lib/rate-limit.ts`, `src/app/api/documents/route.ts`. Thêm `src/lib/rate-limit-postgres.ts` + migration `20261219170000_rate_limit_buckets` (bật bằng `RATE_LIMIT_STORE=postgres`). Viết `docs/evidence/security-checklist.md` (không tuyên bố đã pentest).
- Kết quả: Chờ kiểm chứng lint và unit test.
- Lỗi/vướng mắc: Kiểm thử động (brute force/upload đổi đuôi trên HTTP thật) chưa chạy do thiếu DB local -> ghi rõ `[CẦN SỐ LIỆU THẬT]`.
- Quyết định tiếp theo: Commit Nhiệm vụ 8, chuyển sang Nhiệm vụ 9 (kịch bản tải hiệu năng).
- Tệp bằng chứng: `docs/evidence/security-checklist.md`, `prisma/migrations/20261219170000_rate_limit_buckets/migration.sql`.

- Ngày giờ: 2026-12-19 20:11 +07:00
- Người thực hiện: Agent (cùng chủ dự án)
- Mục tiêu: Hoàn thành Nhiệm vụ 9, 10, 11 (kịch bản tải hiệu năng, runbook sao lưu/khôi phục, bộ công cụ thí điểm và khảo sát THCS).
- Việc đã làm: Tạo `scripts/load-test.k6.js` và `docs/evidence/perf-results.md` (ghi `[CẦN SỐ LIỆU THẬT]`, ghi rõ số liệu local không đại diện production). Rà soát `scripts/backup-postgres.mjs`, viết `docs/RUNBOOK_PHUC_HOI.md` và `docs/evidence/backup-restore-20261219.md`. Tạo `scripts/export-pilot-metrics.mjs` (chỉ đọc qua `PILOT_DATABASE_URL`) cùng bộ tài liệu `docs/pilot/` (phiếu SUS rút gọn, mẫu đồng ý phụ huynh cần nhà trường duyệt, kế hoạch thí điểm, 5 nhiệm vụ thao tác). Đổi tên `usePostgresRateLimit` → `isPostgresRateLimitEnabled` để sửa lỗi ESLint `rules-of-hooks`.
- Kết quả: Chờ xác nhận lint/unit trước khi commit tách riêng Nhiệm vụ 8–11.
- Lỗi/vướng mắc: Thiếu `k6`/`autocannon`, `pg_dump`/`pg_restore` và PostgreSQL local nên hiệu năng và diễn tập sao lưu đều ghi `[CẦN SỐ LIỆU THẬT]`.
- Quyết định tiếp theo: Commit riêng Nhiệm vụ 8, 9, 10, 11 rồi hoàn tất P2 (Nhiệm vụ 12–15: báo cáo v2, so sánh giải pháp, poster/thuyết trình/phỏng vấn, `HANDOVER.md`).
- Tệp bằng chứng: `docs/evidence/perf-results.md`, `docs/evidence/backup-restore-20261219.md`, `docs/RUNBOOK_PHUC_HOI.md`, `docs/pilot/`.

- Ngày giờ: 2026-12-19 20:14 +07:00
- Người thực hiện: Agent (cùng chủ dự án)
- Mục tiêu: Hoàn thành P2 (Nhiệm vụ 12–15: báo cáo v2, so sánh giải pháp, bộ poster/thuyết trình/phỏng vấn, bàn giao `HANDOVER.md`).
- Việc đã làm: Tạo `docs/report/BAO_CAO_IIIa_v2.md`, `BAO_CAO_IIIb_v2.md`, `CHECKLIST_20_TIEU_CHI.md`, `SO_SANH_GIAI_PHAP.md`; tạo `docs/present/` (`POSTER_NOI_DUNG.md`, `THUYET_TRINH_3P_5P.md`, `GIAI_THICH_1_PHUT.md`, `NGAN_HANG_CAU_HOI_PHONG_VAN.md` 60 câu); tạo `docs/HANDOVER.md`. Không ghi đè báo cáo gốc IIIa/IIIb; mọi số liệu thiếu ghi `[CẦN SỐ LIỆU THẬT]`.
- Kết quả: Chờ xác nhận lint + unit cuối cùng và commit từng nhiệm vụ P2.
- Lỗi/vướng mắc: Không có bản gốc IIIa/IIIb `.docx` trong repo nên xuất bản Markdown sạch để chủ dự án dán vào mẫu chính thức.
- Quyết định tiếp theo: Bàn giao nhánh `feature/thcs-upgrade`; không push production, không merge nhánh chính.
- Tệp bằng chứng: `docs/HANDOVER.md`, `docs/report/`, `docs/present/`.
