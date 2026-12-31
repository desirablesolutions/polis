import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, Clock, Coins, GitCompare, Info, Scale, Sparkles, Wallet,
} from 'lucide-react';
import IntegralGraph from './IntegralGraph';
import SectorTable from './SectorTable';
import StatusChip from './StatusChip';
import {
  TONE_META, allLocales, card, chip, defaultHouseholdKey, defaultLocale,
  eyebrow, fmt$, fmtHrs, fmtPct, fmtSigned$, h2, householdLabel, householdMetas,
  integralGapDollars, legalFlags, muted, resolveLocale, selectCls, sourceName,
  statusInfo, titleCase, type HouseholdKey, type Tone,
} from './shared';

type WageBasis = 'min' | 'tipped' | 'decile';

/** LivingCostExplorer — the /living-cost observatory island. */
export default function LivingCostExplorer() {
  const locales = allLocales();
  const [locId, setLocId] = useState(() => defaultLocale()?.id ?? locales[0]?.id ?? '');
  const [household, setHousehold] = useState<HouseholdKey>(() => defaultHouseholdKey(defaultLocale()));
  const [basis, setBasis] = useState<WageBasis>('min');
  const [compareId, setCompareId] = useState('');

  // Honour ?locale=<id> / ?path=<polis path> deep links (e.g. from locale pages).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const hit = resolveLocale({
      localeId: q.get('locale') ?? undefined,
      path: q.get('path') ?? undefined,
    });
    if (hit) setLocId(hit.id);
    const hh = q.get('household');
    if (hh) setHousehold(hh as HouseholdKey);
  }, []);

  const locale = locales.find((l) => l.id === locId) ?? locales[0];
  const compare = locales.find((l) => l.id === compareId) ?? null;
  const households = useMemo(() => householdMetas(locale), [locale]);
  const effHousehold = households.some((h) => h.key === household)
    ? household : defaultHouseholdKey(locale);

  const counts = useMemo(() => {
    const c: Record<Tone, number> = { green: 0, yellow: 0, red: 0 };
    for (const l of locales) c[statusInfo(l, effHousehold).tone]++;
    return c;
  }, [locales, effHousehold]);

  if (!locale)
    return <section className={card}><p className="text-[13.5px]">No living-cost locales are published yet. The observatory only prints places it can source — check the <a className="font-semibold text-polis-rose hover:underline" href="/living-cost/data">data page</a> for what is coming.</p></section>;

  const wageFor = (b: WageBasis) =>
    b === 'tipped' ? locale.tippedWage ?? locale.minWage
    : b === 'decile' ? locale.lowestDecileWage ?? locale.minWage
    : locale.minWage;
  const info = statusInfo(locale, effHousehold, wageFor(basis));
  const atMin = statusInfo(locale, effHousehold);
  const flags = legalFlags(locale);
  const levels = [...new Set(locales.map((l) => String(l.level)))];
  const basisRows: { key: WageBasis; label: string; hourly?: number; note: string }[] = [
    { key: 'min', label: 'Minimum wage', hourly: locale.minWage, note: 'the legal floor for most workers' },
    { key: 'tipped', label: 'Tipped cash wage', hourly: locale.tippedWage, note: 'before tips; employer must top up to the floor' },
    { key: 'decile', label: 'Lowest-decile wage', hourly: locale.lowestDecileWage, note: 'what the lowest-paid tenth actually earn' },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {/* status census */}
      <section className={card} aria-label="Status census across locales">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={h2}>The detector census</h2>
          <span className="text-[12px] text-polis-muted">{locales.length} locales · {householdLabel(effHousehold, locale)} · full-time at minimum wage</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(Object.keys(TONE_META) as Tone[]).map((t) => (
            <div key={t} className="min-w-0 rounded-xl border px-2 py-2 text-center"
              style={{ borderColor: TONE_META[t].color, background: TONE_META[t].bg }}>
              <p className="font-mono text-[22px] font-bold leading-none tabular-nums">{counts[t]}</p>
              <p className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.08em]">{TONE_META[t].label}</p>
            </div>
          ))}
        </div>
        <div aria-hidden className="mt-2 flex h-2.5 overflow-hidden rounded-full border border-polis-border">
          {(Object.keys(TONE_META) as Tone[]).map((t) => (
            <span key={t} style={{ width: `${locales.length ? (counts[t] / locales.length) * 100 : 0}%`, background: TONE_META[t].color }} />
          ))}
        </div>
        <p className="mt-2 text-[12.5px] leading-[1.5] text-polis-muted">
          Green means full-time minimum-wage work reaches flourishing; yellow means it survives
          without slack; red means it does not cover the minimal basket at all.
          <a className="ml-1 font-semibold text-polis-rose hover:underline" href="/living-cost/detector">Rank every locale in the detector →</a>
        </p>
      </section>

      {/* selectors */}
      <section className={card} aria-label="Choose locale and household">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block min-w-0 text-[12.5px] font-semibold">
            Locale
            <select className={`${selectCls} mt-1`} value={locale.id} aria-label="Locale"
              onChange={(e) => setLocId(e.target.value)}>
              {levels.map((lv) => (
                <optgroup key={lv} label={titleCase(lv)}>
                  {locales.filter((l) => String(l.level) === lv).map((l) => (
                    <option key={l.id} value={l.id}>{l.name}{l.stateCode ? ` (${l.stateCode})` : ''}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <div className="min-w-0">
            <span className="text-[12.5px] font-semibold" id="lc-household-label">Household</span>
            <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-labelledby="lc-household-label">
              {households.map((h) => (
                <button key={String(h.key)} type="button" aria-pressed={h.key === effHousehold}
                  onClick={() => setHousehold(h.key)}
                  className={`${chip} transition motion-reduce:transition-none ${h.key === effHousehold ? 'border-polis-gold text-polis-gold' : 'text-polis-muted hover:border-polis-rose/60'}`}>
                  {h.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Wage basis">
          {basisRows.filter((r) => r.hourly != null).map((r) => (
            <button key={r.key} type="button" aria-pressed={basis === r.key}
              onClick={() => setBasis(r.key)}
              className={`${chip} transition motion-reduce:transition-none ${basis === r.key ? 'border-polis-rose text-polis-rose' : 'text-polis-muted hover:border-polis-rose/60'}`}>
              <Coins size={12} aria-hidden /> {r.label} {fmt$(r.hourly, 2)}/hr
            </button>
          ))}
        </div>
      </section>

      {/* headline reading */}
      <section className={card} aria-label={`Detector reading for ${locale.name}`}
        style={{ boxShadow: `inset 3px 0 0 ${TONE_META[info.tone].color}, var(--bevel-shadow)` }}>
        <p className={eyebrow}>{titleCase(String(locale.level))}{locale.stateCode ? ` · ${locale.stateCode}` : ''} · {householdLabel(effHousehold, locale)}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-3">
          <h2 className="text-[22px] font-semibold leading-tight">{locale.name}</h2>
          <StatusChip info={info} size="lg" />
        </div>
        <p className="mt-2 max-w-[65ch] text-[13.5px] leading-[1.55] text-polis-muted">{info.description}</p>
        <dl className="mt-3 grid grid-cols-2 gap-2 min-[560px]:grid-cols-4">
          {[
            ['Minimal basket /mo', fmt$(info.minimalMonthly), `${fmt$(info.minimalMonthly * 12)}/yr`],
            ['Flourishing /mo', fmt$(info.flourishingMonthly), `${fmt$(info.flourishingMonthly * 12)}/yr`],
            [`Income at ${fmt$(info.hourly, 2)}/hr`, fmt$(info.incomeMonthly), '40 hrs/wk per adult, all adults working'],
            ['Gap to minimal', fmtSigned$(info.gapMinimal), `${fmtPct(info.gapPct)} of minimal cost`],
            ['Gap to flourishing', fmtSigned$(info.gapFlourishing), 'the flourishing deficit'],
            ['Hours to minimal', fmtHrs(info.hoursNeededMinimal), 'every week, at this wage'],
            ['Hours to flourishing', fmtHrs(info.hoursNeededFlourishing), 'every week, at this wage'],
            ['Living wage', `${fmt$(info.livingWageHourly, 2)}/hr`, `flourishing ${fmt$(info.flourishingWageHourly, 2)}/hr`],
          ].map(([k, v, sub]) => (
            <div key={k} className="min-w-0 rounded-xl border border-polis-border px-2.5 py-2">
              <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-polis-muted">{k}</dt>
              <dd className="truncate font-mono text-[16px] font-bold tabular-nums" title={v}>{v}</dd>
              <dd className="text-[11px] text-polis-muted">{sub}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-polis-muted">
          <span className="inline-flex items-center gap-1"><Clock size={13} aria-hidden /> A week has 168 hours; sleep, care, and a second job all bid for the same ones.</span>
          <span>∫gap over the series: <strong className="font-mono tabular-nums text-polis-rose">{fmt$(integralGapDollars(locale, effHousehold))}</strong></span>
          {locale.uncertaintyPct ? <span>Uncertainty ±{locale.uncertaintyPct}%</span> : null}
          {locale.dataQuality ? <span>Data quality: {locale.dataQuality}</span> : null}
        </p>
        {flags.length > 0 && (
          <div className="mt-3 rounded-xl border border-polis-gold/50 p-3">
            <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-polis-gold">
              <Scale size={14} aria-hidden /> Legal flags on this locale
            </p>
            <ul className="mt-1.5 flex flex-col gap-1.5 text-[12.5px] leading-[1.5] text-polis-muted">
              {flags.map((f) => <li key={f.key}><strong className="text-[color:var(--polis-text)]">{f.label}.</strong> {f.detail}</li>)}
            </ul>
          </div>
        )}
      </section>

      {/* wage basis table */}
      <section className={card} aria-label="Income at each wage basis">
        <h2 className={`${h2} flex items-center gap-2`}><Wallet size={17} aria-hidden className="text-polis-gold" /> Three wages, one basket</h2>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[340px] border-collapse text-[13px]">
            <caption className="sr-only">Full-time income, gap, and hours needed at minimum, tipped, and lowest-decile wages in {locale.name}</caption>
            <thead>
              <tr className="text-left text-[10.5px] font-bold uppercase tracking-[0.1em] text-polis-gold">
                {['Wage basis', 'Hourly', 'Income /mo', 'Gap /mo', 'Hrs to minimal', 'Status'].map((h) => (
                  <th key={h} scope="col" className="border-b border-polis-border px-2 py-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {basisRows.map((r) => {
                if (r.hourly == null)
                  return (
                    <tr key={r.key} className="text-polis-muted">
                      <th scope="row" className="border-b border-polis-border px-2 py-2 text-left font-semibold">{r.label}</th>
                      <td colSpan={5} className="border-b border-polis-border px-2 py-2">Not published for this locale — no number invented.</td>
                    </tr>
                  );
                const s = statusInfo(locale, effHousehold, r.hourly);
                return (
                  <tr key={r.key} className={basis === r.key ? 'font-semibold' : ''}>
                    <th scope="row" className="border-b border-polis-border px-2 py-2 text-left font-semibold">
                      {r.label}<span className="block text-[11px] font-normal text-polis-muted">{r.note}</span>
                    </th>
                    <td className="border-b border-polis-border px-2 py-2 font-mono tabular-nums">{fmt$(r.hourly, 2)}</td>
                    <td className="border-b border-polis-border px-2 py-2 font-mono tabular-nums">{fmt$(s.incomeMonthly)}</td>
                    <td className="border-b border-polis-border px-2 py-2 font-mono tabular-nums">{fmtSigned$(s.gapMinimal)}</td>
                    <td className="border-b border-polis-border px-2 py-2 font-mono tabular-nums">{fmtHrs(s.hoursNeededMinimal)}</td>
                    <td className="border-b border-polis-border px-2 py-2"><StatusChip info={s} size="sm" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 flex items-start gap-1.5 text-[12.5px] leading-[1.5] text-polis-muted">
          <Info size={14} aria-hidden className="mt-0.5 flex-none text-polis-gold" />
          Wage source: {sourceName(locale.wageSourceId)}. Income assumes 40 paid hours every week per adult (both adults in two-adult households) —
          no unpaid leave, no schedule cuts, no gaps between jobs. Real earnings at the floor
          are usually lower, which makes every gap here a floor, not a ceiling.
        </p>
      </section>

      {/* integral graph + compare overlay */}
      <section className={card} aria-label="Integral graph">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className={eyebrow}>Multi-linear integral · 2015–2026</p>
            <h2 className={`${h2} mt-0.5`}>Where the gap <em className="font-serif italic font-normal text-polis-rose">accumulates</em></h2>
          </div>
          <label className="block min-w-[180px] flex-1 text-[12px] font-semibold sm:max-w-[240px]">
            <span className="inline-flex items-center gap-1"><GitCompare size={13} aria-hidden /> Overlay a second locale</span>
            <select className={`${selectCls} mt-1`} value={compareId} aria-label="Locale to overlay"
              onChange={(e) => setCompareId(e.target.value)}>
              <option value="">No overlay</option>
              {locales.filter((l) => l.id !== locale.id).map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-2">
          <IntegralGraph locale={locale} household={effHousehold} compare={compare} />
        </div>
      </section>

      {/* sector table */}
      <section className={card} aria-label="Sector costs">
        <p className={eyebrow}>The basket, itemised</p>
        <h2 className={`${h2} mt-0.5 flex items-center gap-2`}>
          <Sparkles size={17} aria-hidden className="text-polis-teal" />
          Minimal vs flourishing in {locale.name}
        </h2>
        <div className="mt-2"><SectorTable locale={locale} household={effHousehold} /></div>
        <p className="mt-2 flex items-start gap-1.5 text-[12.5px] leading-[1.5] text-polis-muted">
          <AlertTriangle size={14} aria-hidden className="mt-0.5 flex-none text-polis-gold" />
          At the minimum wage this household is {fmtSigned$(atMin.gapMinimal)}/mo from minimal and{' '}
          {fmtSigned$(atMin.gapFlourishing)}/mo from flourishing. That is a measurement of the
          wage against the cost of living here — not, by itself, a claim that any employer broke the law.
        </p>
      </section>
    </div>
  );
}
export { LivingCostExplorer };
