import * as React from "react";
import { cn } from "../services/utils";
import { buttonVariants } from "./button";

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Legacy active state (gold). */
  on?: boolean;
  active?: boolean;
  label?: string;
}

/** Round icon action with optional count badge slot via children. */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, on, active, label, type, ...props }, ref) => (
    <button
      ref={ref}
      type={type ?? "button"}
      aria-label={label ?? props["aria-label"]}
      aria-pressed={active ?? on}
      className={cn(
        buttonVariants({ variant: "ghost", size: "icon" }),
        "iconbtn relative min-h-11 min-w-11 rounded-full",
        (on || active) && "on text-[var(--polis-accent,var(--gold))]",
        className,
      )}
      {...props}
    />
  ),
);
IconButton.displayName = "IconButton";
