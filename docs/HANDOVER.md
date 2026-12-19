# Báo cáo bàn giao — Nhánh `feature/thcs-upgrade`

Ngày bàn giao: 2026-12-19  
Quy tắc tuân thủ: **Không push production, không merge nhánh chính, không thao tác Neon/production, không xóa dữ liệu người dùng, không bịa số liệu.**

## 1. Những gì đã làm (theo nhiệm vụ & commit)

| Nhiệm vụ | Nội dung chính | Commit |
|---|---|---|
| NV1 | Khởi tạo nhánh `feature/thcs-upgrade`, `docs/evidence/`, `docs/RESEARCH_LOG.md`, `docs/DECISIONS.md`, baseline | `be30564` |
| NV2 | Định vị THCS (lớp 6–9, `project.config.json`, cờ `is_public`, migration ẩn hoàn tác được), **ảnh minh họa Hướng dẫn sử dụng bấm mở PDF ngay đầu trang chủ** (`public/images/user-guide-banner.svg`) + link trên header | `a6275f9` |
| NV3 | Tắt chat 1–1 mặc định (`CHAT_ENABLED=false`), cho phép biệt danh & xác nhận điều khoản + đồng ý phụ huynh khi đăng ký, trang `/terms` & `/privacy`, nút **Báo cáo nội dung** + `/admin/reports`, migration `20261219160000_thcs_safety_and_reports` | `99dd4c5` |
| NV4 | Khai báo nguồn/bản quyền khi upload, băm SHA-256 phát hiện trùng lặp, checklist 5 mục bắt buộc khi duyệt (`reviews.checklist` + `activity_logs`), `docs/KIEM_DUYET_CHECKLIST.md`, migration `20261219161500_thcs_moderation_copyright_hash` | `1f16b46` |
| NV5 | Sửa hiển thị `viewCount`/`downloadCount` & `revalidateTag`, sửa tiêu đề lặp/ghép ở `/search`, thêm cờ `is_sample` (**Tài liệu mẫu**), lọc `real/sample` ở `/admin/documents`, loại trừ dữ liệu mẫu khỏi thống kê công bố | `982acf4` |
| NV6 | Cập nhật E2E chat tắt + thêm `e2e/thcs-security-and-moderation.spec.ts`, script `scripts/collect-evidence.mjs`, hướng dẫn cài Windows, chạy tạo `docs/evidence/test-summary-20261219.md` | `d117c91` |
| NV7 | Tìm kiếm tiếng Việt không dấu (`src/lib/search-normalize.ts`, `public.fold_vn` + GIN index), `docs/evidence/search-queries.json`, `scripts/eval-search.mjs`, `docs/evidence/search-eval-20261219.md` | `fe1a5e6` |
| NV8 | Kho rate limit PostgreSQL tùy chọn (`RATE_LIMIT_STORE=postgres`), `docs/evidence/security-checklist.md` (OWASP, không tuyên bố đã pentest) | `7bbc757` |
| NV9 | Kịch bản tải `scripts/load-test.k6.js` + `docs/evidence/perf-results.md` | `533baff` |
| NV10 | `docs/RUNBOOK_PHUC_HOI.md` + `docs/evidence/backup-restore-20261219.md` | `cb64359` |
| NV11 | `scripts/export-pilot-metrics.mjs` (chỉ đọc) + bộ tài liệu `docs/pilot/` (SUS rút gọn, mẫu đồng ý phụ huynh, kế hoạch thí điểm, 5 nhiệm vụ) | `f7bc8fb` |
| NV12–15 | Bản nháp `BAO_CAO_IIIa_v2.md`, `BAO_CAO_IIIb_v2.md`, `CHECKLIST_20_TIEU_CHI.md`, `SO_SANH_GIAI_PHAP.md`, bộ `docs/present/` (poster, thuyết trình, demo, 1 phút, 60 câu phỏng vấn), `docs/HANDOVER.md` | *(commit hiện tại)* |

## 2. Những gì chưa làm được và vì sao

1. **Chưa chạy E2E Playwright, chưa áp 4 migration mới lên DB, chưa diễn tập backup/restore, chưa chạy eval tìm kiếm trực tiếp trên PostgreSQL:** Máy Windows hiện chưa cài `psql`, `pg_dump`, `pg_restore`, `docker` (và không được phép thao tác Neon/production).
2. **Chưa tạo lại 2 file PDF trong `public/`:** Playwright yêu cầu `chromium_headless_shell-1259` nhưng cache local chỉ có bản `1248`/`1255`.
3. **Chưa đo tải hiệu năng:** Máy thiếu `k6` và `autocannon` cũng như PostgreSQL local.
4. **Chưa xuất file `.docx` cho `BAO_CAO_IIIa_v2` / `BAO_CAO_IIIb_v2`:** Trong repo không có file gốc IIIa/IIIb `.docx` để giữ nguyên định dạng; đã xuất bản Markdown sạch để dán vào mẫu chính thức.

