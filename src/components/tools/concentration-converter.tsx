"use client";

import { type FormEvent, useState } from "react";
import {
  Droplet,
  FlaskConical,
  Gauge,
  Scale,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormBanner } from "@/components/ui/form-message";
import { calculateMolarMass, MolarMassError } from "@/lib/chemistry/molar-mass";
import {
  convertConcentration,
  ConcentrationError,
  type ConcentrationResult,
} from "@/lib/chemistry/concentration";

const QUICK_PRESETS = [
  {
    label: "H₂SO₄ · 98%",
    formula: "H2SO4",
    massPercent: "98",
    density: "1.84",
  },
  {
    label: "NaOH · 20%",
    formula: "NaOH",
    massPercent: "20",
    density: "1.22",
  },
  {
    label: "NaCl · 10%",
    formula: "NaCl",
    massPercent: "10",
    density: "1.07",
  },
];

export function ConcentrationConverter() {
  const [formula, setFormula] = useState("H2SO4");
  const [molarity, setMolarity] = useState("");
  const [massPercent, setMassPercent] = useState("98");
  const [density, setDensity] = useState("1.84");
  const [result, setResult] = useState<ConcentrationResult | null>(null);
  const [molarMass, setMolarMass] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  function applyPreset(preset: (typeof QUICK_PRESETS)[number]) {
    setFormula(preset.formula);
    setMolarity("");
    setMassPercent(preset.massPercent);
    setDensity(preset.density);
    setMolarMass(null);
    setResult(null);
    setError(null);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setResult(null);

    let mass: number;
    try {
      mass = calculateMolarMass(formula).totalMass;
      setMolarMass(mass);
    } catch (e) {
      setError(
        e instanceof MolarMassError
          ? e.message
          : "Công thức chất tan không hợp lệ.",
      );
      return;
    }

    try {
      const parsedMolarity = molarity.trim() ? Number(molarity) : undefined;
      const parsedPercent = massPercent.trim()
        ? Number(massPercent)
        : undefined;
      const parsedDensity = density.trim() ? Number(density) : undefined;

      const converted = convertConcentration({
        molarMass: mass,
        molarity: parsedMolarity,
        massPercent: parsedPercent,
        density: parsedDensity,
      });
      setResult(converted);
    } catch (e) {
      setError(
        e instanceof ConcentrationError
          ? e.message
          : "Có lỗi xảy ra, kiểm tra lại số liệu.",
      );
    }
  }

  return (
    <div className="space-y-5">
      <section className="border-line bg-paper-raised shadow-card overflow-hidden rounded-2xl border">
        <div className="from-flame/10 via-cobalt/5 to-success/10 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r p-5">
          <div className="flex items-center gap-3">
            <div className="bg-paper-raised text-flame flex h-11 w-11 items-center justify-center rounded-xl shadow-sm">
              <FlaskConical aria-hidden="true" className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-ink font-semibold">
                Phòng thí nghiệm nồng độ
              </h2>
              <p className="text-ink-soft text-sm">
                Chọn chất tan và quy đổi các đại lượng dung dịch.
              </p>
            </div>
          </div>
          <span className="border-line bg-paper-raised/80 text-ink-soft rounded-full border px-3 py-1 font-mono text-xs">
            Cần 2 trong 3 dữ kiện
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1">
              <Label htmlFor="solute">Công thức chất tan</Label>
              <Input
                id="solute"
                value={formula}
                onChange={(e) => setFormula(e.target.value)}
                placeholder="Vd: H2SO4, NaOH, NaCl"
                className="mt-1 font-mono"
              />
            </div>
            {molarMass !== null && (
              <span className="bg-flame/10 text-flame mb-0.5 rounded-lg px-3 py-2 font-mono text-sm">
                M = {molarMass} g/mol
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-ink text-sm font-medium">Ví dụ điền nhanh</p>
              <Sparkles aria-hidden="true" className="text-amber h-4 w-4" />
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.formula}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="border-line bg-paper text-ink-soft hover:border-flame hover:text-flame focus-visible:ring-flame rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <p className="text-ink-soft mt-2 text-xs">
              Giá trị preset chỉ để minh họa; hãy thay bằng dữ liệu dung dịch
              của bạn.
            </p>
          </div>

          <div>
            <p className="text-ink mb-3 text-sm font-medium">
              Nhập đúng 2 giá trị; để trống đại lượng cần tính
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <ConcentrationField
                id="molarity"
                label="Nồng độ mol"
                unit="mol/L"
                hint="Cₘ"
                icon={Gauge}
                value={molarity}
                onChange={setMolarity}
              />
              <ConcentrationField
                id="massPercent"
                label="Nồng độ khối lượng"
                unit="%"
                hint="C%"
                icon={Scale}
                value={massPercent}
                onChange={setMassPercent}
              />
              <ConcentrationField
                id="density"
                label="Khối lượng riêng"
                unit="g/mL"
                hint="D"
                icon={Droplet}
                value={density}
                onChange={setDensity}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit">
              <Sparkles aria-hidden="true" className="h-4 w-4" />
              Chuyển đổi nồng độ
            </Button>
            <p className="text-ink-soft text-xs">Cₘ = (10 × D × C%) / M</p>
          </div>
        </form>
      </section>

      {error && <FormBanner variant="error">{error}</FormBanner>}

      {result && (
        <section
          aria-live="polite"
          className="border-line bg-paper-raised shadow-card rounded-2xl border p-5"
        >
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-ink-soft text-xs font-medium tracking-wide uppercase">
                Kết quả chuyển đổi
              </p>
              <h2 className="text-ink mt-1 font-mono text-lg font-semibold">
                {formula}
              </h2>
            </div>
            <span className="text-flame bg-flame/10 rounded-full px-3 py-1 font-mono text-xs">
              M = {molarMass} g/mol
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ResultCard
              label="Nồng độ mol"
              value={result.molarity}
              unit="mol/L"
              icon={Gauge}
              featured
            />
            <ResultCard
              label="Nồng độ phần trăm"
              value={result.massPercent}
              unit="%"
              icon={Scale}
            />
            <ResultCard
              label="Khối lượng riêng"
              value={result.density}
              unit="g/mL"
              icon={Droplet}
            />
            <ResultCard
              label="Nồng độ khối lượng"
              value={result.massConcentration}
              unit="g/L"
              icon={FlaskConical}
            />
          </div>
        </section>
      )}
    </div>
  );
}

function ConcentrationField({
  id,
  label,
  unit,
  hint,
  icon: Icon,
  value,
  onChange,
}: {
  id: string;
  label: string;
  unit: string;
  hint: string;
  icon: LucideIcon;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="border-line bg-paper rounded-xl border p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="bg-flame/10 text-flame flex h-8 w-8 items-center justify-center rounded-lg">
            <Icon aria-hidden="true" className="h-4 w-4" />
          </span>
          <Label htmlFor={id}>{label}</Label>
        </div>
        <span className="text-ink-soft font-mono text-[11px]">{hint}</span>
      </div>
      <Input
        id={id}
        type="number"
        step="any"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Để trống nếu cần tính"
        className="mt-3 font-mono"
      />
      <p className="text-ink-soft mt-1.5 text-right font-mono text-[11px]">
        {unit}
      </p>
    </div>
  );
}

function ResultCard({
  label,
  value,
  unit,
  icon: Icon,
  featured = false,
}: {
  label: string;
  value: number | null;
  unit: string;
  icon: LucideIcon;
  featured?: boolean;
}) {
  return (
    <div
      className={
        featured
          ? "border-flame/30 bg-flame/5 rounded-xl border p-3.5"
          : "border-line bg-paper rounded-xl border p-3.5"
      }
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-ink-soft text-xs">{label}</p>
        <Icon
          aria-hidden="true"
          className={featured ? "text-flame h-4 w-4" : "text-ink-soft h-4 w-4"}
        />
      </div>
      <p className="font-display text-ink mt-2 text-xl font-semibold sm:text-2xl">
        {value === null ? "—" : value}
      </p>
      <p className="text-ink-soft mt-0.5 font-mono text-[11px]">
        {value !== null ? unit : "Chưa đủ dữ kiện"}
      </p>
    </div>
  );
}
