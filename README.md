# Nguyên Tố

Nền tảng chia sẻ tài liệu Hóa học dành cho học sinh, sinh viên, giáo viên và
người tự học. Tài liệu chỉ công khai sau khi được kiểm duyệt viên phê duyệt.

> Dự án đã hoàn thành các giai đoạn nền tảng, xác thực, chia sẻ tài liệu,
> công cụ Hóa học, cộng đồng và vận hành cơ bản. Xem [`ROADMAP.md`](./ROADMAP.md)
> để biết các hạng mục đã triển khai cùng những phần còn cần xác minh
> trong môi trường triển khai thực.

## Công nghệ

| Lớp          | Lựa chọn                                            |
| ------------ | --------------------------------------------------- |
| Frontend     | Next.js 16 (App Router), TypeScript, Tailwind CSS v4 |
| Backend      | Next.js Route Handlers (`app/api`)                  |
| Database     | PostgreSQL                                          |
| ORM          | Prisma                                              |
| Xác thực     | Auth.js (NextAuth)                                  |
| Lưu trữ file | Cloudflare R2 / AWS S3                              |
| Tìm kiếm     | PostgreSQL Full Text Search                        |
| Triển khai   | Vercel hoặc Cloudflare Workers (OpenNext)           |

## Bắt đầu (môi trường phát triển)

Yêu cầu: Node.js ≥ 20.9, npm.

```bash
# 1. Cài dependency
npm install

# 2. Sao chép biến môi trường
cp .env.example .env
```

Mở `.env` và:

- Tạo `AUTH_SECRET`: chạy `openssl rand -base64 32` rồi dán vào
- `DATABASE_URL` cần trỏ tới một PostgreSQL thật — chọn **1 trong 2 cách**:

**Cách A — Docker (khuyến nghị nếu máy bạn chạy Docker được):**

```bash
docker compose -f docker-compose.dev.yml up -d
```

`DATABASE_URL` mặc định trong `.env.example` đã khớp sẵn với compose file
này, không cần sửa gì thêm.

**Cách B — Không cần Docker (Postgres miễn phí trên mây):** nếu Docker
không chạy được trên máy bạn, tạo một database miễn phí ở
[Neon](https://neon.tech) hoặc [Supabase](https://supabase.com) (vài phút,
không cần cài gì), rồi dán connection string họ cung cấp vào
`DATABASE_URL` trong `.env`. Nếu dùng connection pool, đặt thêm
`DIRECT_URL` là chuỗi kết nối trực tiếp để Prisma có thể lấy advisory lock
khi chạy migration.

```bash
# 3. Sinh Prisma Client + áp migration database
npx prisma generate
npx prisma migrate deploy

# 4. Seed dữ liệu mẫu (danh mục Hóa học + 3 tài khoản demo)
npx prisma db seed

# 5. Chạy server phát triển
npm run dev
```

Mở http://localhost:3000.

> ⚠️ Bước 3 cần kết nối mạng ngoài tới `binaries.prisma.sh` để tải engine
> (chỉ lần đầu, hoặc khi đổi phiên bản Prisma) — xem `NEXTJS_NOTES.md`
> mục 9 nếu gặp lỗi 403.

### Tài khoản demo sau khi seed

Mật khẩu chung: `MatKhau123!`

| Vai trò    | Email                     |
| ---------- | -------------------------- |
| Admin      | admin@nguyento.dev          |
| Moderator  | kiemduyet@nguyento.dev       |
| User       | thanhvien@nguyento.dev        |

### Chưa cấu hình SMTP?

Khi phát triển local mà chưa điền `EMAIL_SERVER_HOST`, email xác thực được
in vào terminal đang chạy `npm run dev` để thử. Production phải cấu hình SMTP;
nếu chưa gửi được, đăng ký vẫn được lưu ở trạng thái chờ xác thực và người
dùng có thể yêu cầu gửi lại sau khi SMTP hoạt động.

