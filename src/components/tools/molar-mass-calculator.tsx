"use client";

import { type FormEvent, useMemo, useState } from "react";
import { Check, Plus, Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormBanner } from "@/components/ui/form-message";
import {
  calculateMolarMass,
  MolarMassError,
  type MolarMassResult,
} from "@/lib/chemistry/molar-mass";
import {
  COMPOUNDS,
  searchCompounds,
  type CompoundEntry,
} from "@/lib/chemistry/compounds";

const EXAMPLES = [
  "H2O",
  "Ca(OH)2",
  "Al2(SO4)3",
  "CuSO4.5H2O",
  "C6H12O6",
  "K4[Fe(CN)6]",
];

/** Tính kết quả ban đầu (nếu có) — dùng làm lazy initializer cho useState
 * thay vì useEffect, tránh cascading render khi tới từ link "Tính M". */
function computeInitial(formula: string): {
  result: MolarMassResult | null;
  error: string | null;
} {
  if (!formula.trim()) return { result: null, error: null };
  try {
    return { result: calculateMolarMass(formula), error: null };
  } catch (e) {
    return {
      result: null,
      error:
        e instanceof MolarMassError
          ? e.message
          : "Có lỗi xảy ra, kiểm tra lại công thức.",
    };
  }
}

export function MolarMassCalculator() {
  const searchParams = useSearchParams();
  const initialFormula = searchParams.get("formula") ?? "";

  const [formula, setFormula] = useState(initialFormula);
  const [result, setResult] = useState<MolarMassResult | null>(
    () => computeInitial(initialFormula).result,
  );
  const [error, setError] = useState<string | null>(
    () => computeInitial(initialFormula).error,
  );
  const [compoundQuery, setCompoundQuery] = useState("");
  const [selectedCompounds, setSelectedCompounds] = useState<CompoundEntry[]>(
    [],
  );
  const [comparison, setComparison] = useState<MolarMassResult[] | null>(null);
  const [comparisonError, setComparisonError] = useState<string | null>(null);

  const compoundOptions = useMemo(
    () =>
      (compoundQuery.trim()
        ? searchCompounds(compoundQuery)
        : COMPOUNDS.slice(0, 6)
      ).slice(0, 8),
    [compoundQuery],
  );

  function compute(value: string) {
    const { result: r, error: e } = computeInitial(value);
    setResult(r);
    setError(e);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    compute(formula);
  }

  function toggleCompound(compound: CompoundEntry) {
    setComparison(null);
    setComparisonError(null);
    setSelectedCompounds((current) =>
      current.some((item) => item.formula === compound.formula)
        ? current.filter((item) => item.formula !== compound.formula)
        : [...current, compound],
    );
  }

  function calculateComparison() {
    setComparisonError(null);
    try {
      setComparison(
        selectedCompounds.map((compound) =>
          calculateMolarMass(compound.formula),
        ),
      );
    } catch (e) {
      setComparison(null);
      setComparisonError(
        e instanceof MolarMassError
          ? e.message
          : "Không thể tính các công thức đã chọn.",
      );
    }
  }

  return (
    <div className="space-y-5">
      <section className="glass-card rounded-[1.5rem] p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-ink font-semibold">
              Chọn nhanh và so sánh nhiều chất
            </h2>
            <p className="text-ink-soft mt-1 text-sm">
              Tìm theo tên hoặc công thức, rồi chọn một hay nhiều chất để tính
              cùng lúc.
            </p>
          </div>
          <span className="bg-flame/10 text-flame rounded-full px-3 py-1 font-mono text-xs">
            {COMPOUNDS.length} chất có sẵn
          </span>
        </div>

        <div className="relative mt-4">
          <Search
            aria-hidden="true"
            className="text-ink-soft absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
          />
          <Input
            id="compound-search"
            value={compoundQuery}
            onChange={(event) => setCompoundQuery(event.target.value)}
            placeholder="Search a compound, e.g. table salt, sulfuric acid, H2O..."
            className="pl-10"
          />
        </div>

        <ul
          aria-label="Chất có thể chọn"
          className="divide-line/50 border-line/50 bg-paper-raised/45 mt-3 max-h-64 divide-y overflow-y-auto rounded-2xl border"
        >
          {compoundOptions.length > 0 ? (
            compoundOptions.map((compound) => {
              const isSelected = selectedCompounds.some(
                (item) => item.formula === compound.formula,
              );
              return (
                <li key={compound.formula}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleCompound(compound)}
                    className="hover:bg-paper focus-visible:ring-flame flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <span className="min-w-0">
                      <span className="text-ink block font-mono text-sm font-semibold">
                        {compound.formula}
                      </span>
                      <span className="text-ink-soft block truncate text-xs">
                        {compound.name}
                        {compound.commonName && ` · ${compound.commonName}`}
                      </span>
                    </span>
                    <span
                      className={
                        isSelected
                          ? "text-flame flex shrink-0 items-center gap-1 text-xs font-medium"
                          : "text-ink-soft flex shrink-0 items-center gap-1 text-xs"
                      }
                    >
                      {isSelected ? (
                        <>
                          <Check aria-hidden="true" className="h-4 w-4" />
                          Đã chọn
                        </>
                      ) : (
                        <>
                          <Plus aria-hidden="true" className="h-4 w-4" />
                          Chọn
                        </>
                      )}
                    </span>
                  </button>
                </li>
              );
            })
          ) : (
            <li className="text-ink-soft px-3 py-4 text-sm">
              Không tìm thấy trong thư viện. Bạn vẫn có thể nhập công thức ở
              phần tính riêng bên dưới.
            </li>
          )}
        </ul>

        {selectedCompounds.length > 0 && (
          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-ink-soft text-xs">
                Đã chọn{" "}
                <span className="text-ink font-semibold">
                  {selectedCompounds.length}
                </span>{" "}
                chất
              </p>
              <Button type="button" size="sm" onClick={calculateComparison}>
                Tính các chất đã chọn
              </Button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {selectedCompounds.map((compound) => (
                <span
                  key={compound.formula}
                  className="border-line bg-paper text-ink inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs"
                >
                  {compound.formula}
                  <button
                    type="button"
                    onClick={() => toggleCompound(compound)}
                    aria-label={`Bỏ chọn ${compound.name}`}
                    className="text-ink-soft hover:text-alert focus-visible:ring-flame rounded-full focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <X aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {comparisonError && (
          <div className="mt-4">
            <FormBanner variant="error">{comparisonError}</FormBanner>
          </div>
        )}

        {comparison && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {comparison.map((item, index) => (
              <article
                key={item.formula}
                className="glass-card rounded-2xl p-4"
              >
                <p className="text-ink-soft truncate text-xs">
                  {selectedCompounds[index]?.name ?? "Hợp chất"}
                </p>
                <p className="text-ink mt-1 font-mono font-semibold">
                  {item.formula}
                </p>
                <p className="font-display text-flame mt-2 text-2xl font-semibold">
                  {item.totalMass}{" "}
                  <span className="text-ink-soft text-sm">g/mol</span>
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="glass-card rounded-[1.5rem] p-4 sm:p-6">
        <h2 className="text-ink font-semibold">Tính một công thức bất kỳ</h2>
        <p className="text-ink-soft mt-1 text-sm">
          Hỗ trợ ngoặc lồng nhau, hợp chất phức và nước kết tinh.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-4 flex flex-wrap items-end gap-3"
        >
          <div className="min-w-[200px] flex-1">
            <Label htmlFor="formula">Công thức hóa học</Label>
            <Input
              id="formula"
              value={formula}
              onChange={(e) => setFormula(e.target.value)}
              placeholder="Vd: Al2(SO4)3 hoặc CuSO4.5H2O"
              className="font-mono"
            />
          </div>
          <Button type="submit">Tính khối lượng mol</Button>
        </form>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="text-ink-soft self-center text-xs">Ví dụ:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setFormula(ex);
                compute(ex);
              }}
              className="border-line text-ink-soft hover:border-flame hover:text-flame rounded-full border px-2.5 py-1 font-mono text-xs transition-colors"
            >
              {ex}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4">
            <FormBanner variant="error">{error}</FormBanner>
          </div>
        )}

        {result && (
          <div className="glass-card mt-5 rounded-2xl p-4 sm:p-5">
            <p className="text-ink-soft text-sm">Khối lượng mol của</p>
            <p className="text-ink font-mono text-lg font-semibold">
              {result.formula}
            </p>
            <p className="font-display text-flame mt-1 text-3xl font-semibold">
              {result.totalMass}{" "}
              <span className="text-ink-soft text-lg">g/mol</span>
            </p>
            <p className="text-ink-soft mt-1 text-xs">
              Uses CIAAW 2024 weights where assigned; intervals use abridged
              values, and other elements use a PubChem reference value.
            </p>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead>
                  <tr className="border-line text-ink-soft border-b text-left text-xs">
                    <th className="pb-2 font-mono font-normal">Nguyên tố</th>
                    <th className="pb-2 font-mono font-normal">Số lượng</th>
                    <th className="pb-2 font-mono font-normal">
                      Atomic weight
                    </th>
                    <th className="pb-2 font-mono font-normal">Thành phần</th>
                    <th className="pb-2 font-mono font-normal">Tỉ lệ %</th>
                  </tr>
                </thead>
                <tbody>
                  {result.breakdown.map((row) => (
                    <tr key={row.symbol} className="border-line/50 border-b">
                      <td className="text-ink py-2">
                        {row.symbol}{" "}
                        <span className="text-ink-soft">({row.name})</span>
                      </td>
                      <td className="text-ink-soft py-2 font-mono">
                        ×{row.count}
                      </td>
                      <td className="text-ink-soft py-2 font-mono">
                        {row.atomicMass}
                      </td>
                      <td className="text-ink py-2 font-mono">
                        {row.subtotal} g/mol
                      </td>
                      <td className="text-ink-soft py-2 font-mono">
                        {row.percentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
