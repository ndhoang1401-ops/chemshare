# Lộ trình xây dựng — Nguyên Tố

Dự án được xây theo từng giai đoạn nhỏ, giai đoạn sau build tiếp trên nền
code đã có ở giai đoạn trước (không viết lại từ đầu).

## ✅ Giai đoạn 0 — Khởi tạo dự án (hoàn tất)

- [x] Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- [x] ESLint (flat config) + Prettier (kèm `prettier-plugin-tailwindcss`)
- [x] Cấu trúc thư mục đầy đủ cho toàn bộ kiến trúc (route groups, components,
      lib, server, types, hooks, prisma) — mỗi thư mục trống có `README.md`
      ghi chú giai đoạn sẽ lấp đầy nó
- [x] Hệ thống design token (`globals.css`) theo hướng học thuật/tối giản,
      lấy cảm hứng bảng tuần hoàn nguyên tố; hỗ trợ sẵn light/dark mode qua
      class `.dark` (toggle UI sẽ làm ở Giai đoạn 11)
- [x] Font tự lưu trữ qua Fontsource (Source Serif 4 / IBM Plex Sans / IBM
      Plex Mono) — không phụ thuộc gọi mạng tới Google Fonts
- [x] Trang chủ tạm thời (scaffold) hiển thị thương hiệu + chuyên mục +
      tiến độ lộ trình — sẽ được thay bằng trang chủ đầy đủ ở Giai đoạn 7
- [x] `lib/constants.ts` — nguồn dữ liệu gốc cho danh mục Hóa học (dùng lại
      ở seed Prisma, form upload, bộ lọc tìm kiếm, trang quản trị)
- [x] `lib/utils.ts` — hàm `cn()` merge class Tailwind
- [x] `.env.example` khai báo đầy đủ biến môi trường cho mọi giai đoạn
- [x] `docker-compose.dev.yml` — PostgreSQL + Adminer cho môi trường phát triển
- [x] Build production (`next build`) và `eslint .` chạy sạch, không lỗi

## ✅ Giai đoạn 1 — Database & Prisma (hoàn tất)

- [x] `prisma/schema.prisma` đầy đủ: User, Category, Document, Review,
      Download, Notification, ActivityLog (chuẩn bị cho nhật ký hoạt động ở
      Giai đoạn 9)
- [x] Cột DB dùng snake_case qua `@map`/`@@map`, khớp đúng schema tối thiểu
      trong yêu cầu gốc; field Prisma dùng camelCase
- [x] `grade` tách riêng khỏi `category` (lớp học là chiều lọc độc lập,
      không gộp cứng vào 14 danh mục — khớp yêu cầu "Tìm theo lớp" riêng ở
      Giai đoạn 6)
- [x] `prisma/seed.ts`: seed 14 danh mục từ `lib/constants.ts`, 3 tài khoản
      demo (mỗi vai trò)
- [x] `lib/prisma.ts` — Prisma Client singleton (an toàn với hot-reload dev)

> 🔧 **Cập nhật:** Prisma 7 đổi kiến trúc (bỏ `url` trong schema, bắt buộc
> `prisma.config.ts` + driver adapter cho `PrismaClient`) — đã sửa toàn bộ
> (`prisma.config.ts` mới, `lib/prisma.ts` dùng `@prisma/adapter-pg`,
> `next.config.ts` thêm cấu hình tương thích Turbopack). Chi tiết ở
> `NEXTJS_NOTES.md` mục 10. Cũng đã sửa `proxy.ts` (export default không
> đúng cú pháp khiến Next.js không nhận diện được).

## ✅ Giai đoạn 2 — Xác thực (Auth) (hoàn tất)

- [x] Auth.js v5 (`next-auth@beta`), Credentials provider, session JWT
- [x] Đăng ký (`/register`) → tạo tài khoản kích hoạt ngay, không bắt buộc
      xác minh email hoặc hộp thư xác thực
- [x] Đăng nhập (`/login`) — không chặn tài khoản theo trạng thái xác minh email
- [x] Đổi mật khẩu trực tiếp cho người đã đăng nhập tại `/profile`
- [x] Hash mật khẩu bằng Argon2id (hiện dùng WASM qua `hash-wasm`; giữ
      tương thích với hash PHC cũ của `@node-rs/argon2`)
- [x] `src/proxy.ts` (đúng quy ước Next.js 16, không phải `middleware.ts`)
      bảo vệ `/profile`, `/upload`, `/my-documents`, `/notifications`,
      `/messages`
      (yêu cầu đăng nhập) và `/admin/**` (yêu cầu Moderator/Admin)
- [x] `lib/email.ts` — gửi qua SMTP (nodemailer); chỉ in nội dung email ra
      console ở local dev; production không ghi token vào log
- [x] Trang chủ hiển thị trạng thái đăng nhập (tên, vai trò, nút đăng xuất)
      để kiểm tra nhanh toàn bộ luồng

**Đã lùi lại có chủ đích:** "Đổi mật khẩu" (khi đã đăng nhập, khác với
luồng quên mật khẩu) sẽ làm ở **Giai đoạn 3** cùng trang hồ sơ, vì đó là
thao tác thuộc quản lý tài khoản hơn là xác thực.

## ✅ Giai đoạn 3 — Hồ sơ người dùng (hoàn tất)

- [x] `(dashboard)/layout.tsx` — header dùng chung (brand, avatar, tên,
      nút đăng xuất) cho các trang cần đăng nhập
- [x] Trang `/profile`: avatar (URL tự nhập, fallback chữ cái đầu tên khi
      chưa có ảnh), tên hiển thị, vai trò, giới thiệu ngắn
- [x] Thống kê: số tài liệu đã đăng, tổng lượt xem, tổng lượt tải
- [x] Danh sách tài liệu đã đăng kèm trạng thái duyệt
      (`components/documents/document-status-badge.tsx` — dùng lại được ở
      Giai đoạn 5/7/9)
- [x] Form chỉnh sửa hồ sơ (`PATCH /api/profile`)
- [x] Đổi mật khẩu khi đã đăng nhập (`POST /api/profile/change-password`)
      — yêu cầu đúng mật khẩu hiện tại, mật khẩu mới phải khác mật khẩu cũ
