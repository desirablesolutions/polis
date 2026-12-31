import * as React from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { cn } from "../services/utils";

/** Cult UI Rolling Number pattern via Motion: counts up when scrolled into view. */
export function AnimatedCounter({
  to,
  suffix = "",
  prefix = "",
  decimals = 0,
  duration = 1.1,
  className,
}: {
  to: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduced = useReducedMotion();
  const [value, setValue] = React.useState(reduced ? to : 0);

  React.useEffect(() => {
    if (reduced) {
      setValue(to);
      return;
    }
    if (!inView) return;
    const controls = animate(0, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: setValue,
    });
    return () => controls.stop();
  }, [inView, to, duration, reduced]);

  return (
    <span ref={ref} className={cn("mono font-mono tabular-nums", className)}>
      {prefix}
      {value.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}
