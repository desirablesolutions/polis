import * as React from "react";
import { cn } from "../services/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-24 w-full resize-y rounded-2xl border border-[var(--polis-border,var(--line))] bg-[var(--polis-surface,var(--surface))] px-4 py-3 text-sm font-medium text-[var(--polis-text,var(--text))] placeholder:text-[var(--polis-muted,var(--muted))]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--polis-accent,var(--gold))] disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
