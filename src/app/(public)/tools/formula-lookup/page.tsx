import type { Metadata } from "next";
import { FormulaLookup } from "@/components/tools/formula-lookup";
import { COMPOUNDS } from "@/lib/chemistry/compounds";
import { getLocale } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Tra cứu công thức hóa học",
};

export default async function FormulaLookupPage() {
  const locale = await getLocale();
  return (
    <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <p className="text-flame text-xs font-semibold tracking-wide uppercase">
          {locale === "vi" ? "Góc học tập Hóa học" : "Chemistry learning tool"}
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {locale === "vi"
            ? "Tra cứu công thức hóa học"
            : "Chemical formula lookup"}
        </h1>
        <p className="text-ink-soft mt-2 max-w-xl text-sm">
          {locale === "vi"
            ? `Tìm tên hoặc công thức của ${COMPOUNDS.length} hợp chất thường gặp; kiểm tra thêm với nguồn học tập đáng tin cậy.`
            : `Search names or formulas for ${COMPOUNDS.length} common compounds and verify important facts with trusted learning sources.`}
        </p>
      </div>

      <div className="mt-6 sm:mt-8">
        <FormulaLookup />
      </div>
    </div>
  );
}
