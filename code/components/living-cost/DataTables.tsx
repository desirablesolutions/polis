import { Database, Download, ExternalLink, FileJson, FileSpreadsheet } from 'lucide-react';
import StatusChip from './StatusChip';
import {
  allLocales, btn, card, eyebrow, fmt$, h2, sourceMetas, sourceName,
  statusInfo, titleCase,
} from './shared';

const FIELDS: [string, string][] = [
  ['id / name / level / stateCode / path', 'Locale identity; path is the POLIS route for the locale page.'],
  ['minWage / tippedWage / lowestDecileWage', 'Hourly wage floors and the lowest-decile wage, USD/hr. Absent where not published.'],
  ['wageSourceId', 'Key into the sources table for the wage inputs.'],
  ['dataQuality / uncertaintyPct', 'Provenance label and ±% band applied to basket costs.'],
  ['households.<type>.sectors.<sector>', 'Mean monthly cost per sector for that household type, USD/mo.'],
  ['households.<type>.flourishingMonthly', 'Flourishing total for that household type, USD/mo.'],
  ['series[].year / costMonthly / wageMonthly', 'Yearly minimal-cost total and full-time wage income, 2015–2026 where sourced.'],
];

/** DataTables — downloads, sources, per-locale data quality, field dictionary. */
export default function DataTables() {
  const locales = allLocales();
  const sources = sourceMetas();
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section className={card} aria-label="Downloads">
        <p className={eyebrow}>Open data</p>
        <h2 className={`${h2} mt-0.5 flex items-center gap-2`}>
          <Database size={17} aria-hidden className="text-polis-gold" /> Take the numbers with you
        </h2>
        <p className="mt-2 max-w-[65ch] text-[13px] leading-[1.55] text-polis-muted">
          The full observatory dataset — every locale, household, sector, wage basis, and yearly
          series — as flat files. Recompute the detector, check our arithmetic, build your own
          reading. If your numbers disagree with ours, the field dictionary below is the contract
          to argue from.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href="/data/living-cost.csv" download className={btn}>
            <FileSpreadsheet size={15} aria-hidden /> living-cost.csv <Download size={13} aria-hidden />
          </a>
          <a href="/data/living-cost.json" download className={btn}>
            <FileJson size={15} aria-hidden /> living-cost.json <Download size={13} aria-hidden />
          </a>
        </div>
        <p className="mt-2 text-[12.5px] text-polis-muted">
          {locales.length} locales currently published. Missing values stay missing in the files —
          no silent imputation.
        </p>
      </section>

      <section className={card} aria-label="Field dictionary">
        <p className={eyebrow}>Field dictionary</p>
        <h2 className={`${h2} mt-0.5`}>What each field means</h2>
        <dl className="mt-2 flex flex-col">
          {FIELDS.map(([k, v]) => (
            <div key={k} className="grid gap-0.5 border-b border-polis-border py-2 last:border-0 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-3">
              <dt className="min-w-0 break-words font-mono text-[12px] font-semibold">{k}</dt>
              <dd className="text-[12.5px] leading-[1.5] text-polis-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={card} aria-label="Data quality by locale">
        <p className={eyebrow}>Provenance</p>
        <h2 className={`${h2} mt-0.5`}>Data quality, locale by locale</h2>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-[13px]">
            <caption className="sr-only">Data quality, uncertainty, wage source, and series coverage per locale</caption>
            <thead>
              <tr className="text-left text-[10.5px] font-bold uppercase tracking-[0.1em] text-polis-gold">
                {['Locale', 'Level', 'Quality', 'Uncertainty', 'Wage source', 'Series', 'Status'].map((h) => (
                  <th key={h} scope="col" className="border-b border-polis-border px-2 py-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {locales.map((l) => {
                const years = (l.series ?? []).map((p) => p.year);
                return (
                  <tr key={l.id}>
                    <th scope="row" className="border-b border-polis-border px-2 py-2 text-left font-semibold">
                      <a href={`/living-cost?locale=${encodeURIComponent(l.id)}`} className="hover:text-polis-rose hover:underline">{l.name}</a>
                      <span className="block font-mono text-[11px] font-normal text-polis-muted">{l.id} · min {fmt$(l.minWage, 2)}/hr</span>
                    </th>
                    <td className="border-b border-polis-border px-2 py-2 text-polis-muted">
                      {titleCase(String(l.level))}{l.stateCode ? ` · ${l.stateCode}` : ''}
                    </td>
                    <td className="border-b border-polis-border px-2 py-2">{l.dataQuality ?? '—'}</td>
                    <td className="border-b border-polis-border px-2 py-2 font-mono tabular-nums">
                      {l.uncertaintyPct != null ? `±${l.uncertaintyPct}%` : '—'}
                    </td>
                    <td className="border-b border-polis-border px-2 py-2 text-polis-muted">{sourceName(l.wageSourceId)}</td>
                    <td className="border-b border-polis-border px-2 py-2 font-mono tabular-nums">
                      {years.length ? `${Math.min(...years)}–${Math.max(...years)} (${years.length})` : '—'}
                    </td>
                    <td className="border-b border-polis-border px-2 py-2"><StatusChip info={statusInfo(l)} size="sm" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className={card} aria-label="Sources">
        <p className={eyebrow}>Sources</p>
        <h2 className={`${h2} mt-0.5`}>Where the inputs come from</h2>
        {sources.length === 0 ? (
          <p className="mt-2 text-[13px] text-polis-muted">Source records publish with the dataset.</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {sources.map((s) => (
              <li key={s.id} className="min-w-0 rounded-xl border border-polis-border p-3">
                <p className="flex flex-wrap items-baseline gap-x-2 text-[13.5px] font-semibold">
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-polis-rose hover:underline">
                      {s.name} <ExternalLink size={12} aria-hidden />
                    </a>
                  ) : s.name}
                  <span className="font-mono text-[11px] font-normal text-polis-muted">{s.id}</span>
                </p>
                <p className="mt-0.5 text-[12.5px] leading-[1.5] text-polis-muted">
                  {[s.publisher, s.year ? `vintage ${s.year}` : null, s.accessed ? `accessed ${s.accessed}` : null]
                    .filter(Boolean).join(' · ')}
                  {s.notes ? <> — {s.notes}</> : null}
                </p>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-[12.5px] leading-[1.5] text-polis-muted">
          How baskets are built from these sources, what the thresholds mean, and where the model
          is known to bend: <a className="font-semibold text-polis-rose hover:underline" href="/living-cost/methodology">methodology →</a>
        </p>
      </section>
    </div>
  );
}
export { DataTables };
