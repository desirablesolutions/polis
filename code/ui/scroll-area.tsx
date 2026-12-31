import * as React from "react";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import { cn } from "../services/utils";

/**
 * Radix ScrollArea with invisible scrollbars + edge fade mask.
 * Legacy: <ScrollArea className>children</ScrollArea> (height via className).
 */
export function ScrollArea({
  children,
  className,
  viewportClassName,
}: {
  children: React.ReactNode;
  className?: string;
  viewportClassName?: string;
}) {
  return (
    <ScrollAreaPrimitive.Root
      className={cn("scrollarea noscroll relative overflow-hidden", className)}
    >
      <ScrollAreaPrimitive.Viewport
        className={cn(
          "size-full [mask-image:linear-gradient(180deg,transparent,#000_20px,#000_calc(100%-24px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          viewportClassName,
        )}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollAreaPrimitive.Scrollbar
        orientation="vertical"
        className="flex w-0 touch-none select-none opacity-0"
      >
        <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-transparent" />
      </ScrollAreaPrimitive.Scrollbar>
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}
