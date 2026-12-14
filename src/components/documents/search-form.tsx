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
      className={cn(
        "flex flex-col gap-2.5 rounded-[1.5rem] p-2.5 sm:flex-row sm:items-center",
        large
          ? "border-line bg-paper-raised/95 border shadow-[0_8px_24px_rgb(0_0_0_/5%)] sm:p-3"
          : "border-line bg-paper-raised/95 border sm:p-3",
      )}
    >
      <div className="bg-paper-raised/65 flex min-h-11 flex-1 items-center gap-2.5 rounded-[1rem] px-3 sm:px-4">
        <Search className="text-ink-soft size-4.5 shrink-0" aria-hidden />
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
          className="border-line/50 bg-paper-raised/60 h-11 w-auto min-w-36 flex-1 rounded-[1rem] border text-xs sm:flex-none"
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
          className="border-line/50 bg-paper-raised/60 h-11 w-auto min-w-28 flex-1 rounded-[1rem] border text-xs sm:flex-none"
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
          className="bg-flame text-on-flame hover:bg-flame-strong focus-visible:ring-flame inline-flex h-11 w-full items-center justify-center gap-2 rounded-[1rem] px-5 text-sm font-semibold shadow-sm transition duration-150 hover:-translate-y-px sm:w-auto"
        >
          Tìm kiếm
        </button>
      </div>
    </form>
  );
}
