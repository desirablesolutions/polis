import { ArrowUpRight } from 'lucide-react';
import StatusChip from './StatusChip';
import {
  TONE_META, fmt$, fmtSigned$, householdLabel, resolveLocale, statusInfo,
  type HouseholdKey, type LocaleCost,
} from './shared';

/**
 * MiniCostGraph — compact living-cost module for locale pages (state / county /
 * city screens). Integration lane: render with a locale id or a POLIS path.
 *
 *   <MiniCostGraph client:load localeId="ga-gwinnett" />
 *   <MiniCostGraph client:load path="/county/ga/gwinnett" />
 *   <MiniCostGraph client:load path={Astro.url.pathname} household={...} />
 *
 * Renders an honest empty state (never fake numbers) when no locale matches.
 */
export default function MiniCostGraph({
  locale, localeId, path, household, compact = false,
}: {
  locale?: LocaleCost;
  localeId?: string;
  path?: string;
  household?: HouseholdKey;
  compact?: boolean;
}) {
  const loc = resolveLocale({ locale, localeId, path });
  if (!loc) {
    return (
      <section className="bevel-card min-w-0 rounded-2xl border border-polis-border bg-polis-surface p-4" aria-label="Living cost">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-polis-gold">Living cost</p>
        <p className="mt-1 text-[13px] text-polis-muted">
          No living-cost record for this locale yet — the observatory only publishes
          places it can source. <a className="font-semibold text-polis-rose hover:underline" href="/living-cost">Open the observatory</a>
        </p>
      </section>
    );
  }
  const info = statusInfo(loc, household);
  const series = [...(loc.series ?? [])].sort((a, b) => a.year - b.year);
  const W = 320, H = compact ? 72 : 96, pad = 6;
  const vals = series.flatMap((p) => [p.costMonthly, p.wageMonthly]);
  const max = Math.max(...vals, info.flourishingMonthly) * 1.05 || 1;
  const min = Math.min(...vals, 0);
  const x = (i: number) => pad + (i / Math.max(series.length - 1, 1)) * (W - pad * 2);
  const y = (v: number) => H - pad - ((v - min) / (max - min || 1)) * (H - pad * 2);
  const line = (pick: (p: (typeof series)[number]) => number) =>
    series.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(pick(p)).toFixed(1)}`).join(' ');
  const gapArea =
    series.length > 1
      ? `${line((p) => p.costMonthly)} ${[...series].reverse().map((p, i) => `L${x(series.length - 1 - i).toFixed(1)},${y(p.wageMonthly).toFixed(1)}`).join(' ')} Z`
      : '';
  const tone = TONE_META[info.tone];
  return (
    <section className="bevel-card min-w-0 rounded-2xl border border-polis-border bg-polis-surface p-4" aria-label={`Living cost in ${loc.name}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-polis-gold">Living cost · {loc.name}</p>
          <p className="mt-0.5 text-[12px] text-polis-muted">
            {householdLabel(household ?? (Object.keys(loc.households)[0] as HouseholdKey), loc)} · at {fmt$(loc.minWage, 2)}/hr minimum
          </p>
        </div>
        <StatusChip info={info} size="sm" />
      </div>
      {series.length > 1 && (
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full" role="img"
          aria-label={`Monthly minimal cost versus full-time minimum-wage income in ${loc.name}, ${series[0].year} to ${series[series.length - 1].year}. Current gap ${fmtSigned$(info.gapMinimal)} per month.`}>
          <path d={gapArea} fill={tone.color} opacity={0.18} />
          <path d={line((p) => p.costMonthly)} fill="none" stroke="#ff9db0" strokeWidth={2.2} strokeLinejoin="round" />
          <path d={line((p) => p.wageMonthly)} fill="none" stroke="#e8c476" strokeWidth={2.2} strokeDasharray="5 3" strokeLinejoin="round" />
        </svg>
      )}
      <dl className="mt-2 grid grid-cols-3 gap-2 text-center">
        {[
          ['Minimal /mo', fmt$(info.minimalMonthly)],
          ['Income /mo', fmt$(info.incomeMonthly)],
          ['Gap /mo', fmtSigned$(info.gapMinimal)],
        ].map(([k, v]) => (
          <div key={k} className="min-w-0 rounded-xl border border-polis-border px-1 py-1.5">
            <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-polis-muted">{k}</dt>
            <dd className="truncate font-mono text-[13px] font-bold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-polis-muted">
        <span><span aria-hidden className="text-polis-rose">—</span> minimal cost · <span aria-hidden className="text-polis-gold">- -</span> wage income</span>
        <a href={`/living-cost?locale=${encodeURIComponent(loc.id)}`} className="inline-flex items-center gap-0.5 font-semibold text-polis-rose hover:underline">
          Observatory <ArrowUpRight size={13} aria-hidden />
        </a>
      </p>
    </section>
  );
}
export { MiniCostGraph };
