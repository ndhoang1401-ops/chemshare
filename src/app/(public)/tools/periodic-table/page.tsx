import type { Metadata } from "next";
import { PeriodicTable } from "@/components/tools/periodic-table";

export const metadata: Metadata = {
  title: "Bảng tuần hoàn nguyên tố",
};

export default function PeriodicTablePage() {
  return (
    <div className="mx-auto max-w-6xl px-3 py-7 sm:px-6 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <p className="text-flame text-xs font-semibold tracking-wide uppercase">
          Phòng thí nghiệm số
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Bảng tuần hoàn nguyên tố
        </h1>
        <p className="text-ink-soft mt-2 max-w-xl text-sm">
          Đầy đủ 118 nguyên tố. Chọn một ô để khám phá mô hình nguyên tử 3D, hạt
          nhân và đám mây electron; rê chuột hoặc kéo để đổi góc nhìn.
        </p>
      </div>

      <div className="mt-6 sm:mt-8">
        <PeriodicTable />
      </div>
    </div>
  );
}