- [x] `components/ui/avatar.tsx`, `components/ui/textarea.tsx` — bổ sung
      vào bộ UI dùng chung



## ✅ Giai đoạn 4 — Upload tài liệu (hoàn tất)

- [x] `lib/storage.ts`: lớp trừu tượng lưu trữ — dùng Cloudflare R2/AWS S3
      (qua `@aws-sdk/client-s3`, cùng SDK cho cả hai vì R2 tương thích API
      S3) khi đã cấu hình đủ biến `STORAGE_*`; **tự động rơi về lưu đĩa cục
      bộ** (`storage-local/`) khi chưa cấu hình — test được toàn bộ luồng
      upload/tải ngay, không cần tài khoản R2/S3 trước
- [x] `app/api/files/[...key]/route.ts` — phục vụ file ở chế độ local,
      yêu cầu đăng nhập + chặn path traversal
- [x] `POST /api/documents`: validate metadata (Zod), **kiểm tra loại file
      thật qua magic bytes/cấu trúc OOXML** bằng thư viện `file-type` (so
      khớp nội dung thật, không tin đuôi file hay Content-Type client gửi
      — cả hai đều dễ giả mạo), giới hạn dung lượng theo
      `UPLOAD_MAX_SIZE_MB`, tạo `Document` với `status = PENDING`
- [x] `lib/slug.ts` — sinh slug từ tiêu đề tiếng Việt có dấu + hậu tố ngẫu
      nhiên (dùng cho URL tài liệu ở Giai đoạn 7)
- [x] Trang `/upload`: form đầy đủ (tiêu đề, mô tả, từ khóa, chuyên đề,
      lớp học, tác giả, file), hiện trạng thái "đang chờ duyệt" sau khi gửi
- [x] `components/ui/select.tsx` bổ sung vào bộ UI dùng chung
- [x] Nav "Hồ sơ / Đăng tải" trong `(dashboard)/layout.tsx`

**Quyết định thiết kế:** `previewUrl` chưa được set ở giai đoạn này — xem
trước PDF (Giai đoạn 7) sẽ dùng thẳng URL tải của file gốc qua iframe;
DOCX/PPTX chưa có xem trước (cần dịch vụ convert riêng, ngoài phạm vi dự
án hiện tại).

## ✅ Giai đoạn 5 — Quy trình phê duyệt (hoàn tất)

- [x] `(admin)/layout.tsx` — kiểm tra vai trò Moderator/Admin (phòng vệ
      thêm ngoài `proxy.ts`), header + nav riêng cho khu quản trị
- [x] Trang `/admin/approvals`: danh sách tài liệu "chờ duyệt", kèm link
      "Xem file" (tải trực tiếp từ storage để kiểm duyệt viên xem trước
      khi quyết định — tự dùng lại `lib/storage.ts` từ Giai đoạn 4)
- [x] `POST /api/documents/[id]/review`: tạo `Review`, cập nhật
      `Document.status`, tạo `Notification` cho người đăng — cả 3 trong
      1 transaction (`prisma.$transaction`) để đảm bảo nhất quán
- [x] Bắt buộc ghi lý do khi từ chối (Zod discriminated union: `APPROVED`
      không cần note, `REJECTED` bắt buộc note ≥ 5 ký tự)
- [x] Chặn duyệt lại tài liệu đã xử lý (chỉ thao tác được khi đang
      `PENDING`, tránh 2 kiểm duyệt viên duyệt trùng)
- [x] `lib/activity-log.ts` — bắt đầu ghi nhật ký hoạt động
      (`document.approve`/`document.reject`) cho trang quản trị hiển thị ở
      Giai đoạn 9; ghi log lỗi không làm hỏng thao tác chính
- [x] Trang `/notifications`: danh sách thông báo, bấm để đánh dấu đã đọc,
      nút "Đánh dấu tất cả đã đọc"
- [x] Nav dashboard: thêm mục "Thông báo" (kèm số chưa đọc) và "Kiểm
      duyệt" (chỉ hiện với Moderator/Admin)

## ✅ Giai đoạn 6 — Tìm kiếm (hoàn tất)

- [x] `lib/search.ts`: PostgreSQL Full Text Search theo tiêu đề/từ khóa/tác
      giả/mô tả (config `simple` — Postgres không có dictionary tiếng Việt
      sẵn nên không dùng `english` để tránh stemming sai ngữ nghĩa), lọc
      thêm theo chuyên đề và lớp. **Đã cài Postgres ngay trong sandbox và
      chạy thử câu SQL thật** (không chỉ đọc code) với dữ liệu tiếng Việt
      có dấu — xác nhận đúng kết quả, đúng thứ tự xếp hạng, loại đúng tài
      liệu chưa duyệt.
- [x] `components/documents/search-form.tsx` — form GET thuần, không cần
      JS, dùng chung cho trang chủ và trang kết quả
- [x] Trang `/search`: kết quả + phân trang, giữ nguyên bộ lọc qua URL

## ✅ Giai đoạn 7 — Trang công khai (hoàn tất)

- [x] `app/(public)/layout.tsx` — header/footer dùng chung; **di chuyển
      trang chủ từ `app/page.tsx` vào `app/(public)/page.tsx`** để dùng
      chung layout này (không đổi URL, `/` vẫn là `/`)
- [x] Trang chủ đầy đủ: thanh tìm kiếm lớn, chuyên mục phổ biến (ô nguyên
      tố kèm số tài liệu thật), tài liệu mới nhất, tài liệu nổi bật,
      thống kê hệ thống — thay thế bản scaffold từ Giai đoạn 0
- [x] Trang chi tiết `/documents/[slug]`: đầy đủ thông tin, xem trước PDF
      (iframe), tài liệu liên quan (cùng chuyên đề); tài liệu chưa duyệt
      trả 404 cho người không liên quan (chỉ chủ tài liệu + Moderator/
      Admin xem được) thay vì 403 — tránh lộ sự tồn tại
      của tài liệu chưa công khai
- [x] Tăng `viewCount` mỗi lượt xem trang chi tiết

