// Adapted from Cult UI (MIT, github.com/nolly-studio/cult-ui) registry patterns;
// re-skinned to POLIS tokens. See NOTICE.md.

import * as React from "react";
import { motion } from "motion/react";
import { cn } from "../../services/utils";

/** Cult UI Direction Aware Tabs: sliding pill that knows which way you moved. */
export function DirectionAwareTabs({
  tabs,
  value,
  onChange,
  label,
  className,
}: {
  tabs: string[];
  value: string;
  onChange: (tab: string) => void;
  label: string;
  className?: string;
}) {
  const [direction, setDirection] = React.useState(0);
  const select = (tab: string) => {
    setDirection(Math.sign(tabs.indexOf(tab) - tabs.indexOf(value)));
    onChange(tab);
  };
  return (
    <div
      role="tablist"
      aria-label={label}
      data-direction={direction}
      className={cn(
        "inline-flex gap-1 rounded-full border border-[var(--polis-border,var(--line))] bg-[var(--polis-surface,var(--surface))] p-1",
        className,
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab}
          role="tab"
          aria-selected={value === tab}
          onClick={() => select(tab)}
          className={cn(
            "relative rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors",
            value === tab
              ? "text-[#2b1024]"
              : "text-[var(--polis-muted,var(--muted))] hover:text-[var(--polis-text,var(--text))]",
          )}
        >
          {value === tab ? (
            <motion.span
              layoutId={`cult-tabs-${label}`}
              className="absolute inset-0 rounded-full bg-gradient-to-br from-[var(--polis-rose,var(--rose))] to-[var(--polis-accent,var(--gold))]"
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
            />
          ) : null}
          <span className="relative">{tab}</span>
        </button>
      ))}
    </div>
  );
}
