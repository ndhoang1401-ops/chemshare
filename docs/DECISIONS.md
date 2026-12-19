# Nhật ký quyết định

Các quyết định dưới đây chỉ ghi nhận phạm vi và ràng buộc được nêu trong yêu
cầu nâng cấp. Các quyết định sản phẩm cần khảo sát hoặc xác minh sẽ được đánh
dấu rõ, không xem là kết quả nghiên cứu.

## 2026-12-19 — Phạm vi nâng cấp THCS

- Định vị mục tiêu của đợt nâng cấp là học sinh THCS lớp 6–9, trọng tâm Hóa
  học lớp 8–9, cùng giáo viên THCS.
- Danh mục dự kiến: Khoa học tự nhiên, Hóa 8, Hóa 9, Đề kiểm tra, Bài tập và
  Tài liệu giáo viên. Danh mục này cần giáo viên đối chiếu chương trình trước
  khi coi là phân loại chuyên môn chính thức.
- Không xóa tài liệu ngoài phạm vi; nếu cần ẩn thì dùng trạng thái/bộ lọc có
  thể hoàn tác và lưu danh sách những mục đã ẩn.
- Chuyên mục cụ thể theo chương trình THCS cần được kiểm tra với chương trình
  và giáo viên trước khi coi là danh mục chính thức.
- Tên đề tài, khẩu hiệu, đối tượng và mô tả sản phẩm lấy duy nhất từ
  `project.config.json`; phần nội dung định vị sẽ không bị lặp lại thành một
  cấu hình riêng.
- Hướng dẫn sử dụng được đặt thành thẻ nổi bật ngay khu vực đầu trang chủ để
  học sinh nhìn thấy trước khi tìm/tải tài liệu; footer giữ liên kết dự phòng.
- Đây là quyết định phạm vi theo yêu cầu của chủ dự án, chưa phải kết quả
  khảo sát người dùng.

## 2026-12-19 — Baseline và worktree ban đầu
- Nhánh `feature/thcs-upgrade` đã tồn tại khi bắt đầu phiên này; không tạo lại.
- Worktree ban đầu có nhiều chỉnh sửa và migration chưa commit. Không thể xác
  định chắc chắn thay đổi nào thuộc phiên này, nên giữ nguyên, tránh commit
  nhầm tệp người dùng; chỉ commit thay đổi có thể tách biệt an toàn.
- Baseline đầu tiên lưu tại `docs/evidence/baseline-20261219.txt`. Lần lint đầu
  tìm thấy lỗi cú pháp trong endpoint quản trị danh mục; đã bỏ dấu phẩy cuối,
  sau đó lint đạt. Không chạy lệnh cơ sở dữ liệu và không kết nối Neon.
- Unit test xác nhận 25 pass, 0 fail, 0 skipped; kết quả build cuối được bổ
  sung sau khi lệnh build chạy xong.

## 2026-12-19 — Môi trường và bằng chứng

- Không chạy migration, seed, backup hoặc thao tác dữ liệu trên Neon hay
  production. Chỉ dùng PostgreSQL local có tên chứa `test` hoặc `e2e`.
- Không ghi số liệu người dùng, khảo sát, hiệu năng hay kết quả kiểm thử khi
  chưa có đầu ra thật; mục chưa đo được phải ghi `[CẦN SỐ LIỆU THẬT]`.
- Không ghi secrets hoặc connection string vào tài liệu, log hay commit.

## 2026-12-19 — An toàn cho học sinh THCS (Nhiệm vụ 3)

- **Tắt mặc định Chat 1–1 (`CHAT_ENABLED`)**: Vì đối tượng chính là học sinh
  THCS (trẻ em/vị thành niên), tính năng nhắn tin trực tiếp 1–1 không có người
  lớn giám sát tiềm ẩn rủi ro giao tiếp không phù hợp. Do đó code được giữ
  nguyên nhưng tắt mặc định qua `src/lib/features.ts` (`isChatEnabled()`).
  - Khi tắt: ẩn menu Tin nhắn ở dashboard, ẩn nút nhắn tin ở trang hồ sơ thành
    viên, trang `/messages` hiển thị thông báo tạm tắt, tất cả endpoint
    `/api/messages/**` trả `403 { error: "chat_disabled" }`.
  - Cách bật lại có điều kiện: chỉ đặt `CHAT_ENABLED=true` khi nhà trường phê
    duyệt quy trình giám sát, lọc từ khóa và xử lý vi phạm.
- **Tối thiểu hóa dữ liệu cá nhân**: Hồ sơ công khai (`/members/[id]`) không
  hiển thị email hay thông tin liên hệ. Form đăng ký khuyến khích dùng biệt
  danh và chỉ lưu thời điểm xác nhận (`terms_accepted_at`,
  `parental_consent_confirmed_at`), không thu thập thêm số điện thoại/địa chỉ/
  ngày sinh.
