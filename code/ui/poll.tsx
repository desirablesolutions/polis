import * as React from "react";
import { motion } from "motion/react";
import { Check, TrendingUp } from "lucide-react";
import { cn } from "../services/utils";
import { Badge } from "./badge";

export interface PollOption {
  id: string;
  label: string;
  votes: number;
  /** Civic leverage score shown after voting (e.g. 0-25). */
  leverage?: number;
  detail?: string;
}

export interface PollProps {
  question?: string;
  /** Aliases (other builders). */
  title?: string;
  options?: PollOption[];
  items?: PollOption[];
  storageKey?: string;
  /** Controlled selection; omit for local state. */
  value?: string | null;
  onVote?: (optionId: string) => void;
  className?: string;
}

/**
 * Cult UI Choice Poll / Feature Voting pattern, civic-skinned:
 * vote, then result bars + leverage scores reveal. Local-only by default.
 */
export function Poll({
  question,
  title,
  options,
  items,
  storageKey,
  value,
  onVote,
  className,
}: PollProps) {
  const resolvedOptions = options ?? items ?? [];
  const resolvedQuestion = question ?? title ?? "";
  const [local, setLocal] = React.useState<string | null>(() => {
    try {
      return storageKey ? localStorage.getItem(storageKey) : null;
    } catch {
      return null;
    }
  });
  const selected = value !== undefined ? value : local;
  const total =
    resolvedOptions.reduce((sum, o) => sum + o.votes, 0) + (selected ? 1 : 0);

  const vote = (id: string) => {
    if (value === undefined) setLocal(id);
    try {
      if (storageKey) localStorage.setItem(storageKey, id);
    } catch {
      /* private mode */
    }
    onVote?.(id);
  };

  return (
    <fieldset className={cn("grid gap-3", className)}>
      <legend className="mb-1 font-bold">{resolvedQuestion}</legend>
      {resolvedOptions.map((option) => {
        const votes = option.votes + (selected === option.id ? 1 : 0);
        const pct = total > 0 ? (votes / total) * 100 : 0;
        const isSelected = selected === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => vote(option.id)}
            className={cn(
              "relative overflow-hidden rounded-2xl border p-3.5 text-left transition hover:-translate-y-px",
              isSelected
                ? "border-[var(--polis-accent,var(--gold))]/70"
                : "border-[var(--polis-border,var(--line))]",
              "bg-[var(--polis-surface,var(--surface))]",
            )}
          >
            {selected ? (
              <motion.span
                aria-hidden
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[var(--polis-rose,var(--rose))]/25 to-[var(--polis-accent,var(--gold))]/20"
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.55, ease: "easeOut" }}
              />
            ) : null}
            <span className="relative flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-semibold">
                {isSelected ? (
                  <Check
                    className="size-4 text-[var(--polis-accent,var(--gold))]"
                    aria-hidden
                  />
                ) : null}
                {option.label}
              </span>
              <span className="flex items-center gap-2">
                {option.leverage !== undefined ? (
                  <Badge tone="gold">
                    <TrendingUp aria-hidden /> {option.leverage}/25 leverage
                  </Badge>
                ) : null}
                {selected ? (
                  <span className="font-mono text-sm font-bold">
                    {Math.round(pct)}%
                  </span>
                ) : null}
              </span>
            </span>
            {option.detail ? (
              <span className="relative mt-1 block text-sm text-[var(--polis-muted,var(--muted))]">
                {option.detail}
              </span>
            ) : null}
          </button>
        );
      })}
      <p className="text-xs text-[var(--polis-muted,var(--muted))]">
        {selected
          ? `${total.toLocaleString()} votes · stored only on this device`
          : "Tap to vote — results reveal instantly."}
      </p>
    </fieldset>
  );
}
