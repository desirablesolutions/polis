import { cn } from "../services/utils";

export type TrackerCell = "good" | "warn" | "bad" | "idle";
const CELL_COLOR: Record<TrackerCell, string> = {
  good: "bg-teal-300/80",
  warn: "bg-[var(--polis-accent,var(--gold))]/85",
  bad: "bg-[var(--polis-rose,var(--rose))]/85",
  idle: "bg-[var(--polis-surface,var(--surface2))]",
};

/** Tremor Tracker pattern: status strip (e.g. meeting cadence, comment windows). */
export function Tracker({
  cells,
  label,
  className,
}: {
  cells: TrackerCell[];
  label: string;
  className?: string;
}) {
  return (
    <div
      className={cn("tracker flex gap-[3px]", className)}
      role="img"
      aria-label={label}
    >
      {cells.map((cell, i) => (
        <span
          key={i}
          title={cell}
          className={cn("h-[22px] flex-1 rounded-[5px]", CELL_COLOR[cell])}
        />
      ))}
    </div>
  );
}