## ✅ Giai đoạn 8 — Tải xuống & log (phần lõi đã hoàn tất cùng Giai đoạn 7)

Trang chi tiết tài liệu (Giai đoạn 7) cần nút tải xuống hoạt động thật nên
phần lõi của giai đoạn này đã được làm luôn:

- [x] `POST /api/documents/[id]/download`: yêu cầu đăng nhập, kiểm tra
      quyền xem (tài liệu đã duyệt, hoặc là chủ tài liệu/Moderator/Admin),
      tăng `downloadCount` + tạo bản ghi `Download` trong 1 transaction,
      trả về URL tải thật
- [x] `components/documents/download-button.tsx` — ẩn/disable khi chưa
      đăng nhập, gọi API rồi điều hướng tới URL tải
- [x] Sửa lại `app/api/files/[...key]` (route phục vụ file chế độ local
      từ Giai đoạn 4): bỏ yêu cầu đăng nhập bắt buộc ở route phục vụ —
      khớp đúng ngữ nghĩa với presigned URL thật (quyền quyết định ở NƠI
      GỌI `getDownloadUrl()`, không phải ở bước phục vụ file)

**Còn lại cho phần hoàn thiện sau (không chặn dùng được):** giới hạn tốc
độ tải (rate limiting) thuộc Giai đoạn 12 — Bảo mật.

## ✅ Giai đoạn 9 — Trang quản trị (hoàn tất)

- [x] Phân quyền trong khu quản trị: **Moderator + Admin** xem được
      Dashboard/Hàng chờ phê duyệt/Tài liệu/Thống kê; **chỉ Admin** vào
      được Quản lý người dùng/Quản lý danh mục/Nhật ký hoạt động —
      `lib/auth-guards.ts` (`requireReviewer`/`requireAdmin`)
- [x] `/admin` — Dashboard: số liệu tổng quan + link nhanh tới từng mục
      (nội dung khác nhau theo vai trò)
- [x] `/admin/users` (Admin) — xem, đổi vai trò, khóa/mở khóa tài khoản;
      chặn tự đổi vai trò/tự khóa chính mình
- [x] `/admin/documents` (Moderator + Admin xem, Admin xóa) — xem toàn bộ
      tài liệu mọi trạng thái, lọc theo trạng thái, xóa (dọn cả file trên
      storage)
- [x] `/admin/categories` (Admin) — CRUD chuyên đề Hóa học; chặn xóa danh
      mục còn tài liệu (kiểm tra ở tầng ứng dụng + có `onDelete: Restrict`
      ở tầng DB làm lớp bảo vệ thứ hai — **đã test cascade/restrict thật
      bằng Postgres**, không chỉ đọc code)
- [x] `/admin/logs` (Admin) — nhật ký hoạt động (ghi từ Giai đoạn 5), dịch
      action sang tiếng Việt kèm chi tiết
- [x] `/admin/stats` (Moderator + Admin) — top tài liệu tải nhiều nhất,
      lượt tải theo chuyên đề, lượt tải gần đây
- [x] Tài khoản bị khóa không đăng nhập được (`auth.ts`), thông báo lỗi rõ
      ràng ở form đăng nhập

**Đã test kỹ bằng Postgres thật trong sandbox** (không chỉ đọc code):
dịch toàn bộ schema (6 enum, 8 bảng) sang DDL và áp thử — không lỗi cú
pháp; chèn dữ liệu thật rồi xác nhận: xóa User cascade đúng xuống
Document → Review/Download, xóa User được tham chiếu trong ActivityLog
đúng thành NULL (giữ log), xóa Category còn Document bị chặn đúng bởi
`onDelete: Restrict`.

**Giới hạn đã biết:** tài khoản bị khóa vẫn dùng được session JWT hiện có
tới khi hết hạn/đăng xuất (không có DB re-check theo thời gian thực trong
`proxy.ts` — xem NEXTJS_NOTES.md mục 11 vì sao proxy.ts không thể đụng
Prisma). Chỉ chặn được ở lần đăng nhập tiếp theo.

## ✅ Giai đoạn 10 — Tiện ích Hóa học (hoàn tất)

Toàn bộ thuật toán đã test kỹ bằng script thật trong sandbox trước khi
lắp vào giao diện — không phải "cho có", giải được input tùy ý trong
phạm vi hóa học phổ thông/đại học đại cương:

- [x] `lib/chemistry/elements.ts` + `element-reference-data.ts` — đầy đủ
      **118 nguyên tố**, tên tiếng Anh, cấu hình electron trạng thái cơ bản,
      số oxi hóa được báo cáo, khối lượng nguyên tử chuẩn CIAAW 2024 và các
      thuộc tính nguyên tử từ PubChem; dữ liệu dự đoán/không đầy đủ được ghi rõ
- [x] `lib/chemistry/formula-parser.ts` — parser đệ quy thật (không phải
      regex chắp vá), xử lý ngoặc lồng nhau nhiều cấp
      (`K4[Fe(CN)6]`, `[Cu(NH3)4]SO4`) và hydrat (`CuSO4.5H2O`) — **đã
      test 24 công thức thật + 4 trường hợp lỗi**, tất cả đúng
- [x] `lib/chemistry/molar-mass.ts` — **đã đối chiếu 12 công thức với giá
      trị thật** (H2O=18.015, NaCl=58.44, CuSO4.5H2O=249.68...), khớp
      chính xác; validate ký hiệu nguyên tố không tồn tại
- [x] `lib/chemistry/equation-balancer.ts` — cân bằng bằng **đại số tuyến
      tính thật** (Gaussian elimination trên phân số chính xác BigInt, tìm
      null space — không hard-code mẫu nào). **Đã test 13 phản ứng thật**
      kể cả phản ứng oxi hóa khử khó (`KMnO4 + HCl`), tất cả ra đúng hệ số
      chuẩn sách giáo khoa
- [x] `lib/chemistry/concentration.ts` — chuyển đổi nồng độ mol ↔ % khối
      lượng ↔ khối lượng riêng, giải được theo bất kỳ chiều nào (đủ 2/3
      dữ kiện). Đã test khớp ví dụ kinh điển H2SO4 98% D=1.84 → 18.4M
