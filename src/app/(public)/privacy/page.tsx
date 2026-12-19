import type { Metadata } from "next";
import Link from "next/link";
import { PROJECT_CONFIG, SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Chính sách quyền riêng tư",
  description: `Cách ${SITE_NAME} thu thập tối thiểu và bảo vệ dữ liệu người dùng THCS.`,
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="border-amber/40 bg-amber/10 text-ink mb-8 rounded-2xl border p-4 text-sm leading-relaxed">
        <strong className="font-semibold">Lưu ý quan trọng:</strong> Nội dung
        dưới đây là bản dự thảo của dự án,{" "}
        <strong>cần nhà trường/luật sư rà soát trước khi vận hành chính thức</strong>{" "}
        và <strong>chưa phải tư vấn pháp lý</strong>.
      </div>

      <h1 className="font-display text-ink text-3xl font-semibold tracking-tight sm:text-4xl">
        Chính sách quyền riêng tư
      </h1>
      <p className="text-ink-soft mt-2 text-sm">
        Áp dụng cho {PROJECT_CONFIG.title.vi}. Cập nhật lần cuối: 19/12/2026.
      </p>

      <div className="text-ink mt-8 space-y-6 text-sm leading-relaxed sm:text-base">
        <section>
          <h2 className="font-display text-xl font-semibold">
            1. Dữ liệu chúng tôi thu thập (tối thiểu)
          </h2>
          <ul className="text-ink-soft mt-2 list-disc space-y-1.5 pl-5">
            <li>Email đăng nhập (không hiển thị trên trang hồ sơ công khai).</li>
            <li>Tên hiển thị (cho phép dùng biệt danh thay cho tên thật).</li>
            <li>Mật khẩu đã băm một chiều (Argon2id), không lưu dạng chữ rõ.</li>
            <li>
              Thời điểm người dùng xác nhận đồng ý điều khoản và cam kết đã có
              sự đồng ý của phụ huynh/giáo viên (chỉ lưu cờ thời gian).
            </li>
            <li>
              Tài liệu do người dùng tải lên, lịch sử kiểm duyệt, lượt tải, câu
              trả lời quiz và báo cáo nội dung (nếu có).
            </li>
          </ul>
          <p className="text-ink-soft mt-2">
            Chúng tôi <strong>không</strong> thu thập số điện thoại, địa chỉ
            nhà, ngày sinh, số định danh cá nhân hay vị trí địa lý.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold">
            2. Mục đích sử dụng dữ liệu
          </h2>
          <ul className="text-ink-soft mt-2 list-disc space-y-1.5 pl-5">
            <li>Đăng nhập, phân quyền (Thành viên / Kiểm duyệt viên / Quản trị viên).</li>
            <li>Kiểm duyệt tài liệu, gửi thông báo duyệt/từ chối/xử lý báo cáo.</li>
            <li>Khôi phục mật khẩu qua hộp thư nội bộ và hỗ trợ người dùng.</li>
            <li>Thống kê tổng hợp phục vụ cải thiện thư viện học tập.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold">
            3. Ai được xem dữ liệu của bạn?
          </h2>
          <ul className="text-ink-soft mt-2 list-disc space-y-1.5 pl-5">
            <li>
              Trang hồ sơ công khai chỉ hiện tên hiển thị/biệt danh, ảnh đại
              diện (nếu có), phần giới thiệu tự chọn, tháng tham gia và các tài
              liệu đã được duyệt.
            </li>
            <li>
              <strong>Không</strong> công khai email hay thông tin liên hệ trên
              hồ sơ công khai.
            </li>
            <li>
              Kiểm duyệt viên và Quản trị viên chỉ truy cập dữ liệu cần thiết
              để duyệt tài liệu, xử lý báo cáo hoặc hỗ trợ kỹ thuật.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold">
            4. Thời gian lưu trữ và quyền xóa tài khoản
          </h2>
          <p className="text-ink-soft mt-2">
            Dữ liệu tài khoản được lưu trong thời gian tài khoản còn hoạt động
            phục vụ học tập/thí điểm. Người dùng (hoặc phụ huynh/giáo viên đại
            diện) có thể gửi yêu cầu chỉnh sửa hoặc xóa tài khoản và dữ liệu cá
            nhân qua mục <Link href="/mail/contact-admin" className="text-flame underline">Liên hệ quản trị</Link>.
            Thời hạn lưu bản sao lưu dự phòng và quy trình xóa vĩnh viễn sẽ do
            nhà trường quy định khi triển khai chính thức.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold">
            5. Văn bản pháp luật cần đối chiếu
          </h2>
          <ul className="text-ink-soft mt-2 list-disc space-y-1.5 pl-5">
            <li>Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân (cần kiểm tra thêm văn bản mới hơn nếu có hiệu lực).</li>
            <li>Luật Trẻ em 2016 (quy định về sự đồng ý của phụ huynh/người giám hộ và bảo vệ bí mật đời sống riêng tư của trẻ em).</li>
            <li>Các quy định về an toàn thông tin và bảo mật học đường của địa phương/nhà trường.</li>
          </ul>
        </section>
      </div>

      <div className="border-line mt-10 flex flex-wrap gap-4 border-t pt-6 text-sm">
        <Link href="/terms" className="text-flame hover:underline">
          Xem Điều khoản sử dụng →
        </Link>
        <Link href="/" className="text-ink-soft hover:text-ink">
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
