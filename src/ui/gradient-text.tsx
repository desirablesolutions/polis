import * as React from "react";
import { cn } from "../services/utils";

/** Cult UI Gradient Heading pattern: rose → gold → teal clipped text. */
export function GradientText({
  children,
  className,
  animated = false,
}: {
  children: React.ReactNode;
  className?: string;
  animated?: boolean;
}) {
  return (
    <span
      className={cn(
        "gradient-text bg-gradient-to-r from-[var(--polis-rose,var(--rose))] via-[var(--polis-accent,var(--gold))] to-teal-300 bg-clip-text text-transparent",
        animated &&
          "bg-[length:200%_auto] motion-safe:animate-[polis-gradient_6s_linear_infinite]",
        className,
      )}
    >
      {children}
    </span>
  );
}
