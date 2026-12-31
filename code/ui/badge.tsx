import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../services/utils";

export const badgeVariants = cva(
  "chip inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.67rem] font-extrabold uppercase tracking-[0.06em] transition-colors [&_svg]:size-3",
  {
    variants: {
      tone: {
        default:
          "border-[var(--polis-border,var(--line))] text-[var(--polis-muted,var(--muted))]",
        gold: "gold border-[var(--polis-accent,var(--gold))]/50 text-[var(--polis-accent,var(--gold))]",
        rose: "rose border-[var(--polis-rose,var(--rose))]/50 text-[var(--polis-rose,var(--rose))]",
        teal: "teal border-teal-300/50 text-teal-300",
        plum: "border-[var(--polis-plum,var(--plum))] bg-[var(--polis-plum,var(--plum))]/30 text-[var(--polis-blush,var(--blush))]",
        solid:
          "border-0 bg-gradient-to-br from-[var(--polis-rose,var(--rose))] to-[var(--polis-accent,var(--gold))] text-[#2b1024]",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
