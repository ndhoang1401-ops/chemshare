import type { Metadata } from "next";
import Link from "next/link";
import { PROJECT_CONFIG, SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description: `Quy định sử dụng nền tảng ${SITE_NAME} dành cho ${PROJECT_CONFIG.audience.vi}.`,
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="border-amber/40 bg-amber/10 text-ink mb-8 rounded-2xl border p-4 text-sm leading-relaxed">
        <strong className="font-semibold">Lưu ý quan trọng:</strong> Văn bản
        này là bản nháp phục vụ dự án học tập,{" "}
        <strong>cần nhà trường/luật sư rà soát trước khi vận hành chính thức</strong>{" "}
        và <strong>chưa phải tư vấn pháp lý</strong>.
      </div>

      <h1 className="font-display text-ink text-3xl font-semibold tracking-tight sm:text-4xl">
        Điều khoản sử dụng
      </h1>
      <p className="text-ink-soft mt-2 text-sm">
        Áp dụng cho {PROJECT_CONFIG.title.vi}. Cập nhật lần cuối: 19/12/2026.
      </p>

      <div className="text-ink mt-8 space-y-6 text-sm leading-relaxed sm:text-base">
        <section>
          <h2 className="font-display text-xl font-semibold">
            1. Đối tượng sử dụng
          </h2>
          <p className="text-ink-soft mt-2">
            {SITE_NAME} hướng tới {PROJECT_CONFIG.audience.vi} phục vụ học tập
            và chia sẻ tài liệu Hóa học/Khoa học tự nhiên. Học sinh nên sử dụng
            tài khoản khi có sự đồng ý của phụ huynh/người giám hộ hoặc giáo
            viên theo quy định của nhà trường.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold">
            2. Nội dung được phép và bị cấm
          </h2>
          <ul className="text-ink-soft mt-2 list-disc space-y-1.5 pl-5">
            <li>
              Chỉ đăng tài liệu do bạn tự soạn hoặc có quyền chia sẻ hợp pháp,
              phù hợp chương trình THCS (lớp 6–9).
            </li>
            <li>
              <strong>Nghiêm cấm:</strong> hướng dẫn thí nghiệm nguy hiểm, điều
              chế chất độc hại hoặc chất dễ cháy nổ; nội dung vi phạm bản quyền,
              phản cảm, bắt nạt hoặc ngôn từ không phù hợp lứa tuổi.
            </li>
            <li>
              <strong>Nghiêm cấm:</strong> đăng tải thông tin cá nhân nhạy cảm
              của bản thân hoặc người khác (số điện thoại, địa chỉ nhà, ảnh nhạy
              cảm, điểm số riêng tư).
            </li>
            <li>
              Mọi tài liệu đều ở trạng thái chờ duyệt và chỉ công khai sau khi
              được Kiểm duyệt viên hoặc Quản trị viên chấp thuận.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold">
            3. Bản quyền và báo cáo vi phạm
          </h2>
          <p className="text-ink-soft mt-2">
            Người đăng chịu trách nhiệm về nguồn gốc và quyền sử dụng của tài
            liệu gửi lên. Nếu phát hiện tài liệu sai sót, nguy hiểm hoặc vi phạm
            bản quyền, người dùng có thể nhấn nút{" "}
            <strong>Báo cáo nội dung</strong> trên trang tài liệu để đội ngũ
            kiểm duyệt xử lý, tạm ẩn hoặc gỡ bỏ khi cần.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold">
            4. Tài khoản và an toàn học sinh
          </h2>
          <p className="text-ink-soft mt-2">
            Khuyến khích học sinh dùng <strong>biệt danh</strong> làm tên hiển
            thị. Tính năng nhắn tin trực tiếp 1–1 được tắt mặc định để giảm rủi
            ro tiếp xúc không kiểm duyệt đối với học sinh THCS.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold">
            5. Các văn bản pháp luật cần đối chiếu khi rà soát
          </h2>
          <ul className="text-ink-soft mt-2 list-disc space-y-1.5 pl-5">
            <li>Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân (và các văn bản sửa đổi, thay thế mới hơn nếu có hiệu lực).</li>
            <li>Luật Trẻ em 2016 (quy định bảo vệ trẻ em trên môi trường mạng).</li>
            <li>Luật Sở hữu trí tuệ (bản quyền tài liệu học tập, trích dẫn).</li>
            <li>Luật An ninh mạng và các quy định của nhà trường/Sở GD&amp;ĐT.</li>
          </ul>
        </section>
      </div>

      <div className="border-line mt-10 flex flex-wrap gap-4 border-t pt-6 text-sm">
        <Link href="/privacy" className="text-flame hover:underline">
          Xem Chính sách quyền riêng tư →
        </Link>
        <Link href="/" className="text-ink-soft hover:text-ink">
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
