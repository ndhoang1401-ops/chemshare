import { type InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "border-line bg-paper-raised text-ink placeholder:text-ink-soft/70 focus:border-flame h-11 w-full rounded-[var(--radius-tile)] border px-3.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-flame/25",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";
