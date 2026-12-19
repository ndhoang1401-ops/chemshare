import type { Metadata } from "next";
import { EquationBalancer } from "@/components/tools/equation-balancer";
import { getLocale } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Cân bằng phương trình hóa học",
};

export default async function EquationBalancerPage() {
  const locale = await getLocale();
  return (
    <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <p className="text-flame text-xs font-semibold tracking-wide uppercase">
          {locale === "vi" ? "Góc học tập Hóa học" : "Chemistry learning tool"}
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {locale === "vi"
            ? "Cân bằng phương trình hóa học"
            : "Balance a chemical equation"}
        </h1>
        <p className="text-ink-soft mt-2 max-w-xl text-sm">
          {locale === "vi"
            ? "Điều chỉnh hệ số để số nguyên tử mỗi nguyên tố bằng nhau ở hai vế của phương trình."
            : "Find coefficients that make each element's atom count equal on both sides of the equation."}
        </p>
      </div>

      <div className="mt-6 sm:mt-8">
        <EquationBalancer />
      </div>
    </div>
  );
}
