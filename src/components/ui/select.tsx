import { type SelectHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "border-line bg-paper-raised text-ink focus:border-flame h-11 w-full rounded-[var(--radius-tile)] border px-3.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-flame/25",
      className,
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";
