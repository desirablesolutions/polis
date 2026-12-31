import { useMemo, useState } from 'react';
import { Table } from 'lucide-react';
import {
  TONE_META, btn, fmt$, fmtSigned$, integralGapDollars, sectorRows,
  statusInfo, type HouseholdKey, type LocaleCost,
} from './shared';

/**
 * IntegralGraph — multi-linear integral view, 2015–2026.
 *
 * Stacked bands are the cumulative sector integrals: each band's top edge is
 * Σ_{i≤k} c_i(t), the top of the stack is C(t) = Σ c_i(t). The dashed line
 * is full-time wage income W(t); the shaded region between C(t) and W(t)
 * (where C > W) is the gap whose time-integral ∫ max(C−W,0) dt is reported.
 *
 * Sector split over time: current sector shares scaled to each year's total
 * (the series carries totals, not historical sector splits — labeled as such).
 * Sector toggles remove a band from the stack; hover / the year slider reads
 * exact values; a data-table toggle gives the same numbers accessibly.
 */
export default function IntegralGraph({
  locale, household, compare,
}: {
  locale: LocaleCost;
  household: HouseholdKey;
  compare?: LocaleCost | null;
}) {
  const rows = useMemo(() => sectorRows(locale, household), [locale, household]);
  const series = useMemo(
    () => [...(locale.series ?? [])].sort((a, b) => a.year - b.year),
    [locale],
  );
  const compareSeries = useMemo(
    () => (compare ? [...(compare.series ?? [])].sort((a, b) => a.year - b.year) : []),
    [compare],
  );
  const [off, setOff] = useState<Set<string>>(new Set());
  const [hover, setHover] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);
  const info = statusInfo(locale, household);
  const integral = integralGapDollars(locale, household);

  if (series.length < 2)
    return <p className="text-[13px] text-polis-muted">No time series published for {locale.name} yet — the integral needs at least two sourced years.</p>;

  const active = rows.filter((r) => !off.has(String(r.key)));
  const activeShare = active.reduce((a, r) => a + r.share, 0) || 1;
  const W = 720, H = 340, L = 58, R = 14, T = 16, B = 34;
  const years = series.map((p) => p.year);
  const xMin = Math.min(...years), xMax = Math.max(...years);
  const yMax = Math.max(
    ...series.map((p) => Math.max(p.costMonthly, p.wageMonthly)),
    ...compareSeries.map((p) => p.costMonthly),
    info.flourishingMonthly,
  ) * 1.08;
  const x = (yr: number) => L + ((yr - xMin) / Math.max(xMax - xMin, 1)) * (W - L - R);
  const y = (v: number) => T + (1 - v / yMax) * (H - T - B);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => yMax * f);

  // Cumulative stacked bands (bottom → top in share order).
  let cumShare = 0;
  const bands = active.map((r) => {
    const lo = cumShare;
    cumShare += r.share / activeShare * activeShare; // = r.share, kept explicit
    const hi = cumShare;
    const top = series.map((p) => `${x(p.year).toFixed(1)},${y(p.costMonthly * hi).toFixed(1)}`);
    const bot = [...series].reverse().map((p) => `${x(p.year).toFixed(1)},${y(p.costMonthly * lo).toFixed(1)}`);
    return { ...r, d: `M${top.join(' L')} L${bot.join(' L')} Z` };
  });
  const stackTop = (p: (typeof series)[number]) => p.costMonthly * cumShare;
  const wageLine = series.map((p, i) => `${i ? 'L' : 'M'}${x(p.year).toFixed(1)},${y(p.wageMonthly).toFixed(1)}`).join(' ');
  const gapShade =
    `M${series.map((p) => `${x(p.year).toFixed(1)},${y(Math.max(stackTop(p), p.wageMonthly)).toFixed(1)}`).join(' L')}` +
    ` L${[...series].reverse().map((p) => `${x(p.year).toFixed(1)},${y(p.wageMonthly).toFixed(1)}`).join(' L')} Z`;
  const compareLine = compareSeries.length > 1
    ? compareSeries.map((p, i) => `${i ? 'L' : 'M'}${x(p.year).toFixed(1)},${y(p.costMonthly).toFixed(1)}`).join(' ')
    : '';
  const sel = hover != null ? series[Math.min(Math.max(hover, 0), series.length - 1)] : series[series.length - 1];
  const selIdx = series.indexOf(sel);
  let runningIntegral = 0;
  const tableRows = series.map((p, i) => {
    if (i > 0) {
      const g0 = series[i - 1].costMonthly - series[i - 1].wageMonthly;
      const g1 = p.costMonthly - p.wageMonthly;
      runningIntegral += ((g0 + g1) / 2) * 12 * (p.year - series[i - 1].year);
    }
    return { ...p, gap: p.costMonthly - p.wageMonthly, integral: runningIntegral };
  });

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0, bd = Infinity;
    series.forEach((p, i) => { const d = Math.abs(x(p.year) - px); if (d < bd) { bd = d; best = i; } });
    setHover(best);
  };

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Toggle sectors in the stack">
        {rows.map((r) => {
          const isOff = off.has(String(r.key));
          return (
            <button key={String(r.key)} type="button" aria-pressed={!isOff}
              onClick={() => setOff((prev) => {
                const next = new Set(prev);
                if (next.has(String(r.key))) next.delete(String(r.key)); else next.add(String(r.key));
                return next;
              })}
              className={`bevel-chip inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold transition motion-reduce:transition-none ${isOff ? 'border-polis-border text-polis-muted opacity-55' : 'border-polis-border'}`}>
              <span aria-hidden className="h-2.5 w-2.5 flex-none rounded-[3px]" style={{ background: r.color }} />
              <r.Icon size={12} aria-hidden /> {r.label}
            </button>
          );
        })}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full touch-pan-y" role="img"
        aria-label={`Stacked sector cost integral for ${locale.name}, ${xMin} to ${xMax}, against full-time wage income. Cumulative gap integral ${fmt$(integral)}. Use the year slider or data table for exact values.`}
        onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--polis-border)" strokeWidth={1} />
            <text x={L - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill="var(--polis-muted)" fontFamily="var(--font-mono)">
              {t >= 1000 ? `$${(t / 1000).toFixed(t % 1000 ? 1 : 0)}k` : `$${Math.round(t)}`}
            </text>
          </g>
        ))}
        <path d={gapShade} fill={TONE_META.red.color} opacity={0.22} />
        {bands.map((b) => (
          <path key={String(b.key)} d={b.d} fill={b.color} opacity={0.78} stroke="var(--polis-bg)" strokeWidth={0.6}>
            <title>{b.label}: {fmt$(b.monthly)}/mo today</title>
          </path>
        ))}
        <path d={wageLine} fill="none" stroke="#e8c476" strokeWidth={2.6} strokeDasharray="7 4" strokeLinejoin="round" />
        {compareLine && (
          <path d={compareLine} fill="none" stroke="var(--polis-cream)" strokeWidth={2.2} strokeDasharray="2 4" strokeLinejoin="round" opacity={0.9} />
        )}
        <line x1={x(sel.year)} x2={x(sel.year)} y1={T} y2={H - B} stroke="var(--polis-gold)" strokeWidth={1.4} />
        <circle cx={x(sel.year)} cy={y(stackTop(sel))} r={4.5} fill="var(--polis-rose)" stroke="var(--polis-bg)" strokeWidth={1.5} />
        <circle cx={x(sel.year)} cy={y(sel.wageMonthly)} r={4.5} fill="#e8c476" stroke="var(--polis-bg)" strokeWidth={1.5} />
        {series.filter((_, i) => i % Math.ceil(series.length / 6) === 0 || i === series.length - 1).map((p) => (
          <text key={p.year} x={x(p.year)} y={H - 12} textAnchor="middle" fontSize={11.5} fill="var(--polis-muted)" fontFamily="var(--font-mono)">{p.year}</text>
        ))}
        <text x={L + 4} y={T + 4} fontSize={12} fontWeight={700} fill="var(--polis-text)">C(t) = Σ sectors</text>
        <text x={W - R - 4} y={y(series[series.length - 1].wageMonthly) - 8} textAnchor="end" fontSize={12} fontWeight={700} fill="#e8c476">W(t) wage income</text>
        {compare && <text x={W - R - 4} y={T + 4} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--polis-cream)">┄ {compare.name} C(t)</text>}
      </svg>

      <label className="mt-1 block text-[12px] font-semibold text-polis-muted">
        Read year: <span className="font-mono text-[color:var(--polis-text)]">{sel.year}</span>
        <input type="range" min={0} max={series.length - 1} step={1} value={selIdx}
          onChange={(e) => setHover(+e.target.value)}
          aria-label={`Year to read, currently ${sel.year}`}
          className="w-full accent-[var(--polis-rose)]" />
      </label>

      <div className="bevel-inset mt-2 rounded-xl border border-polis-border bg-polis-surface p-3" aria-live="polite">
        <p className="flex flex-wrap items-baseline justify-between gap-2 text-[13px]">
          <strong>{sel.year} · {locale.name}</strong>
          <span className="font-mono tabular-nums">
            C {fmt$(stackTop(sel))}/mo · W {fmt$(sel.wageMonthly)}/mo ·{' '}
            <strong style={{ color: sel.costMonthly > sel.wageMonthly ? TONE_META.red.color : TONE_META.green.color }}>
              gap {fmtSigned$(stackTop(sel) - sel.wageMonthly)}/mo
            </strong>
          </span>
        </p>
        <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-polis-muted">
          {active.map((r) => (
            <span key={String(r.key)} className="inline-flex items-center gap-1">
              <span aria-hidden className="h-2 w-2 rounded-[2px]" style={{ background: r.color }} />
              {r.label} <span className="font-mono tabular-nums">{fmt$(sel.costMonthly * r.share)}</span>
            </span>
          ))}
        </p>
        <p className="mt-1.5 text-[12.5px]">
          ∫(C−W) {xMin}–{xMax}: <strong className="font-mono tabular-nums text-polis-rose">{fmt$(integral)}</strong>{' '}
          <span className="text-polis-muted">— the cumulative shortfall a full-time minimum-wage household would have had to cover from debt, transfers, extra hours, or going without.</span>
        </p>
      </div>

      <button type="button" className={`${btn} mt-3`} aria-expanded={showTable} onClick={() => setShowTable((v) => !v)}>
        <Table size={14} aria-hidden /> {showTable ? 'Hide data table' : 'Data table (accessible values)'}
      </button>
      {showTable && (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[320px] border-collapse text-[12.5px]">
            <caption className="sr-only">Yearly minimal cost, wage income, gap, and cumulative gap integral for {locale.name}</caption>
            <thead>
              <tr className="text-left text-[10.5px] font-bold uppercase tracking-[0.1em] text-polis-gold">
                {['Year', 'C(t) /mo', 'W(t) /mo', 'Gap /mo', '∫gap to date'].map((h) => (
                  <th key={h} scope="col" className="border-b border-polis-border px-2 py-1.5 text-right first:text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              {tableRows.map((p) => (
                <tr key={p.year} className={p.year === sel.year ? 'font-bold' : ''}>
                  <th scope="row" className="border-b border-polis-border px-2 py-1.5 text-left font-sans">{p.year}</th>
                  <td className="border-b border-polis-border px-2 py-1.5 text-right">{fmt$(p.costMonthly)}</td>
                  <td className="border-b border-polis-border px-2 py-1.5 text-right">{fmt$(p.wageMonthly)}</td>
                  <td className="border-b border-polis-border px-2 py-1.5 text-right">{fmtSigned$(p.gap)}</td>
                  <td className="border-b border-polis-border px-2 py-1.5 text-right">{fmt$(p.integral)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-2 text-[12px] leading-[1.5] text-polis-muted">
        The series is modeled: costs back-cast with BLS CPI-U, wages from Jan-1 statutory
        history (2026 = current floor). Sector bands hold today's sector shares against each
        year's total — history gives us totals, not a sector split for every year, and the
        graph says so rather than inventing one. Toggling a sector removes it from C(t) so you can see
        what the gap looks like without, say, housing or childcare.
      </p>
    </div>
  );
}
export { IntegralGraph };

/** Multi-locale overlay: one C(t) line + one W(t) line per locale. */
export function LocaleOverlayGraph({
  locales, household,
}: {
  locales: LocaleCost[];
  household: HouseholdKey;
}) {
  const palette = ['#ff9db0', '#7fe3c3', '#8fb8ff', '#e8c476', '#c9a7ff', '#ffb37f'];
  const all = locales.flatMap((l) => l.series ?? []);
  if (all.length < 2 || locales.length === 0)
    return <p className="text-[13px] text-polis-muted">Select at least one locale with a published series to overlay.</p>;
  const W = 720, H = 300, L = 58, R = 14, T = 16, B = 34;
  const xMin = Math.min(...all.map((p) => p.year)), xMax = Math.max(...all.map((p) => p.year));
  const yMax = Math.max(...all.flatMap((p) => [p.costMonthly, p.wageMonthly])) * 1.08;
  const x = (yr: number) => L + ((yr - xMin) / Math.max(xMax - xMin, 1)) * (W - L - R);
  const y = (v: number) => T + (1 - v / yMax) * (H - T - B);
  const path = (pts: { year: number; v: number }[]) =>
    [...pts].sort((a, b) => a.year - b.year).map((p, i) => `${i ? 'L' : 'M'}${x(p.year).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  return (
    <div className="min-w-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img"
        aria-label={`Overlay of minimal cost and wage income over time for ${locales.map((l) => l.name).join(', ')}`}>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={L} x2={W - R} y1={y(yMax * f)} y2={y(yMax * f)} stroke="var(--polis-border)" />
            <text x={L - 6} y={y(yMax * f) + 4} textAnchor="end" fontSize={11} fill="var(--polis-muted)" fontFamily="var(--font-mono)">
              {yMax * f >= 1000 ? `$${((yMax * f) / 1000).toFixed(1)}k` : `$${Math.round(yMax * f)}`}
            </text>
          </g>
        ))}
        {locales.map((l, i) => (
          <g key={l.id}>
            <path d={path((l.series ?? []).map((p) => ({ year: p.year, v: p.costMonthly })))}
              fill="none" stroke={palette[i % palette.length]} strokeWidth={2.6} strokeLinejoin="round">
              <title>{l.name} minimal cost C(t)</title>
            </path>
            <path d={path((l.series ?? []).map((p) => ({ year: p.year, v: p.wageMonthly })))}
              fill="none" stroke={palette[i % palette.length]} strokeWidth={1.8} strokeDasharray="6 4" opacity={0.75}>
              <title>{l.name} wage income W(t)</title>
            </path>
          </g>
        ))}
        {[xMin, Math.round((xMin + xMax) / 2), xMax].map((yr) => (
          <text key={yr} x={x(yr)} y={H - 12} textAnchor="middle" fontSize={11.5} fill="var(--polis-muted)" fontFamily="var(--font-mono)">{yr}</text>
        ))}
      </svg>
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px]">
        {locales.map((l, i) => {
          const info = statusInfo(l, household);
          return (
            <li key={l.id} className="inline-flex items-center gap-1.5">
              <span aria-hidden className="h-[3px] w-5 rounded" style={{ background: palette[i % palette.length] }} />
              <strong>{l.name}</strong>
              <span className="text-polis-muted">C {fmt$(info.minimalMonthly)} · gap {fmtSigned$(info.gapMinimal)}/mo</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-1 text-[12px] text-polis-muted">Solid = minimal cost C(t) · dashed, same colour = full-time wage income W(t). The vertical distance between a pair is that locale's monthly gap.</p>
    </div>
  );
}
