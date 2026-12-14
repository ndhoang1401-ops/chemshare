import type { Metadata } from "next";
import { EquationBalancer } from "@/components/tools/equation-balancer";

export const metadata: Metadata = {
  title: "Cân bằng phương trình hóa học",
};

export default function EquationBalancerPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <p className="text-flame text-xs font-semibold tracking-wide uppercase">
          Phòng thí nghiệm số
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Cân bằng phương trình hóa học
        </h1>
        <p className="text-ink-soft mt-2 max-w-xl text-sm">
          Tìm chất theo tên hoặc công thức, ghép hai vế bằng dấu cộng và mũi tên
          rồi tự động tính hệ số bằng đại số tuyến tính.
        </p>
      </div>

      <div className="mt-6 sm:mt-8">
        <EquationBalancer />
      </div>
    </div>
  );
}
