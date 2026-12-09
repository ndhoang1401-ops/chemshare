"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import Link from "next/link";
import {
  COMPOUNDS,
  CATEGORY_LABELS,
  searchCompounds,
  type CompoundCategory,
} from "@/lib/chemistry/compounds";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const CATEGORY_STYLES: Record<CompoundCategory, string> = {
  ACID: "border-alert/30 bg-alert/10 text-alert",
  BASE: "border-cobalt/30 bg-cobalt/10 text-cobalt",
  SALT: "border-line bg-paper text-ink-soft",
  OXIDE: "border-amber/30 bg-amber/10 text-amber",
  ORGANIC: "border-success/30 bg-success/10 text-success",
  GAS_ELEMENT: "border-flame/30 bg-flame/10 text-flame",
};

export function FormulaLookup() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CompoundCategory | "ALL">("ALL");

  const results = useMemo(() => {
    const base = query.trim() ? searchCompounds(query) : COMPOUNDS;
    return category === "ALL"
      ? base
      : base.filter((compound) => compound.category === category);
  }, [query, category]);

  const googleSearchUrl = query.trim()
    ? `https://www.google.com/search?q=${encodeURIComponent(`${query.trim()} công thức hóa học`)}`
    : null;

  return (
    <div>
      <div className="border-line bg-paper-raised rounded-[var(--radius-tile)] border p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <label htmlFor="formula-lookup-search" className="sr-only">
              Tìm công thức hóa học
            </label>
            <Search
              aria-hidden="true"
              className="text-ink-soft absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
            />
            <Input
              id="formula-lookup-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tên, tên thường gọi hoặc công thức..."
              className="pl-10"
            />
          </div>
          {googleSearchUrl && (
            <a
              href={googleSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border-line text-ink hover:border-flame hover:text-flame focus-visible:ring-flame inline-flex h-11 items-center gap-2 rounded-[var(--radius-tile)] border px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <ExternalLink aria-hidden="true" className="h-4 w-4" />
              Tìm trên Google
            </a>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <CategoryChip
            active={category === "ALL"}
            onClick={() => setCategory("ALL")}
          >
            Tất cả
          </CategoryChip>
          {(Object.keys(CATEGORY_LABELS) as CompoundCategory[]).map((value) => (
            <CategoryChip
              key={value}
              active={category === value}
              onClick={() => setCategory(value)}
            >
              {CATEGORY_LABELS[value]}
            </CategoryChip>
          ))}
        </div>
      </div>

      <div className="text-ink-soft mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p>{results.length} kết quả trong thư viện nội bộ</p>
        <p>
          Không tìm thấy chất cần tra cứu? Dùng Google để mở kết quả bên ngoài.
        </p>
      </div>

      {results.length === 0 ? (
        <div className="border-line bg-paper-raised mt-3 rounded-[var(--radius-tile)] border border-dashed px-4 py-8 text-center">
          <p className="text-ink font-medium">
            Chưa có kết quả trong thư viện nội bộ.
          </p>
          <p className="text-ink-soft mt-1 text-sm">
            {googleSearchUrl
              ? "Mở tìm kiếm Google để xem thêm nguồn và hợp chất liên quan."
              : "Thử đổi nhóm chất hoặc nhập tên/công thức khác."}
          </p>
          {googleSearchUrl && (
            <a
              href={googleSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-flame mt-3 inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
            >
              <ExternalLink aria-hidden="true" className="h-4 w-4" />
              Tra cứu “{query.trim()}” trên Google
            </a>
          )}
        </div>
      ) : (
        <ul className="divide-line border-line mt-3 divide-y rounded-[var(--radius-tile)] border">
          {results.map((compound) => (
            <li
              key={compound.formula}
              className="flex flex-wrap items-center gap-3 px-4 py-3"
            >
              <span className="text-ink w-28 shrink-0 font-mono text-sm font-semibold">
                {compound.formula}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-ink text-sm">{compound.name}</p>
                {compound.commonName && (
                  <p className="text-ink-soft text-xs">{compound.commonName}</p>
                )}
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px]",
                  CATEGORY_STYLES[compound.category],
                )}
              >
                {CATEGORY_LABELS[compound.category]}
              </span>
              <Link
                href={`/tools/molar-mass?formula=${encodeURIComponent(compound.formula)}`}
                className="text-flame shrink-0 text-xs font-medium hover:underline"
              >
                Tính M
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CategoryChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-xs transition-colors",
        active
          ? "border-flame bg-flame text-on-flame"
          : "border-line text-ink-soft hover:border-flame hover:text-flame",
      )}
    >
      {children}
    </button>
  );
}
