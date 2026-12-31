// Adapted from Tremor Raw (Apache-2.0, github.com/tremorlabs/tremor) patterns;
// dependency-free SVG reimplementation. See NOTICE.md.

import { Sparkline } from "../sparkline";

/** Tremor Raw SparkChart API shape (data + categories), area sparkline. */
export function TremorSparkChart({
  data,
  categories,
  index,
  className,
}: {
  data: Record<string, string | number>[];
  categories: string[];
  index?: string;
  className?: string;
}) {
  const key = categories[0];
  const values = data.map((row) => Number(row[key]) || 0);
  return (
    <Sparkline
      data={values}
      label={`${key}${index ? ` by ${index}` : ""}: ${values.join(", ")}`}
      className={className}
    />
  );
}
