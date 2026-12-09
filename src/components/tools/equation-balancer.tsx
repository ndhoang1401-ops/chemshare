"use client";

import { type FormEvent, useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormBanner } from "@/components/ui/form-message";
import {
  balanceEquation,
  EquationBalanceError,
  type BalanceResult,
} from "@/lib/chemistry/equation-balancer";
import { ELEMENTS } from "@/lib/chemistry/elements";
import {
  COMPOUNDS,
  normalizeChemicalSearchText,
} from "@/lib/chemistry/compounds";

const EXAMPLES = [
  "Fe + O2 -> Fe2O3",
  "KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O",
  "C3H8 + O2 -> CO2 + H2O",
  "Al + HCl -> AlCl3 + H2",
];

type EquationSideName = "reactants" | "products";
type SubstanceOption = { formula: string; name: string };

const substanceMap = new Map<string, SubstanceOption>();
for (const compound of COMPOUNDS) {
  substanceMap.set(compound.formula, {
    formula: compound.formula,
    name: compound.commonName
      ? `${compound.name} · ${compound.commonName}`
      : compound.name,
  });
}
for (const element of ELEMENTS) {
  if (!substanceMap.has(element.symbol)) {
    substanceMap.set(element.symbol, {
      formula: element.symbol,
      name: element.nameVi,
    });
  }
}
const SUBSTANCES = [...substanceMap.values()];