- [x] `lib/chemistry/compounds.ts` — **149 hợp chất** thường gặp (acid,
      base, salt, oxide, organic) với tên hóa học tiếng Anh và common names;
      đã test
      toàn bộ parse được + không trùng lặp
- [x] 5 trang công cụ đầy đủ tại `/tools/*` + trang chỉ mục `/tools`,
      công khai không cần đăng nhập
- [x] Bảng tuần hoàn tương tác: lưới đúng vị trí thật, màu theo 10 nhóm,
      click xem chi tiết, tìm kiếm theo tên/ký hiệu/số hiệu

**Đã tranh thủ nâng cấp giao diện luôn (theo yêu cầu):** thêm
`components/layout/nav-link.tsx` (active state + icon) cho nav dashboard
và admin, thêm icon cho toàn bộ card Dashboard quản trị, đồng bộ
shadow/hiệu ứng hover-lift cho mọi loại card trong site (tài liệu, chuyên
mục, tiện ích). Việc nâng cấp UI/UX toàn diện hơn (responsive rà soát kỹ,
dark mode, tối ưu tốc độ) vẫn nằm ở Giai đoạn 11 như kế hoạch.

## ✅ Giai đoạn 11 — UI/UX hoàn thiện (hoàn tất)

- [x] **Dark/light mode**: `next-themes` (bản 0.4.6, hỗ trợ React 19 chính
      thức), `components/layout/theme-provider.tsx` bọc ở root layout,
      `components/layout/theme-toggle.tsx` (bấm để đổi sáng/tối/theo hệ
      thống) — thêm vào cả 4 layout (công khai, dashboard, admin, auth).
      Vì toàn bộ site đã dùng CSS variable cho màu từ Giai đoạn 0 (không
      phải `dark:` prefix rải rác), chỉ cần bật class `.dark` trên `<html>`
      là toàn site tự đổi màu đúng, không phải sửa từng component
- [x] **Bug phát hiện khi rà lại cho dark mode:** `text-paper-raised` bị
      dùng sai chỗ để tạo "chữ trắng trên nền flame" (logo, nút, badge...)
      — nhưng `paper-raised` đảo cực ở dark mode (từ trắng thành màu tối,
      đúng nghĩa "bề mặt card"), khiến chữ mất tương phản khi bật dark
      mode. Đã tách riêng token `--color-on-flame` (tính contrast riêng
      cho từng mode, không phụ thuộc paper-raised) và sửa lại 14 chỗ
      dùng sai trên 12 file
- [x] **Bug phát hiện khi rà lại (không liên quan dark mode):** file
      `molar-mass-calculator.tsx` bị lệch cấu trúc thẻ JSX (thiếu 1 thẻ
      đóng) từ trước đó — chặn build hoàn toàn, đã viết lại đúng
- [x] Responsive: ẩn bớt nút "Đăng tài liệu" ở header trên màn hình rất
      nhỏ (tránh chật chội), bù lại bằng link trong nav phụ mobile; rà
      lại các grid nhiều cột trong form (upload, quản lý danh mục) — đều
      đã có breakpoint đúng, tự xếp 1 cột trên mobile
- [x] Tối ưu tốc độ cảm nhận: `components/ui/skeleton.tsx` +
      `loading.tsx` cho 5 trang truy vấn dữ liệu nặng nhất (trang chủ,
      tìm kiếm, chi tiết tài liệu, hồ sơ, dashboard admin) — Next.js tự
      hiện skeleton ngay lập tức trong lúc chờ dữ liệu thay vì màn hình
      trắng

## ✅ Giai đoạn 12 — Bảo mật (hoàn tất phần code — cần chạy thật để xác nhận)

- [x] **Rate limiting (in-memory)**: `lib/rate-limit.ts` — thuật toán
      fixed window, dùng `globalThis` để sống sót qua hot-reload dev
      (giống pattern `lib/prisma.ts`), có dọn rác định kỳ. Áp đúng 4 mục
      yêu cầu + 1 mục bổ sung theo ghi chú để dành sẵn từ Giai đoạn 8:
      - Đăng nhập: 8 lần / 5 phút / IP — áp trong `proxy.ts` (route do
        next-auth tự sinh, không có `route.ts` riêng để chèn trực tiếp)
      - Đăng ký: 5 lần / giờ / IP (`api/auth/register`)
      - Upload: 20 lần / giờ / user (`api/documents`)
      - Tải xuống (bổ sung — xem ghi chú "để dành cho Giai đoạn 12" ở
        Giai đoạn 8 phía trên): 60 lần / 10 phút / user
      - Nhận diện IP bằng header đơn do nền tảng/proxy đáng tin cậy ghi:
        Vercel dùng `x-real-ip`, Cloudflare Workers dùng
        `cf-connecting-ip`; không tin chuỗi `x-forwarded-for` do client có
        thể tự gửi. Self-host cần khai báo
        `RATE_LIMIT_TRUSTED_IP_HEADER` khi proxy ghi đè header tương ứng.
      - ⚠️ Rate limit vẫn lưu trong bộ nhớ từng instance; khi scale ngang
        hoặc chạy serverless nhiều instance, bộ đếm không được chia sẻ.
- [x] **CSRF**: `lib/csrf.ts` so khớp header `Origin`/`Referer` với
      `Host`/`X-Forwarded-Host` của chính request, áp cho mọi method
      thay đổi state (POST/PUT/PATCH/DELETE) trên toàn bộ `/api/**` qua
      `proxy.ts`. Đã đọc trực tiếp source `next-auth` để xác nhận cách
      phối hợp đúng với callback `authorized` sẵn có (không giẫm lên
      logic phân quyền trang) — xem NEXTJS_NOTES.md mục 12
