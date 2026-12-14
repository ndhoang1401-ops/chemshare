import { type SelectHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "border-line/70 bg-paper-raised/70 text-ink focus:border-flame focus:ring-flame/25 h-11 w-full rounded-[1.1rem] border px-3.5 text-sm shadow-[0_6px_18px_rgb(31_41_55_/5%),inset_0_1px_0_rgb(255_255_255_/55%)] backdrop-blur-xl transition-[border-color,box-shadow,background-color] focus:ring-2 focus:outline-none",
      className,
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";
