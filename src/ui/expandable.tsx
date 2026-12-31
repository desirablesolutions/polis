import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "../services/utils";

export interface ExpandableProps {
  title?: React.ReactNode;
  /** Aliases for title (other builders). */
  label?: React.ReactNode;
  trigger?: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** Cult UI Expandable pattern: Motion height animation, accessible disclosure. */
export function Expandable({
  title,
  label,
  trigger,
  children,
  defaultOpen = false,
  open,
  onOpenChange,
  className,
}: ExpandableProps) {
  const [local, setLocal] = React.useState(defaultOpen);
  const isOpen = open !== undefined ? open : local;
  const panelId = React.useId();
  const toggle = () => {
    const next = !isOpen;
    if (open === undefined) setLocal(next);
    onOpenChange?.(next);
  };
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-[var(--polis-border,var(--line))] bg-[var(--polis-surface,var(--surface))]",
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
        className="flex w-full items-center justify-between gap-3 p-4 text-left font-bold transition hover:bg-[var(--polis-surface,var(--surface2))]"
      >
        {title ?? label ?? trigger}
        <ChevronDown
          aria-hidden
          className={cn(
            "size-4 shrink-0 transition-transform duration-300",
            isOpen && "rotate-180",
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="border-t border-[var(--polis-border,var(--line))] p-4 text-sm text-[var(--polis-muted,var(--muted))]">
              {children}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
