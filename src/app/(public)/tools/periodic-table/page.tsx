import type { Metadata } from "next";
import { PeriodicTable } from "@/components/tools/periodic-table";
import { getLocale } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Bảng tuần hoàn nguyên tố",
};

export default async function PeriodicTablePage() {
  const locale = await getLocale();
  return (
    <div className="mx-auto max-w-6xl px-3 py-7 sm:px-6 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <p className="text-flame text-xs font-semibold tracking-wide uppercase">
          {locale === "vi" ? "Góc học tập Hóa học" : "Chemistry learning tool"}
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {locale === "vi" ? "Bảng tuần hoàn nguyên tố" : "Periodic table"}
        </h1>
        <p className="text-ink-soft mt-2 max-w-xl text-sm">
          {locale === "vi"
            ? "Tra cứu 118 nguyên tố theo nhóm IUPAC 1–18 (kèm ký hiệu A/B cũ), cấu hình electron đầy đủ với số mũ, độ âm điện Pauling và số oxi hóa đã ghi nhận."
            : "Explore all 118 elements by IUPAC groups 1–18, full electron configurations with superscripts, Pauling electronegativity, and reported oxidation states."}
        </p>
      </div>

      <div className="mt-6 sm:mt-8">
        <PeriodicTable />
      </div>
    </div>
  );
}
