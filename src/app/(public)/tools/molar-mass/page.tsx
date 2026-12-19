import { Suspense } from "react";
import type { Metadata } from "next";
import { MolarMassCalculator } from "@/components/tools/molar-mass-calculator";
import { getLocale } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Tính khối lượng mol",
};

export default async function MolarMassPage() {
  const locale = await getLocale();
  return (
    <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <p className="text-flame text-xs font-semibold tracking-wide uppercase">
          {locale === "vi" ? "Góc học tập Hóa học" : "Chemistry learning tool"}
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {locale === "vi" ? "Tính khối lượng mol" : "Molar mass"}
        </h1>
        <p className="text-ink-soft mt-2 max-w-xl text-sm">
          {locale === "vi"
            ? "Nhập công thức hóa học để xem khối lượng mol và số nguyên tử của từng nguyên tố. Có thể thử với H₂O hoặc NaCl."
            : "Enter a formula to see its molar mass and atom counts. Try H₂O or NaCl."}
        </p>
      </div>

      <div className="mt-6 sm:mt-8">
        <Suspense>
          <MolarMassCalculator />
        </Suspense>
      </div>
    </div>
  );
}
