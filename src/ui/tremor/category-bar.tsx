// Adapted from Tremor Raw (Apache-2.0, github.com/tremorlabs/tremor) patterns;
// dependency-free SVG reimplementation. See NOTICE.md.

import { cn } from "../../services/utils";

const PALETTE = [
  "bg-[var(--polis-accent,var(--gold))]",
  "bg-[var(--polis-rose,var(--rose))]",
  "bg-[var(--polis-plum,var(--plum))]",
  "bg-teal-300",
  "bg-[var(--polis-surface,var(--surface2))]",
];

/** Tremor Raw CategoryBar: segmented proportion bar with optional marker. */
export function TremorCategoryBar({
  values,
  labels,
  markerValue,
  className,
}: {
  values: number[];
  labels?: string[];
  markerValue?: number;
  className?: string;
}) {
  const total = values.reduce((sum, v) => sum + v, 0) || 1;
  return (
    <div className={cn("grid gap-1.5", className)}>
      <div
        className="relative flex h-2.5 overflow-hidden rounded-full"
        role="img"
        aria-label={values
          .map(
            (v, i) =>
              `${labels?.[i] ?? `Segment ${i + 1}`}: ${Math.round((v / total) * 100)}%`,
          )
          .join(", ")}
      >
        {values.map((value, i) => (
          <span
            key={i}
            className={cn("h-full", PALETTE[i % PALETTE.length])}
            style={{ width: `${(value / total) * 100}%` }}
          />
        ))}
        {markerValue !== undefined ? (
          <span
            aria-hidden
            className="absolute inset-y-0 w-0.5 bg-[var(--polis-text,var(--text))]"
            style={{ left: `${Math.min(100, Math.max(0, markerValue))}%` }}
          />
        ) : null}
      </div>
      {labels ? (
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--polis-muted,var(--muted))]">
          {labels.map((label, i) => (
            <span key={label} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className={cn(
                  "size-2.5 rounded-full",
                  PALETTE[i % PALETTE.length],
                )}
              />
              {label}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
