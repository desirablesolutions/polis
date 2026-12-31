// Adapted from Tremor Raw (Apache-2.0, github.com/tremorlabs/tremor) patterns;
// dependency-free SVG reimplementation. See NOTICE.md.

import { Donut } from "../donut";

const PALETTE = [
  "var(--polis-accent,var(--gold))",
  "var(--polis-rose,var(--rose))",
  "var(--polis-plum,var(--plum))",
  "#7fe3c3",
  "#a58aa6",
];

/** Tremor Raw DonutChart API shape (data + category/index keys), SVG-rendered. */
export function TremorDonutChart({
  data,
  category,
  index,
  valueFormatter,
  label,
  className,
}: {
  data: Record<string, string | number>[];
  category: string;
  index: string;
  valueFormatter?: (value: number) => string;
  label?: string;
  className?: string;
}) {
  const segments = data.map((row, i) => ({
    name: String(row[index]),
    value: Number(row[category]) || 0,
    color: PALETTE[i % PALETTE.length],
  }));
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  return (
    <Donut
      value={100}
      label={
        label ??
        (valueFormatter ? valueFormatter(total) : total.toLocaleString())
      }
      sub="total"
      segments={segments}
      className={className}
    />
  );
}
