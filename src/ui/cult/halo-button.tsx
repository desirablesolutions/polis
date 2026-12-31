// Adapted from Cult UI (MIT, github.com/nolly-studio/cult-ui) registry patterns;
// re-skinned to POLIS tokens. See NOTICE.md.

import * as React from "react";
import { motion } from "motion/react";
import { cn } from "../../services/utils";

/** Cult UI Halo / Cosmic Button: gradient pill with halo shadow + spring press. */
export const HaloButton = React.forwardRef<
  HTMLButtonElement,
  Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
  >
>(({ className, type, ...props }, ref) => (
  <motion.button
    ref={ref}
    type={type ?? "button"}
    whileHover={{ scale: 1.03 }}
    whileTap={{ scale: 0.97 }}
    transition={{ type: "spring", stiffness: 400, damping: 22 }}
    className={cn(
      "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-br from-[var(--polis-rose,var(--rose))] via-[var(--polis-plum,var(--plum))] to-[var(--polis-accent,var(--gold))] px-5 text-sm font-extrabold text-white shadow-[0_0_0_4px_var(--polis-surface,var(--surface2)),0_14px_36px_rgba(139,58,107,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--polis-accent,var(--gold))] disabled:opacity-50 [&_svg]:size-4",
      className,
    )}
    {...props}
  />
));
HaloButton.displayName = "HaloButton";
