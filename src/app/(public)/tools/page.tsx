import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Tiện ích Hóa học",
};

const TOOLS = [
  {
    href: "/tools/periodic-table",
    title: "Bảng tuần hoàn nguyên tố",
    description:
      "Khám phá 118 nguyên tố và mô hình 3D hạt nhân, đám mây electron có thể xoay theo góc nhìn.",
  },
  {
    href: "/tools/molar-mass",
    title: "Tính khối lượng mol",
    description:
      "Tìm và chọn nhiều chất để so sánh, hoặc nhập công thức tự do để xem khối lượng mol và thành phần.",
  },
  {
    href: "/tools/equation-balancer",
    title: "Cân bằng phương trình",
    description:
      "Tìm chất, ghép hai vế bằng dấu cộng và mũi tên, rồi tự động tính hệ số cân bằng.",
  },
  {
    href: "/tools/concentration-converter",
    title: "Chuyển đổi nồng độ",
    description:
      "Quy đổi nồng độ mol, phần trăm khối lượng và khối lượng riêng với ví dụ điền nhanh.",
  },
  {
    href: "/tools/formula-lookup",
    title: "Tra cứu công thức",
    description:
      "Tìm trong thư viện hợp chất; mở Google để tra cứu thêm khi chưa có kết quả nội bộ.",
  },
];

export default function ToolsIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <p className="text-ink-soft text-sm">Phòng thí nghiệm số</p>
      <h1 className="font-display text-ink mt-2 text-3xl font-semibold sm:text-4xl">
        Công cụ Hóa học
      </h1>
      <p className="text-ink-soft mt-3 max-w-2xl text-sm leading-relaxed sm:text-base">
        Tính toán, cân bằng và tra cứu nhanh với bộ tiện ích miễn phí — dùng
        ngay trên trình duyệt, không cần đăng nhập.
      </p>

      <div className="border-line bg-paper-raised mt-8 divide-y rounded-[var(--radius-tile)] border">
        {TOOLS.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group flex items-baseline gap-4 px-5 py-4 transition-colors hover:bg-paper sm:px-6 sm:py-5"
          >
            <div className="min-w-0 flex-1">
              <h2 className="text-ink text-[15px] font-medium">
                {tool.title}
              </h2>
              <p className="text-ink-soft mt-1 text-sm leading-relaxed">
                {tool.description}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="text-ink-soft shrink-0 text-sm transition-colors group-hover:text-flame"
            >
              →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
