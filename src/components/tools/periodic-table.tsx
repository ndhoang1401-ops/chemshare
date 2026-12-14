"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Atom, Search } from "lucide-react";
import { ELEMENTS, type ChemicalElement } from "@/lib/chemistry/elements";

const AtomModel = dynamic(
  () =>
    import("@/components/tools/atom-model").then((module) => module.AtomModel),
  {
    loading: () => (
      <div className="h-[300px] animate-pulse rounded-[var(--radius-tile)] bg-slate-900 sm:h-[340px]" />
    ),
  },
);
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const CATEGORY_COLORS: Record<string, string> = {
  "Kim loại kiềm": "#e0784f",
  "Kim loại kiềm thổ": "#e0a24f",
  "Kim loại chuyển tiếp": "#6f9bd6",
  "Kim loại sau chuyển tiếp": "#7cb0a3",
  "Á kim": "#a9a851",
  "Phi kim đa nguyên tử": "#6bb36f",
  "Phi kim lưỡng nguyên tử": "#4fb894",
  "Khí hiếm": "#a67cc9",
  "Họ Lantan": "#d17ca8",
  "Họ Actini": "#b06cc4",
};

function colorFor(category: string): string {
  const base = category.replace(" (dự đoán)", "");
  return CATEGORY_COLORS[base] ?? "#9aa39d";
}

