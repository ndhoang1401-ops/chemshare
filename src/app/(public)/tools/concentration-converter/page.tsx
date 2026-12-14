import type { Metadata } from "next";
import { ConcentrationConverter } from "@/components/tools/concentration-converter";

export const metadata: Metadata = {
  title: "Chuyển đổi nồng độ dung dịch",
};

export default function ConcentrationConverterPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <p className="text-flame text-xs font-semibold tracking-wide uppercase">
          Phòng thí nghiệm số
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Chuyển đổi nồng độ dung dịch
        </h1>
        <p className="text-ink-soft mt-2 max-w-xl text-sm">
          Quy đổi giữa nồng độ mol, nồng độ phần trăm khối lượng và khối lượng
          riêng — dựa trên công thức C<sub>M</sub> = (10 × D × C%) / M.
        </p>
      </div>

      <div className="mt-6 sm:mt-8">
        <ConcentrationConverter />
      </div>
    </div>
  );
}