- [x] **Security headers** (`next.config.ts`): thêm CSP,
      `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`,
      `Permissions-Policy`, `Strict-Transport-Security`. CSP cho phép
      `'unsafe-inline'` ở `script-src`/`style-src` — **bắt buộc, không
      phải cẩu thả**: đã build + `next start`/`next dev` thật trên
      project Next.js 16 riêng để xác nhận Next.js tự chèn script RSC
      payload không nonce (prod) và Turbopack dùng `eval()` làm cơ chế
      nạp module cốt lõi (dev) — thiếu `unsafe-inline`/`unsafe-eval` sẽ
      vỡ hydration/`npm run dev` hoàn toàn. Chi tiết + hướng nâng cấp lên
      CSP nonce (đánh đổi: bắt buộc dynamic rendering toàn site) xem
      NEXTJS_NOTES.md mục 13
- [x] **Giới hạn scheme URL avatar**: `lib/validators/profile.ts` dùng
      `z.url({ protocol: /^https?$/ })` — chặn `javascript:`, `data:`,
      `file:`, `ftp:`..., chỉ nhận `http`/`https`. Đã viết script test
      thật bằng `npx tsx` xác nhận đúng hành vi với cả 2 scheme hợp lệ
      lẫn các scheme cần chặn
- [x] **Rà soát SQL Injection**: toàn bộ raw SQL (`lib/search.ts`, dùng
      cho full-text search) đều qua tagged template parameterized
      (`prisma.$queryRaw`); không có `$queryRawUnsafe`/`$executeRawUnsafe`
      hay nối chuỗi SQL thủ công ở bất kỳ đâu trong `src/` — không phát
      hiện lỗ hổng
- [x] **Rà soát XSS**: không có `dangerouslySetInnerHTML` nào trong
      `src/` — React tự escape output khi render, không có vector XSS rõ
      ràng ở tầng hiển thị hiện tại
- [ ] **Chưa test được bằng `npm run dev` thật với Postgres** (sandbox
      không tải được Prisma engine — xem NEXTJS_NOTES.md mục 9). Cần bạn
      chạy thật ở máy có mạng ngoài, đặc biệt kiểm tra:
      - Đăng nhập sai liên tục >8 lần trong 5 phút có bị trả 429 không
      - Dán link `javascript:alert(1)` vào avatar có bị từ chối không
      - Giả lập request CSRF từ origin khác có bị chặn 403 không, vd.:
        `curl -X POST http://localhost:3000/api/auth/register -H "Origin: http://evil.com" -H "Content-Type: application/json" -d '{"email":"a@b.com"}'`
      - Devtools → Console khi chạy site có báo lỗi CSP nào không
        (`Refused to execute/connect...`)

## ✅ Giai đoạn 13 — Đóng gói & triển khai (đã có cấu hình Vercel và Cloudflare; cần xác nhận production)

**Đổi hướng giữa chừng:** bản đầu làm Docker + Caddy tự host (còn trong
lịch sử git, commit "Giai Đoạn 13"), nhưng người dùng không có kinh
nghiệm quản trị server (SSH/Docker quá phức tạp với người mới) nên đã
chuyển sang **Vercel + Neon + Cloudflare R2** — không cần server tự quản,
tất cả đều có gói miễn phí, không cần biết Docker/SSH.

- [x] **`next.config.ts`**: bỏ `output: "standalone"` (chỉ cần cho tự
      host bằng Docker — Vercel có cơ chế build/deploy riêng, giữ dòng
      này có thể gây xung đột không cần thiết). Xem NEXTJS_NOTES.md mục
      17
- [x] **`package.json`**: thêm `postinstall: "prisma generate"` (Vercel
      tự chạy sau `npm install`, không cần nhớ chạy tay) và
      `vercel-build: "prisma migrate deploy && next build"` (Vercel tự
      dùng script này thay vì `build` nếu có — tự áp migration Prisma
      trước khi build mỗi lần deploy, không cần bước thủ công riêng)
- [x] Đã xoá `Dockerfile`, `docker-compose.yml`, `.dockerignore`,
      `.env.production.example` (không dùng nữa với hướng Vercel) — vẫn
      còn trong lịch sử git nếu sau này muốn quay lại tự host
- [x] **`src/app/api/health/route.ts`** — giữ lại dù không bắt buộc với
      Vercel (Vercel có dashboard theo dõi riêng), vẫn hữu ích để tự kiểm
      tra nhanh kết nối DB qua trình duyệt
- [x] **`README.md`**: viết lại phần "Triển khai" theo Vercel + Neon + R2,
      từng bước cho người mới (tạo tài khoản, lấy connection string, tạo
      bucket...)
- [x] Thêm Cloudflare Workers qua OpenNext: Wrangler config, scripts
      preview/deploy và build Next.js 16.5.1 với adapter hỗ trợ `proxy.ts`
      (experimental); bật `nodejs_compat_populate_process_env` để Auth.js
      đọc được `AUTH_SECRET` từ runtime binding
- [x] Thay Argon2 native bằng WebAssembly để Worker có thể nạp module;
      unit test xác nhận hash mới và hash cũ đều verify được
- [x] Đã chạy OpenNext build và Worker preview cục bộ; `GET /` trả HTTP 200
- [ ] **Chưa xác nhận deploy production Cloudflare** — cần kiểm tra secrets
      build/runtime, kết nối PostgreSQL và R2 thật sau khi push cấu hình mới
- [ ] **Chưa deploy thật lên Vercel để xác nhận** — cần người dùng tự làm
      theo README, đặc biệt kiểm tra:
      - Build trên Vercel thành công (xem tab "Deployments" → log build)
      - Đăng nhập/đăng ký hoạt động (test kỹ AUTH_URL khớp đúng domain
        Vercel cấp, xem NEXTJS_NOTES.md mục 14)
      - Upload 1 file thật, xác nhận tải xuống lại được (xác nhận R2
        hoạt động, không phải đang âm thầm dùng fallback lưu cục bộ —
        Vercel sẽ mất file này sau lần deploy kế tiếp nếu R2 chưa đúng)
      - Rate limiting đăng nhập sai nhiều lần — chấp nhận có thể không
        chính xác 100% trên Vercel serverless (nhiều instance chạy song
        song không chia sẻ bộ nhớ), xem NEXTJS_NOTES.md mục 17

## ✅ Giai đoạn 14 — Tối ưu hiệu năng lõi (hoàn tất)

