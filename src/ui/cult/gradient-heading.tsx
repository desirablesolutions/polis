// Adapted from Cult UI (MIT, github.com/nolly-studio/cult-ui) registry patterns;
// re-skinned to POLIS tokens. See NOTICE.md.

import * as React from "react";
import { cn } from "../../services/utils";
import { GradientText } from "../gradient-text";

/** Cult UI Gradient Heading: eyebrow + gradient headline + subcopy block. */
export function GradientHeading({
  eyebrow,
  children,
  sub,
  className,
}: {
  eyebrow?: string;
  children: React.ReactNode;
  sub?: string;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-2", className)}>
      {eyebrow ? (
        <span className="text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-[var(--polis-accent,var(--gold))]">
          {eyebrow}
        </span>
      ) : null}
      <h2 className="text-2xl font-extrabold leading-tight tracking-tight">
        <GradientText animated>{children}</GradientText>
      </h2>
      {sub ? (
        <p className="max-w-prose text-sm text-[var(--polis-muted,var(--muted))]">
          {sub}
        </p>
      ) : null}
    </div>
  );
}
