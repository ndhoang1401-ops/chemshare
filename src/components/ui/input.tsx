import { type InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "border-line/70 bg-paper-raised/70 text-ink placeholder:text-ink-soft/70 focus:border-flame focus:ring-flame/25 h-11 w-full rounded-[1.1rem] border px-3.5 text-sm shadow-[0_6px_18px_rgb(31_41_55_/5%),inset_0_1px_0_rgb(255_255_255_/55%)] backdrop-blur-xl transition-[border-color,box-shadow,background-color] focus:ring-2 focus:outline-none",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";
