// Adapted from Cult UI (MIT, github.com/nolly-studio/cult-ui) registry patterns;
// re-skinned to POLIS tokens. See NOTICE.md.

import * as React from "react";
import { cn } from "../../services/utils";

/** Cult UI Halo Badge: pill with soft outer glow ring + status dot. */
export function HaloBadge({
  children,
  tone = "gold",
  pulse = false,
  className,
}: {
  children: React.ReactNode;
  tone?: "gold" | "rose" | "teal";
  pulse?: boolean;
  className?: string;
}) {
  const dot = {
    gold: "bg-[var(--polis-accent,var(--gold))]",
    rose: "bg-[var(--polis-rose,var(--rose))]",
    teal: "bg-teal-300",
  }[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-[var(--polis-border,var(--line))] bg-[var(--polis-surface,var(--surface))] px-3 py-1 text-xs font-bold text-[var(--polis-text,var(--text))] shadow-[0_0_0_4px_var(--polis-surface,var(--surface2)),0_8px_24px_rgba(10,2,16,0.25)]",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-2 rounded-full",
          dot,
          pulse && "motion-safe:animate-pulse",
        )}
      />
      {children}
    </span>
  );
}
