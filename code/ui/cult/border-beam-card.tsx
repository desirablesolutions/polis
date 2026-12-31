// Adapted from Cult UI (MIT, github.com/nolly-studio/cult-ui) registry patterns;
// re-skinned to POLIS tokens. See NOTICE.md.

import * as React from "react";
import { cn } from "../../services/utils";

/** Cult UI Border Beam Card: animated conic beam travelling the card rim. */
export function BorderBeamCard({
  children,
  className,
  durationSeconds = 6,
}: {
  children: React.ReactNode;
  className?: string;
  durationSeconds?: number;
}) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[var(--polis-radius,20px)] border border-[var(--polis-border,var(--line))] bg-[var(--polis-surface,var(--surface))] p-5",
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] p-px motion-safe:animate-[polis-beam_linear_infinite]"
        style={{
          animationDuration: `${durationSeconds}s`,
          background:
            "conic-gradient(from var(--polis-beam-angle,0deg), transparent 0 78%, var(--polis-rose,var(--rose)) 88%, var(--polis-accent,var(--gold)) 94%, transparent 100%)",
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      <style>{`@property --polis-beam-angle{syntax:'<angle>';initial-value:0deg;inherits:false}@keyframes polis-beam{to{--polis-beam-angle:360deg}}`}</style>
      <div className="relative">{children}</div>
    </section>
  );
}
