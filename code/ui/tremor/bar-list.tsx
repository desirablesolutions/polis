// Adapted from Tremor Raw (Apache-2.0, github.com/tremorlabs/tremor) patterns;
// dependency-free SVG reimplementation. See NOTICE.md.

import { BarList, type BarListItem } from "../bar-list";

/** Tremor Raw BarList API shape (data: {name, value, href?}). */
export function TremorBarList({
  data,
  valueFormatter,
  className,
}: {
  data: BarListItem[];
  valueFormatter?: (value: number) => string;
  className?: string;
}) {
  return <BarList items={data} format={valueFormatter} className={className} />;
}
