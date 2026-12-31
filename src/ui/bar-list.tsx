import { motion } from "motion/react";
import { cn } from "../services/utils";

export interface BarListItem {
  name: string;
  value: number;
  href?: string;
}

/** Tremor BarList pattern: ranked rows with proportional gradient bars. */
export function BarList({
  items,
  format,
  className,
}: {
  items: BarListItem[];
  format?: (value: number) => string;
  className?: string;
}) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <div className={cn("grid gap-2.5", className)}>
      {items.map((item, index) => (
        <div key={item.name} className="relative overflow-hidden rounded-lg">
          <motion.div
            aria-hidden
            className="absolute inset-y-0 left-0 rounded-lg bg-gradient-to-r from-[var(--polis-rose,var(--rose))]/25 to-[var(--polis-accent,var(--gold))]/20"
            initial={{ width: 0 }}
            whileInView={{ width: `${(item.value / max) * 100}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: index * 0.04, ease: "easeOut" }}
          />
          <div className="relative flex items-center justify-between gap-3 px-2.5 py-1.5 text-sm">
            <span className="truncate font-medium">
              {item.href ? (
                <a
                  href={item.href}
                  className="hover:text-[var(--polis-rose,var(--rose))]"
                >
                  {item.name}
                </a>
              ) : (
                item.name
              )}
            </span>
            <span className="font-mono font-semibold">
              {format ? format(item.value) : item.value.toLocaleString()}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