export function EquationBalancer() {
  const [search, setSearch] = useState("");
  const [reactants, setReactants] = useState<string[]>([]);
  const [products, setProducts] = useState<string[]>([]);
  const [manualEquation, setManualEquation] = useState("");
  const [result, setResult] = useState<BalanceResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const options = useMemo(() => {
    const query = normalizeChemicalSearchText(search.trim());
    if (!query) return [];

    return SUBSTANCES.filter((substance) =>
      [substance.formula, substance.name].some((value) =>
        normalizeChemicalSearchText(value).includes(query),
      ),
    )
      .sort((first, second) => {
        const firstExact = normalizeChemicalSearchText(first.formula) === query;
        const secondExact =
          normalizeChemicalSearchText(second.formula) === query;
        return Number(secondExact) - Number(firstExact);
      })
      .slice(0, 8);
  }, [search]);

  function compute(value: string) {
    if (!value.trim()) {
      setResult(null);
      setError(null);
      return;
    }
    try {
      setResult(balanceEquation(value));
      setError(null);
    } catch (e) {
      setResult(null);
      setError(
        e instanceof EquationBalanceError
          ? e.message
          : "Có lỗi xảy ra, kiểm tra lại phương trình.",
      );
    }
  }

  function addTerm(side: EquationSideName, formula: string) {
    const term = formula.trim();
    if (!term) return;
    if (side === "reactants") {
      setReactants((current) =>
        current.includes(term) ? current : [...current, term],
      );
    } else {
      setProducts((current) =>
        current.includes(term) ? current : [...current, term],
      );
    }
    setResult(null);
    setError(null);
  }

  function removeTerm(side: EquationSideName, formula: string) {
    if (side === "reactants") {
      setReactants((current) => current.filter((term) => term !== formula));
    } else {
      setProducts((current) => current.filter((term) => term !== formula));
    }
    setResult(null);
    setError(null);
  }

  function balanceSelectedTerms() {
    if (reactants.length === 0 || products.length === 0) {
      setResult(null);
      setError("Hãy thêm ít nhất một chất vào mỗi vế của phương trình.");
      return;
    }
    compute(`${reactants.join(" + ")} -> ${products.join(" + ")}`);
  }

  function loadExample(example: string) {
    const [left = "", right = ""] = example.split("->");
    const nextReactants = left.split("+").map((term) => term.trim());
    const nextProducts = right.split("+").map((term) => term.trim());
    setReactants(nextReactants);
    setProducts(nextProducts);
    setManualEquation(example);
    setSearch("");
    compute(example);
  }

  function handleManualSubmit(event: FormEvent) {
    event.preventDefault();
    compute(manualEquation);
  }

  return (
    <div className="space-y-5">
      <section className="border-line bg-paper-raised rounded-[var(--radius-tile)] border p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-ink font-semibold">
              Tìm chất rồi ghép phương trình
            </h2>
            <p className="text-ink-soft mt-1 text-sm">
              Chọn chất ở vế trái và vế phải. Dấu cộng, mũi tên và hệ số sẽ được
              xử lý tự động.
            </p>
          </div>
          <span className="bg-flame/10 text-flame rounded-full px-3 py-1 font-mono text-xs">
            {SUBSTANCES.length} lựa chọn
          </span>
        </div>

        <div className="mt-4">
          <Label htmlFor="substance-search">Tìm chất hoặc nhập công thức</Label>
          <Input
            id="substance-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Ví dụ: sắt, Fe, axit sunfuric, H2SO4..."
            className="mt-1"
          />
        </div>

        {options.length > 0 && (
          <ul
            aria-label="Kết quả tìm chất"
            className="border-line mt-3 max-h-72 divide-y overflow-y-auto rounded-[var(--radius-tile)] border"
          >
            {options.map((option) => (
              <li
                key={option.formula}
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5"
              >
                <span className="min-w-[120px] flex-1">
                  <span className="text-ink block font-mono text-sm font-semibold">
                    {option.formula}
                  </span>
                  <span className="text-ink-soft block truncate text-xs">
                    {option.name}
                  </span>
                </span>
                <div className="flex gap-2">
                  <AddTermButton
                    side="reactants"
                    onClick={() => addTerm("reactants", option.formula)}
                  />
                  <AddTermButton
                    side="products"
                    onClick={() => addTerm("products", option.formula)}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}

        {search.trim() && options.length === 0 && (
          <div className="border-line bg-paper mt-3 rounded-[var(--radius-tile)] border border-dashed p-3">
            <p className="text-ink-soft text-sm">
              Chưa có tên khớp trong danh sách. Nếu đây là công thức hợp lệ, bạn
              có thể thêm trực tiếp; hệ thống sẽ kiểm tra khi cân bằng.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <AddTermButton
                side="reactants"
                formula={search.trim()}
                onClick={() => addTerm("reactants", search)}
              />
              <AddTermButton
                side="products"
                formula={search.trim()}
                onClick={() => addTerm("products", search)}
              />
            </div>
          </div>
        )}

        <div className="mt-5 grid items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <EquationSide
            title="Vế trái · chất phản ứng"
            formulas={reactants}
            side="reactants"
            onRemove={removeTerm}
          />
          <div
            aria-label="Tạo thành"
            className="text-flame flex items-center justify-center py-1 md:px-1"
          >
            <span className="bg-flame/10 rounded-[var(--radius-tile)] px-4 py-1 font-mono text-3xl font-semibold">
              →
            </span>
          </div>
          <EquationSide
            title="Vế phải · sản phẩm"
            formulas={products}
            side="products"
            onRemove={removeTerm}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="button" onClick={balanceSelectedTerms}>
            Cân bằng phương trình
          </Button>
          {(reactants.length > 0 || products.length > 0) && (
            <button
              type="button"
              onClick={() => {
                setReactants([]);
                setProducts([]);
                setResult(null);
                setError(null);
              }}
              className="text-ink-soft hover:text-flame focus-visible:ring-flame rounded-lg px-2 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              Xóa các chất
            </button>
          )}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-ink-soft text-xs">Thử nhanh:</span>
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => loadExample(example)}
            className="border-line text-ink-soft hover:border-flame hover:text-flame rounded-full border px-2.5 py-1 font-mono text-xs transition-colors"
          >
            {example}
          </button>
        ))}
      </div>

      <details className="border-line bg-paper-raised rounded-[var(--radius-tile)] border p-4">
        <summary className="text-ink cursor-pointer text-sm font-medium">
          Hoặc nhập phương trình trực tiếp
        </summary>
        <form
          onSubmit={handleManualSubmit}
          className="mt-3 flex flex-wrap items-end gap-3"
        >
          <div className="min-w-[220px] flex-1">
            <Label htmlFor="manual-equation">Phương trình chưa cân bằng</Label>
            <Input
              id="manual-equation"
              value={manualEquation}
              onChange={(event) => setManualEquation(event.target.value)}
              placeholder="Fe + O2 -> Fe2O3"
              className="font-mono"
            />
          </div>
          <Button type="submit" variant="outline">
            Cân bằng
          </Button>
        </form>
      </details>

      {error && <FormBanner variant="error">{error}</FormBanner>}

      {result && (
        <div className="border-line bg-paper-raised rounded-[var(--radius-tile)] border p-5 sm:p-6">
          <p className="text-ink-soft mb-1 text-sm">Phương trình đã cân bằng</p>
          <p className="text-ink font-mono text-xl font-semibold sm:text-2xl">
            {result.balancedEquation}
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-ink-soft mb-2 font-mono text-xs tracking-wide uppercase">
                Chất phản ứng
              </p>
              <ul className="space-y-1 text-sm">
                {result.reactants.map((term) => (
                  <li
                    key={term.formula}
                    className="flex justify-between font-mono"
                  >
                    <span>{term.formula}</span>
                    <span className="text-flame">hệ số {term.coefficient}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-ink-soft mb-2 font-mono text-xs tracking-wide uppercase">
                Sản phẩm
              </p>
              <ul className="space-y-1 text-sm">
                {result.products.map((term) => (
                  <li
                    key={term.formula}
                    className="flex justify-between font-mono"
                  >
                    <span>{term.formula}</span>
                    <span className="text-flame">hệ số {term.coefficient}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AddTermButton({
  side,
  formula,
  onClick,
}: {
  side: EquationSideName;
  formula?: string;
  onClick: () => void;
}) {
  const label = side === "reactants" ? "Vế trái" : "Vế phải";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${formula ? `Thêm ${formula} vào ` : "Thêm vào "}${label}`}
      className="border-line text-ink-soft hover:border-flame hover:text-flame focus-visible:ring-flame inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
    >
      <Plus aria-hidden="true" className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function EquationSide({
  title,
  formulas,
  side,
  onRemove,
}: {
  title: string;
  formulas: string[];
  side: EquationSideName;
  onRemove: (side: EquationSideName, formula: string) => void;
}) {
  return (
    <section className="border-line bg-paper min-h-28 rounded-[var(--radius-tile)] border p-3">
      <h3 className="text-ink-soft font-mono text-[11px] tracking-wide uppercase">
        {title}
      </h3>
      {formulas.length === 0 ? (
        <p className="text-ink-soft/80 mt-3 text-xs">
          Thêm chất từ ô tìm kiếm phía trên
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {formulas.map((formula, index) => (
            <div key={formula} className="flex items-center gap-2">
              {index > 0 && (
                <span className="text-flame font-mono text-lg font-semibold">
                  +
                </span>
              )}
              <span className="border-line bg-paper-raised text-ink inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-sm">
                {formula}
                <button
                  type="button"
                  onClick={() => onRemove(side, formula)}
                  aria-label={`Bỏ ${formula} khỏi ${side === "reactants" ? "vế trái" : "vế phải"}`}
                  className="text-ink-soft hover:text-alert focus-visible:ring-flame rounded-full focus-visible:ring-2 focus-visible:outline-none"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
