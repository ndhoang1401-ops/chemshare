import type { Metadata } from "next";
import { FormulaLookup } from "@/components/tools/formula-lookup";
import { COMPOUNDS } from "@/lib/chemistry/compounds";

export const metadata: Metadata = {
  title: "Tra cứu công thức hóa học",
};

export default function FormulaLookupPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <p className="text-flame text-xs font-semibold tracking-wide uppercase">
          Phòng thí nghiệm số
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Tra cứu công thức hóa học
        </h1>
        <p className="text-ink-soft mt-2 max-w-xl text-sm">
          Tra cứu {COMPOUNDS.length} hợp chất thường gặp theo tên hoặc công
          thức; mở Google để tìm thêm khi thư viện nội bộ chưa có chất cần tìm.
        </p>
      </div>

      <div className="mt-6 sm:mt-8">
        <FormulaLookup />
      </div>
    </div>
  );
}
