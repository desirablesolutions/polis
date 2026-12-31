// Adapted from Tremor Raw (Apache-2.0, github.com/tremorlabs/tremor) patterns;
// dependency-free SVG reimplementation. See NOTICE.md.

import { Progress } from "../progress";

/** Tremor Raw ProgressBar API shape. */
export function TremorProgressBar({
  value,
  label,
  showAnimation: _showAnimation,
  className,
}: {
  value: number;
  label?: string;
  showAnimation?: boolean;
  className?: string;
}) {
  return (
    <Progress
      value={value}
      label={label ?? "Progress"}
      showValue
      className={className}
    />
  );
}
