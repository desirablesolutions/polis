import * as React from "react";
import { Inbox } from "lucide-react";
import { cn } from "../services/utils";
import { Card } from "./card";

/** Dashral-pattern empty state. Legacy title/body API preserved. */
export function EmptyState({
  title,
  body,
  action,
  className,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "grid justify-items-center gap-2 py-10 text-center",
        className,
      )}
    >
      <span className="grid size-12 place-items-center rounded-full bg-[var(--polis-surface,var(--surface2))] text-[var(--polis-accent,var(--gold))]">
        <Inbox className="size-5" aria-hidden />
      </span>
      <h3 className="font-bold">{title}</h3>
      <p className="max-w-sm text-sm text-[var(--polis-muted,var(--muted))]">
        {body}
      </p>
      {action}
    </Card>
  );
}
