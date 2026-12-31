import * as React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "../services/utils";
import { Sparkline } from "./sparkline";

export interface StatProps {
  label: string;
  value: string;
  delta?: string;
  deltaTone?: "up" | "down" | "flat";
  spark?: number[];
  className?: string;
}

/** Tremor-pattern metric: eyebrow label, big value, delta, optional sparkline. */
export function Stat({
  label,
  value,
  delta,
  deltaTone = "flat",
  spark,
  className,
}: StatProps) {
  const Icon = deltaTone === "down" ? ArrowDownRight : ArrowUpRight;
  return (
    <div className={cn("grid gap-0.5", className)}>
      <div className="eyebrow text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-[var(--polis-accent,var(--gold))]">
        {label}
      </div>
      <div className="text-[1.7rem] font-extrabold leading-[1.15] tracking-tight">
        {value}
      </div>
      {delta ? (
        <div
          className={cn(
            "flex items-center gap-1 text-sm text-[var(--polis-muted,var(--muted))]",
            deltaTone === "up" && "text-teal-300",
            deltaTone === "down" && "text-[var(--polis-rose,var(--rose))]",
          )}
        >
          {deltaTone !== "flat" ? (
            <Icon className="size-3.5" aria-hidden />
          ) : null}
          {delta}
        </div>
      ) : null}
      {spark && spark.length > 1 ? (
        <Sparkline data={spark} label={`${label} trend`} />
      ) : null}
    </div>
  );
}
