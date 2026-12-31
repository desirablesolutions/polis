import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "../services/utils";

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  className?: string;
}

/** Radix Switch. Legacy checked/onChange/label API preserved. */
export function Switch({
  checked,
  onChange,
  label,
  disabled,
  className,
}: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      checked={checked}
      onCheckedChange={onChange}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "switch peer inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-[var(--polis-border,var(--line))] bg-[var(--polis-surface,var(--surface2))] p-0.5 transition-colors data-[state=checked]:bg-gradient-to-br data-[state=checked]:from-[var(--polis-rose,var(--rose))] data-[state=checked]:to-[var(--polis-accent,var(--gold))] disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      <SwitchPrimitive.Thumb className="block size-5 rounded-full bg-[var(--polis-muted,var(--muted))] shadow transition-transform data-[state=checked]:translate-x-5 data-[state=checked]:bg-[#2b1024]" />
    </SwitchPrimitive.Root>
  );
}
