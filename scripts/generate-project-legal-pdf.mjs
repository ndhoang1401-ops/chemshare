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
  "../public/gioi-thieu-du-an-va-phap-luat-viet-nam.pdf",
);
const updatedDate = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "long",
}).format(new Date());

const html = `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="utf-8">
    <title>${projectConfig.name} — Giới thiệu dự án và tham khảo pháp lý</title>
    <style>
      @page { size: A4; margin: 20mm 20mm 20mm 30mm; }
      * { box-sizing: border-box; }
      body {
        color: #000;
        font: 13pt/1.2 "Times New Roman", Times, serif;
        margin: 0;
        text-align: justify;
      }
      h1, h2, h3, p { margin-top: 0; }
      h1 {
        font-size: 16pt;
        line-height: 1.25;
        margin: 12pt 0 6pt;
        text-align: center;
      }
      h2 {
        font-size: 14pt;
        line-height: 1.2;
        margin: 15pt 0 6pt;
        break-after: avoid;
      }
      h3 { font-size: 13pt; margin: 0 0 6pt; }
      p { margin-bottom: 6pt; }
      ul, ol { margin: 3pt 0 6pt; padding-left: 22pt; }
      li { margin: 0 0 4pt; }
      a { color: #000; overflow-wrap: anywhere; }
      .cover {
        min-height: 250mm;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        page-break-after: always;
      }
      .official-heading {
        margin-bottom: 30pt;
        text-align: center;
      }
      .national-title {
        font-size: 13pt;
        font-weight: 700;
        margin: 0 0 3pt;
      }
      .national-motto {
        font-size: 13pt;
        font-weight: 700;
        margin: 0;
      }
      .motto-rule {
        border: 0;
        border-top: 1px solid #000;
        margin: 2pt auto 20pt;
        width: 52mm;
      }
      .document-type {
        font-size: 13pt;
        font-weight: 700;
        margin: 0 0 18pt;
        text-align: center;
      }
      .subtitle {
        font-size: 13pt;
        margin: 0 auto 12pt;
        max-width: 140mm;
        text-align: center;
      }
      .cover-note {
        border: 1px solid #777;
        margin: 18pt 0 0;
        padding: 10pt 12pt;
      }
      .meta { font-size: 12pt; margin-top: 18pt; text-align: center; }
      .lead { font-size: 13pt; font-weight: 700; }
      .card {
        border: 1px solid #888;
        margin: 8pt 0;
        padding: 8pt 10pt;
        break-inside: avoid;
      }
      .law-card { border-left: 2px solid #000; }
      .law-card p:last-child, .card p:last-child { margin-bottom: 0; }
      .tag {
        font-size: 11pt;
        font-weight: 700;
        margin-bottom: 3pt;
      }
      .callout {
        border: 1px solid #555;
        margin: 8pt 0;
        padding: 8pt 10pt;
        break-inside: avoid;
      }
      .sources { font-size: 12pt; }
      .sources li { margin-bottom: 6pt; }
      .small { font-size: 11pt; }
      .footer {
        border-top: 1px solid #777;
        font-size: 11pt;
        margin-top: 12pt;
        padding-top: 6pt;
      }
      @media print {
        a { text-decoration: underline; }
      }
    </style>
  </head>
  <body>
    <section class="cover">
      <header class="official-heading">
        <p class="national-title">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
        <p class="national-motto">Độc lập - Tự do - Hạnh phúc</p>
        <hr class="motto-rule">
        <p class="document-type">TÀI LIỆU THAM KHẢO DO DỰ ÁN BIÊN SOẠN</p>
      </header>
      <h1>GIỚI THIỆU DỰ ÁN NGUYÊN TỐ<br>VÀ THAM KHẢO PHÁP LÝ</h1>
      <p class="subtitle">
        Tổng quan nền tảng chia sẻ tài liệu Hóa học và một số quy định Việt
        Nam cần lưu ý khi vận hành dịch vụ trực tuyến.
      </p>
      <div class="cover-note">
        <strong>Mục đích:</strong> giúp thành viên và người vận hành hiểu
        phạm vi dự án, cách xử lý nội dung và dữ liệu, cùng các văn bản pháp
        luật liên quan để tra cứu. Tài liệu này không phải văn bản do cơ quan
        nhà nước ban hành.
      </div>
      <p class="meta">Ngày ${updatedDate}</p>
    </section>

    <h2>1. Về dự án Nguyên Tố</h2>
    <p class="lead">
      ${projectConfig.name} là nền tảng chia sẻ và khám phá tài liệu Hóa học
      dành cho ${projectConfig.audience.vi}.
    </p>
    <p>
      Thành viên có thể tìm tài liệu theo chủ đề, lớp học và từ khóa; gửi
      tài liệu để kiểm duyệt; xem trước PDF và chủ động tải tệp; sử dụng
      công cụ Hóa học như bảng tuần hoàn, tính khối lượng mol và cân bằng
      phương trình. Nền tảng còn có hồ sơ công khai, nhắn tin riêng, hộp thư
      nội bộ và kênh yêu cầu hỗ trợ tài khoản.
    </p>
    <div class="card">
      <h3>Nguyên tắc công khai tài liệu</h3>
      <p>
        Tài liệu thành viên tải lên được giữ ở trạng thái chờ cho tới khi
        kiểm duyệt viên phê duyệt. Việc kiểm duyệt là biện pháp vận hành,
        không phải cam kết rằng tài liệu không thể có tranh chấp quyền,
        sai sót học thuật hoặc vi phạm pháp luật.
      </p>
    </div>

    <h2>2. Dữ liệu và trách nhiệm của thành viên</h2>
    <p>
      Để cung cấp tài khoản và các tính năng, hệ thống có thể xử lý thông
      tin tài khoản/hồ sơ, thông tin liên lạc, nội dung tin nhắn và yêu cầu
      hỗ trợ, tài liệu được gửi lên, cùng nhật ký cần thiết cho bảo mật và
      vận hành. Mật khẩu đăng nhập được lưu dưới dạng giá trị băm, không
      phải văn bản thuần.
    </p>
    <ul>
      <li>Chỉ cung cấp thông tin cần thiết và giữ thông tin tài khoản an toàn.</li>
      <li>
        Chỉ tải lên tài liệu do mình tạo, thuộc phạm vi được phép chia sẻ,
        hoặc đã có quyền/cho phép phù hợp.
      </li>
      <li>
        Ghi nguồn, tác giả và giấy phép khi cần; không chia sẻ công khai sách,
        đề thi, bài giảng hay nội dung có bản quyền nếu chưa được phép.
      </li>
      <li>
        Không đăng thông tin cá nhân của người khác, nội dung trái pháp luật
        hoặc nội dung gây nguy hiểm.
      </li>
    </ul>

    <h2>3. Văn bản pháp luật liên quan</h2>
    <p>
      Các văn bản sau là điểm bắt đầu để tra cứu; phạm vi áp dụng cụ thể còn
      phụ thuộc cách tổ chức, chủ thể vận hành, loại dữ liệu, đối tượng người
      dùng và các văn bản hướng dẫn/sửa đổi hiện hành.
    </p>

    <div class="card law-card">
      <p class="tag">Dữ liệu cá nhân</p>
      <h3>Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15</h3>
      <p>
        Có hiệu lực từ ngày 01/01/2026. Đây là văn bản trọng tâm cần rà soát
        đối với tài khoản, hồ sơ, trò chuyện, yêu cầu hỗ trợ và dữ liệu do
        nhà cung cấp dịch vụ lưu trữ/xử lý. Người vận hành cần xác định mục
        đích và cơ sở xử lý phù hợp, thông báo minh bạch, giới hạn dữ liệu
        cần thiết, bảo vệ dữ liệu, quản lý thời hạn lưu giữ và xử lý yêu cầu
        của chủ thể dữ liệu theo quy định áp dụng. Cần đánh giá riêng nếu
        dịch vụ có người dùng chưa thành niên hoặc chuyển dữ liệu qua nhà
        cung cấp ở nước ngoài.
      </p>
      <p class="small">
        <a href="https://vanban.chinhphu.vn/?pageid=473&amp;q=91%2F2025%2FQH15">
          Tra cứu Luật 91/2025/QH15 trên Cổng văn bản Chính phủ
        </a>
      </p>
    </div>

    <div class="card law-card">
      <p class="tag">Tài liệu thành viên đăng tải</p>
      <h3>
        Luật Sở hữu trí tuệ số 50/2005/QH11 và các luật sửa đổi, bổ sung
        (trong đó có Luật số 07/2022/QH15)
      </h3>
      <p>
        Tác phẩm, bài giảng, hình ảnh, đề thi và tài liệu số có thể được bảo
        hộ quyền tác giả. Việc tài liệu được dùng cho mục đích học tập không
        tự động đồng nghĩa với quyền đăng tải hoặc phân phối lại. Nền tảng
        nên có quy tắc xác nhận quyền chia sẻ, kênh tiếp nhận thông báo vi
        phạm, quy trình xem xét và biện pháp hạn chế/gỡ nội dung khi có căn
        cứ phù hợp.
      </p>
      <p class="small">
        <a href="https://vanban.chinhphu.vn/?pageid=473&amp;q=07%2F2022%2FQH15">
          Tra cứu Luật sửa đổi số 07/2022/QH15 trên Cổng văn bản Chính phủ
        </a>
      </p>
    </div>

    <div class="card law-card">
      <p class="tag">Thông tin trên môi trường mạng</p>
      <h3>Nghị định số 147/2024/NĐ-CP</h3>
      <p>
        Nghị định quy định về quản lý, cung cấp, sử dụng dịch vụ Internet và
        thông tin trên mạng; có hiệu lực từ ngày 25/12/2024. Người vận hành
        cần rà soát các nghĩa vụ quản lý nội dung, thông tin liên hệ và xử lý
        yêu cầu theo đúng loại hình dịch vụ và vai trò thực tế của nền tảng.
        Không mặc định rằng mọi quy định về mạng xã hội đều áp dụng giống
        nhau cho mọi website.
      </p>
      <p class="small">
        <a href="https://vanban.chinhphu.vn/?pageid=473&amp;q=147%2F2024%2FN%C4%90-CP">
          Tra cứu Nghị định 147/2024/NĐ-CP trên Cổng văn bản Chính phủ
        </a>
      </p>
    </div>

    <div class="card law-card">
      <p class="tag">Giao dịch và thông điệp điện tử</p>
      <h3>Luật Giao dịch điện tử số 20/2023/QH15</h3>
      <p>
        Có hiệu lực từ ngày 01/07/2024. Khi sử dụng thông báo, thỏa thuận,
        hồ sơ hoặc trao đổi điện tử, cần bảo đảm nội dung, cách lưu trữ và
        khả năng truy cập phù hợp với mục đích và quy định liên quan.
      </p>
      <p class="small">
        <a href="https://vanban.chinhphu.vn/?pageid=473&amp;q=20%2F2023%2FQH15">
          Tra cứu Luật 20/2023/QH15 trên Cổng văn bản Chính phủ
        </a>
      </p>
    </div>

    <h2>4. Danh sách rà soát khi vận hành</h2>
    <ol>
      <li>
        Công bố điều khoản sử dụng, quy tắc đăng tải và chính sách quyền riêng
        tư; nêu loại dữ liệu, mục đích, thời hạn lưu, bên xử lý dữ liệu và
        kênh liên hệ.
      </li>
      <li>
        Có quy trình tiếp nhận báo cáo bản quyền/nội dung vi phạm, xác minh,
        phản hồi và lưu hồ sơ xử lý.
      </li>
      <li>
        Hạn chế quyền truy cập nội bộ, bảo vệ phiên đăng nhập và dữ liệu lưu
        trữ; có kế hoạch sao lưu, khôi phục và ứng phó sự cố.
      </li>
      <li>
        Rà soát hợp đồng và cấu hình với nhà cung cấp email, lưu trữ tệp,
        cơ sở dữ liệu và hạ tầng; đánh giá nghĩa vụ khi dữ liệu được xử lý
        hoặc lưu trữ ngoài Việt Nam.
      </li>
      <li>
        Xác định quy trình phù hợp nếu người dùng là trẻ em/người chưa thành
        niên; không suy đoán rằng đồng ý của người dùng luôn đủ cho mọi trường
        hợp xử lý dữ liệu.
      </li>
      <li>
        Trước khi mở rộng dịch vụ, thu phí hoặc thay đổi đối tượng người dùng,
        rà soát lại giấy phép, thông báo/đăng ký và nghĩa vụ pháp lý có thể
        phát sinh.
      </li>
    </ol>

    <div class="callout">
      <strong>Lưu ý quan trọng:</strong> Tài liệu này trình bày khái quát một
      số quy định có thể liên quan tới dự án, không phải toàn văn các luật,
      ý kiến tư vấn pháp lý hoặc xác nhận Nguyên Tố đã tuân thủ đầy đủ. Cần
      đối chiếu văn bản hợp nhất, sửa đổi và hướng dẫn đang có hiệu lực tại
      thời điểm áp dụng; tham vấn luật sư/cơ quan có thẩm quyền khi cần.
    </div>

    <h2>5. Nguồn tra cứu chính thức</h2>
    <ul class="sources">
      <li>
        <a href="https://vanban.chinhphu.vn/">
          Cổng Thông tin điện tử Chính phủ — Hệ thống văn bản
        </a>
      </li>
      <li>
        <a href="https://vbpl.vn/">
          Cơ sở dữ liệu quốc gia về văn bản pháp luật
        </a>
      </li>
      <li>
        <a href="https://vanban.chinhphu.vn/?pageid=473&amp;q=30%2F2020%2FN%C4%90-CP">
          Nghị định số 30/2020/NĐ-CP về công tác văn thư — tham khảo thể thức
          trình bày văn bản
        </a>
      </li>
    </ul>
    <p>
      Quy cách trình bày của tài liệu này tham khảo Phụ lục I Nghị định
      30/2020/NĐ-CP: khổ A4; phông Times New Roman, cỡ 13; lề trên/dưới
      20 mm, lề trái 30 mm, lề phải 20 mm; giãn dòng 1,2 và cách đoạn 6 pt.
      Đây là tài liệu giới thiệu của dự án, không phải văn bản hành chính
      chính thức.
    </p>
    <p class="footer">
      NGUYÊN TỐ · Tài liệu tham khảo được biên soạn riêng cho dự án ·
      Cập nhật ngày ${updatedDate}
    </p>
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
