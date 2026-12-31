import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cn } from "../services/utils";

/**
 * Radix Popover — account / language / locale / deadline menus (v0.5.0).
 * Collision-safe by construction: avoidCollisions + collisionPadding 12,
 * width capped at calc(100vw - 24px), height capped with internal scroll.
 * On ≤640px `.polis-popover` (global.css) turns every popover into a
 * bottom sheet pinned inside the safe area — it can never go off-screen.
 */
export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;
export const PopoverClose = PopoverPrimitive.Close;
export const PopoverContent = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = "end", sideOffset = 8, collisionPadding = 12, ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      avoidCollisions
      collisionPadding={collisionPadding}
      className={cn(
        "polis-popover bevel-dialog z-[90] w-80 max-w-[calc(100vw-24px)] max-h-[min(78dvh,calc(100dvh-24px))] overflow-y-auto overscroll-contain rounded-2xl border border-[var(--polis-border)] bg-[var(--polis-glass-strong)] p-4 text-[var(--polis-text)] shadow-2xl backdrop-blur-xl focus:outline-none",
        className,
      )}
      {...props}
    />
  </PopoverPrimitive.Portal>
));
PopoverContent.displayName = "PopoverContent";
