import { motion } from "motion/react";
import { cn } from "../services/utils";
import { Badge } from "./badge";

export interface TimelineItem {
  when: string;
  title: string;
  body?: string;
  href?: string;
}

/** Vertical audit/deadline timeline with staggered Motion reveal. */
export function Timeline({
  items,
  className,
}: {
  items: TimelineItem[];
  className?: string;
}) {
  return (
    <ol className={cn("timeline relative grid gap-4", className)}>
      <span
        aria-hidden
        className="absolute bottom-2 left-[6px] top-2 w-px bg-[var(--polis-border,var(--line))]"
      />
      {items.map((item, i) => (
        <motion.li
          key={`${item.when}-${item.title}`}
          className="relative flex gap-3.5"
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.05, duration: 0.35 }}
        >
          <span
            aria-hidden
            className="tl-dot z-10 mt-1.5 size-[13px] shrink-0 rounded-full bg-gradient-to-br from-[var(--polis-rose,var(--rose))] to-[var(--polis-accent,var(--gold))] shadow-[0_0_0_4px_var(--polis-surface,var(--surface2))]"
          />
          <div>
            <Badge tone="gold">{item.when}</Badge>
            <strong className="mt-1 block">
              {item.href ? (
                <a
                  href={item.href}
                  className="hover:text-[var(--polis-rose,var(--rose))]"
                >
                  {item.title}
                </a>
              ) : (
                item.title
              )}
            </strong>
            {item.body ? (
              <span className="text-sm text-[var(--polis-muted,var(--muted))]">
                {item.body}
              </span>
            ) : null}
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
