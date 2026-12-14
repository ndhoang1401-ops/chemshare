import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-[1.1rem] text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] duration-150 active:scale-[.98] active:opacity-90 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
  {
    variants: {
      variant: {
        primary:
          "bg-flame text-on-flame shadow-sm hover:-translate-y-px hover:bg-flame-strong hover:shadow-md",
        outline:
          "border border-line/70 bg-paper-raised/65 text-ink shadow-sm backdrop-blur-sm hover:border-ink-soft hover:bg-paper-raised",
        ghost: "text-flame hover:bg-flame/10",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 rounded-lg px-1.5 text-[13px] gap-1 sm:px-3 sm:gap-2 sm:text-sm",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";