export function PeriodicTable() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ChemicalElement | null>(null);
  const [hoveredNumber, setHoveredNumber] = useState<number | null>(null);

  const matchedNumbers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return new Set(
      ELEMENTS.filter(
        (e) =>
          e.symbol.toLowerCase() === q ||
          e.name.toLowerCase().includes(q) ||
          e.nameVi.toLowerCase().includes(q) ||
          String(e.number) === q,
      ).map((e) => e.number),
    );
  }, [query]);

  return (
    <div className="space-y-5">
      <div className="glass-card rounded-[1.5rem] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-[220px] flex-1">
            <label htmlFor="element-search" className="sr-only">
              Tìm nguyên tố
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="text-ink-soft absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
              />
              <Input
                id="element-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên, ký hiệu hoặc số hiệu nguyên tử..."
                className="pl-10"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-flame/10 text-flame flex h-10 w-10 items-center justify-center rounded-[var(--radius-tile)]">
              <Atom aria-hidden="true" className="h-5 w-5" />
            </div>
            <div>
              <p className="text-ink text-sm font-semibold">
                Khám phá bảng tuần hoàn
              </p>
              <p className="text-ink-soft text-xs">
                118 nguyên tố · 10 nhóm phân loại
              </p>
            </div>
          </div>
        </div>

        <div className="text-ink-soft mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[11px]">
          {Object.entries(CATEGORY_COLORS).map(([label, color]) => (
            <span key={label} className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: color }}
              />
              {label}
            </span>
          ))}
        </div>
      </div>

      <div
        role="region"
        aria-label="Bảng tuần hoàn, cuộn ngang để xem đủ 18 nhóm nguyên tố"
        tabIndex={0}
        className="glass-card focus-visible:outline-flame overflow-x-auto rounded-[1.5rem] p-2 pb-2 focus-visible:outline-2 sm:p-5"
      >
        <div
          className="grid gap-1 sm:gap-1.5"
          style={{
            gridTemplateColumns: "repeat(18, minmax(2.75rem, 1fr))",
            gridTemplateRows: "repeat(10, minmax(2.75rem, auto))",
            minWidth: "56rem",
            perspective: "1100px",
          }}
        >
          {ELEMENTS.map((element) => {
            const dimmed =
              matchedNumbers !== null && !matchedNumbers.has(element.number);
            const highlighted =
              matchedNumbers !== null && matchedNumbers.has(element.number);
            const color = colorFor(element.category);

            return (
              <button
                key={element.number}
                type="button"
                onClick={() => setSelected(element)}
                onMouseEnter={() => setHoveredNumber(element.number)}
                onMouseLeave={() => setHoveredNumber(null)}
                onFocus={() => setHoveredNumber(element.number)}
                onBlur={() => setHoveredNumber(null)}
                aria-label={`${element.nameVi}, ${element.name}, số hiệu ${element.number}`}
                aria-pressed={selected?.number === element.number}
                style={{
                  gridColumn: element.xpos,
                  gridRow: element.ypos,
                  background: `linear-gradient(145deg, color-mix(in srgb, ${color} 78%, white), ${color})`,
                  color: "#142337",
                  opacity: dimmed ? 0.25 : 1,
                  transform:
                    hoveredNumber === element.number
                      ? "translateY(-4px) rotateX(8deg) translateZ(8px)"
                      : "translateZ(0)",
                  boxShadow:
                    selected?.number === element.number
                      ? "0 0 0 2px var(--color-paper-raised), 0 0 0 4px var(--color-flame), 0 8px 16px rgba(0,0,0,.2)"
                      : "inset 0 1px 0 rgba(255,255,255,.45), 0 4px 0 rgba(0,0,0,.2), 0 7px 10px rgba(0,0,0,.12)",
                  transition:
                    "transform 180ms ease, opacity 180ms ease, box-shadow 180ms ease",
                  transformStyle: "preserve-3d",
                }}
                className={cn(
                  "focus-visible:ring-flame flex min-h-11 flex-col items-center justify-center rounded-lg border border-white/30 p-0.5 focus-visible:ring-2 focus-visible:ring-offset-2",
                  highlighted && "ring-2 ring-white ring-offset-1",
                )}
                title={`${element.nameVi} (${element.name})`}
              >
                <span className="font-mono text-[9px] leading-none opacity-75">
                  {element.number}
                </span>
                <span className="font-display text-sm leading-none font-bold">
                  {element.symbol}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selected && (
        <ElementDetail element={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function ElementDetail({
  element,
  onClose,
}: {
  element: ChemicalElement;
  onClose: () => void;
}) {
  return (
    <div className="border-line bg-paper-raised relative mt-5 overflow-hidden rounded-[var(--radius-tile)] border p-5">
      <div
        aria-hidden="true"
        className="bg-flame/5 pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full blur-2xl"
      />
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="relative flex h-20 w-20 shrink-0 flex-col items-center justify-center overflow-hidden rounded-[var(--radius-tile)] border border-white/30"
            style={{
              background: `linear-gradient(145deg, color-mix(in srgb, ${colorFor(element.category)} 78%, white), ${colorFor(element.category)})`,
              color: "#142337",
            }}
          >
            <Atom
              aria-hidden="true"
              className="absolute h-14 w-14 opacity-20"
              strokeWidth={1.2}
            />
            <span className="font-mono text-[10px] leading-none opacity-80">
              {element.number}
            </span>
            <span className="font-display relative text-2xl leading-none font-bold">
              {element.symbol}
            </span>
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold">
              {element.nameVi}
              <span className="text-ink-soft ml-2 text-sm font-normal">
                ({element.name})
              </span>
            </h3>
            <p className="text-ink-soft text-sm">{element.category}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-ink-soft hover:text-flame focus-visible:ring-flame rounded-lg px-2 py-1 text-sm focus-visible:ring-2 focus-visible:outline-none"
        >
          Đóng
        </button>
      </div>

      <div className="relative mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(260px,0.85fr)]">
        <AtomModel element={element} />
        <dl className="grid grid-cols-2 content-start gap-x-5 gap-y-4 text-sm">
          <Field
            label="Khối lượng nguyên tử"
            value={`${element.atomicMass} u`}
          />
          <Field label="Số proton / electron" value={String(element.number)} />
          <Field label="Chu kỳ" value={String(element.period)} />
          <Field label="Nhóm" value={String(element.group)} />
          <Field label="Trạng thái" value={element.phase ?? "—"} />
          <Field label="Phân lớp" value={element.block} />
          <Field
            label="Cấu hình electron"
            value={element.electronConfiguration}
            className="col-span-2"
            mono
          />
        </dl>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  className,
  mono,
}: {
  label: string;
  value: string;
  className?: string;
  mono?: boolean;
}) {
  return (
    <div className={className}>
      <dt className="text-ink-soft font-mono text-[11px] uppercase">{label}</dt>
      <dd
        className={cn("text-ink mt-0.5", mono && "font-mono text-xs break-all")}
      >
        {value}
      </dd>
    </div>
  );
}
