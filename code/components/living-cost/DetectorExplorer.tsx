import { useMemo, useState } from 'react';
import { Gavel, Radar, Search } from 'lucide-react';
import LocaleCostCard from './LocaleCostCard';
import {
  TONE_META, allLocales, card, chip, defaultHouseholdKey, defaultLocale,
  eyebrow, fmt$, h2, householdMetas, integralGapDollars, selectCls, statusInfo,
  titleCase, type HouseholdKey, type Tone,
} from './shared';

/**
 * DetectorExplorer — Flourishing-Deficit / Untenability Detector.
 * Every locale ranked by gap; filters for status, level, and state.
 */
export default function DetectorExplorer() {
  const locales = allLocales();
  const [household, setHousehold] = useState<HouseholdKey>(() => defaultHouseholdKey(defaultLocale()));
  const [tone, setTone] = useState<Tone | 'all'>('all');
  const [level, setLevel] = useState('all');
  const [state, setState] = useState('all');
  const [q, setQ] = useState('');
  const [rankBy, setRankBy] = useState<'gap' | 'flourishing' | 'integral' | 'hours'>('gap');

  const levels = [...new Set(locales.map((l) => String(l.level)))];
  const states = [...new Set(locales.map((l) => l.stateCode).filter(Boolean))] as string[];

  const ranked = useMemo(() => {
    const rows = locales.map((l) => ({
      locale: l, info: statusInfo(l, household), integral: integralGapDollars(l, household),
    }));
    const key = (r: (typeof rows)[number]) =>
      rankBy === 'gap' ? r.info.gapMinimal
      : rankBy === 'flourishing' ? r.info.gapFlourishing
      : rankBy === 'integral' ? r.integral
      : r.info.hoursNeededMinimal;
    return rows
      .filter((r) =>
        (tone === 'all' || r.info.tone === tone) &&
        (level === 'all' || String(r.locale.level) === level) &&
        (state === 'all' || r.locale.stateCode === state) &&
        r.locale.name.toLowerCase().includes(q.trim().toLowerCase()))
      .sort((a, b) => key(b) - key(a));
  }, [locales, household, tone, level, state, q, rankBy]);

  const worst = ranked[0];

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section className={card} aria-label="Detector filters">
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
          <button type="button" aria-pressed={tone === 'all'} onClick={() => setTone('all')}
            className={`${chip} ${tone === 'all' ? 'border-polis-rose text-polis-rose' : 'text-polis-muted'}`}>All statuses</button>
          {(Object.keys(TONE_META) as Tone[]).map((t) => (
            <button key={t} type="button" aria-pressed={tone === t} onClick={() => setTone(t)}
              className={`${chip} ${tone === t ? 'border-polis-rose text-polis-rose' : 'text-polis-muted'}`}>
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: TONE_META[t].color }} />
              {TONE_META[t].label}
            </button>
          ))}
        </div>
        <div className="mt-3 grid gap-2 min-[520px]:grid-cols-4">
          <label className="block min-w-0 text-[12px] font-semibold">
            Level
            <select className={`${selectCls} mt-1`} value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Filter by level">
              <option value="all">All levels</option>
              {levels.map((lv) => <option key={lv} value={lv}>{titleCase(lv)}</option>)}
            </select>
          </label>
          <label className="block min-w-0 text-[12px] font-semibold">
            State
            <select className={`${selectCls} mt-1`} value={state} onChange={(e) => setState(e.target.value)} aria-label="Filter by state">
              <option value="all">All states</option>
              {states.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="block min-w-0 text-[12px] font-semibold">
            Rank by
            <select className={`${selectCls} mt-1`} value={rankBy}
              onChange={(e) => setRankBy(e.target.value as typeof rankBy)} aria-label="Rank detector by">
              <option value="gap">Gap to minimal $/mo</option>
              <option value="flourishing">Flourishing deficit $/mo</option>
              <option value="integral">∫gap accumulated</option>
              <option value="hours">Hours/week needed</option>
            </select>
          </label>
          <label className="block min-w-0 text-[12px] font-semibold">
            Search
            <span className="relative mt-1 block">
              <Search size={14} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-polis-muted" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)}
                placeholder="Locale name…" aria-label="Search locales"
                className={`${selectCls} pl-9`} />
            </span>
          </label>
        </div>
        <p className="mt-2 text-[12.5px] text-polis-muted" aria-live="polite">
          {ranked.length} of {locales.length} locales shown.
          {worst ? <> Deepest reading: <strong className="text-[color:var(--polis-text)]">{worst.locale.name}</strong> at {fmt$(worst.info.gapMinimal)}/mo below minimal, {fmt$(worst.info.gapFlourishing)}/mo below flourishing.</> : null}
        </p>
      </section>

      <div className="grid gap-3 lg:grid-cols-2">
        {ranked.map((r, i) => (
          <LocaleCostCard key={r.locale.id} locale={r.locale} household={household} rank={i + 1} />
        ))}
      </div>
      {ranked.length === 0 && (
        <section className={card}><p className="text-[13.5px]">No locales match these filters — loosen one and the detector will read again.</p></section>
      )}

      <section className={card} aria-label="Legal flags explained">
        <p className={eyebrow}>Legal flags, explained</p>
        <h2 className={`${h2} mt-0.5 flex items-center gap-2`}>
          <Gavel size={17} aria-hidden className="text-polis-gold" />
          Below living cost is not, by itself, illegal
        </h2>
        <div className="mt-2 flex flex-col gap-2.5 text-[13px] leading-[1.55] text-polis-muted">
          <p>
            This detector measures a <strong className="text-[color:var(--polis-text)]">gap between a wage and a cost of living</strong>.
            Paying the legal minimum in a place where that minimum does not cover rent, food, and care
            is generally lawful — the shortfall is real, and it is also, in most places, permitted.
            The detector's claim is arithmetic and moral, not a charge sheet. Where the law itself
            creates sub-floors, though, the flags on each card name them:
          </p>
          <p>
            <strong className="text-[color:var(--polis-text)]">Sub-minimum categories.</strong> Federal and many state laws allow
            lower cash wages for some workers — tipped employees, some youth and training wages, and
            certain workers with disabilities under special certificates. A locale can be fully
            compliant and still pay below its own headline floor.
          </p>
          <p>
            <strong className="text-[color:var(--polis-text)]">Tipped wage.</strong> Where a tipped cash wage applies, tips are
            expected to bridge to the full minimum and the employer must top up any shortfall —
            a duty that depends on record-keeping and enforcement, and that vanishes in slow weeks
            unless someone checks. The observatory prices the cash wage honestly and labels it.
          </p>
          <p>
            <strong className="text-[color:var(--polis-text)]">Preemption.</strong> In a number of states, state law bars cities
            and counties from setting a higher local minimum wage or mandating benefits — so a
            locality whose costs demand a higher floor may be legally forbidden from enacting one.
            Georgia is the local example: Code § 34-4-3.1 preempts local wage mandates, so Duluth, Gwinnett, and Atlanta have no local floor to raise. When a red reading sits under preemption, the lever is at the statehouse, not city hall.
          </p>
          <p>
            <strong className="text-[color:var(--polis-text)]">What would be illegal</strong> is paying below the applicable
            floor for the worker's category, failing the tipped top-up, or misclassifying employees
            to dodge the floor entirely. If the lowest-decile wage in a locale sits below its stated
            minimum, that is a signal worth auditing — exemptions, informal work, or non-compliance —
            not proof of any one employer's violation. This page is information, not legal advice.
          </p>
        </div>
      </section>

      <section className={card} aria-label="How to read the detector">
        <p className={eyebrow}>Reading the instrument</p>
        <h2 className={`${h2} mt-0.5 flex items-center gap-2`}>
          <Radar size={17} aria-hidden className="text-polis-rose" /> Untenable, precisely
        </h2>
        <p className="mt-2 text-[13px] leading-[1.55] text-polis-muted">
          A locale reads <strong style={{ color: TONE_META.red.color }}>red</strong> when full-time work at the
          minimum wage cannot cover the minimal basket — the arrangement is untenable without debt,
          transfers, extra jobs, or going without, however legal it is. <strong style={{ color: TONE_META.yellow.color }}>Yellow</strong> survives
          with no slack: one car repair or clinic bill converts it to red. <strong style={{ color: TONE_META.green.color }}>Green</strong> reaches
          flourishing — rest, saving, participation — on one full-time wage. The flourishing deficit
          (flourishing cost minus income) is reported even in green locales' neighbours, because
          survival was never the whole question. <a className="font-semibold text-polis-rose hover:underline" href="/living-cost/equations">See the equations →</a>
        </p>
      </section>
    </div>
  );
}
export { DetectorExplorer };
