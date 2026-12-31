import { BarChart3, BookOpen, Database, GitCompare, Radar, Sigma } from 'lucide-react';

const LINKS = [
  { href: '/living-cost', label: 'Observatory', Icon: BarChart3 },
  { href: '/living-cost/methodology', label: 'Methodology', Icon: BookOpen },
  { href: '/living-cost/equations', label: 'Equations', Icon: Sigma },
  { href: '/living-cost/compare', label: 'Compare', Icon: GitCompare },
  { href: '/living-cost/detector', label: 'Detector', Icon: Radar },
  { href: '/living-cost/data', label: 'Data', Icon: Database },
];

/** Sub-navigation for the Living-Cost Observatory. Icon + label, wraps at 320px. */
export default function LivingCostNav({ current }: { current: string }) {
  return (
    <nav aria-label="Living-cost observatory sections" className="mt-3 flex flex-wrap gap-1.5">
      {LINKS.map(({ href, label, Icon }) => {
        const active = href === current;
        return (
          <a
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`bevel-btn inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold transition motion-reduce:transition-none ${
              active
                ? 'border-polis-gold text-polis-gold'
                : 'border-polis-border bg-polis-surface text-polis-muted hover:border-polis-rose/60 hover:text-[color:var(--polis-text)]'
            }`}
          >
            <Icon size={14} aria-hidden /> {label}
          </a>
        );
      })}
    </nav>
  );
}
export { LivingCostNav };
