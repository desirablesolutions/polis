import * as React from "react";
import { motion } from "motion/react";
import { cn } from "../services/utils";

export interface DockItem {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
  active?: boolean;
  badge?: number;
}

/**
 * Cult UI Dock pattern: floating glass mobile nav with Motion magnification.
 * Items sit in EQUAL flex cells across the full dock width (no clustering);
 * the circular highlight is centered in its cell. Hidden on md+ by default.
 */
export function Dock({
  items,
  className,
}: {
  items: DockItem[];
  className?: string;
}) {
  const [hovered, setHovered] = React.useState<string | null>(null);
  return (
    <nav
      aria-label="Primary"
      className={cn(
        "bottomnav fixed inset-x-3.5 bottom-[calc(0.875rem+env(safe-area-inset-bottom))] z-40 flex items-stretch justify-between gap-0 rounded-full border border-[var(--polis-border,var(--line))] bg-[color-mix(in_srgb,var(--polis-card,var(--card))_88%,transparent)] px-3 py-1.5 shadow-2xl backdrop-blur-xl md:hidden",
        className,
      )}
      onMouseLeave={() => setHovered(null)}
    >
      {items.map((item) => (
        <a
          key={item.id}
          href={item.href}
          aria-label={item.badge ? `${item.label} (${item.badge})` : item.label}
          aria-current={item.active ? "page" : undefined}
          onMouseEnter={() => setHovered(item.id)}
          onFocus={() => setHovered(item.id)}
          onBlur={() => setHovered(null)}
          className="relative grid min-h-12 flex-1 basis-0 place-items-center rounded-full text-[var(--polis-muted,var(--muted))] outline-none focus-visible:[&_.dock-disc]:outline-2 focus-visible:[&_.dock-disc]:outline-offset-2 focus-visible:[&_.dock-disc]:outline-[var(--polis-gold,var(--gold))]"
        >
          <motion.span
            animate={{
              scale: hovered === item.id ? 1.18 : 1,
              y: hovered === item.id ? -4 : 0,
            }}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
            className={cn(
              "dock-disc relative grid size-11 place-items-center rounded-full transition-colors [&_svg]:size-5",
              item.active &&
                "active bg-[var(--polis-surface,var(--surface2))] text-[var(--polis-accent,var(--gold))]",
            )}
          >
            {item.icon}
            {item.badge ? (
              <span className="absolute -right-0.5 -top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-gradient-to-br from-[var(--polis-rose,var(--rose))] to-[var(--polis-accent,var(--gold))] px-1 text-[0.62rem] font-extrabold text-[#2b1024]">
                {item.badge}
              </span>
            ) : null}
          </motion.span>
          {hovered === item.id ? (
            <span className="absolute -top-8 whitespace-nowrap rounded-lg border border-[var(--polis-border,var(--line))] bg-[var(--polis-card,var(--card))] px-2 py-0.5 text-[0.68rem] font-bold text-[var(--polis-text,var(--text))]">
              {item.label}
            </span>
          ) : null}
        </a>
      ))}
    </nav>
  );
}
