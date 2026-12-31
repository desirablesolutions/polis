import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "../services/utils";

export interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
  className?: string;
}

/** Radix Slider with labelled value readout. Legacy API preserved. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
  className,
}: SliderProps) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="row flex items-center justify-between gap-3 text-sm">
        <span id={`slider-${label.replace(/\W+/g, "-")}`}>{label}</span>
        <strong className="mono font-mono text-[var(--polis-accent,var(--gold))]">
          {format ? format(value) : value}
        </strong>
      </div>
      <SliderPrimitive.Root
        aria-label={label}
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([next]) => onChange(next)}
        className="slider relative flex h-7 w-full touch-none select-none items-center"
      >
        <SliderPrimitive.Track className="relative h-2 grow overflow-hidden rounded-full bg-[var(--polis-surface,var(--surface2))]">
          <SliderPrimitive.Range className="absolute h-full rounded-full bg-gradient-to-r from-[var(--polis-rose,var(--rose))] to-[var(--polis-accent,var(--gold))]" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          aria-label={label}
          className="block size-5 rounded-full border-2 border-[var(--polis-accent,var(--gold))] bg-[var(--polis-card,var(--card))] shadow transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--polis-accent,var(--gold))]"
        />
      </SliderPrimitive.Root>
    </div>
  );
}
