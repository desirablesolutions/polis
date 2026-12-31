import * as React from "react";
import { cn, clamp } from "../services/utils";

export interface ProgressProps {
  value: number;
  label: string;
  className?: string;
  showValue?: boolean;
}

/** Gradient progress bar (Tremor ProgressBar pattern). Meter is an alias. */
export function Progress({
  value,
  label,
  className,
  showValue,
}: ProgressProps) {
  const pct = clamp(value);
  return (
    <div className={cn("grid gap-1", className)}>
      {showValue ? (
        <div className="flex justify-between text-xs text-[var(--polis-muted,var(--muted))]">
          <span>{label}</span>
          <span className="font-mono">{Math.round(pct)}%</span>
        </div>
      ) : null}
      <div
        className="bar h-2 overflow-hidden rounded-full bg-[var(--polis-surface,var(--surface2))]"
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <i
          className="block h-full rounded-full bg-gradient-to-r from-[var(--polis-rose,var(--rose))] to-[var(--polis-accent,var(--gold))] transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
export const Meter = Progress;