- [x] Trang chủ dùng ISR 60 giây và cache dữ liệu theo tag
      `documents`/`categories`; thống kê, danh mục và tài liệu nổi bật không
      truy vấn lại database trên mỗi lượt hot request.
- [x] Tìm kiếm cache kết quả 60 giây theo bộ tham số, cache danh mục
      5 phút và giới hạn thanh phân trang thay vì render toàn bộ trang.
- [x] Tối ưu PostgreSQL full-text: áp bộ lọc chuyên đề/lớp trong truy vấn
      SQL trước khi phân trang, đếm tổng và lấy ID rank ở cấp database.
- [x] Duy trì weighted `tsvector` bằng trigger khi nội dung tài liệu thay
      đổi và lập GIN index; tránh generated expression không immutable.
- [x] Pool Prisma/pg đặt giới hạn kết nối và timeout phù hợp môi trường
      local/Vercel/Workers.
- [x] Thêm index composite cho trạng thái tài liệu, ngày tạo, lượt tải,
      chuyên đề và lớp học.

## ✅ Giai đoạn 15 — Làm mới giao diện toàn hệ thống (hoàn tất)

- [x] Đồng bộ bảng màu sáng/tối theo nhận diện xanh khói, teal và cobalt;
      sửa Tailwind `dark:` để luôn theo theme người dùng chọn thay vì
      nhầm với thiết lập màu hệ điều hành.
- [x] Thay logo raster nền đặc bằng logo vector nhẹ, tự thích ứng màu theme;
      bỏ hai ảnh PNG cũ không còn được sử dụng.
- [x] Làm mới trang chủ, chuyên mục, thẻ tài liệu, trang tìm kiếm và công
      cụ Hóa học theo cùng hệ phân cấp chữ, khoảng cách, bo góc và đổ bóng.
- [x] Đồng bộ header/footer, thanh điều hướng dashboard/quản trị, form đăng
      nhập/đăng ký, trường nhập liệu và trạng thái focus.
- [x] Đổi nút theme thành thao tác trực tiếp giữa sáng/tối, thêm nhãn trợ
      năng và kiểm tra bố cục trên màn hình nhỏ.

## ✅ Giai đoạn 16 — Hồ sơ công khai & nhắn tin trực tiếp (hoàn tất)

- [x] Trang hồ sơ thành viên công khai chỉ hiển thị tên, ảnh, giới thiệu và
      tài liệu đã duyệt; email và tài liệu riêng không bị lộ.
- [x] Liên kết tên người đăng trên trang chi tiết tài liệu tới hồ sơ thành viên.
- [x] Chat riêng 1–1 mở từ hồ sơ, lưu tin nhắn vào PostgreSQL và tự cập nhật
      mỗi 5 giây; giới hạn 50 tin gần nhất trong khung chat.
- [x] API chỉ cho người tham gia đọc/gửi; chặn tự nhắn, tài khoản bị khóa,
      nội dung rỗng/quá dài và giới hạn tốc độ gửi/tạo hội thoại.
- [x] Thêm và áp dụng migration Prisma cho hội thoại/tin nhắn; xác nhận
      `prisma migrate status` báo database up to date.
- [x] Thêm và áp dụng migration trạng thái đã đọc; xác nhận database schema
      up to date.
- [x] Hộp thư `/messages` liệt kê các cuộc trò chuyện, tin nhắn mới nhất và
      nút mở lại chat cho từng thành viên.
- [x] Theo dõi trạng thái đã đọc riêng cho từng người tham gia; đếm tin chưa
      đọc, cập nhật khi mở chat và hiển thị huy hiệu ở điều hướng công khai
      lẫn dashboard.
- [x] Bảo vệ trang hộp thư bằng đăng nhập; API chỉ trả thông tin công khai
      của người trò chuyện và chỉ cho thành viên hội thoại truy cập nội dung.

## ✅ Giai đoạn 17 — Hộp thư nội bộ (hoàn tất)

- [x] Tạo mailbox riêng cho tài khoản mới với mật khẩu tách biệt; hỗ trợ
      thành viên cũ thiết lập mật khẩu sau khi đăng nhập website.
- [x] Dùng session mailbox độc lập, token ngẫu nhiên chỉ lưu dạng hash và
      cookie HttpOnly; yêu cầu tài khoản đang hoạt động.
- [x] Hộp thư nội bộ dùng trực tiếp tài khoản đã đăng ký, không phụ thuộc
      xác minh email hay liên kết khôi phục.
- [x] Tạo inbox có danh sách thư, nội dung, liên kết hành động và trạng thái
      đã đọc; API chỉ truy cập dữ liệu thuộc mailbox của session.
- [x] Thêm yêu cầu liên hệ quản trị viên khi mất quyền truy cập, có giới hạn
      tốc độ và thông báo đến các quản trị viên đang hoạt động.
- [x] Thêm các trang `/mail`, `/mail/login`, `/mail/setup`,
      `/mail/contact-admin` và điều hướng; chỉ trang thiết lập cần phiên
      đăng nhập website.
- [x] Prisma validate/generate, ESLint, TypeScript và production build đều
      thành công.
- [x] Áp migration hộp thư; xác nhận `prisma migrate status` báo database
      schema up to date.

## 🟡 Giai đoạn 18 — Trung tâm hỗ trợ tài khoản (code hoàn tất)

- [x] Lưu yêu cầu, trạng thái và phản hồi trong database; thông báo cho
      Admin trong cùng transaction với việc tạo ticket.
- [x] Cấp liên kết theo dõi ký HMAC, hết hạn sau 30 ngày; không lưu token
      thô và không lộ email tài khoản/contact trên trang công khai.
- [x] Trang trạng thái/replies công khai và trang quản trị Admin-only để
      lọc, đổi trạng thái, phản hồi qua SMTP và ghi nhật ký hoạt động.
- [x] Hiển thị rõ liên kết theo dõi nếu SMTP chưa được cấu hình hoặc gửi
      thất bại; không ghi link token vào log fallback email.
