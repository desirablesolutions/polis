import * as React from "react";
import { cn } from "../services/utils";

/** POLIS Card + composable slots. Legacy `<Card>children</Card>` still works. */
export const Card = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(({ className, ...props }, ref) => (
  <section
    ref={ref}
    className={cn(
      "card rounded-[var(--polis-radius,20px)] border border-[var(--polis-border,var(--line))] bg-[var(--polis-surface,var(--surface))] p-5 text-[var(--polis-text,var(--text))] shadow-[0_10px_30px_rgba(10,2,16,0.18)] backdrop-blur",
      className,
    )}
    {...props}
  />
));
Card.displayName = "Card";

export const CardHeader = ({
  className,
  ...p
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mb-3 flex flex-col gap-1", className)} {...p} />
);
export const CardTitle = ({
  className,
  ...p
}: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn("text-base font-bold leading-tight", className)} {...p} />
);
export const CardDescription = ({
  className,
  ...p
}: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p
    className={cn("text-sm text-[var(--polis-muted,var(--muted))]", className)}
    {...p}
  />
);
export const CardContent = ({
  className,
  ...p
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("grid gap-3", className)} {...p} />
);
export const CardFooter = ({
  className,
  ...p
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "mt-4 flex items-center gap-2 border-t border-[var(--polis-border,var(--line))] pt-3",
      className,
    )}
    {...p}
  />
);
