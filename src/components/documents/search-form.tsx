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
      className="border-line bg-paper-raised flex flex-col gap-2 rounded-[var(--radius-tile)] border p-2 sm:flex-row sm:items-center"
    >
      <div className="flex flex-1 items-center gap-2.5 px-2.5">
        <Search
          className="text-ink-soft size-4.5 shrink-0"
          aria-hidden
        />
        <input
          type="text"
          name="q"
          defaultValue={defaultQuery}
          placeholder="Tìm theo tiêu đề, từ khóa, tác giả..."
          className={cn(
            "text-ink placeholder:text-ink-soft/70 h-10 w-full bg-transparent focus:outline-none",
            large ? "text-base sm:text-lg" : "text-sm",
          )}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          name="category"
          defaultValue={defaultCategory}
          className="h-10 w-auto min-w-36 flex-1 border-none bg-line/40 text-xs sm:flex-none"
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
          className="h-10 w-auto min-w-28 flex-1 border-none bg-line/40 text-xs sm:flex-none"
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
          className="bg-flame text-on-flame hover:bg-flame-strong inline-flex h-10 items-center justify-center rounded-[var(--radius-tile)] px-4 text-sm font-medium transition-colors"
        >
          Tìm kiếm
        </button>
      </div>
    </form>
  );
}
