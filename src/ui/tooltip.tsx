import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "../services/utils";

/**
 * Radix Tooltip (v0.5.0 collision-safe): avoidCollisions +
 * collisionPadding 8, width capped at calc(100vw - 24px), text wraps
 * instead of running off a 320px screen. Legacy: <Tooltip label>trigger</Tooltip>.
 */
export const TooltipProvider = TooltipPrimitive.Provider;
export const TooltipRoot = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;
export const TooltipContent = React.forwardRef<
  React.ComponentRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 8, collisionPadding = 8, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      avoidCollisions
      collisionPadding={collisionPadding}
      className={cn(
        "polis-tooltip bevel-chip z-[95] max-w-[calc(100vw-24px)] whitespace-normal text-center rounded-lg border border-[var(--polis-border)] bg-[var(--polis-card)] px-2.5 py-1.5 text-xs font-semibold text-[var(--polis-text)] shadow-xl",
        className,
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
));
TooltipContent.displayName = "TooltipContent";

export function Tooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={250}>
      <TooltipRoot>
        <TooltipTrigger asChild>
          <span className="tipwrap inline-flex">{children}</span>
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </TooltipRoot>
    </TooltipProvider>
  );
}
