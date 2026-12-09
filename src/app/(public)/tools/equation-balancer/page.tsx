import type { Metadata } from "next";
import { EquationBalancer } from "@/components/tools/equation-balancer";

export const metadata: Metadata = {
  title: "Cân bằng phương trình hóa học",
};

export default function EquationBalancerPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="font-display text-2xl font-semibold sm:text-3xl">
        Cân bằng phương trình hóa học
      </h1>
      <p className="text-ink-soft mt-2 max-w-xl text-sm">
        Tìm chất theo tên hoặc công thức, ghép hai vế bằng dấu cộng và mũi tên
        rồi tự động tính hệ số bằng đại số tuyến tính.
      </p>

      <div className="mt-8">
        <EquationBalancer />
      </div>
    </div>
  );
}
