import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "../services/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      "flex h-11 w-full rounded-full border border-[var(--polis-border,var(--line))] bg-[var(--polis-surface,var(--surface))] px-4 text-sm font-medium text-[var(--polis-text,var(--text))] placeholder:text-[var(--polis-muted,var(--muted))]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--polis-accent,var(--gold))] disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";

/** Pill search field with icon (legacy export, now composed from Input). */
export const SearchInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <label className="relative block">
    <Search
      aria-hidden
      className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--polis-muted,var(--muted))]"
    />
    <Input
      ref={ref}
      type="search"
      className={cn("pl-11", className)}
      {...props}
    />
  </label>
));
SearchInput.displayName = "SearchInput";
