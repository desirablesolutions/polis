// Adapted from Cult UI (MIT, github.com/nolly-studio/cult-ui) registry patterns;
// re-skinned to POLIS tokens. See NOTICE.md.

import * as React from "react";
import { Expandable } from "../expandable";
import { cn } from "../../services/utils";

/** Cult UI Expandable Card: summary face that unfolds detail in place. */
export function ExpandableCard({
  summary,
  children,
  defaultOpen = false,
  className,
}: {
  summary: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  return (
    <Expandable
      title={summary}
      defaultOpen={defaultOpen}
      className={cn("shadow-[0_10px_30px_rgba(10,2,16,0.18)]", className)}
    >
      {children}
    </Expandable>
  );
}
