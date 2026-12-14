import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Atom,
  FlaskConical,
  Scale,
  Search,
  Sigma,
  Weight,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Tiện ích Hóa học",
};

const TOOLS = [
  {
    href: "/tools/periodic-table",
    icon: Atom,
    title: "Bảng tuần hoàn nguyên tố",
    description:
      "Khám phá 118 nguyên tố và mô hình 3D hạt nhân, đám mây electron có thể xoay theo góc nhìn.",
  },
  {
    href: "/tools/molar-mass",
    icon: Weight,
    title: "Tính khối lượng mol",
    description:
      "Tìm và chọn nhiều chất để so sánh, hoặc nhập công thức tự do để xem khối lượng mol và thành phần.",
  },
  {
    href: "/tools/equation-balancer",
    icon: Scale,
    title: "Cân bằng phương trình",
    description:
      "Tìm chất, ghép hai vế bằng dấu cộng và mũi tên, rồi tự động tính hệ số cân bằng.",
  },
  {
    href: "/tools/concentration-converter",
    icon: FlaskConical,
    title: "Chuyển đổi nồng độ",
    description:
      "Quy đổi nồng độ mol, phần trăm khối lượng và khối lượng riêng với ví dụ điền nhanh.",
  },
  {
    href: "/tools/formula-lookup",
    icon: Search,
    title: "Tra cứu công thức",
    description:
      "Tìm trong thư viện hợp chất; mở Google để tra cứu thêm khi chưa có kết quả nội bộ.",
  },
];

export default function ToolsIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-14 lg:px-8">
      <div className="border-line bg-paper-raised/95 relative overflow-hidden rounded-[1.5rem] border p-6 shadow-[0_10px_30px_rgb(0_0_0_/5%)] sm:rounded-[1.75rem] sm:p-10 lg:p-12">
        <div className="bg-flame/10 text-flame flex size-11 items-center justify-center rounded-2xl">
          <Sigma className="size-5" />
        </div>
        <p className="text-ink-soft mt-5 text-sm">Phòng thí nghiệm số</p>
        <h1 className="font-display text-ink mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
          Công cụ Hóa học
        </h1>
        <p className="text-ink-soft mt-3 max-w-2xl text-sm leading-relaxed sm:text-base">
          Tính toán, cân bằng và tra cứu nhanh với bộ tiện ích miễn phí — dùng
          ngay trên trình duyệt, không cần đăng nhập.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.href}
              href={tool.href}
              className="glass-card group flex min-h-48 flex-col rounded-[1.6rem] p-5 transition duration-200 hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(31,41,55,.12)] sm:p-6"
            >
              <div className="bg-flame/10 text-flame flex size-11 items-center justify-center rounded-2xl transition-transform group-hover:scale-105">
                <Icon className="size-5" />
              </div>
              <div className="mt-5 min-w-0 flex-1">
                <h2 className="text-ink group-hover:text-flame text-[15px] font-semibold transition-colors">
                  {tool.title}
                </h2>
                <p className="text-ink-soft mt-1 text-sm leading-relaxed">
                  {tool.description}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="text-flame mt-4 inline-flex items-center gap-1 text-xs font-medium"
              >
                Mở công cụ
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
