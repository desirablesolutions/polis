// Adapted from Cult UI (MIT, github.com/nolly-studio/cult-ui) registry patterns;
// re-skinned to POLIS tokens. See NOTICE.md.

import { AnimatedCounter } from "../animated-counter";

/** Cult UI Rolling Number: Motion count-up (see ui/animated-counter). */
export function RollingNumber({
  value,
  prefix,
  suffix,
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  return (
    <AnimatedCounter
      to={value}
      prefix={prefix}
      suffix={suffix}
      className={className}
    />
  );
}
