// Adapted from Cult UI (MIT, github.com/nolly-studio/cult-ui) registry patterns;
// re-skinned to POLIS tokens. See NOTICE.md.

import * as React from "react";
import { ChevronUp } from "lucide-react";
import { cn } from "../../services/utils";

export interface VoteItem {
  id: string;
  title: string;
  detail?: string;
  votes: number;
}

/** Cult UI Feature Voting: upvote rows that re-rank live. Civic asks, not features. */
export function FeatureVoting({
  items,
  onVote,
  className,
}: {
  items: VoteItem[];
  onVote?: (id: string) => void;
  className?: string;
}) {
  const [voted, setVoted] = React.useState<Set<string>>(new Set());
  const ranked = [...items]
    .map((item) => ({
      ...item,
      total: item.votes + (voted.has(item.id) ? 1 : 0),
    }))
    .sort((a, b) => b.total - a.total);
  const toggle = (id: string) => {
    setVoted((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    onVote?.(id);
  };
  return (
    <ol className={cn("grid gap-2", className)}>
      {ranked.map((item) => (
        <li
          key={item.id}
          className="flex items-center gap-3 rounded-2xl border border-[var(--polis-border,var(--line))] bg-[var(--polis-surface,var(--surface))] p-3"
        >
          <button
            type="button"
            aria-pressed={voted.has(item.id)}
            aria-label={`Upvote ${item.title}`}
            onClick={() => toggle(item.id)}
            className={cn(
              "grid w-12 shrink-0 justify-items-center rounded-xl border px-1 py-1.5 transition hover:-translate-y-px",
              voted.has(item.id)
                ? "border-[var(--polis-accent,var(--gold))]/70 bg-[var(--polis-accent,var(--gold))]/15 text-[var(--polis-accent,var(--gold))]"
                : "border-[var(--polis-border,var(--line))] text-[var(--polis-muted,var(--muted))]",
            )}
          >
            <ChevronUp className="size-4" aria-hidden />
            <span className="font-mono text-sm font-extrabold">
              {item.total}
            </span>
          </button>
          <div className="min-w-0">
            <strong className="block truncate">{item.title}</strong>
            {item.detail ? (
              <span className="text-sm text-[var(--polis-muted,var(--muted))]">
                {item.detail}
              </span>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
