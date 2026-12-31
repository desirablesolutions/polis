import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, GitCompare } from 'lucide-react';
import { LocaleOverlayGraph } from './IntegralGraph';
import StatusChip from './StatusChip';
import {
  TONE_META, allLocales, card, chip, defaultHouseholdKey, defaultLocale,
  eyebrow, fmt$, fmtHrs, fmtPct, fmtSigned$, h2, householdMetas,
  integralGapDollars, statusInfo, titleCase,
  type HouseholdKey, type Tone,
} from './shared';

type SortKey = 'gap' | 'gapPct' | 'minimal' | 'income' | 'integral' | 'name';
const MAX_OVERLAY = 5;

/** CompareExplorer — multi-locale table + overlay graph, sort by gap. */
export default function CompareExplorer() {
  const locales = allLocales();
  const [household, setHousehold] = useState<HouseholdKey>(() => defaultHouseholdKey(defaultLocale()));
  const [sort, setSort] = useState<SortKey>('gap');
  const [asc, setAsc] = useState(false);
  const [toneFilter, setToneFilter] = useState<Tone | 'all'>('all');
  const [picked, setPicked] = useState<string[]>(() => {
    const d = defaultLocale();
    const others = locales.filter((l) => l.id !== d?.id).slice(0, 2);
    return [d?.id, ...others.map((l) => l.id)].filter(Boolean) as string[];
  });

  const rows = useMemo(() => {
    const withInfo = locales.map((l) => ({
      locale: l, info: statusInfo(l, household), integral: integralGapDollars(l, household),
    }));
    const filtered = toneFilter === 'all' ? withInfo : withInfo.filter((r) => r.info.tone === toneFilter);
    const val = (r: (typeof withInfo)[number]): number | string => {
      switch (sort) {
        case 'gap': return r.info.gapMinimal;
        case 'gapPct': return r.info.gapPct;
        case 'minimal': return r.info.minimalMonthly;
        case 'income': return r.info.incomeMonthly;
        case 'integral': return r.integral;
        case 'name': return r.locale.name;
      }
    };
    return [...filtered].sort((a, b) => {
      const va = val(a), vb = val(b);
      const cmp = typeof va === 'string' ? va.localeCompare(String(vb)) : (va as number) - (vb as number);
      return asc ? cmp : -cmp;
    });
  }, [locales, household, sort, asc, toneFilter]);

  const overlay = picked
    .map((id) => locales.find((l) => l.id === id))
    .filter(Boolean) as typeof locales;
  const togglePick = (id: string) =>
    setPicked((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id)
      : prev.length >= MAX_OVERLAY ? prev : [...prev, id]);

  const sortBtn = (key: SortKey, label: string) => (
    <button type="button" aria-pressed={sort === key}
      onClick={() => { if (sort === key) setAsc((v) => !v); else { setSort(key); setAsc(key === 'name'); } }}
      className={`${chip} transition motion-reduce:transition-none ${sort === key ? 'border-polis-gold text-polis-gold' : 'text-polis-muted hover:border-polis-rose/60'}`}>
      {label} {sort === key ? (asc ? <ArrowUp size={12} aria-hidden /> : <ArrowDown size={12} aria-hidden />) : null}
    </button>
  );

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section className={card} aria-label="Compare controls">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Household">
          {householdMetas().map((h) => (
            <button key={String(h.key)} type="button" aria-pressed={h.key === household}
              onClick={() => setHousehold(h.key)}
              className={`${chip} transition motion-reduce:transition-none ${h.key === household ? 'border-polis-gold text-polis-gold' : 'text-polis-muted hover:border-polis-rose/60'}`}>
              {h.label}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Status filter">
          <button type="button" aria-pressed={toneFilter === 'all'} onClick={() => setToneFilter('all')}
            className={`${chip} ${toneFilter === 'all' ? 'border-polis-rose text-polis-rose' : 'text-polis-muted'}`}>All statuses</button>
          {(Object.keys(TONE_META) as Tone[]).map((t) => (
            <button key={t} type="button" aria-pressed={toneFilter === t} onClick={() => setToneFilter(t)}
              className={`${chip} ${toneFilter === t ? 'border-polis-rose text-polis-rose' : 'text-polis-muted'}`}>
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: TONE_META[t].color }} />
              {TONE_META[t].label}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Sort by">
          <span className="text-[12px] font-semibold text-polis-muted">Sort:</span>
          {sortBtn('gap', 'Gap $')}{sortBtn('gapPct', 'Gap %')}{sortBtn('minimal', 'Minimal cost')}
          {sortBtn('income', 'Income')}{sortBtn('integral', '∫gap')}{sortBtn('name', 'Name')}
        </div>
        <p className="mt-2 text-[12.5px] text-polis-muted">
          Tick up to {MAX_OVERLAY} locales to overlay their cost and wage curves below.
          {picked.length >= MAX_OVERLAY ? ' Overlay is full — untick one to swap.' : ''}
        </p>
      </section>

      <section className={card} aria-label="Locale comparison table">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-[13px]">
            <caption className="sr-only">Living-cost comparison across locales, sorted by {sort}</caption>
            <thead>
              <tr className="text-left text-[10.5px] font-bold uppercase tracking-[0.1em] text-polis-gold">
                {['Overlay', 'Locale', 'Min wage', 'Minimal /mo', 'Flourishing /mo', 'Income /mo', 'Gap /mo', 'Hrs to minimal', '∫gap', 'Status'].map((h) => (
                  <th key={h} scope="col" className="border-b border-polis-border px-2 py-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ locale: l, info, integral }) => (
                <tr key={l.id} className={picked.includes(l.id) ? 'bg-[color:var(--polis-surface-2)]' : ''}>
                  <td className="border-b border-polis-border px-2 py-2">
                    <input type="checkbox" checked={picked.includes(l.id)}
                      disabled={!picked.includes(l.id) && picked.length >= MAX_OVERLAY}
                      onChange={() => togglePick(l.id)}
                      aria-label={`Overlay ${l.name}`}
                      className="h-4 w-4 accent-[var(--polis-rose)]" />
                  </td>
                  <th scope="row" className="border-b border-polis-border px-2 py-2 text-left font-semibold">
                    <a href={`/living-cost?locale=${encodeURIComponent(l.id)}`} className="hover:text-polis-rose hover:underline">{l.name}</a>
                    <span className="block text-[11px] font-normal text-polis-muted">
                      {titleCase(String(l.level))}{l.stateCode ? ` · ${l.stateCode}` : ''}
                    </span>
                  </th>
                  <td className="border-b border-polis-border px-2 py-2 font-mono tabular-nums">{fmt$(l.minWage, 2)}</td>
                  <td className="border-b border-polis-border px-2 py-2 font-mono tabular-nums">{fmt$(info.minimalMonthly)}</td>
                  <td className="border-b border-polis-border px-2 py-2 font-mono tabular-nums">{fmt$(info.flourishingMonthly)}</td>
                  <td className="border-b border-polis-border px-2 py-2 font-mono tabular-nums">{fmt$(info.incomeMonthly)}</td>
                  <td className="border-b border-polis-border px-2 py-2 font-mono font-bold tabular-nums"
                    style={{ color: info.gapMinimal > 0 ? TONE_META.red.color : TONE_META.green.color }}>
                    {fmtSigned$(info.gapMinimal)}
                    <span className="block text-[11px] font-normal text-polis-muted">{fmtPct(info.gapPct)} of minimal</span>
                  </td>
                  <td className="border-b border-polis-border px-2 py-2 font-mono tabular-nums">{fmtHrs(info.hoursNeededMinimal)}</td>
                  <td className="border-b border-polis-border px-2 py-2 font-mono tabular-nums">{fmt$(integral)}</td>
                  <td className="border-b border-polis-border px-2 py-2"><StatusChip info={info} size="sm" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p className="mt-2 text-[13px] text-polis-muted">No locales match this status filter for the selected household.</p>}
      </section>

      <section className={card} aria-label="Overlay graph">
        <p className={eyebrow}>Overlay · C(t) vs W(t)</p>
        <h2 className={`${h2} mt-0.5 flex items-center gap-2`}>
          <GitCompare size={17} aria-hidden className="text-polis-gold" />
          {overlay.length ? overlay.map((l) => l.name).join(' · ') : 'Pick locales above'}
        </h2>
        <div className="mt-2"><LocaleOverlayGraph locales={overlay} household={household} /></div>
      </section>
    </div>
  );
}
export { CompareExplorer };
