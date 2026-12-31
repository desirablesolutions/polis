import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../services/utils";

/** POLIS Button — cva variants, Radix Slot `asChild`. Legacy variant names kept. */
export const buttonVariants = cva(
  "btn inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--polis-accent,var(--gold))] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "primary border-0 bg-gradient-to-br from-[var(--polis-rose,var(--rose))] to-[var(--polis-accent,var(--gold))] text-[#2b1024] shadow-lg hover:-translate-y-px hover:shadow-xl",
        default:
          "border border-[var(--polis-border,var(--line))] bg-[var(--polis-surface,var(--surface2))] text-[var(--polis-text,var(--text))] hover:-translate-y-px hover:border-[var(--polis-rose,var(--rose))]",
        secondary:
          "border border-[var(--polis-border,var(--line))] bg-[var(--polis-plum,var(--plum))]/25 text-[var(--polis-text,var(--text))] hover:bg-[var(--polis-plum,var(--plum))]/40",
        outline:
          "border border-[var(--polis-border,var(--line))] bg-transparent text-[var(--polis-text,var(--text))] hover:bg-[var(--polis-surface,var(--surface2))]",
        ghost:
          "border border-transparent bg-transparent text-[var(--polis-muted,var(--muted))] shadow-none hover:bg-[var(--polis-surface,var(--surface2))] hover:text-[var(--polis-text,var(--text))]",
        destructive: "border-0 bg-red-500/85 text-white hover:bg-red-500",
        link: "border-0 bg-transparent text-[var(--polis-accent,var(--gold))] shadow-none underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        default: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "size-10 p-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : (type ?? "button")}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
