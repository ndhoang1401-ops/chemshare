import { type TextareaHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "border-line bg-paper-raised text-ink placeholder:text-ink-soft/70 focus:border-flame w-full resize-y rounded-[var(--radius-tile)] border px-3.5 py-3 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-flame/25",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
