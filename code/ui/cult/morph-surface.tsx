// Adapted from Cult UI (MIT, github.com/nolly-studio/cult-ui) registry patterns;
// re-skinned to POLIS tokens. See NOTICE.md.

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "../../services/utils";

/** Cult UI Morph Surface / Family Button: pill that morphs open into a panel. */
export function MorphSurface({
  trigger,
  children,
  className,
}: {
  trigger: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <motion.div
      layout
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      className={cn(
        "overflow-hidden border border-[var(--polis-border,var(--line))] bg-[var(--polis-card,var(--card))] shadow-xl",
        open ? "rounded-3xl" : "rounded-full",
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-sm font-bold"
      >
        {trigger}
        <span
          aria-hidden
          className={cn("transition-transform", open && "rotate-45")}
        >
          +
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="border-t border-[var(--polis-border,var(--line))] p-4">
              {children}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
