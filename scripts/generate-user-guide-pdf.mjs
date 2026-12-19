import { mkdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectConfig = JSON.parse(
  readFileSync(new URL("../project.config.json", import.meta.url), "utf8"),
);
const outputPath = resolve(
  scriptDirectory,
  "../public/huong-dan-su-dung-nguyen-to.pdf",
);
const updatedDate = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "long",
}).format(new Date());

const html = `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="utf-8">
    <title>${projectConfig.name} — Hướng dẫn sử dụng website</title>
    <style>
      @page {
        size: A4;
        margin: 19mm 17mm 19mm;
        @bottom-left {
          content: "NGUYÊN TỐ · HƯỚNG DẪN SỬ DỤNG";
          color: #64748b;
          font: 8pt Arial, sans-serif;
        }
        @bottom-right {
          content: "Trang " counter(page);
          color: #64748b;
          font: 8pt Arial, sans-serif;
        }
      }
      * { box-sizing: border-box; }
      body {
        color: #1d2b38;
        font: 10.5pt/1.5 Arial, "Segoe UI", sans-serif;
        margin: 0;
      }
      h1, h2, h3, h4, p { margin-top: 0; }
      h1 { font-size: 30pt; line-height: 1.15; }
      h2 {
        border-bottom: 1px solid #d5e0e6;
        color: #12324b;
        font-size: 19pt;
        line-height: 1.25;
        margin: 0 0 12pt;
        padding-bottom: 7pt;
        break-after: avoid;
      }
      h3 {
        color: #146f73;
        font-size: 12.5pt;
        line-height: 1.3;
        margin: 15pt 0 5pt;
        break-after: avoid;
      }
      h4 {
        color: #12324b;
        font-size: 10.5pt;
        margin: 10pt 0 4pt;
        break-after: avoid;
      }
      p { margin-bottom: 7pt; }
      ul, ol { margin: 4pt 0 9pt; padding-left: 19pt; }
      li { margin: 0 0 4pt; padding-left: 2pt; }
      a { color: #146f73; }
      code {
        background: #edf3f5;
        border-radius: 3pt;
        color: #153449;
        font: 9pt Consolas, monospace;
        padding: 1pt 3pt;
      }
      table {
        border-collapse: collapse;
        font-size: 9.5pt;
        margin: 8pt 0 12pt;
        width: 100%;
      }
      th, td {
        border: 1px solid #d5e0e6;
        padding: 6pt 7pt;
        text-align: left;
        vertical-align: top;
      }
      th {
        background: #eaf2f4;
        color: #12324b;
        font-weight: 700;
      }
      tr, .card, .callout, .step { break-inside: avoid; }
      .cover {
        background: linear-gradient(145deg, #102d45, #174b5c 65%, #146f73);
        border-radius: 16pt;
        color: #fff;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        min-height: 255mm;
        overflow: hidden;
        padding: 22mm 17mm;
        page-break-after: always;
        position: relative;
      }
      .cover::after {
        border: 1px solid rgba(255,255,255,.18);
        border-radius: 50%;
        content: "";
        height: 110mm;
        position: absolute;
        right: -37mm;
        top: 23mm;
        width: 110mm;
      }
      .cover-brand {
        color: #b6f0e2;
        font-size: 11pt;
        font-weight: 700;
        letter-spacing: 2pt;
        text-transform: uppercase;
      }
      .cover-content { margin: auto 0; position: relative; z-index: 1; }
      .cover-kicker {
        color: #b6f0e2;
        font-size: 10pt;
        font-weight: 700;
        letter-spacing: 1.5pt;
        margin-bottom: 12pt;
        text-transform: uppercase;
      }
      .cover h1 { color: #fff; margin: 0 0 15pt; max-width: 145mm; }
      .cover-subtitle {
        color: #e0edf1;
        font-size: 14pt;
        line-height: 1.45;
        max-width: 135mm;
      }
      .cover-badge {
        border: 1px solid rgba(255,255,255,.32);
        border-radius: 8pt;
        color: #f3fbfc;
        display: inline-block;
        font-size: 9pt;
        margin-top: 12pt;
        padding: 7pt 10pt;
      }
      .cover-meta {
        border-top: 1px solid rgba(255,255,255,.24);
        color: #d3e4e9;
        font-size: 9pt;
        padding-top: 10pt;
        position: relative;
        z-index: 1;
      }
      .contents { page-break-after: always; }
      .contents h2 { margin-bottom: 16pt; }
      .contents ol { list-style: none; margin: 0; padding: 0; }
      .contents li { border-bottom: 1px dotted #b9c9d1; margin: 0; padding: 8pt 2pt; }
      .contents a { color: #12324b; font-weight: 600; text-decoration: none; }
      .chapter { break-before: page; }
      .chapter-intro { color: #526476; font-size: 11pt; }
      .card {
        background: #f3f7f8;
        border: 1px solid #dbe5e9;
        border-radius: 7pt;
        margin: 8pt 0;
        padding: 9pt 11pt;
      }
      .card h3, .card h4 { margin-top: 0; }
      .card p:last-child, .card ul:last-child, .card ol:last-child { margin-bottom: 0; }
      .callout {
        background: #eef8f7;
        border-left: 3px solid #16827e;
        margin: 9pt 0;
        padding: 8pt 11pt;
      }
      .warning {
        background: #fff6eb;
        border-left-color: #e0784f;
      }
      .step {
        border: 1px solid #dbe5e9;
        border-radius: 7pt;
        margin: 7pt 0;
        padding: 8pt 10pt;
      }
      .step strong { color: #12324b; }
      .small { color: #526476; font-size: 9pt; }
      .muted { color: #526476; }
      .route { color: #146f73; font: 9pt Consolas, monospace; }
      .formula {
        background: #102d45;
        border-radius: 6pt;
        color: #fff;
        font: 11pt Consolas, monospace;
        margin: 7pt 0;
        padding: 8pt 10pt;
      }
      .role { color: #146f73; font-weight: 700; }
      .page-note {
        border-top: 1px solid #d5e0e6;
        color: #526476;
        font-size: 8.5pt;
        margin-top: 14pt;
        padding-top: 7pt;
      }
      @media print {
        a { text-decoration: underline; }
      }
    </style>
  </head>
  <body>
    <section class="cover">
      <div class="cover-brand">${projectConfig.name} · Cẩm nang hướng dẫn</div>
      <div class="cover-content">
        <p class="cover-kicker">Hướng dẫn sử dụng website</p>
        <h1>Học, tra cứu<br>và chia sẻ Hóa học</h1>
        <p class="cover-subtitle">
          Hướng dẫn từng bước cho khách truy cập, thành viên, người kiểm duyệt
          và quản trị viên.
        </p>
        <span class="cover-badge">Tài liệu thao tác · Phiên bản cập nhật ${updatedDate}</span>
      </div>
      <div class="cover-meta">
        Tài liệu dành cho ${projectConfig.audience.vi}, hướng dẫn sử dụng các
        chức năng chính của website.
        Không phải văn bản do cơ quan nhà nước ban hành.
      </div>
    </section>

    <section class="contents">
      <h2>Mục lục</h2>
      <ol>
        <li><a href="#overview">1. Làm quen với website và điều hướng</a></li>
        <li><a href="#account">2. Tạo tài khoản, xác thực và mật khẩu</a></li>
        <li><a href="#documents">3. Tìm, xem và tải tài liệu</a></li>
        <li><a href="#contribute">4. Đăng tài liệu và quản lý hồ sơ</a></li>
        <li><a href="#community">5. Hồ sơ thành viên, tin nhắn và thông báo</a></li>
        <li><a href="#mailbox">6. Hộp thư nội bộ và khôi phục tài khoản</a></li>
        <li><a href="#tools">7. Năm tiện ích Hóa học</a></li>
        <li><a href="#admin">8. Hướng dẫn dành cho kiểm duyệt viên và Admin</a></li>
        <li><a href="#safety">9. An toàn, quyền riêng tư và sử dụng có trách nhiệm</a></li>
        <li><a href="#troubleshooting">10. Xử lý tình huống thường gặp</a></li>
        <li><a href="#system">11. Chức năng nền và phạm vi tài liệu</a></li>
      </ol>
      <div class="callout">
        <strong>Bắt đầu nhanh:</strong> mở <code>/search</code> để tìm tài liệu,
        <code>/tools</code> để dùng công cụ Hóa học; đăng nhập để tải file,
        đăng tài liệu, nhắn tin hoặc xem hồ sơ cá nhân.
      </div>
    </section>

    <section class="chapter" id="overview">
      <h2>1. Làm quen với website và điều hướng</h2>
      <p class="chapter-intro">
        ${projectConfig.name} là nền tảng chia sẻ tài liệu Hóa học có kiểm duyệt
        dành cho ${projectConfig.audience.vi}, đồng thời
        cung cấp các công cụ tra cứu và tính toán chạy ngay trên trình duyệt.
      </p>
      <h3>Trang chủ</h3>
      <p>
        Trang chủ giới thiệu kho tài liệu, ô tìm kiếm nhanh, chuyên mục phổ
        biến, tài liệu mới nhất, tài liệu nổi bật và thống kê tổng quan. Chọn
        một chuyên mục để mở kết quả đã lọc, hoặc chọn <strong>Khám phá tài liệu</strong>
        để xem thư viện.
      </p>
      <h3>Các mục chính trên thanh điều hướng</h3>
      <table>
        <thead><tr><th>Mục</th><th>Dùng để</th><th>Đăng nhập?</th></tr></thead>
        <tbody>
          <tr><td>Tìm tài liệu</td><td>Tìm kiếm và lọc tài liệu đã công khai.</td><td>Không</td></tr>
          <tr><td>Tiện ích Hóa học</td><td>Mở bảng tuần hoàn, máy tính và công cụ tra cứu.</td><td>Không</td></tr>
          <tr><td>Hộp thư</td><td>Mở hộp thư nội bộ nhận thư hệ thống.</td><td>Cần mật khẩu hộp thư riêng</td></tr>
          <tr><td>Tin nhắn</td><td>Xem danh sách trò chuyện với thành viên.</td><td>Có</td></tr>
          <tr><td>Đăng tài liệu</td><td>Gửi tài liệu mới để kiểm duyệt.</td><td>Có</td></tr>
          <tr><td>Hồ sơ cá nhân</td><td>Chỉnh sửa thông tin, đổi mật khẩu và xem tài liệu đã đăng.</td><td>Có</td></tr>
        </tbody>
      </table>
      <p>
        Nút giao diện sáng/tối đổi cách hiển thị trên thiết bị hiện tại. Trên
        màn hình nhỏ, một số liên kết được xếp thành nhiều hàng; thao tác vẫn
        giống phiên bản máy tính.
      </p>
      <div class="callout">
        Có thể duyệt trang chủ, tìm tài liệu, xem hồ sơ công khai và dùng năm
        tiện ích mà chưa đăng nhập. Tài khoản cần thiết cho các thao tác cá nhân
        như tải file, đăng nội dung, gửi tin nhắn và xem hộp thư riêng.
      </div>
      <div class="callout">
        <strong>Chuyển ngôn ngữ:</strong> bấm nút <strong>VI/EN</strong> trên
        thanh điều hướng. Lựa chọn hỗ trợ Tiếng Việt và English, được lưu trên
        thiết bị và áp dụng cho khung điều hướng chung. Nội dung do thành viên
        đăng tải giữ nguyên ngôn ngữ gốc.
      </div>
    </section>

    <section class="chapter" id="account">
      <h2>2. Tạo tài khoản, xác thực và mật khẩu</h2>
      <h3>Đăng ký và xác thực email</h3>
      <ol>
        <li>Mở <code>/register</code>, nhập tên hiển thị và email đang sử dụng.</li>
        <li>Tạo mật khẩu website, nhập lại để xác nhận.</li>
        <li>Tạo thêm mật khẩu hộp thư nội bộ và xác nhận. Mật khẩu này phải riêng, không dùng lại mật khẩu website.</li>
        <li>Gửi biểu mẫu, mở thư xác thực và bấm liên kết để kích hoạt tài khoản.</li>
      </ol>
      <p>
        Nếu chưa xác thực email, hãy hoàn tất bước xác thực trước khi đăng nhập.
        Nếu website báo email hoặc mật khẩu không đúng, kiểm tra lại địa chỉ,
        trạng thái xác thực và bàn phím Caps Lock.
      </p>
      <h3>Đăng nhập</h3>
      <p>
        Mở <code>/login</code>, nhập email và <strong>mật khẩu website</strong>.
        Nếu được chuyển đến trang đăng nhập sau khi chọn một tính năng, đăng
        nhập xong hệ thống sẽ đưa bạn quay lại mục đó.
      </p>
      <h3>Đổi mật khẩu khi đang đăng nhập</h3>
      <ol>
        <li>Mở hồ sơ cá nhân từ tên/avatar ở thanh điều hướng.</li>
        <li>Trong phần <strong>Đổi mật khẩu</strong>, nhập mật khẩu hiện tại, mật khẩu mới và xác nhận mật khẩu mới.</li>
        <li>Chọn <strong>Đổi mật khẩu</strong>; nếu mật khẩu hiện tại sai, kiểm tra và thử lại.</li>
      </ol>
      <h3>Quên mật khẩu website</h3>
      <ol>
        <li>Tại trang đăng nhập, chọn <strong>Quên mật khẩu?</strong> và nhập email tài khoản.</li>
        <li>Mở <code>/mail/login</code> bằng email tài khoản và mật khẩu hộp thư riêng.</li>
        <li>Mở thư đặt lại mật khẩu, bấm <strong>Đặt lại mật khẩu</strong>, nhập mật khẩu mới hai lần.</li>
      </ol>
      <div class="callout warning">
        Liên kết đặt lại mật khẩu có thời hạn một giờ và chỉ dùng một lần.
        Đừng gửi liên kết hoặc mật khẩu cho người khác. Nếu quên mật khẩu hộp
        thư nhưng vẫn vào được website, đăng nhập website rồi mở
        <code>/mail/setup</code> để đặt lại mật khẩu hộp thư.
      </div>
    </section>

    <section class="chapter" id="documents">
      <h2>3. Tìm, xem và tải tài liệu</h2>
      <h3>Tìm kiếm và lọc</h3>
      <ol>
        <li>Mở <code>/search</code> hoặc dùng ô tìm kiếm trên trang chủ.</li>
        <li>Nhập một phần tiêu đề, từ khóa hoặc tên tác giả.</li>
        <li>Có thể chọn chuyên đề và lớp học; để trống bộ lọc nếu muốn mở rộng kết quả.</li>
        <li>Chọn <strong>Tìm kiếm</strong>. Nếu có nhiều trang kết quả, dùng số trang ở cuối danh sách.</li>
      </ol>
      <p>
        Có thể bấm từ khóa trên trang tài liệu để tìm thêm nội dung cùng chủ
        đề. Trang chủ cũng cho phép mở chuyên mục, xem tài liệu mới và tài liệu
        được cộng đồng quan tâm.
      </p>
      <h3>Trang chi tiết tài liệu</h3>
      <p>
        Mở thẻ tài liệu để xem tiêu đề, mô tả, tác giả, người đăng, chuyên đề,
        lớp học, từ khóa, ngày đăng, lượt xem và lượt tải. Chọn tên người đăng
        để xem hồ sơ công khai; chọn chuyên đề hoặc từ khóa để tìm nội dung liên quan.
      </p>
      <h3>Xem trước và tải xuống</h3>
      <ul>
        <li><strong>PDF:</strong> xem trong khung xem trước hoặc chọn <strong>Mở PDF toàn màn hình</strong>.</li>
        <li><strong>DOCX/PPTX:</strong> hiện chưa có xem trước trực tiếp; tải file về để mở bằng ứng dụng phù hợp.</li>
        <li><strong>Tải file:</strong> đăng nhập rồi chủ động bấm nút <strong>Tải xuống</strong>. Chỉ mở trang tài liệu không tự tải file.</li>
      </ul>
      <div class="callout">
        Tải xuống cần tài khoản đã đăng nhập. Số lượt xem và lượt tải được
        thống kê riêng; thao tác tải chỉ được ghi nhận khi bấm nút tải.
      </div>
      <p>
        Tài liệu do thành viên đăng chưa xuất hiện công khai cho tới khi được
        duyệt. Chủ tài liệu và người có quyền kiểm duyệt vẫn xem được trạng
        thái của nội dung mình phụ trách.
      </p>
    </section>

    <section class="chapter" id="contribute">
      <h2>4. Đăng tài liệu và quản lý hồ sơ</h2>
      <h3>Gửi tài liệu để kiểm duyệt</h3>
      <ol>
        <li>Đăng nhập, mở <code>/upload</code> hoặc chọn <strong>Đăng tài liệu</strong>.</li>
        <li>Nhập tiêu đề và chọn chuyên đề. Mô tả, lớp học, từ khóa phân cách bằng dấu phẩy và tên tác giả giúp người đọc tìm đúng tài liệu.</li>
        <li>Chọn tệp PDF, DOCX hoặc PPTX. Giới hạn hiển thị hiện tại là 25 MB; giới hạn thực tế còn phụ thuộc cấu hình máy chủ.</li>
        <li>Kiểm tra thông tin rồi chọn <strong>Đăng tải tài liệu</strong>. Chờ thông báo gửi thành công.</li>
      </ol>
      <p>
        Sau khi gửi, tài liệu có trạng thái <strong>Chờ duyệt</strong>. Kiểm duyệt
        viên có thể duyệt hoặc từ chối kèm lý do. Xem trạng thái và số lượt xem/tải
        trong hồ sơ cá nhân; thông báo sẽ xuất hiện khi có kết quả xử lý.
      </p>
      <h3>Hồ sơ cá nhân</h3>
      <p>
        Mở hồ sơ từ tên hoặc ảnh đại diện trên thanh điều hướng. Trang hiển thị
        thống kê tài liệu đã đăng, lượt xem và lượt tải, cùng trạng thái từng
        tài liệu. Phần chỉnh sửa cho phép cập nhật tên hiển thị, đường dẫn ảnh
        đại diện và phần giới thiệu ngắn. Chọn <strong>Lưu thay đổi</strong> để áp dụng.
      </p>
      <h3>Hồ sơ công khai</h3>
      <p>
        Trang thành viên hiển thị thông tin giới thiệu và tối đa các tài liệu
        đã duyệt mới nhất. Thành viên đã đăng nhập có thể chọn <strong>Nhắn tin</strong>;
        khách truy cập cần đăng nhập trước.
      </p>
      <div class="callout warning">
        Chỉ đăng tệp mà bạn có quyền chia sẻ. Kiểm duyệt không đồng nghĩa với
        xác nhận tính chính xác tuyệt đối hoặc bảo đảm tài liệu không có tranh
        chấp bản quyền.
      </div>
    </section>

    <section class="chapter" id="community">
      <h2>5. Hồ sơ thành viên, tin nhắn và thông báo</h2>
      <h3>Nhắn tin riêng</h3>
      <ol>
        <li>Mở trang chi tiết tài liệu, chọn tên người đăng; hoặc mở hồ sơ thành viên từ danh sách phù hợp.</li>
        <li>Đăng nhập nếu được yêu cầu, rồi chọn <strong>Nhắn tin</strong>.</li>
        <li>Nhập nội dung ở cuối khung chat. Nhấn Enter để gửi; Shift+Enter để xuống dòng.</li>
        <li>Đóng khung chat khi xong. Cuộc trò chuyện vẫn có thể mở lại ở mục <code>/messages</code>.</li>
      </ol>
      <p>
        Trang <strong>Tin nhắn</strong> liệt kê các cuộc trò chuyện, tin cuối và
        số tin chưa đọc. Chọn <strong>Mở chat</strong> để xem/nhắn tiếp. Nếu danh
        sách chưa hiện cuộc trò chuyện mới, tải lại trang hoặc kiểm tra kết nối.
      </p>
      <h3>Thông báo</h3>
      <p>
        Mục <code>/notifications</code> lưu thông báo cá nhân, ví dụ kết quả
        kiểm duyệt tài liệu. Chọn một thông báo để đánh dấu đã đọc; nếu có nhiều
        thông báo chưa đọc, dùng <strong>Đánh dấu tất cả đã đọc</strong>.
      </p>
      <div class="callout">
        Tin nhắn riêng tư dành cho thành viên có tài khoản. Hãy trao đổi lịch
        sự, không gửi mật khẩu, mã xác thực hoặc liên kết khôi phục tài khoản
        qua chat.
      </div>
    </section>

    <section class="chapter" id="mailbox">
      <h2>6. Hộp thư nội bộ và khôi phục tài khoản</h2>
      <p>
        Hộp thư nội bộ là khu vực riêng của website để nhận thư hệ thống, đặc
        biệt là liên kết đặt lại mật khẩu. Đây <strong>không phải</strong> một
        tài khoản Gmail/Email bên ngoài và không dùng chung mật khẩu đăng nhập website.
      </p>
      <h3>Đăng nhập và đọc thư</h3>
      <ol>
        <li>Mở <code>/mail/login</code>.</li>
        <li>Nhập email đã đăng ký và mật khẩu hộp thư riêng.</li>
        <li>Chọn thư trong danh sách bên trái để đọc nội dung; thư được đánh dấu đã đọc khi mở.</li>
        <li>Dùng <strong>Làm mới</strong> để kiểm tra thư mới, hoặc đăng xuất hộp thư khi dùng xong.</li>
      </ol>
      <h3>Thiết lập hộp thư cho tài khoản cũ</h3>
      <p>
        Nếu đã đăng nhập website nhưng chưa có mật khẩu hộp thư, mở
        <code>/mail/setup</code>, tạo mật khẩu mới và xác nhận. Tính năng này
        yêu cầu phiên đăng nhập website còn hiệu lực.
      </p>
      <h3>Mất quyền truy cập cả website và hộp thư</h3>
      <ol>
        <li>Mở <code>/mail/contact-admin</code>.</li>
        <li>Điền email tài khoản bị mất, email khác để nhận phản hồi và mô tả vấn đề.</li>
        <li>Gửi yêu cầu, sau đó lưu mã yêu cầu và liên kết theo dõi riêng ngay lập tức.</li>
        <li>Mở liên kết theo dõi để xem trạng thái và phản hồi của quản trị viên.</li>
      </ol>
      <div class="callout warning">
        Liên kết theo dõi yêu cầu hỗ trợ có thể mở thông tin riêng tư và hết hạn
        sau 30 ngày. Không chia sẻ liên kết này. Nếu email xác nhận không tới,
        hãy dùng liên kết được hiển thị ngay sau khi gửi; việc gửi email phản
        hồi phụ thuộc cấu hình máy chủ.
      </div>
    </section>

    <section class="chapter" id="tools">
      <h2>7. Năm tiện ích Hóa học</h2>
      <p>
        Mở <code>/tools</code> và chọn công cụ. Các tiện ích chạy trên trình
        duyệt, không cần đăng nhập; hãy kiểm tra dữ liệu đầu vào và đối chiếu
        kết quả với tài liệu học tập khi cần.
      </p>
      <h3>7.1. Bảng tuần hoàn và mô hình nguyên tử</h3>
      <ol>
        <li>Mở bảng tuần hoàn; tìm theo tên, ký hiệu hoặc số hiệu nguyên tử.</li>
        <li>Chọn ô nguyên tố để xem dữ liệu, cấu hình electron và số electron theo từng lớp.</li>
        <li>Rê chuột để thay đổi góc nhìn; kéo để xoay giữ góc. Có thể dùng phím mũi tên khi canvas được chọn.</li>
      </ol>
      <p>
        Mô hình có hạt nhân phát sáng và đám mây chấm màu theo lớp electron.
        Đây là hình minh họa trực quan theo lớp, không phải mô phỏng cơ học
        lượng tử chính xác và không khẳng định electron chạy trên quỹ đạo cố định.
      </p>
      <h3>7.2. Tính khối lượng mol</h3>
      <p>
        Tìm hợp chất theo tên hoặc công thức, chọn một hay nhiều chất rồi bấm
        <strong>Tính các chất đã chọn</strong> để so sánh. Hoặc nhập công thức
        bất kỳ và bấm <strong>Tính khối lượng mol</strong>. Kết quả gồm tổng
        g/mol và bảng số nguyên tử, khối lượng, phần khối lượng từng nguyên tố.
      </p>
      <p>
        Bộ phân tích hỗ trợ ngoặc lồng nhau và nước kết tinh; ví dụ
        <code>Ca(OH)2</code>, <code>Al2(SO4)3</code>,
        <code>CuSO4.5H2O</code> hoặc <code>K4[Fe(CN)6]</code>. Dấu chấm trong
        công thức hydrat nên nhập liền với số phân tử nước như ví dụ.
      </p>
      <h3>7.3. Cân bằng phương trình</h3>
      <ol>
        <li>Tìm chất theo tên hoặc công thức.</li>
        <li>Dùng nút <strong>Vế trái</strong> và <strong>Vế phải</strong> để thêm chất vào hai phía; dấu cộng và mũi tên được ghép tự động.</li>
        <li>Đảm bảo mỗi vế có ít nhất một chất, rồi bấm <strong>Cân bằng phương trình</strong>.</li>
        <li>Hoặc chọn ví dụ có sẵn; mở phần nhập trực tiếp để gõ dạng <code>Fe + O2 -&gt; Fe2O3</code>.</li>
      </ol>
      <p>
        Kết quả hiển thị hệ số của từng chất và phương trình đã cân bằng. Công
        cụ cân bằng số nguyên tử trong phương trình được nhập; nó không tự xác
        định phản ứng có thực sự xảy ra trong điều kiện thí nghiệm hay không.
      </p>
      <h3>7.4. Chuyển đổi nồng độ</h3>
      <p>
        Nhập công thức chất tan, sau đó nhập <strong>đúng hai</strong> trong ba
        đại lượng: nồng độ mol C<sub>M</sub> (mol/L), phần trăm khối lượng C%
        (%) và khối lượng riêng D (g/mL). Để trống đại lượng cần tính, rồi
        chọn <strong>Chuyển đổi nồng độ</strong>. Kết quả hiển thị cả ba đại
        lượng cùng nồng độ khối lượng (g/L).
      </p>
      <div class="formula">C<sub>M</sub> = (10 × D × C%) / M</div>
      <p>
        Trong đó M là khối lượng mol do công cụ tính từ công thức chất tan.
        Các nút ví dụ H₂SO₄, NaOH và NaCl chỉ điền dữ liệu minh họa; hãy thay
        bằng số liệu của bài toán.
      </p>
      <h3>7.5. Tra cứu công thức</h3>
      <p>
        Tìm trong thư viện hợp chất theo tên, tên thường gọi hoặc công thức;
        dùng chip nhóm chất để lọc. Chọn <strong>Tính M</strong> bên cạnh kết
        quả để chuyển công thức sang máy tính khối lượng mol. Nếu thư viện nội
        bộ chưa có chất, nhập truy vấn rồi chọn <strong>Tìm trên Google</strong>
        để mở một tab bên ngoài.
      </p>
      <div class="callout warning">
        Kết quả Google là nguồn ngoài, không được website kiểm duyệt hoặc bảo
        đảm chính xác. Kiểm tra tác giả và độ tin cậy của nguồn trước khi trích dẫn.
      </div>
    </section>

    <section class="chapter" id="admin">
      <h2>8. Hướng dẫn dành cho kiểm duyệt viên và Admin</h2>
      <p class="chapter-intro">
        Các trang quản trị yêu cầu tài khoản được cấp đúng vai trò. Không tự
        cấp quyền cho mình; liên hệ người quản trị hệ thống nếu không thấy mục cần dùng.
      </p>
      <table>
        <thead><tr><th>Vai trò</th><th>Các khu vực chính</th></tr></thead>
        <tbody>
          <tr><td><span class="role">Moderator</span></td><td>Dashboard, hàng chờ phê duyệt, quản lý/xem tài liệu và thống kê tải xuống.</td></tr>
          <tr><td><span class="role">Admin</span></td><td>Các quyền kiểm duyệt; thêm quản lý người dùng, danh mục, nhật ký hoạt động và yêu cầu hỗ trợ.</td></tr>
          <tr><td><span class="role">Thành viên</span></td><td>Hồ sơ, đăng tài liệu, tin nhắn, thông báo và các chức năng sử dụng thông thường.</td></tr>
        </tbody>
      </table>
      <h3>Dashboard và phê duyệt</h3>
      <ol>
        <li>Mở Dashboard quản trị để xem số tài liệu chờ duyệt, tổng tài liệu, người dùng (Admin) và lượt tải.</li>
        <li>Vào <strong>Hàng chờ phê duyệt</strong>; đọc mô tả, danh mục, thông tin người gửi và chọn <strong>Xem file</strong> để kiểm tra bản tải lên.</li>
        <li>Chọn <strong>Duyệt</strong> nếu phù hợp. Nếu từ chối, nhập lý do rõ ràng (ít nhất 5 ký tự) rồi xác nhận.</li>
        <li>Người gửi nhận thông báo khi trạng thái thay đổi. Nếu tài liệu vừa được người khác xử lý, tải lại hàng chờ.</li>
      </ol>
      <h3>Quản lý tài liệu và thống kê</h3>
      <p>
        Trang <strong>Quản lý tài liệu</strong> cho phép lọc Tất cả/Chờ duyệt/Đã
        duyệt/Bị từ chối và xem thông tin người đăng. Moderator có thể xem;
        chỉ Admin có nút xóa. Xóa là thao tác quản trị ảnh hưởng tài liệu và
        file lưu trữ, cần kiểm tra kỹ trước khi xác nhận.
      </p>
      <p>
        <strong>Thống kê tải xuống</strong> hiển thị tổng lượt xem/tải, tài liệu
        được tải nhiều, lượt tải theo chuyên đề và các lượt tải gần đây.
      </p>
      <h3>Các mục chỉ Admin</h3>
      <ul>
        <li><strong>Quản lý người dùng:</strong> đổi vai trò, khóa hoặc mở khóa tài khoản. Hệ thống không cho tự đổi vai trò hay tự khóa tài khoản đang đăng nhập.</li>
        <li><strong>Quản lý danh mục:</strong> tạo, sửa tên/ký hiệu/nhóm và xóa chuyên đề. Không thể xóa danh mục vẫn còn tài liệu.</li>
        <li><strong>Nhật ký hoạt động:</strong> xem các thao tác quản trị gần đây như duyệt/từ chối/xóa tài liệu, đổi vai trò, khóa người dùng và cập nhật hỗ trợ.</li>
        <li><strong>Yêu cầu hỗ trợ:</strong> mở ticket, xem email tài khoản và email liên hệ, đổi trạng thái, gửi phản hồi. Trạng thái gồm Mới, Đang xử lý, Chờ người gửi phản hồi và Đã giải quyết.</li>
      </ul>
      <div class="callout warning">
        Chỉ mở yêu cầu hỗ trợ qua giao diện quản trị khi cần. Hạn chế chia sẻ
        dữ liệu ticket, email và nhật ký ra ngoài phạm vi xử lý.
      </div>
    </section>

    <section class="chapter" id="safety">
      <h2>9. An toàn, quyền riêng tư và sử dụng có trách nhiệm</h2>
      <ul>
        <li>Dùng mật khẩu riêng cho website và hộp thư; không gửi mật khẩu, mã xác thực hoặc link khôi phục qua tin nhắn.</li>
        <li>Không chia sẻ liên kết theo dõi hỗ trợ; liên kết này cấp quyền xem ticket cho người đang giữ nó.</li>
        <li>Chỉ đăng tài liệu có quyền chia sẻ; ghi tác giả/nguồn và tôn trọng bản quyền.</li>
        <li>Không tải lên thông tin cá nhân nhạy cảm hoặc nội dung vi phạm pháp luật.</li>
        <li>Kiểm tra file và thông tin mô tả trước khi tải lên; file chờ duyệt chưa phải tài liệu công khai.</li>
        <li>Dùng công cụ Hóa học để tham khảo và học tập; xác minh kết quả quan trọng với nguồn học thuật/giáo viên.</li>
      </ul>
      <p>
        Chọn liên kết <strong>Giới thiệu dự án và tham khảo pháp lý</strong> ở
        footer để đọc PDF giới thiệu, phạm vi xử lý dữ liệu và các văn bản tham
        khảo. Tài liệu pháp lý đó là nội dung tham khảo của dự án, không phải
        tư vấn pháp lý hoặc chứng nhận tuân thủ.
      </p>
    </section>

    <section class="chapter" id="troubleshooting">
      <h2>10. Xử lý tình huống thường gặp</h2>
      <table>
        <thead><tr><th>Tình huống</th><th>Cách xử lý</th></tr></thead>
        <tbody>
          <tr><td>Không tìm thấy tài liệu</td><td>Xóa bớt bộ lọc chuyên đề/lớp, thử từ khóa ngắn hơn hoặc kiểm tra chính tả. Chỉ tài liệu đã duyệt mới xuất hiện công khai.</td></tr>
          <tr><td>Nút tải không hoạt động</td><td>Đăng nhập trước; tải file bằng nút <strong>Tải xuống</strong>. Nếu tài khoản bị khóa hoặc không có quyền, liên hệ Admin.</td></tr>
          <tr><td>Không xem trước được DOCX/PPTX</td><td>Định dạng này chưa có xem trước trong website; dùng nút tải xuống để mở bằng ứng dụng tương thích.</td></tr>
          <tr><td>Đăng tải báo sai định dạng/dung lượng</td><td>Dùng PDF, DOCX hoặc PPTX hợp lệ, kiểm tra kích thước và chọn lại file. Nếu vẫn lỗi, thử lại sau hoặc liên hệ quản trị viên.</td></tr>
          <tr><td>Đăng nhập báo chưa xác thực email</td><td>Mở thư xác thực trong email đăng ký và bấm liên kết. Kiểm tra cả thư rác nếu không thấy thư.</td></tr>
          <tr><td>Quên mật khẩu website</td><td>Dùng <strong>Quên mật khẩu?</strong>, sau đó đăng nhập hộp thư nội bộ bằng mật khẩu hộp thư riêng để mở liên kết.</td></tr>
          <tr><td>Quên cả mật khẩu website và hộp thư</td><td>Dùng <code>/mail/contact-admin</code>, cung cấp email liên hệ khác và lưu liên kết theo dõi ticket.</td></tr>
          <tr><td>Không thấy chat hoặc tin mới</td><td>Đăng nhập, mở mục <strong>Tin nhắn</strong>, kiểm tra huy hiệu chưa đọc; tải lại trang nếu kết nối gián đoạn.</td></tr>
          <tr><td>Liên kết đặt lại mật khẩu hết hạn</td><td>Quay lại trang quên mật khẩu và xin liên kết mới; liên kết chỉ dùng một lần và có hạn một giờ.</td></tr>
          <tr><td>Email không được gửi trong môi trường phát triển</td><td>Máy chủ phát triển có thể ghi liên kết email ra terminal. Trên môi trường triển khai, việc gửi thư phụ thuộc cấu hình SMTP.</td></tr>
        </tbody>
      </table>
      <p>
        Khi cần hỗ trợ, mô tả trang đang dùng, thao tác vừa thực hiện và thông
        báo lỗi. Không gửi mật khẩu, token hoặc thông tin đăng nhập kèm yêu cầu.
      </p>
    </section>

    <section class="chapter" id="system">
      <h2>11. Chức năng nền và phạm vi tài liệu</h2>
      <p>
        Ngoài các trang dành cho người dùng, dự án có hệ thống đăng nhập và
        phân quyền, cơ sở dữ liệu PostgreSQL, lưu trữ file, nhật ký hoạt động,
        API kiểm tra tình trạng dịch vụ và công cụ sao lưu dành cho người vận hành.
        Đây là chức năng kỹ thuật, không cần thao tác trong quá trình học tập thông thường.
      </p>
      <ul>
        <li>File có thể lưu ở dịch vụ tương thích S3 như Cloudflare R2/AWS S3; môi trường phát triển có thể dùng lưu trữ cục bộ.</li>
        <li>Gửi email xác thực/khôi phục trên website triển khai cần cấu hình SMTP; hộp thư nội bộ là vùng riêng do website quản lý.</li>
        <li>Health check, sao lưu/khôi phục cơ sở dữ liệu, triển khai và cấu hình môi trường dành cho người quản trị kỹ thuật.</li>
      </ul>
      <p>
        Tài liệu này bao quát giao diện và luồng thao tác người dùng có trong
        phiên bản hiện tại. Hướng dẫn cài đặt, cấu hình máy chủ, sao lưu và
        khắc phục lỗi kỹ thuật được duy trì riêng trong <code>README.md</code>
        của dự án. Tên menu có thể thay đổi khi website được nâng cấp.
      </p>
      <div class="page-note">
        NGUYÊN TỐ · Hướng dẫn sử dụng website · Cập nhật ${updatedDate}
      </div>
    </section>
  </body>
</html>`;

await mkdir(dirname(outputPath), { recursive: true });

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.pdf({
    path: outputPath,
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
  });
  console.log(`Generated ${outputPath}`);
} finally {
  await browser.close();
}
