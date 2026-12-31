import { ArrowUpRight, Clock, MapPin } from 'lucide-react';
import MiniCostGraph from './MiniCostGraph';
import StatusChip from './StatusChip';
import {
  TONE_META, fmt$, fmtHrs, fmtPct, fmtSigned$, integralGapDollars, legalFlags,
  localeHref, statusInfo, titleCase, type HouseholdKey, type LocaleCost,
} from './shared';

/** LocaleCostCard — one locale's detector reading, rankable in lists. */
export default function LocaleCostCard({
  locale, household, rank, showGraph = false,
}: {
  locale: LocaleCost;
  household?: HouseholdKey;
  rank?: number;
  showGraph?: boolean;
}) {
  const info = statusInfo(locale, household);
  const flags = legalFlags(locale);
  const tone = TONE_META[info.tone];
  return (
    <article className="bevel-card min-w-0 rounded-2xl border border-polis-border bg-polis-surface p-4"
      style={{ boxShadow: `inset 3px 0 0 ${tone.color}, var(--bevel-shadow)` }}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-2 text-[15.5px] font-semibold leading-snug">
            {rank != null && <span className="font-mono text-[12px] text-polis-gold">#{rank}</span>}
            {locale.name}
          </h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-1 text-[12px] text-polis-muted">
            <MapPin size={12} aria-hidden />
            {titleCase(String(locale.level))}{locale.stateCode ? ` · ${locale.stateCode}` : ''}
            {' · '}min {fmt$(locale.minWage, 2)}/hr
            {locale.dataQuality ? ` · data: ${locale.dataQuality}` : ''}
            {locale.uncertaintyPct ? ` · ±${locale.uncertaintyPct}%` : ''}
          </p>
        </div>
        <StatusChip info={info} size="sm" />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2 min-[420px]:grid-cols-4">
        {[
          ['Minimal /mo', fmt$(info.minimalMonthly)],
          ['Flourishing /mo', fmt$(info.flourishingMonthly)],
          ['Income /mo', fmt$(info.incomeMonthly)],
          ['Gap /mo', `${fmtSigned$(info.gapMinimal)} (${fmtPct(info.gapPct)})`],
        ].map(([k, v]) => (
          <div key={k} className="min-w-0 rounded-xl border border-polis-border px-2 py-1.5">
            <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-polis-muted">{k}</dt>
            <dd className="truncate font-mono text-[13px] font-bold tabular-nums" title={v}>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-polis-muted">
        <span className="inline-flex items-center gap-1"><Clock size={13} aria-hidden /> {fmtHrs(info.hoursNeededMinimal)} to minimal · {fmtHrs(info.hoursNeededFlourishing)} to flourishing</span>
        <span>∫gap <strong className="font-mono tabular-nums text-polis-rose">{fmt$(integralGapDollars(locale, household))}</strong></span>
        <span>Living wage <strong className="font-mono tabular-nums">{fmt$(info.livingWageHourly, 2)}/hr</strong></span>
      </p>
      {flags.length > 0 && (
        <p className="mt-2 flex flex-wrap gap-1.5">
          {flags.map((f) => (
            <span key={f.key} title={f.detail}
              className="bevel-chip inline-flex items-center rounded-full border border-polis-gold/60 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-polis-gold">
              {f.label}
            </span>
          ))}
        </p>
      )}
      {showGraph && <div className="mt-3"><MiniCostGraph locale={locale} household={household} compact /></div>}
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] font-semibold">
        <a href={`/living-cost?locale=${encodeURIComponent(locale.id)}`} className="inline-flex items-center gap-0.5 text-polis-rose hover:underline">
          Observatory reading <ArrowUpRight size={13} aria-hidden />
        </a>
        <a href={localeHref(locale)} className="inline-flex items-center gap-0.5 text-polis-muted hover:underline">
          Locale page <ArrowUpRight size={13} aria-hidden />
        </a>
      </p>
    </article>
  );
}
export { LocaleCostCard };
