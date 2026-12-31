import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { motion } from "motion/react";
import { cn } from "../services/utils";

/**
 * Radix Tabs. Legacy controlled API: <Tabs tabs value onChange label />.
 * Compositional: TabsRoot / TabsList / TabsTrigger / TabsContent.
 */
export const TabsRoot = TabsPrimitive.Root;
export const TabsContent = ({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) => (
  <TabsPrimitive.Content
    className={cn("mt-3 focus-visible:outline-none", className)}
    {...props}
  />
);
export const TabsList = ({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) => (
  <TabsPrimitive.List
    className={cn(
      "tabs inline-flex items-center gap-1 overflow-x-auto rounded-full border border-[var(--polis-border,var(--line))] bg-[color-mix(in_srgb,var(--polis-bg,var(--bg))_82%,transparent)] p-1 backdrop-blur [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      className,
    )}
    {...props}
  />
);
export const TabsTrigger = ({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) => (
  <TabsPrimitive.Trigger
    className={cn(
      "tab relative flex-1 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-bold text-[var(--polis-muted,var(--muted))] transition-colors hover:text-[var(--polis-text,var(--text))] data-[state=active]:bg-gradient-to-br data-[state=active]:from-[var(--polis-rose,var(--rose))]/30 data-[state=active]:to-[var(--polis-accent,var(--gold))]/25 data-[state=active]:text-[var(--polis-text,var(--text))] data-[state=active]:shadow-[inset_0_-2px_0_var(--polis-accent,var(--gold))]",
      className,
    )}
    {...props}
  />
);

export interface TabsProps {
  tabs: string[];
  value: string;
  onChange: (tab: string) => void;
  label: string;
  className?: string;
  /** Optional display labels keyed by tab value. */
  labels?: Record<string, string>;
}

export function Tabs({
  tabs,
  value,
  onChange,
  label,
  className,
  labels,
}: TabsProps) {
  return (
    <TabsRoot value={value} onValueChange={onChange}>
      <TabsList
        aria-label={label}
        className={cn("sticky top-3 z-20 flex w-full", className)}
      >
        {tabs.map((tab) => (
          <TabsTrigger key={tab} value={tab}>
            {value === tab ? (
              <motion.span
                layoutId={`polis-tab-${label}`}
                className="absolute inset-0 -z-10 rounded-full"
              />
            ) : null}
            {labels?.[tab] ?? tab}
          </TabsTrigger>
        ))}
      </TabsList>
    </TabsRoot>
  );
}
