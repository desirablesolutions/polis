import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** POLIS class-name composer: clsx conditionals + tailwind-merge conflict resolution. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Back-compat alias for Phase-2 primitives. Prefer `cn` in new code. */
export const cx = cn;

export const clamp = (value: number, min = 0, max = 100): number =>
  Math.min(max, Math.max(min, value));

export const formatNumber = (value: number): string =>
  value.toLocaleString("en-US");