Email xác thực được gửi tới **hộp thư email thật** của địa chỉ đăng ký (Gmail,
Outlook...), không gửi vào hộp thư nội bộ `/mail`. Người dùng cần xác thực
email thật trước; hộp thư nội bộ chỉ mở sau đó bằng mật khẩu hộp thư riêng.

### Hộp thư nội bộ

Khi đăng ký, mỗi thành viên tạo thêm mật khẩu riêng cho hộp thư nội bộ
(`/mail`), tách biệt với mật khẩu đăng nhập website. Sau khi xác thực email,
liên kết đặt lại mật khẩu website sẽ được gửi vào hộp thư này. Thành viên cũ
có thể đăng nhập website rồi thiết lập hộp thư tại `/mail/setup`. Nếu mất
quyền truy cập cả hai tài khoản, dùng `/mail/contact-admin` để tạo yêu cầu
hỗ trợ. Người gửi nhận một liên kết riêng để theo dõi; Admin xử lý tại
`/admin/support`, cập nhật trạng thái và gửi phản hồi qua email nếu đã cấu
hình SMTP. Hãy lưu liên kết theo dõi ngay sau khi gửi; email xác nhận có thể
không gửi được nếu SMTP chưa được cấu hình. Liên kết theo dõi hết hạn sau 30
ngày. Liên kết xác thực ban đầu vẫn cần SMTP hoặc link local in ra terminal
để xác nhận quyền sở hữu địa chỉ email. Nếu chưa nhận được email, có thể yêu
cầu gửi lại từ màn hình đăng ký, đăng nhập hoặc trang xác thực.

### Chưa cấu hình Cloudflare R2 / AWS S3?

Cũng không sao — khi chưa điền đủ 4 biến `STORAGE_*` trong `.env`, file
đăng tải (`/upload`) sẽ tự động lưu vào thư mục `storage-local/` trên đĩa
thay vì R2/S3 thật. Test được toàn bộ luồng đăng tải/tải xuống ngay; khi
nào deploy thật hoặc muốn dùng cloud, điền đủ 4 biến đó vào `.env` là tự
chuyển sang R2/S3, không cần sửa code gì thêm.

## Triển khai (production) — Vercel + Neon + Cloudflare R2

