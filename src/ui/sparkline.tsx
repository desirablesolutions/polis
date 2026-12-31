import { cn } from "../services/utils";

/** Tremor SparkChart pattern: area+line SVG sparkline, no chart lib. */
export function Sparkline({
  data,
  label,
  height = 36,
  className,
}: {
  data: number[];
  label: string;
  height?: number;
  className?: string;
}) {
  if (data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const pts = data.map(
    (v, i) =>
      `${(i / (data.length - 1)) * 100},${34 - ((v - min) / range) * 30}`,
  );
  const id = `spark-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <svg
      viewBox="0 0 100 36"
      width="100%"
      height={height}
      role="img"
      aria-label={label}
      preserveAspectRatio="none"
      className={cn("overflow-visible", className)}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0%"
            stopColor="var(--polis-rose,var(--rose))"
            stopOpacity="0.35"
          />
          <stop
            offset="100%"
            stopColor="var(--polis-accent,var(--gold))"
            stopOpacity="0"
          />
        </linearGradient>
      </defs>
      <polygon points={`0,36 ${pts.join(" ")} 100,36`} fill={`url(#${id})`} />
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke="var(--polis-accent,var(--gold))"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
