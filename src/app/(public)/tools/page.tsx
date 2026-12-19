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
import { getLocale } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Tiện ích Hóa học",
};

const TOOLS = [
  {
    href: "/tools/periodic-table",
    icon: Atom,
    title: "Bảng tuần hoàn nguyên tố",
    titleEn: "Periodic table",
    description:
      "Tìm ký hiệu, số hiệu nguyên tử và thông tin cơ bản của các nguyên tố; xem mô hình minh họa theo lớp electron.",
    descriptionEn:
      "Look up element symbols, atomic numbers, and key facts, with an illustrative electron-shell model.",
  },
  {
    href: "/tools/molar-mass",
    icon: Weight,
    title: "Tính khối lượng mol",
    titleEn: "Molar mass",
    description:
      "Nhập công thức hóa học để xem khối lượng mol và số nguyên tử của từng nguyên tố.",
    descriptionEn:
      "Enter a chemical formula to see its molar mass and the number of atoms of each element.",
  },
  {
    href: "/tools/equation-balancer",
    icon: Scale,
    title: "Cân bằng phương trình",
    titleEn: "Balance an equation",
    description:
      "Điều chỉnh hệ số để số nguyên tử mỗi nguyên tố bằng nhau ở hai vế của phương trình.",
    descriptionEn:
      "Find coefficients that make the number of atoms of each element equal on both sides.",
  },
  {
    href: "/tools/concentration-converter",
    icon: FlaskConical,
    title: "Chuyển đổi nồng độ",
    titleEn: "Concentration converter",
    description:
      "Thử chuyển đổi giữa nồng độ mol, phần trăm khối lượng và khối lượng riêng bằng ví dụ mẫu.",
    descriptionEn:
      "Explore molarity, mass percentage, and density conversions with a guided example.",
  },
  {
    href: "/tools/formula-lookup",
    icon: Search,
    title: "Tra cứu công thức",
    titleEn: "Formula lookup",
    description:
      "Tìm công thức và tên một số hợp chất thường gặp; kiểm tra nguồn học tập khi cần.",
    descriptionEn:
      "Search formulas and names of common compounds, then verify important facts with trusted learning sources.",
  },
];

export default async function ToolsIndexPage() {
  const locale = await getLocale();
  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-14 lg:px-8">
      <div className="border-line bg-paper-raised/95 relative overflow-hidden rounded-[1.5rem] border p-6 shadow-[0_10px_30px_rgb(0_0_0_/5%)] sm:rounded-[1.75rem] sm:p-10 lg:p-12">
        <div className="bg-flame/10 text-flame flex size-11 items-center justify-center rounded-2xl">
          <Sigma className="size-5" />
        </div>
        <p className="text-ink-soft mt-5 text-sm">
          {locale === "vi" ? "Góc học tập Hóa học" : "Chemistry learning tools"}
        </p>
        <h1 className="font-display text-ink mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
          {locale === "vi" ? "Công cụ Hóa học" : "Chemistry tools"}
        </h1>
        <p className="text-ink-soft mt-3 max-w-2xl text-sm leading-relaxed sm:text-base">
          {locale === "vi"
            ? "Các công cụ trực quan giúp học sinh THCS khám phá công thức, nguyên tố và phương trình hóa học."
            : "Visual tools help lower secondary students explore formulas, elements, and chemical equations."}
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
                  {locale === "vi" ? tool.title : tool.titleEn}
                </h2>
                <p className="text-ink-soft mt-1 text-sm leading-relaxed">
                  {locale === "vi" ? tool.description : tool.descriptionEn}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="text-flame mt-4 inline-flex items-center gap-1 text-xs font-medium"
              >
                {locale === "vi" ? "Mở công cụ" : "Open tool"}
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
