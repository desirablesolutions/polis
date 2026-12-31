// Adapted from Cult UI (MIT, github.com/nolly-studio/cult-ui) registry patterns;
// re-skinned to POLIS tokens. See NOTICE.md.

import { Avatar } from "../avatar";
import { cn } from "../../services/utils";

/** Cult UI Collab Avatar: overlapping presence stack with overflow count. */
export function CollabAvatar({
  people,
  max = 4,
  size = 36,
  className,
}: {
  people: { name: string; src?: string }[];
  max?: number;
  size?: number;
  className?: string;
}) {
  const shown = people.slice(0, max);
  const overflow = people.length - shown.length;
  return (
    <div
      className={cn("flex items-center -space-x-2.5", className)}
      aria-label={`${people.length} people: ${people.map((p) => p.name).join(", ")}`}
    >
      {shown.map((person) => (
        <span
          key={person.name}
          className="rounded-full ring-2 ring-[var(--polis-bg,var(--bg))]"
        >
          <Avatar name={person.name} src={person.src} size={size} />
        </span>
      ))}
      {overflow > 0 ? (
        <span
          aria-hidden
          className="grid place-items-center rounded-full bg-[var(--polis-surface,var(--surface2))] text-xs font-extrabold text-[var(--polis-muted,var(--muted))] ring-2 ring-[var(--polis-bg,var(--bg))]"
          style={{ width: size, height: size }}
        >
          +{overflow}
        </span>
      ) : null}
    </div>
  );
}