- [x] `prisma validate`, `prisma generate`, TypeScript và ESLint đều qua.
- [x] Unit test chữ ký token, hạn dùng, token giả mạo/quá dài và escaping
      nội dung email đều qua.
- [ ] Migration support cần được áp vào môi trường triển khai; Vercel sẽ
      chạy migration mới qua `vercel-build` ở lần deploy tiếp theo. Chưa áp
      vào database thật trong lượt phát triển này.

## 🟡 Giai đoạn 19 — Kiểm thử E2E tự động

- [x] Playwright config từ chối database ngoài localhost, yêu cầu tên DB
      có `e2e`/`test`, ép storage về local và không tái sử dụng server có sẵn.
- [x] Fixture riêng theo run tạo/dọn tài khoản test; không reset/truncate
      database và lưu metadata fixture trong thư mục temp hệ điều hành.
- [x] Bao phủ mailbox password-reset, chat, xem trước/tải PDF, phân quyền
      Admin và luồng yêu cầu hỗ trợ/phản hồi.
- [ ] Chưa chạy E2E với PostgreSQL cục bộ và Chromium trong môi trường này;
      hướng dẫn thiết lập nằm trong `README.md`.

## 🟡 Giai đoạn 20 — Sao lưu và giám sát vận hành

- [x] Health endpoint báo readiness database với response no-store, không
      trả chi tiết lỗi nội bộ ra client.
- [x] Thêm script health check có timeout và exit code phù hợp để dùng với
      Task Scheduler/cron.
- [x] Thêm script `pg_dump` custom archive dùng `DIRECT_URL`, lưu mặc định
      ngoài repository, không tự xóa backup và xóa file dở nếu dump thất bại.
- [ ] Chưa chạy backup/restore thật vì môi trường hiện không có `pg_dump`;
      cần cài PostgreSQL command-line tools và diễn tập restore trên database
      rỗng riêng.

## ✅ Giai đoạn 21 — Giới thiệu dự án và tham khảo pháp lý (hoàn tất)

- [x] Tạo PDF tiếng Việt giới thiệu nền tảng Nguyên Tố, cách hoạt động,
      dữ liệu người dùng và các lưu ý vận hành.
- [x] Tóm tắt các văn bản liên quan đến dữ liệu cá nhân, quyền tác giả,
      cung cấp thông tin trên Internet và giao dịch điện tử; kèm liên kết
      tra cứu tại cổng văn bản chính thức.
- [x] Ghi rõ phạm vi tham khảo, không phải toàn văn luật hay tư vấn/chứng
      nhận tuân thủ pháp lý.
- [x] Trình bày PDF với quốc hiệu, tiêu ngữ, Times New Roman và thông số
      trang tham khảo Nghị định 30/2020/NĐ-CP; nêu rõ đây không phải văn bản
      do cơ quan nhà nước ban hành.
- [x] Đặt liên kết mở PDF ở dòng cuối footer trang công khai và hướng dẫn
      cập nhật PDF trong `README.md`.

## ✅ Giai đoạn 22 — Nâng cấp giao diện tiện ích Hóa học (hoàn tất)

- [x] Làm mới bảng tuần hoàn với chiều sâu 3D, tìm kiếm rõ ràng hơn và thẻ
      chi tiết nguyên tố; giữ nguyên dữ liệu 118 nguyên tố.
- [x] Thêm tìm kiếm hợp chất, chọn nhiều chất và so sánh khối lượng mol;
      giữ nguyên ô nhập công thức tự do và liên kết điền sẵn `?formula=`.
- [x] Thêm trình dựng phương trình có tìm chất, dấu cộng, mũi tên và nút
      thêm vào từng vế; tiếp tục dùng thuật toán cân bằng phân số BigInt.
- [x] Làm mới bộ chuyển đổi nồng độ với ví dụ điền nhanh, hướng dẫn nhập liệu
      và thẻ kết quả; giữ nguyên công thức tính hiện có.
- [x] Tra cứu công thức không phân biệt chữ hoa/thường; thêm liên kết mở tìm
      kiếm Google ở tab mới khi cần nguồn ngoài, không thu thập/nhúng kết quả.
- [x] Unit test, ESLint, TypeScript, production build và các thao tác chính
      trên trình duyệt đều đã xác nhận thành công.

## ✅ Giai đoạn 23 — Mô hình nguyên tử 3D tương tác (hoàn tất)

- [x] Bổ sung mô hình nguyên tử vào phần chi tiết của nguyên tố được chọn:
      hạt nhân phát sáng và đám mây electron chia màu theo lớp, dựa trên
      dữ liệu electron hiện có của 118 nguyên tố.
- [x] Dùng canvas 2D chiếu phối cảnh để tạo chiều sâu, không thêm thư viện
      3D nặng; hỗ trợ rê/kéo chuột và phím mũi tên để đổi góc nhìn.
- [x] Giới hạn mật độ điểm ảnh, theo dõi kích thước/viewport và tôn trọng
      cài đặt giảm chuyển động; có mô tả truy cập và thông báo fallback.
- [x] Ghi rõ đây là minh họa theo lớp electron, không mô phỏng quỹ đạo cố
      định hay phân bố xác suất lượng tử chính xác.
- [x] Unit tests, ESLint, TypeScript, production build và kiểm tra trình
      duyệt với nguyên tố nhẹ/nhiều lớp, rê/kéo/phím mũi tên đều đạt.

## ✅ Giai đoạn 24 — Tài liệu hướng dẫn sử dụng website (hoàn tất)

- [x] Tạo PDF tiếng Việt hướng dẫn từ điều hướng, tài khoản, tìm/
      tải/đăng tài liệu đến hồ sơ, chat, thông báo và hộp thư nội bộ.
- [x] Giải thích cả năm tiện ích Hóa học, quyền Moderator/Admin, quy trình
      kiểm duyệt, yêu cầu hỗ trợ, an toàn tài khoản và xử lý lỗi thường gặp.
- [x] Thêm script `npm run generate:user-guide-pdf` để tái tạo PDF trong
      `public/`; thêm liên kết mở tài liệu ở footer, giữ nguyên PDF pháp lý.
