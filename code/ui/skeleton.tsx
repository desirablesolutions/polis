import { cn } from "../services/utils";

/** Shimmer placeholder. Legacy `h` height prop preserved. */
export function Skeleton({
  h = 18,
  className,
}: {
  h?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "skeleton animate-pulse rounded-xl bg-[var(--polis-surface,var(--surface2))]",
        className,
      )}
      style={{ height: h }}
    />
  );
}
