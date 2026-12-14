import { Suspense } from "react";
import type { Metadata } from "next";
import { MolarMassCalculator } from "@/components/tools/molar-mass-calculator";

export const metadata: Metadata = {
  title: "Tính khối lượng mol",
};

export default function MolarMassPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <p className="text-flame text-xs font-semibold tracking-wide uppercase">
          Phòng thí nghiệm số
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Tính khối lượng mol
        </h1>
        <p className="text-ink-soft mt-2 max-w-xl text-sm">
          Tìm và chọn nhiều chất để so sánh khối lượng mol, hoặc tự nhập công
          thức bất kỳ — hỗ trợ ngoặc lồng nhau và hydrat (vd. CuSO4.5H2O).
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
