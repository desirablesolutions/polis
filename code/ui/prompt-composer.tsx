import * as React from "react";
import { SendHorizonal, Sparkles } from "lucide-react";
import { cn } from "../services/utils";
import { Avatar } from "./avatar";
import { Button } from "./button";

export interface PromptComposerProps {
  placeholder?: string;
  submitLabel?: string;
  maxLength?: number;
  avatarLabel?: string;
  suggestions?: string[];
  onSubmit: (text: string) => void;
  /** Controlled mode (other builders): value + onChange. */
  value?: string;
  onChange?: (text: string) => void;
  label?: string;
  storageKey?: string;
  className?: string;
}

/**
 * Cult UI Prompt Composer pattern, civic-skinned: draft a public comment,
 * suggestion chips seed the textarea, character budget stays visible.
 */
export function PromptComposer({
  placeholder = "Draft a public comment…",
  submitLabel = "Raise it",
  maxLength = 2000,
  avatarLabel = "You",
  suggestions = [],
  onSubmit,
  value,
  onChange,
  label,
  storageKey,
  className,
}: PromptComposerProps) {
  const [localText, setLocalText] = React.useState(() => {
    try {
      return storageKey ? (localStorage.getItem(storageKey) ?? "") : "";
    } catch {
      return "";
    }
  });
  const text = value !== undefined ? value : localText;
  const setText = (next: string | ((current: string) => string)) => {
    const resolved = typeof next === "function" ? next(text) : next;
    if (value === undefined) setLocalText(resolved);
    onChange?.(resolved);
    try {
      if (storageKey) localStorage.setItem(storageKey, resolved);
    } catch {
      /* private mode */
    }
  };
  const remaining = maxLength - text.length;
  const submit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setText("");
  };
  return (
    <div
      className={cn(
        "composer card rounded-[var(--polis-radius,20px)] border border-[var(--polis-border,var(--line))] bg-[var(--polis-surface,var(--surface))] p-4 shadow-[0_10px_30px_rgba(10,2,16,0.18)] focus-within:ring-2 focus-within:ring-[var(--polis-accent,var(--gold))]/60",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <Avatar label={avatarLabel} size={40} />
        <textarea
          value={text}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-label={label ?? placeholder}
          rows={3}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter")
              submit();
          }}
          className="min-h-[84px] w-full resize-y border-0 bg-transparent py-2 font-medium text-[var(--polis-text,var(--text))] placeholder:text-[var(--polis-muted,var(--muted))]/70 focus:outline-none"
        />
      </div>
      {suggestions.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5 pl-[52px]">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() =>
                setText((current) =>
                  current ? `${current} ${suggestion}` : suggestion,
                )
              }
              className="inline-flex items-center gap-1 rounded-full border border-[var(--polis-border,var(--line))] px-2.5 py-1 text-xs font-semibold text-[var(--polis-muted,var(--muted))] transition hover:border-[var(--polis-rose,var(--rose))] hover:text-[var(--polis-text,var(--text))]"
            >
              <Sparkles className="size-3" aria-hidden />
              {suggestion}
            </button>
          ))}
        </div>
      ) : null}
      <div className="mt-3 flex items-center justify-between border-t border-[var(--polis-border,var(--line))] pt-3">
        <span
          className={cn(
            "font-mono text-xs text-[var(--polis-muted,var(--muted))]",
            remaining < 100 && "font-bold text-[var(--polis-rose,var(--rose))]",
          )}
          aria-live="polite"
        >
          {remaining.toLocaleString()} chars · ⌘↵ to send
        </span>
        <Button variant="primary" disabled={!text.trim()} onClick={submit}>
          <SendHorizonal aria-hidden />
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
