import { Search } from "lucide-react";
import { Select } from "@/components/ui/select";
import { GRADE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface SearchFormProps {
  categories: { slug: string; name: string }[];
  defaultQuery?: string;
  defaultCategory?: string;
  defaultGrade?: string;
  large?: boolean;
}

export function SearchForm({
  categories,
  defaultQuery = "",
  defaultCategory = "",
  defaultGrade = "",
  large = false,
}: SearchFormProps) {
  return (
    <form
      action="/search"
      method="GET"
      className="border-line bg-paper-raised rounded-2xl border p-3 shadow-sm sm:p-4"
    >
      <div className="border-line flex items-center gap-3 border-b pb-3">
        <span className="bg-flame/10 text-flame flex size-9 shrink-0 items-center justify-center rounded-xl">
          <Search className="size-4" aria-hidden />
        </span>
        <input
          type="text"
          name="q"
          defaultValue={defaultQuery}
          placeholder="Tìm theo tiêu đề, từ khóa, tác giả..."
          className={cn(
            "text-ink placeholder:text-ink-soft/70 w-full bg-transparent focus:outline-none",
            large ? "py-1 text-base sm:text-lg" : "text-sm",
          )}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <Select
          name="category"
          defaultValue={defaultCategory}
          className="h-10 w-auto min-w-40 flex-1 text-xs sm:flex-none"
        >
          <option value="">Tất cả chuyên đề</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </Select>

        <Select
          name="grade"
          defaultValue={defaultGrade}
          className="h-10 w-auto min-w-32 flex-1 text-xs sm:flex-none"
        >
          <option value="">Tất cả lớp</option>
          {Object.entries(GRADE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>

        <button
          type="submit"
          className="bg-flame text-on-flame hover:bg-flame-strong ml-auto inline-flex h-10 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          Tìm kiếm
        </button>
      </div>
    </form>
  );
}