## 3. Việc chỉ con người làm được

- Cài PostgreSQL local, `pg_dump`/`pg_restore`, Chromium 1259 và `k6` theo `docs/evidence/test-setup-windows.md`.
- Xin phép Ban Giám hiệu, phát `docs/pilot/MAU_PHIEU_DONG_Y_PHU_HUYNH.md` cho phụ huynh trước khi thí điểm.
- Tổ chức thí điểm 2–4 tuần với 1–2 lớp THCS (`docs/pilot/KE_HOACH_THI_DIEM.md`), đo 5 nhiệm vụ và thu phiếu `PHIEU_KHAO_SAT_SUS_THCS.md`.
- Nhờ giáo viên Hóa học dùng `docs/KIEM_DUYET_CHECKLIST.md` duyệt thật và rà soát chuyên đề THCS.
- Nhờ nhà trường/luật sư rà soát `/terms` và `/privacy` trước khi vận hành chính thức.
- Quay video demo dự phòng khi mất mạng, in poster từ `docs/present/POSTER_NOI_DUNG.md`, tập trả lời 60 câu phỏng vấn.

## 4. Danh sách `[CẦN SỐ LIỆU THẬT]` còn lại

- Danh sách thực tế tài liệu lớp 10–12 / danh mục bị ẩn (`docs/evidence/thcs-hidden-content.md`).
- Danh sách thực tế tài liệu "Quản trị viên Demo" bị gắn cờ `is_sample` (`docs/evidence/demo-data-report.md`).
- Kết quả E2E Playwright pass/fail/skip (`docs/evidence/test-summary-20261219.md`).
- Độ chính xác tìm kiếm top-1/top-5 trực tiếp trên PostgreSQL thật (`docs/evidence/search-eval-20261219.md`).
- Kiểm thử bảo mật động trên HTTP local (`docs/evidence/security-checklist.md`).
- Hiệu năng p50/p95/tỉ lệ lỗi ở 10/50/100 VU (`docs/evidence/perf-results.md`).
- Thời gian/kích thước/khớp bản ghi diễn tập backup-restore (`docs/evidence/backup-restore-20261219.md`).
- Toàn bộ số liệu thí điểm lớp học & điểm SUS rút gọn (`docs/pilot/`).

## 5. Tài liệu mẫu / lớp 10+ đã thiết kế cơ chế ẩn

- **Danh mục dự kiến ẩn (`is_public = false`, hoàn tác được):** `hoa-10`, `hoa-11`, `hoa-12`, `hoa-dai-cuong`, `hoa-huu-co`, `hoa-vo-co`, `hoa-phan-tich`, `hoa-ly`, `hoa-sinh`, `de-thi`, `chuyen-de-olympic`.
- **Tài liệu mẫu (`is_sample = true`, không xóa):** Gắn cờ cho tài liệu của `admin@nguyento.dev`, `kiemduyet@nguyento.dev`, `thanhvien@nguyento.dev` hoặc `display_name` chứa `Demo`.
- **Số bản ghi thực tế trong DB:** `[CẦN SỐ LIỆU THẬT]` (chưa truy vấn Neon).

## 6. Các lệnh để bạn tự chạy lại toàn bộ bằng chứng

```powershell
cd "C:\Users\DoanHoang\newbie code\chemshare"

# 1. Cài trình duyệt Playwright & xuất lại PDF (sau khi cài Chromium)
npx playwright install chromium
npm run generate:legal-pdf
npm run generate:user-guide-pdf

# 2. Áp 4 migration mới lên DB TEST LOCAL (không dùng Neon!)
$env:DATABASE_URL="postgresql://postgres:<MAT_KHAU_LOCAL>@localhost:5432/chemshare_e2e"
$env:DIRECT_URL=$env:DATABASE_URL
npx prisma migrate deploy

# 3. Chạy lint, unit, E2E, build và xuất tổng hợp bằng chứng
$env:E2E_DATABASE_URL=$env:DATABASE_URL
node scripts/collect-evidence.mjs

# 4. Đánh giá tìm kiếm (mô phỏng logic) & kiểm thử tải k6
node scripts/eval-search.mjs
k6 run -e BASE_URL=http://127.0.0.1:3100 -e DOC_SLUG=<slug-test> scripts/load-test.k6.js

# 5. Diễn tập sao lưu & xuất số liệu thí điểm (chỉ đọc)
npm run backup:db
$env:PILOT_DATABASE_URL=$env:DATABASE_URL
node scripts/export-pilot-metrics.mjs --exclude-sample
```