Không cần server riêng, không cần Docker/SSH — chỉ cần 3 tài khoản miễn
phí: [Vercel](https://vercel.com) (host code), [Neon](https://neon.tech)
(database Postgres), [Cloudflare R2](https://dash.cloudflare.com) (lưu
file upload).

### 1. Tạo database trên Neon

1. Đăng ký/đăng nhập [neon.tech](https://neon.tech), tạo 1 project mới
2. Vào project → **Connection string** → lấy cả **Pooled connection** và
   **Direct connection**. Pooled dùng cho ứng dụng chạy trên Vercel; direct
   dùng riêng để chạy migration Prisma và lấy advisory lock.
3. Copy chuỗi dạng `postgresql://...@ep-xxx-pooler.../neondb?sslmode=require`
   làm `DATABASE_URL`; chuỗi direct làm `DIRECT_URL` ở bước 4.

### 2. Tạo bucket lưu file trên Cloudflare R2

1. Đăng nhập [dash.cloudflare.com](https://dash.cloudflare.com) → menu
   **R2 Object Storage** → **Create bucket**, đặt tên bất kỳ (vd.
   `chemshare-documents`)
2. Vào bucket vừa tạo → **Settings** → **Public access** → bật
   **Allow public access** qua "R2.dev subdomain" → copy URL dạng
   `https://pub-xxxx.r2.dev` (đây là `STORAGE_PUBLIC_URL`)
3. Quay lại trang R2 chính → **Manage API tokens** → **Create API token**
   → quyền **Object Read & Write**, giới hạn đúng bucket vừa tạo → tạo
   xong sẽ hiện **Access Key ID**, **Secret Access Key**, và **Endpoint**
   (dạng `https://<account-id>.r2.cloudflarestorage.com`) — copy cả 3,
   **chỉ hiện 1 lần**, đóng trang là mất

### 3. Đưa code lên Vercel

1. Đăng ký/đăng nhập [vercel.com](https://vercel.com) bằng tài khoản
   GitHub
2. **Add New** → **Project** → chọn repo `chemshare` → **Import**
3. ĐỪNG bấm Deploy vội — bấm **Environment Variables**, thêm từng dòng
   (tên biến bên trái, giá trị bên phải):

   | Biến                        | Giá trị                                                  |
   | --------------------------- | --------------------------------------------------------- |
   | `DATABASE_URL`               | chuỗi Neon lấy ở bước 1                                    |
   | `DIRECT_URL`                 | chuỗi Neon Direct connection lấy ở bước 1                   |
   | `AUTH_SECRET`                 | chạy `openssl rand -base64 32` (Windows: xem ghi chú dưới) |
   | `AUTH_URL`                   | để tạm `https://ten-project.vercel.app` (Vercel cho biết tên chính xác ngay khi Import xong — sửa lại sau nếu cần) |
   | `APP_URL`                     | giống `AUTH_URL`                                           |
   | `STORAGE_ENDPOINT`            | Endpoint lấy ở bước 2                                      |
   | `STORAGE_BUCKET`              | tên bucket ở bước 2                                        |
   | `STORAGE_ACCESS_KEY_ID`       | Access Key ID ở bước 2                                     |
   | `STORAGE_SECRET_ACCESS_KEY`   | Secret Access Key ở bước 2                                 |
   | `STORAGE_PUBLIC_URL`          | URL public ở bước 2                                        |
   | `STORAGE_REGION`              | `auto`                                                     |
   | `EMAIL_SERVER_HOST`           | Host SMTP, ví dụ `smtp.gmail.com`                          |
   | `EMAIL_SERVER_PORT`           | `587`                                                      |
   | `EMAIL_SERVER_USER`           | Tài khoản SMTP, ví dụ địa chỉ Gmail                        |
   | `EMAIL_SERVER_PASSWORD`       | Mật khẩu ứng dụng SMTP; không dùng mật khẩu Gmail thường  |
   | `EMAIL_FROM`                  | Địa chỉ gửi đã được SMTP cho phép                         |

   Với Gmail, bật **2-Step Verification** rồi tạo **App Password** trong
   phần bảo mật tài khoản Google. Dùng App Password làm
   `EMAIL_SERVER_PASSWORD` và cùng địa chỉ Gmail cho
   `EMAIL_SERVER_USER`/`EMAIL_FROM`. Không đưa App Password vào Git hoặc
   gửi qua chat. Nếu chưa cấu hình SMTP, xác thực local vẫn dùng được qua
   liên kết được in trong terminal.

   Windows không có sẵn `openssl` thì tạo `AUTH_SECRET` bằng:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

4. Bấm **Deploy**. Vercel tự chạy `npm install` (tự `prisma generate`
   luôn nhờ script `postinstall` đã thêm) rồi build (tự áp migration
   Prisma nhờ script `vercel-build`) — theo dõi log ngay trên trang, mất
   khoảng 1-2 phút

#### Khôi phục nếu migration dừng với `P3018`

Nếu log báo `generation expression is not immutable` ở migration
`20261214130000_search_performance`, bản migration cũ đã bị PostgreSQL từ
chối ngay tại câu lệnh thêm cột; Prisma vì thế đánh dấu migration là lỗi và
sẽ chặn mọi migration tiếp theo. Lấy bản code đã sửa về máy, đặt
`DIRECT_URL` trong `.env` thành **Neon Direct connection** (không dùng URL
pooler), rồi chạy:

```powershell
npx prisma migrate resolve --rolled-back 20261214130000_search_performance
npx prisma migrate deploy
```

Lệnh đầu chỉ xóa trạng thái thất bại để Prisma thử lại migration mới; không
đánh dấu migration là đã áp dụng. Không dùng `--applied` cho migration này.
Sau khi hai lệnh chạy thành công, redeploy trên Vercel. Không chia sẻ hoặc
commit `.env`.

### 4. Sau khi deploy xong

- Vercel cho 1 link dạng `https://ten-project.vercel.app` — vào thử,
  test đăng ký/đăng nhập/upload 1 file xem tải xuống lại được không
  (xác nhận R2 hoạt động thật, không phải "tưởng chạy" mà đang âm thầm
  lưu vào ổ đĩa tạm của Vercel — lưu kiểu đó sẽ MẤT file sau lần deploy
  kế tiếp)
- Có domain riêng muốn dùng thay vì `.vercel.app`: vào **Settings** →
  **Domains** trong project Vercel, làm theo hướng dẫn (thêm bản ghi DNS
  tại nơi mua domain) — xong thì QUAY LẠI sửa `AUTH_URL`/`APP_URL` ở
  bước 3 thành domain mới, bấm **Redeploy** (mục "Deployments" → dấu 3
  chấm → Redeploy)

### Cập nhật lên phiên bản mới

```powershell
git push
```

Vercel tự động deploy lại mỗi khi bạn `push` lên GitHub — không cần làm
gì thêm.

## Triển khai Cloudflare Workers (Next.js 16 + OpenNext)

Dự án chạy Next.js động (database, Auth.js, Route Handlers), vì vậy cần
deploy lên **Workers bằng OpenNext**, không phải Pages kiểu static export.
Repository đã có `wrangler.jsonc` và cấu hình OpenNext.

### Cấu hình Workers Builds

1. Tạo Worker từ Git repository, sau đó vào **Settings → Build**.
2. Đặt:
   - **Build command:** `npm run build:cloudflare`
   - **Deploy command:** `npx wrangler deploy`
3. Trong **Settings → Build → Build variables and secrets**, thêm:
   - `DATABASE_URL`: PostgreSQL connection string thật (Neon pooled URL
     hoặc connection string của nhà cung cấp). `npm clean-install` chạy
     `prisma generate` và cần biến này được cấp ngay ở bước build.
   - `DIRECT_URL`: connection string direct nếu dùng lệnh migration phía
     dưới.
   - `AUTH_SECRET`: bí mật ngẫu nhiên; tạo bằng lệnh PowerShell dưới đây.
   - `AUTH_URL` và `APP_URL`: URL Worker thật, ví dụ
     `https://chemshare.<subdomain>.workers.dev`.
4. Trong **Worker → Settings → Variables and Secrets**, khai báo runtime
   secrets/variables tương ứng (`DATABASE_URL`, `AUTH_SECRET`,
   `AUTH_URL`, `APP_URL`). Biến build và runtime được cấu hình riêng.
   Wrangler bật `nodejs_compat_populate_process_env` để Next.js/Auth.js đọc
   được các biến runtime qua `process.env`.
5. Để áp migration trước khi deploy, đặt build command thành:
   `npm run db:deploy && npm run build:cloudflare`. Khi đó cần thêm
   `DIRECT_URL` vào build secrets. Có thể dùng `npm run deploy:cloudflare`
   khi deploy từ máy đã đăng nhập Wrangler.
6. Nếu bật upload tài liệu, thêm các biến R2 runtime như hướng dẫn ở trên:
   `STORAGE_ENDPOINT`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY_ID`,
   `STORAGE_SECRET_ACCESS_KEY`, `STORAGE_PUBLIC_URL` và
   `STORAGE_REGION=auto`. Không cấu hình R2 thì fallback lưu file cục bộ
   không phù hợp với Worker.

Tạo `AUTH_SECRET` trên Windows PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

OpenNext yêu cầu Node.js compatibility; cấu hình này nằm trong
[`wrangler.jsonc`](./wrangler.jsonc). Hỗ trợ `proxy.ts` của OpenNext còn
được đánh dấu experimental. Đã kiểm tra build OpenNext và Worker preview
cục bộ; vẫn cần redeploy trên tài khoản Cloudflare thật để kiểm tra secrets,
kết nối PostgreSQL và R2 thực tế.

## Kiểm thử E2E (Playwright)

Các bài kiểm thử tạo tài khoản, tin nhắn, tài liệu PDF và yêu cầu hỗ trợ
tạm thời. Chúng chỉ chạy với PostgreSQL cục bộ có tên database chứa `e2e`
hoặc `test`; cấu hình sẽ từ chối host bên ngoài và không tái sử dụng server
đang chạy. Không dùng database Neon/production cho E2E.

1. Tạo database PostgreSQL riêng tên `chemshare_e2e` và đặt chuỗi kết nối
   cục bộ trong PowerShell:

   ```powershell
   $env:E2E_DATABASE_URL = "postgresql://postgres:password@localhost:5432/chemshare_e2e"
   $env:DIRECT_URL = $env:E2E_DATABASE_URL
   npm run db:deploy
   ```

2. Cài trình duyệt Playwright (chỉ cần lần đầu), rồi chạy bộ test:

   ```powershell
   npx playwright install chromium
   npm run test:e2e
   Remove-Item Env:E2E_DATABASE_URL
   Remove-Item Env:DIRECT_URL
   ```

Test tự tạo và dọn fixture có tiền tố riêng cho từng lượt chạy. Chỉ các
fixture đó bị xóa; không reset hoặc truncate database. Các luồng được bao
phủ gồm đặt lại mật khẩu vào mailbox, chat, xem trước/tải PDF, quyền Admin
và xử lý yêu cầu hỗ trợ.

## Sao lưu và kiểm tra tình trạng

- Health endpoint `GET /api/health` kiểm tra kết nối database, không trả
  thông tin nhạy cảm và không cache kết quả. Dùng `npm run health:check` để
  kiểm tra `http://localhost:3000/api/health`, hoặc đặt `HEALTH_URL` trong
  PowerShell để kiểm tra URL triển khai.
- Sao lưu PostgreSQL qua `pg_dump` dạng custom archive:

  ```powershell
  $env:DIRECT_URL = "postgresql://..."
  npm run backup:db
  ```

  Mặc định file được lưu ngoài repository tại
  `%USERPROFILE%\.chemshare\backups`. Có thể đặt `CHEMSHARE_BACKUP_DIR` để
  chọn thư mục khác, nhưng thư mục phải nằm ngoài repository. Script không
  tự xóa bản sao cũ; bảo vệ backup vì chúng chứa toàn bộ dữ liệu ứng dụng.
- Cài PostgreSQL command-line tools để có `pg_dump`. Luyện khôi phục bằng
  `pg_restore` vào một database trống riêng trước khi cần phục hồi thật;
  không chạy tùy chọn ghi đè trên database production nếu chưa có kế hoạch
  và xác nhận rõ ràng. Lên lịch `npm run backup:db` và
  `npm run health:check` bằng Task Scheduler/cron theo nhu cầu vận hành.

## Script

```bash
npm run dev             # chạy dev server (Turbopack)
npm run build           # build production Next.js (Vercel/Node)
npm run build:cloudflare # build Worker qua OpenNext
npm run preview:cloudflare # preview bằng môi trường Workers cục bộ
npm run deploy:cloudflare  # migration + build + deploy qua Wrangler
npm run start            # chạy bản build production
npm run lint              # kiểm tra ESLint
npm run format             # format code bằng Prettier
npm run format:check        # kiểm tra format mà không sửa
npm run db:generate          # sinh Prisma Client sau khi đổi schema
npm run db:migrate            # tạo + áp dụng migration mới (dev)
npm run db:deploy              # áp migration đã có, KHÔNG tạo mới (Vercel/Cloudflare có thể cấu hình chạy trước build)
npm run db:seed                # chạy lại seed dữ liệu mẫu
npm run db:studio                # mở Prisma Studio (xem/sửa dữ liệu qua UI)
npm run test:unit                # toàn bộ unit test trong thư mục tests/
npm run test:e2e                # E2E trên database test PostgreSQL cục bộ
npm run backup:db               # sao lưu DIRECT_URL bằng pg_dump
npm run health:check            # kiểm tra /api/health
```

## Cấu trúc thư mục

```
prisma/           # schema.prisma, migrations, seed.ts (ở gốc dự án — quy ước của Prisma CLI)
public/           # Tệp tĩnh; gồm PDF giới thiệu dự án và tham khảo pháp lý
src/
  app/
    (public)/     # Trang chủ, tìm kiếm, hồ sơ thành viên, tài liệu, tiện ích Hóa học
    (auth)/       # Đăng ký, đăng nhập, quên/đặt lại mật khẩu, xác thực email
    (dashboard)/  # Hồ sơ, đăng tải, tài liệu của tôi, thông báo
    (mail)/       # Hộp thư nội bộ, đăng nhập và thiết lập mật khẩu hộp thư
    (admin)/      # Dashboard quản trị, phê duyệt, quản lý người dùng/danh mục
    api/          # Route handlers cho auth, tài liệu, tin nhắn và hộp thư
  components/     # UI components theo domain (ui, layout, documents, admin, tools, auth)
  lib/            # Tiện ích dùng chung, hằng số, validators (Zod)
  server/         # Lớp service & repository (business logic tách khỏi route handler)
  types/          # Định nghĩa TypeScript dùng chung
  hooks/          # React hooks dùng chung
  auth.ts         # Cấu hình Auth.js đầy đủ (Credentials provider)
  auth.config.ts  # Phần cấu hình Auth.js không đụng Prisma (callback phân quyền)
  proxy.ts        # Middleware phân quyền theo route (quy ước Next.js 16)
```

Mỗi thư mục còn trống hiện có một `README.md` ghi rõ giai đoạn nào sẽ lấp
đầy nó và nội dung dự kiến — xem `ROADMAP.md` để có bức tranh tổng thể.

Xem thêm [`NEXTJS_NOTES.md`](./NEXTJS_NOTES.md) cho các lưu ý quan trọng về
Next.js 16 (breaking changes) cần tuân thủ xuyên suốt dự án.

### Ngôn ngữ giao diện

Website hỗ trợ lựa chọn **Tiếng Việt (`vi`)** và **English (`en`)** bằng nút
VI/EN trên thanh điều hướng. Lựa chọn được lưu trong cookie `locale` trong
365 ngày và áp dụng cho khung điều hướng cùng thẻ ngôn ngữ HTML. Phần nội dung
do thành viên cung cấp không được dịch tự động để tránh thay đổi ý nghĩa.

PDF giới thiệu dự án và các văn bản pháp luật tham khảo được tạo bằng
`npm run generate:legal-pdf` (cài Chromium lần đầu bằng
`npx playwright install chromium`). Đây là bản tóm tắt có liên kết tra cứu
nguồn chính thức, trình bày theo khổ A4 và tham khảo thể thức tại Nghị định
30/2020/NĐ-CP; tài liệu không thay thế toàn văn luật hoặc tư vấn pháp lý.

PDF hướng dẫn sử dụng website được tạo bằng `npm run generate:user-guide-pdf`.
Tài liệu bao quát luồng thành viên, công cụ Hóa học và khu quản trị; link
được đặt ở footer website. Cả hai PDF đều là file tĩnh trong `public/`.

## Giấy phép

Dự án nội bộ — chưa xác định giấy phép công khai.