- [x] Production build, unit tests, ESLint, Prettier; xác nhận file PDF hợp
      lệ 14 trang, URL trả `application/pdf` và link footer hiển thị.

## 🟡 Giai đoạn 25 — Học tập và đóng góp cộng đồng (đang xác minh)

- [x] Sổ cái `RewardEvent` ghi điểm theo nguồn duy nhất; thưởng tài liệu
      được duyệt và tài liệu đạt mốc tải cộng đồng, không cộng lặp khi
      request chạy đồng thời.
- [x] Ghi nhận lượt tải cộng đồng đủ điều kiện bằng snapshot ở thời điểm
      tải; loại chủ tài liệu, tài khoản kiểm duyệt/quản trị và tài liệu
      chưa duyệt khỏi mốc thưởng.
- [x] Huy hiệu được tính từ tài liệu đã duyệt, tài liệu phổ biến và tổng
      điểm; hiển thị điểm, huy hiệu, lịch sử đóng góp và quiz gần đây trong
      hồ sơ cá nhân, đồng thời chỉ công khai số liệu an toàn ở hồ sơ thành viên.
- [x] Người đăng có thể biên tập quiz cho tài liệu; API chỉ trả đáp án đúng
      sau khi nộp, xác thực lại lựa chọn theo số đáp án và ghi attempt cho
      thành viên đăng nhập.
- [x] Gợi ý phiên bản nền tảng dựa trên chuyên mục, lớp, từ khóa, lịch sử
      tải và độ phổ biến; loại tài liệu hiện tại/tài liệu đã hiển thị ở mục
      cùng chuyên mục trước khi áp giới hạn kết quả.
- [x] Hồ sơ công khai và cá nhân xếp lại theo màn hình nhỏ; dữ liệu profile
      không truy vấn thống kê nếu thành viên không tồn tại.
- [x] Unit tests cho ngưỡng huy hiệu, chấm quiz và thứ tự gợi ý; Prisma
      schema/client, ESLint, TypeScript và Prettier đều đã xác nhận.
- [x] Cập nhật tài liệu dự án và README để trạng thái, lệnh kiểm thử và phạm
      vi tính năng của giai đoạn 25 khớp mã nguồn hiện tại.
- [ ] Chưa xác nhận trạng thái/áp migration trên database Neon: môi trường
      hiện tại không kết nối được direct endpoint (Prisma P1001).
- [ ] Chưa xác minh trực tiếp trang quiz/hồ sơ trong browser sau thay đổi:
      server dev có sẵn giữ Prisma Client cũ; sandbox chặn ghi Wrangler log
      khi khởi động server khác.

## 🟡 Giai đoạn 26 — Đa ngôn ngữ Vietnamese/English (đang triển khai)

- [x] Thêm cơ chế locale dùng cookie `locale`, hỗ trợ `vi` và `en`, có
      chuyển đổi ngôn ngữ theo trình duyệt và lưu lựa chọn cho lượt truy cập sau.
- [x] Cập nhật thẻ `<html lang>` theo locale; thêm nút chuyển VI/EN trong
      layout công khai, dashboard, xác thực và khu quản trị.
- [x] Dịch khung điều hướng chung và nhãn vai trò; nội dung do người dùng
      đăng trong tài liệu, quiz, tin nhắn và hồ sơ giữ nguyên ngôn ngữ gốc.
- [ ] Dịch đầy đủ từng trang/form/thông báo nghiệp vụ; luồng dịch hiện tại
      được thiết kế theo dictionary cục bộ để tăng dần, không thay đổi URL.
- [ ] Dịch các PDF hướng dẫn và kiểm tra hiệu ứng trên màn hình tiếng Anh.

## ✅ Giai đoạn 27 — Chuẩn hóa dữ liệu hóa học quốc tế (hoàn tất)

- [x] Chuẩn hóa tên 118 nguyên tố, danh mục và pha vật chất sang thuật ngữ
      tiếng Anh; sửa cấu hình Lawrencium thành `[Rn] 5f14 7s2 7p1`.
- [x] Đồng bộ khối lượng nguyên tử với CIAAW Standard Atomic Weights 2024;
      hiển thị khoảng chính thức và dùng giá trị abridged cho phép tính.
- [x] Bổ sung oxidation states, electronegativity, atomic radius, ionization
      energy, electron affinity, density, melting/boiling points và discovery
      year; đánh dấu cấu hình dự đoán, cho phép để trống dữ liệu chưa có.
- [x] Chuẩn hóa tên và category của 149 chất sang tiếng Anh, dùng “acid”
      thay cho cách gọi dịch tiếng Việt; giữ nhãn giao diện tiếng Việt.
- [x] Thêm test cho đủ 118 nguyên tố, electron-count theo cấu hình, các ngoại
      lệ cấu hình, khối lượng chuẩn, số oxi hóa và tên hợp chất.

## 🧭 Lộ trình ứng dụng native — chưa bắt đầu

Ứng dụng native là một giai đoạn tương lai; PWA/responsive web hiện tại
không được xem là ứng dụng iOS/Android native. Giữ PostgreSQL và các quy
luật nghiệp vụ ở backend hiện tại, không tạo bản sao dữ liệu trong app.

- [ ] Khảo sát nhu cầu MVP, thiết bị mục tiêu, offline và push notification;
      xác nhận phạm vi iOS/Android trước khi khởi tạo repo/app.
- [ ] Đánh giá Expo + React Native/TypeScript; tái sử dụng API và kiểu dữ
      liệu dùng chung, không truy cập Prisma/database trực tiếp từ app.
- [ ] Thiết kế xác thực native riêng với access token ngắn hạn và refresh
      token có xoay vòng; lưu bí mật bằng kho bảo mật của hệ điều hành,
      không lưu cookie/session website trong storage thông thường.
- [ ] Xây luồng MVP: đăng nhập/hồ sơ, tìm và tải tài liệu, quiz, chat và
      thông báo; bổ sung deep link, push và đồng bộ offline theo ưu tiên.
- [ ] Kiểm thử quyền riêng tư, accessibility, mạng yếu, bảo mật token,
      E2E trên iOS/Android và phát hành thử trước khi lên store.