- **Điều khoản và quyền riêng tư (`/terms`, `/privacy`)**: Được viết bằng ngôn
  ngữ dễ hiểu, gắn rõ cảnh báo "cần nhà trường/luật sư rà soát, chưa phải tư
  vấn pháp lý" và liệt kê các văn bản cần đối chiếu (Nghị định 13/2023/NĐ-CP và
  văn bản mới hơn nếu có, Luật Trẻ em 2016, Luật Sở hữu trí tuệ, Luật An ninh
  mạng).
- **Báo cáo nội dung**: Tạo bảng `content_reports` + API báo cáo và trang xử lý
  `/admin/reports` cho Moderator/Admin; khi chọn "Tạm ẩn tài liệu", hệ thống
  đặt `isPublic = false`, gửi thông báo cho người đăng và ghi nhật ký hoạt
  động. Migration `20261219160000_thcs_safety_and_reports` chỉ viết sẵn, chưa
  áp lên bất kỳ DB thật nào.

## 2026-12-19 — Kiểm duyệt, bản quyền và phát hiện trùng lặp (Nhiệm vụ 4)

- **Khai báo nguồn gốc và cam kết bản quyền**: Bổ sung `source_type`
  (`SELF_CREATED` / `LICENSED_SOURCE` / `OTHER`), `source_detail` (bắt buộc nếu
  không phải tự soạn) và `copyright_confirmed_at`.
- **Checklist bắt buộc 5 tiêu chí khi Phê duyệt**: Ép kiểm tra cả phía client
  và server (`approvalChecklistSchema`); lưu kết quả vào `reviews.checklist` và
  `activity_logs.metadata`. Từ chối vẫn bắt buộc ghi lý do (tối thiểu 5 ký tự).
- **Phát hiện trùng lặp bằng SHA-256 (`documents.file_hash`)**: Dùng module
  `node:crypto` sẵn có để băm toàn bộ buffer khi upload (chi phí CPU thấp, không
  cần thư viện ngoài). Thay vì tự động chặn upload (có thể nhầm khi giáo viên
  gửi lại phiên bản sau khi sửa mô tả), hệ thống **cảnh báo trực quan** cho
  Moderator trên `/admin/approvals` nếu có tài liệu khác cùng SHA-256.
  Migration `20261219161500_thcs_moderation_copyright_hash` chỉ viết sẵn, chưa
  áp lên DB thật.

## 2026-12-19 — Tìm kiếm tiếng Việt không dấu (Nhiệm vụ 7)

- Chọn giải pháp **hàm SQL `public.fold_vn(text)` thuần `translate()` (IMMUTABLE) + chỉ mục GIN phụ trợ** kết hợp với `foldVietnameseDiacritics()` phía TypeScript (`src/lib/search-normalize.ts`).
- Lý do chọn thay vì extension `unaccent`: không phụ thuộc quyền superuser cài extension trên Neon/PostgreSQL local, đảm bảo `IMMUTABLE` nên dùng trực tiếp được trong chỉ mục GIN.
- Vẫn giữ `search_vector` có dấu với trọng số ×2 để ưu tiên kết quả khớp chính xác dấu trước kết quả khớp không dấu.
- Điều kiện `status = 'APPROVED' AND is_public = true AND category_id IN (SELECT id FROM categories WHERE is_public = true)` luôn nằm ở câu lệnh `WHERE` gốc, chặn tuyệt đối tài liệu chờ duyệt/bị ẩn lọt vào kết quả.

## 2026-12-19 — Bảo mật và rate limit dùng chung (Nhiệm vụ 8)

- Rate limit mặc định (`src/lib/rate-limit.ts`) vẫn lưu in-memory trong một
  process — đủ cho local/1 instance nhưng **không chia sẻ giữa nhiều instance
  serverless** (rủi ro trên Cloudflare Workers/Vercel khi có nhiều bản sao).
- Đã thêm helper `src/lib/rate-limit-postgres.ts` và bảng tùy chọn
  `rate_limit_buckets` (`migration 20261219170000_rate_limit_buckets`, chưa áp
  lên DB thật), bật bằng `RATE_LIMIT_STORE=postgres`. Chọn PostgreSQL thay vì
  Redis vì dự án đã dùng PostgreSQL, tránh phát sinh thêm hạ tầng và chi phí.
- Giới hạn CSP: vẫn giữ `'unsafe-inline'` cho `script-src`/`style-src` vì App
  Router không dùng nonce (tránh mất cơ chế cache `revalidateTag`). Ghi nhận rõ
  trong `docs/evidence/security-checklist.md`.

## 2026-12-19 — Tài liệu báo cáo

- Không sửa đè hai báo cáo IIIa/IIIb gốc.
- Chỉ tạo bản báo cáo mới ở giai đoạn tài liệu; nội dung kết quả phải truy
  được về bằng chứng đã lưu trong `docs/evidence/`.
