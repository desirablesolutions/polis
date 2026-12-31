// Adapted from Tremor Raw (Apache-2.0, github.com/tremorlabs/tremor) patterns;
// dependency-free SVG reimplementation. See NOTICE.md.

import { Tracker, type TrackerCell } from "../tracker";

export interface TremorTrackerDatum {
  key?: string;
  color?: "emerald" | "yellow" | "rose" | "gray";
  tooltip?: string;
}

const COLOR_MAP: Record<
  NonNullable<TremorTrackerDatum["color"]>,
  TrackerCell
> = {
  emerald: "good",
  yellow: "warn",
  rose: "bad",
  gray: "idle",
};

/** Tremor Raw Tracker API shape (data: {color, tooltip}). */
export function TremorTracker({
  data,
  className,
}: {
  data: TremorTrackerDatum[];
  className?: string;
}) {
  return (
    <Tracker
      cells={data.map((d) => COLOR_MAP[d.color ?? "gray"])}
      label={data.map((d) => d.tooltip ?? d.color ?? "idle").join(", ")}
      className={className}
    />
  );
}
