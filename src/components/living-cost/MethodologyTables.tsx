import { ExternalLink, Microscope, Scale, ShieldCheck, ShoppingBasket } from 'lucide-react';
import StatusChip from './StatusChip';
import {
  TONE_META, allLocales, card, eyebrow, h2, householdMetas, sectorMetas,
  sourceMetas, type Tone,
} from './shared';

/** MethodologyTables — sources, baskets, uncertainty, thresholds. */
export default function MethodologyTables() {
  const sources = sourceMetas();
  const sectors = sectorMetas();
  const households = householdMetas();
  const locales = allLocales();
  const qualities = [...new Set(locales.map((l) => l.dataQuality).filter(Boolean))];
  const uncertainties = locales.map((l) => l.uncertaintyPct).filter((v): v is number => v != null);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section className={card} aria-label="What the detector measures">
        <p className={eyebrow}>The instrument</p>
        <h2 className={`${h2} mt-0.5 flex items-center gap-2`}>
          <Microscope size={17} aria-hidden className="text-polis-gold" />
          A basket, a wage, and the distance between them
        </h2>
        <div className="mt-2 flex flex-col gap-2 text-[13px] leading-[1.55] text-polis-muted">
          <p>
            For each locale and household type the observatory prices a <strong className="text-[color:var(--polis-text)]">minimal basket</strong> —
            the mean monthly cost of housing, food, healthcare, transport, and the other sectors below,
            at a standard of survival with dignity — and a <strong className="text-[color:var(--polis-text)]">flourishing total</strong> that adds
            rest, culture, saving, and participation — defined as minimal × 1.25
            (+10% savings/emergency, +7% modest leisure, +5% debt service, +3% contingency).
            Against those it sets full-time income
            (40 hrs/week per adult, 52 weeks; all adults working in two-adult households, the MIT
            convention) at the applicable minimum wage, the tipped cash wage where one
            exists, and the lowest-decile wage workers actually receive.
          </p>
          <p>
            The headline numbers follow by arithmetic: the monthly <strong className="text-[color:var(--polis-text)]">gap</strong> G = C − W,
            the hours per week the basket demands at that wage, the <strong className="text-[color:var(--polis-text)]">living wage</strong> that
            closes the gap at 40 hours, and the time-integral ∫ max(C−W, 0) dt over 2015–2026 —
            the accumulated shortfall. Nothing here is a survey of feelings; every figure can be
            recomputed from the <a className="font-semibold text-polis-rose hover:underline" href="/living-cost/data">published data</a>.
          </p>
          <p>
            What the model leaves out, on purpose and in the open: taxes and transfers beyond the
            basket's tax line, benefits like SNAP or housing vouchers, household pooling beyond the
            named household types, informal income, and unpaid care work. Each omission is a reason
            a real household's month may differ from the reading — the reading is the wage against
            the cost, isolated so it can be argued with precisely.
          </p>
        </div>
      </section>

      <section className={card} aria-label="Status thresholds">
        <p className={eyebrow}>Status thresholds</p>
        <h2 className={`${h2} mt-0.5 flex items-center gap-2`}>
          <Scale size={17} aria-hidden className="text-polis-rose" /> Green, yellow, red — defined
        </h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {(Object.keys(TONE_META) as Tone[]).map((t) => (
            <div key={t} className="min-w-0 rounded-xl border p-3"
              style={{ borderColor: TONE_META[t].color, background: TONE_META[t].bg }}>
              <StatusChip tone={t} size="sm" />
              <p className="mt-2 font-mono text-[12px] tabular-nums">
                {t === 'green' ? 'W ≥ flourishing' : t === 'yellow' ? 'minimal ≤ W < flourishing' : 'W < minimal'}
              </p>
              <p className="mt-1 text-[12.5px] leading-[1.5] text-polis-muted">{TONE_META[t].blurb}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[12.5px] leading-[1.5] text-polis-muted">
          W is full-time monthly income at the wage being read. Thresholds are exact comparisons,
          not scores — a locale one dollar under minimal reads red, which is why every card also
          prints the dollar gap and the uncertainty band beside the colour. Colour is never the
          only signal: each status carries an icon and a label.
        </p>
      </section>

      <section className={card} aria-label="Basket definitions">
        <p className={eyebrow}>Baskets</p>
        <h2 className={`${h2} mt-0.5 flex items-center gap-2`}>
          <ShoppingBasket size={17} aria-hidden className="text-polis-teal" /> What is in the basket
        </h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {sectors.map((s) => (
            <li key={String(s.key)} className="flex min-w-0 gap-2.5 rounded-xl border border-polis-border p-3">
              <span aria-hidden className="grid h-8 w-8 flex-none place-items-center rounded-lg border border-polis-border" style={{ color: s.color }}>
                <s.Icon size={15} />
              </span>
              <span className="min-w-0">
                <strong className="text-[13px]">{s.label}</strong>
                <span className="block text-[12.5px] leading-[1.5] text-polis-muted">
                  {s.description ?? 'Priced at the mean monthly cost for the household type in this locale.'}
                </span>
              </span>
            </li>
          ))}
        </ul>
        <h3 className="mt-4 text-[14.5px] font-semibold">Household types</h3>
        <ul className="mt-2 flex flex-col gap-1.5 text-[13px] leading-[1.5] text-polis-muted">
          {households.map((h) => (
            <li key={String(h.key)}>
              <strong className="text-[color:var(--polis-text)]">{h.label}</strong>
              {h.description ? <> — {h.description}</> : <> — priced as its own basket; childcare and housing scale with the household, wages do not.</>}
            </li>
          ))}
        </ul>
      </section>

      <section className={card} aria-label="Uncertainty">
        <p className={eyebrow}>Uncertainty, honestly</p>
        <h2 className={`${h2} mt-0.5 flex items-center gap-2`}>
          <ShieldCheck size={17} aria-hidden className="text-polis-gold" /> How wrong could this be?
        </h2>
        <div className="mt-2 flex flex-col gap-2 text-[13px] leading-[1.55] text-polis-muted">
          <p>
            Georgia and Gwinnett County are <strong className="text-[color:var(--polis-text)]">sourced</strong>: MIT Living Wage
            Calculator expense tables (updated 2026-02-15, Dec-2025 dollars) re-bucketed into the ten
            POLIS sectors with totals preserved. Every other locale is <strong className="text-[color:var(--polis-text)]">modeled</strong>:
            the Georgia basket scaled by BEA Regional Price Parities and a documented metro/city
            premium — MIT asks bulk users to license, so we model rather than republish. Each locale
            carries an uncertainty percentage and a data-quality label
            {qualities.length ? <> (currently: {qualities.join(', ')})</> : null}
            {uncertainties.length ? <>, with bands from ±{Math.min(...uncertainties)}% to ±{Math.max(...uncertainties)}%</> : null}.
            The band is printed next to sector costs in the observatory; a gap smaller than the band
            should be read as "about even, within measurement," and the detector says so by showing
            both numbers rather than hiding behind the colour.
          </p>
          <p>
            Three known biases run in known directions. Income assumes 40 paid hours every week,
            which overstates earnings at the floor — gaps are understated. Basket prices are means,
            so households facing the expensive tail (accessible housing, chronic care, rural
            transport) face more than the reading. And the historical series carries yearly totals,
            so the integral graph holds today's sector shares against past totals and labels that
            choice on the chart. Where a wage basis is not published for a locale, the table says
            "not published" — the observatory does not invent numbers to fill a grid.
          </p>
        </div>
      </section>

      <section className={card} aria-label="Sources">
        <p className={eyebrow}>Sources</p>
        <h2 className={`${h2} mt-0.5`}>Receipts for every input</h2>
        {sources.length === 0 ? (
          <p className="mt-2 text-[13px] text-polis-muted">Source records are being published with the data release — see the <a className="font-semibold text-polis-rose hover:underline" href="/living-cost/data">data page</a>.</p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-[13px]">
              <caption className="sr-only">Living-cost data sources</caption>
              <thead>
                <tr className="text-left text-[10.5px] font-bold uppercase tracking-[0.1em] text-polis-gold">
                  {['Source', 'Publisher', 'Vintage', 'What it prices'].map((h) => (
                    <th key={h} scope="col" className="border-b border-polis-border px-2 py-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sources.map((s) => (
                  <tr key={s.id}>
                    <th scope="row" className="border-b border-polis-border px-2 py-2 text-left font-semibold">
                      {s.url ? (
                        <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-polis-rose hover:underline">
                          {s.name} <ExternalLink size={12} aria-hidden />
                        </a>
                      ) : s.name}
                      {s.accessed ? <span className="block text-[11px] font-normal text-polis-muted">accessed {s.accessed}</span> : null}
                    </th>
                    <td className="border-b border-polis-border px-2 py-2 text-polis-muted">{s.publisher ?? '—'}</td>
                    <td className="border-b border-polis-border px-2 py-2 font-mono tabular-nums">{s.year ?? '—'}</td>
                    <td className="border-b border-polis-border px-2 py-2 text-polis-muted">{s.notes ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-2 text-[12.5px] text-polis-muted">
          Wage inputs name their source per locale (the observatory prints it under the wage table).
          Corrections are welcome and logged — argue with the basis, not the colour.
        </p>
      </section>
    </div>
  );
}
export { MethodologyTables };
