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
  "Alkali metal": "#e0784f",
  "Alkaline earth metal": "#e0a24f",
  "Transition metal": "#6f9bd6",
  "Post-transition metal": "#7cb0a3",
  Metalloid: "#a9a851",
  "Polyatomic nonmetal": "#6bb36f",
  "Diatomic nonmetal": "#4fb894",
  "Noble gas": "#a67cc9",
  Lanthanoid: "#d17ca8",
  Actinoid: "#b06cc4",
};

function colorFor(category: string): string {
  const base = category.replace(" (predicted)", "");
  return CATEGORY_COLORS[base] ?? "#9aa39d";
}

function formatOxidationStates(states: number[] | null): string {
  if (states === null || states.length === 0) return "Chưa có dữ liệu";
  return states
    .map((state) => (state > 0 ? `+${state}` : String(state)))
    .join(", ");
}

function formatValue(value: number | null, unit: string): string {
  if (value === null) return "Chưa có dữ liệu";
  return unit ? `${value} ${unit}` : String(value);
}

// IUPAC numbering (1–18) is primary; A/B group labels are shown as legacy aliases.
const LEGACY_GROUP_LABELS = [
  "IA",
  "IIA",
  "IIIB",
  "IVB",
  "VB",
  "VIB",
  "VIIB",
  "VIIIB",
  "VIIIB",
  "VIIIB",
  "IB",
  "IIB",
  "IIIA",
  "IVA",
  "VA",
  "VIA",
  "VIIA",
  "VIIIA",
];

function groupLabel(group: number): string {
  return `${group} (${LEGACY_GROUP_LABELS[group - 1]})`;
}

const NOBLE_GAS_CONFIGURATIONS: Record<string, string> = {
  He: "1s2",
  Ne: "1s2 2s2 2p6",
  Ar: "1s2 2s2 2p6 3s2 3p6",
  Kr: "1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6",
  Xe: "1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6",
  Rn: "1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6",
};

function fullElectronConfiguration(configuration: string): string {
  const coreMatch = configuration.match(/^\[([A-Z][a-z]?)\]/);
  if (!coreMatch) return configuration;

  const coreConfiguration = NOBLE_GAS_CONFIGURATIONS[coreMatch[1]];
  if (!coreConfiguration) return configuration;

  const outerConfiguration = configuration.slice(coreMatch[0].length).trim();
  return [coreConfiguration, outerConfiguration].filter(Boolean).join(" ");
}

function renderElectronConfiguration(configuration: string) {
  const orbitals = configuration.match(/\d+[spdf]\d+/g) ?? [];

  return orbitals.map((part, index) => {
    const orbital = part.match(/^(\d+)([spdf])(\d+)$/);
    if (!orbital) return null;

    return (
      <span key={`${part}-${index}`}>
        {index > 0 && " "}
        <span>{orbital[1]}{orbital[2]}</span>
        <sup>{orbital[3]}</sup>
      </span>
    );
  });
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
                118 nguyên tố · 18 nhóm theo IUPAC · ký hiệu nhóm A/B cũ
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
            gridTemplateRows: "repeat(11, minmax(2.75rem, auto))",
            minWidth: "56rem",
            perspective: "1100px",
          }}
        >
          {LEGACY_GROUP_LABELS.map((legacyLabel, index) => (
            <div
              key={`group-${index + 1}`}
              className="text-ink-soft flex min-h-9 flex-col items-center justify-center text-[10px] leading-tight sm:text-xs"
              style={{ gridColumn: index + 1, gridRow: 1 }}
              aria-label={`Nhóm ${index + 1} IUPAC, ký hiệu CAS cũ ${legacyLabel}`}
              title={`Nhóm ${index + 1} (IUPAC) · ${legacyLabel} (CAS cũ)`}
            >
              <span className="font-semibold">{index + 1}</span>
              <span>{legacyLabel}</span>
            </div>
          ))}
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
                aria-label={`${element.name}, atomic number ${element.number}`}
                aria-pressed={selected?.number === element.number}
                style={{
                  gridColumn: element.xpos,
                  gridRow: element.ypos + 1,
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
                title={`${element.name} (${element.symbol})`}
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
              {element.name}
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
            label="Khối lượng nguyên tử chuẩn (CIAAW)"
            value={element.standardAtomicWeight ?? "Chưa có khối lượng nguyên tử chuẩn"}
          />
          <Field
            label="Số oxi hóa thường gặp"
            value={formatOxidationStates(element.oxidationStates)}
          />
          <Field label="Số hiệu nguyên tử" value={String(element.number)} />
          <Field
            label="Proton / electron (nguyên tử trung hòa)"
            value={`${element.number} / ${element.number}`}
          />
          <Field
            label="Chu kì / nhóm (IUPAC / A-B cũ)"
            value={`${element.period} / ${groupLabel(element.group)}`}
          />
          <div className="col-span-2">
            <dt className="text-ink-soft font-mono text-[11px] uppercase">
              Cấu hình electron đầy đủ (trạng thái cơ bản)
            </dt>
            <dd className="text-ink mt-0.5 font-mono text-xs leading-relaxed break-words">
              {renderElectronConfiguration(
                fullElectronConfiguration(element.electronConfiguration),
              )}
              {element.electronConfigurationEstimated && " (ước tính)"}
            </dd>
          </div>
          <Field
            label="Trạng thái chuẩn"
            value={element.phase ?? "Chưa có dữ liệu"}
          />
          <Field
            label="Độ âm điện (thang Pauling)"
            value={formatValue(element.electronegativity, "")}
          />
          <Field
            label="Bán kính nguyên tử"
            value={formatValue(element.atomicRadiusPm, "pm")}
          />
          <Field
            label="Năng lượng ion hóa thứ nhất"
            value={formatValue(element.firstIonizationEnergyEv, "eV")}
          />
          <Field
            label="Ái lực electron"
            value={formatValue(element.electronAffinityEv, "eV")}
          />
          <Field
            label="Khối lượng riêng"
            value={formatValue(element.densityGPerCm3, "g/cm³")}
          />
          <Field
            label="Nhiệt độ nóng chảy"
            value={formatValue(element.meltingPointK, "K")}
          />
          <Field
            label="Nhiệt độ sôi"
            value={formatValue(element.boilingPointK, "K")}
          />
          <Field
            label="Năm phát hiện"
            value={element.yearDiscovered ?? "Chưa có dữ liệu"}
          />
        </dl>
      </div>
      <p className="text-ink-soft relative mt-4 text-xs leading-relaxed">
        Nhóm được ghi theo hệ IUPAC 1–18; ký hiệu A/B là quy ước CAS cũ để
        đối chiếu, không phải hệ đánh số hiện hành của IUPAC. Cấu hình electron
        được khai triển đầy đủ ở trạng thái cơ bản; số electron orbital được viết
        dạng số mũ. Độ âm điện
        dùng thang Pauling; ô trống nghĩa là chưa có giá trị đáng tin cậy được
        công bố. Các số oxi hóa được liệt kê là những trạng thái đã ghi nhận,
        không nhất thiết bao quát mọi hợp chất; một số giá trị của nguyên tố
        siêu nặng là dự đoán.
      </p>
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
