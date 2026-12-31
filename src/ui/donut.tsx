import { cn, clamp } from "../services/utils";

export interface DonutSegment {
  name: string;
  value: number;
  color: string;
}

/**
 * Tremor DonutChart pattern, dependency-free SVG.
 * Legacy single-value API: <Donut value label sub />. Ring is an alias.
 * Multi-segment: pass `segments` (value/label still centre the chart).
 */
export function Donut({
  value,
  label,
  sub,
  segments,
  size = 112,
  className,
}: {
  value: number;
  label: string;
  sub?: string;
  segments?: DonutSegment[];
  size?: number;
  className?: string;
}) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const total = segments?.reduce((sum, s) => sum + s.value, 0) ?? 100;
  let offset = 0;
  const arcs = (
    segments ?? [
      {
        name: label,
        value: clamp(value),
        color: "var(--polis-accent,var(--gold))",
      },
    ]
  ).map((segment) => {
    const fraction = total > 0 ? segment.value / total : 0;
    const arc = { ...segment, dash: fraction * circumference, start: offset };
    offset += fraction * circumference;
    return arc;
  });
  return (
    <div
      className={cn("grid justify-items-center gap-2 text-center", className)}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          viewBox="0 0 100 100"
          className="size-full -rotate-90"
          role="img"
          aria-label={`${label}${sub ? `, ${sub}` : ""}`}
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            strokeWidth="10"
            className="stroke-[var(--polis-surface,var(--surface2))]"
          />
          {arcs.map((arc) => (
            <circle
              key={arc.name}
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${Math.max(arc.dash - 2, 0)} ${circumference}`}
              strokeDashoffset={-arc.start}
              className="transition-[stroke-dasharray] duration-700"
            />
          ))}
        </svg>
        <div className="absolute inset-0 grid place-items-center p-3">
          <div>
            <div className="text-xl font-extrabold leading-tight">{label}</div>
            {sub ? (
              <div className="text-xs text-[var(--polis-muted,var(--muted))]">
                {sub}
              </div>
            ) : null}
          </div>
        </div>
      </div>
      {segments ? (
        <ul className="grid gap-1 text-left text-xs text-[var(--polis-muted,var(--muted))]">
          {segments.map((s) => (
            <li key={s.name} className="flex items-center gap-2">
              <span
                aria-hidden
                className="size-2.5 rounded-full"
                style={{ background: s.color }}
              />
              {s.name} · {s.value.toLocaleString()}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
export const Ring = Donut;
