import type { Metadata } from "next";
import { ConcentrationConverter } from "@/components/tools/concentration-converter";
import { getLocale } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Chuyển đổi nồng độ dung dịch",
};

export default async function ConcentrationConverterPage() {
  const locale = await getLocale();
  return (
    <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <p className="text-flame text-xs font-semibold tracking-wide uppercase">
          {locale === "vi" ? "Góc học tập Hóa học" : "Chemistry learning tool"}
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {locale === "vi"
            ? "Chuyển đổi nồng độ dung dịch"
            : "Solution concentration"}
        </h1>
        <p className="text-ink-soft mt-2 max-w-xl text-sm">
          {locale === "vi"
            ? "Thử chuyển đổi giữa nồng độ mol, phần trăm khối lượng và khối lượng riêng bằng ví dụ mẫu."
            : "Explore molarity, mass percentage, and density conversions with a guided example."}
        </p>
      </div>

      <div className="mt-6 sm:mt-8">
        <ConcentrationConverter />
      </div>
    </div>
  );
}
