import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Atom,
  Calculator,
  FlaskConical,
  Search,
  Scale,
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
      "Tra cứu đầy đủ 118 nguyên tố: khối lượng nguyên tử, số proton/electron, cấu hình electron.",
  },
  {
    href: "/tools/molar-mass",
    icon: Scale,
    title: "Tính khối lượng mol",
    description:
      "Nhập công thức bất kỳ (kể cả ngoặc lồng nhau, hydrat) — tính khối lượng mol và tỉ lệ % từng nguyên tố.",
  },
  {
    href: "/tools/equation-balancer",
    icon: Calculator,
    title: "Cân bằng phương trình",
    description:
      "Tự động cân bằng phương trình hóa học bất kỳ bằng đại số tuyến tính, kể cả phản ứng oxi hóa khử phức tạp.",
  },
  {
    href: "/tools/concentration-converter",
    icon: FlaskConical,
    title: "Chuyển đổi nồng độ",
    description:
      "Quy đổi giữa nồng độ mol, nồng độ phần trăm và khối lượng riêng dung dịch.",
  },
  {
    href: "/tools/formula-lookup",
    icon: Search,
    title: "Tra cứu công thức",
    description:
      "Gần 150 hợp chất thường gặp — tìm theo tên hóa học, tên thường gọi hoặc công thức.",
  },
];

export default function ToolsIndexPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="border-line bg-paper-raised relative overflow-hidden rounded-3xl border p-6 shadow-sm sm:p-10">
        <div className="bg-flame/10 absolute -top-20 -right-10 size-56 rounded-full blur-3xl" />
        <div className="text-flame relative flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase">
          <Atom className="size-4" />
          Phòng thí nghiệm số
        </div>
        <h1 className="font-display text-ink relative mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Công cụ Hóa học
        </h1>
        <p className="text-ink-soft relative mt-2 max-w-2xl text-sm leading-relaxed sm:text-base">
          Tính toán, cân bằng và tra cứu nhanh với bộ tiện ích miễn phí — dùng
          ngay trên trình duyệt, không cần đăng nhập.
        </p>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group border-line bg-paper-raised hover:border-flame/50 relative flex min-h-48 flex-col rounded-2xl border p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-card)] sm:p-6"
          >
            <div className="flex items-start justify-between">
              <span className="bg-flame/10 text-flame group-hover:bg-flame group-hover:text-on-flame flex size-12 items-center justify-center rounded-2xl transition-colors">
                <tool.icon className="size-6" />
              </span>
              <ArrowUpRight className="text-ink-soft/60 group-hover:text-flame size-5 transition-colors" />
            </div>
            <div className="mt-5">
              <h2 className="font-display text-ink text-lg font-semibold">
                {tool.title}
              </h2>
              <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                {tool.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
