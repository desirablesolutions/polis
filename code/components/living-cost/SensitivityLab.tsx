import { useMemo, useState } from 'react';
import {
  Bus, HeartPulse, Home, RotateCcw, TrendingUp,
} from 'lucide-react';
import StatusChip from './StatusChip';
import {
  TONE_META, allLocales, btn, debtPath, defaultHouseholdKey, defaultLocale,
  fmt$, fmtHrs, fmtPct, fmtSigned$, householdMetas, incomeAt, resolveLocale,
  sectorRows, selectCls, statusInfo, adultsOf,
  type HouseholdKey, type LocaleCost, type StatusInfo,
} from './shared';

/**
 * SensitivityLab — live what-if over the detector equations.
 * Sliders: wage, rent multiplier, hours/week, household (+ debt interest).
 * Scenario buttons apply policy-shaped shocks and report gap closure.
 * Debt curve integrates D′ = max(G, 0) + rD monthly over 5 years.
 */
export default function SensitivityLab({
  locale: localeProp, localeId,
}: {
  locale?: LocaleCost;
  localeId?: string;
}) {
  const locales = allLocales();
  const initial = resolveLocale({ locale: localeProp, localeId }) ?? defaultLocale() ?? locales[0];
  const [locId, setLocId] = useState(initial?.id ?? '');
  const locale = locales.find((l) => l.id === locId) ?? initial;
  const [household, setHousehold] = useState<HouseholdKey>(() => defaultHouseholdKey(initial));
  const base = useMemo(
    () => (locale ? statusInfo(locale, household) : undefined),
    [locale, household],
  );
  const [wage, setWage] = useState<number | null>(null);
  const [rentMult, setRentMult] = useState(1);
  const [hours, setHours] = useState(40);
  const [rate, setRate] = useState(22);
  const [sectorMult, setSectorMult] = useState<Record<string, number>>({});
  const [scenario, setScenario] = useState<string | null>(null);

  if (!locale || !base)
    return <p className="text-[13px] text-polis-muted">No living-cost locales published yet — the lab needs one sourced locale to run.</p>;

  const rows = sectorRows(locale, household);
  const housingKey = rows.find((r) => /hous|rent|shelter/.test(String(r.key).toLowerCase()))?.key;
  const transportKey = rows.find((r) => /transport|transit/.test(String(r.key).toLowerCase()))?.key;
  const healthKey = rows.find((r) => /health|medical/.test(String(r.key).toLowerCase()))?.key;
  const effWage = wage ?? locale.minWage;

  const adjustedMinimal = rows.reduce((sum, r) => {
    let m = sectorMult[String(r.key)] ?? 1;
    if (r.key === housingKey) m *= rentMult;
    return sum + r.monthly * m;
  }, 0);
  const scale = base.minimalMonthly > 0 ? adjustedMinimal / base.minimalMonthly : 1;
  const flourishing = base.flourishingMonthly * scale;
  const adults = adultsOf(household, locale);
  const income = incomeAt(effWage, hours) * adults; // all adults working (MIT convention)
  const gap = adjustedMinimal - income;
  const gapF = flourishing - income;
  const tone = income >= flourishing ? 'green' : income >= adjustedMinimal ? 'yellow' : 'red';
  const info: StatusInfo = {
    ...base, tone, label: TONE_META[tone].label, description: TONE_META[tone].blurb,
    minimalMonthly: adjustedMinimal, flourishingMonthly: flourishing,
    incomeMonthly: income, gapMinimal: gap, gapFlourishing: gapF,
    gapPct: adjustedMinimal ? (gap / adjustedMinimal) * 100 : 0,
    hoursNeededMinimal: effWage > 0 ? (adjustedMinimal * 12) / (adults * effWage * 52) : Infinity,
    hoursNeededFlourishing: effWage > 0 ? (flourishing * 12) / (adults * effWage * 52) : Infinity,
    hourly: effWage,
  };
  const closure = base.gapMinimal > 0
    ? Math.min(((base.gapMinimal - gap) / base.gapMinimal) * 100, 999)
    : gap <= 0 ? 100 : 0;
  const debt = debtPath(gap, 60, rate / 100);
  const debtBase = debtPath(base.gapMinimal, 60, rate / 100);
  const dMax = Math.max(...debt, ...debtBase, 1);
  const DW = 640, DH = 190, DL = 52, DR = 10, DT = 12, DB = 26;
  const dx = (m: number) => DL + (m / 60) * (DW - DL - DR);
  const dy = (v: number) => DT + (1 - v / dMax) * (DH - DT - DB);
  const dPath = (arr: number[]) =>
    arr.map((v, m) => `${m ? 'L' : 'M'}${dx(m).toFixed(1)},${dy(v).toFixed(1)}`).join(' ');

  const reset = () => {
    setWage(null); setRentMult(1); setHours(40); setSectorMult({}); setScenario(null);
  };
  const scenarios = [
    {
      key: 'living-wage', label: `Raise wage to living (${fmt$(base.livingWageHourly, 2)}/hr)`, Icon: TrendingUp,
      apply: () => { reset(); setWage(Math.ceil(base.livingWageHourly * 100) / 100); setScenario('living-wage'); },
    },
    {
      key: 'housing', label: 'Housing −20%', Icon: Home,
      apply: () => { reset(); setRentMult(0.8); setScenario('housing'); },
    },
    {
      key: 'transit', label: 'Real transit (transport −50%)', Icon: Bus,
      apply: () => { reset(); if (transportKey) setSectorMult({ [String(transportKey)]: 0.5 }); setScenario('transit'); },
    },
    {
      key: 'healthcare', label: 'Coverage (healthcare −40%)', Icon: HeartPulse,
      apply: () => { reset(); if (healthKey) setSectorMult({ [String(healthKey)]: 0.6 }); setScenario('healthcare'); },
    },
  ];

  const slider = (
    label: string, value: string, min: number, max: number, step: number,
    v: number, onChange: (n: number) => void,
  ) => (
    <label className="block min-w-0 text-[12.5px] font-semibold">
      <span className="flex items-baseline justify-between gap-2">
        <span>{label}</span>
        <span className="font-mono tabular-nums text-polis-gold">{value}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={v}
        onChange={(e) => { onChange(+e.target.value); setScenario(null); }}
        aria-label={label} className="w-full accent-[var(--polis-rose)]" />
    </label>
  );

  return (
    <div className="min-w-0">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block min-w-0 text-[12.5px] font-semibold">
          Locale
          <select className={`${selectCls} mt-1`} value={locale.id}
            onChange={(e) => { setLocId(e.target.value); reset(); }} aria-label="Locale for sensitivity lab">
            {locales.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </label>
        <label className="block min-w-0 text-[12.5px] font-semibold">
          Household
          <select className={`${selectCls} mt-1`} value={String(household)}
            onChange={(e) => { setHousehold(e.target.value as HouseholdKey); reset(); }} aria-label="Household for sensitivity lab">
            {householdMetas(locale).map((h) => <option key={String(h.key)} value={String(h.key)}>{h.label}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Policy scenarios">
        {scenarios.map(({ key, label, Icon, apply }) => (
          <button key={key} type="button" onClick={apply} aria-pressed={scenario === key}
            className={`${btn} ${scenario === key ? 'border-polis-gold text-polis-gold' : ''}`}>
            <Icon size={14} aria-hidden /> {label}
          </button>
        ))}
        <button type="button" onClick={reset} className={btn}>
          <RotateCcw size={14} aria-hidden /> Reset to today
        </button>
      </div>

      <div className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2">
        {slider('Hourly wage', `${fmt$(effWage, 2)}/hr`, 2, Math.max(40, Math.ceil(base.flourishingWageHourly * 1.4)), 0.25, effWage, setWage)}
        {slider('Rent / housing multiplier', `×${rentMult.toFixed(2)}`, 0.4, 1.6, 0.01, rentMult, setRentMult)}
        {slider('Hours per week (per adult)', `${hours} hrs`, 10, 70, 1, hours, setHours)}
        {slider('Debt interest (APR)', `${rate}%`, 0, 36, 0.5, rate, setRate)}
      </div>

      <div className="bevel-inset mt-4 rounded-xl border border-polis-border bg-polis-surface p-3" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusChip info={info} />
          <p className="text-[12.5px] text-polis-muted">
            Gap closure vs today:{' '}
            <strong className="font-mono tabular-nums" style={{ color: closure >= 100 ? TONE_META.green.color : closure > 0 ? TONE_META.yellow.color : TONE_META.red.color }}>
              {fmtPct(closure)}
            </strong>
            {scenario ? ` · scenario: ${scenarios.find((s) => s.key === scenario)?.label}` : ''}
          </p>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-2 min-[520px]:grid-cols-4">
          {[
            ['Minimal C /mo', fmt$(adjustedMinimal)],
            ['Flourishing /mo', fmt$(flourishing)],
            ['Income W /mo', fmt$(income)],
            ['Gap G /mo', fmtSigned$(gap)],
            ['Gap to flourishing', fmtSigned$(gapF)],
            ['Hours to minimal', fmtHrs(info.hoursNeededMinimal)],
            ['Hours to flourishing', fmtHrs(info.hoursNeededFlourishing)],
            ['Debt after 5 yrs', fmt$(debt[debt.length - 1])],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0 rounded-xl border border-polis-border px-2 py-1.5">
              <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-polis-muted">{k}</dt>
              <dd className="truncate font-mono text-[13.5px] font-bold tabular-nums" title={v}>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-[12.5px] text-polis-muted">
          Baseline today: gap {fmtSigned$(base.gapMinimal)}/mo at {fmt$(locale.minWage, 2)}/hr, 40 hrs/wk per adult ({adults} adult{adults > 1 ? 's' : ''} working) —
          five years of financing that gap at {rate}% APR reaches{' '}
          <strong className="font-mono tabular-nums">{fmt$(debtBase[debtBase.length - 1])}</strong> of debt.
          {gap <= 0
            ? ' Under the current settings the gap is closed: D′ = 0 and no new debt accrues.'
            : ' While G > 0, debt compounds: D′ = max(G, 0) + rD.'}
        </p>
      </div>

      <svg viewBox={`0 0 ${DW} ${DH}`} className="mt-3 h-auto w-full" role="img"
        aria-label={`Debt accumulation over five years. Current settings reach ${fmt$(debt[debt.length - 1])}; today's baseline reaches ${fmt$(debtBase[debtBase.length - 1])}.`}>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={DL} x2={DW - DR} y1={dy(dMax * f)} y2={dy(dMax * f)} stroke="var(--polis-border)" />
            <text x={DL - 6} y={dy(dMax * f) + 4} textAnchor="end" fontSize={11} fill="var(--polis-muted)" fontFamily="var(--font-mono)">
              {dMax * f >= 1000 ? `$${((dMax * f) / 1000).toFixed(0)}k` : `$${Math.round(dMax * f)}`}
            </text>
          </g>
        ))}
        <path d={dPath(debtBase)} fill="none" stroke="var(--polis-muted)" strokeWidth={2} strokeDasharray="6 4" />
        <path d={dPath(debt)} fill="none" stroke={TONE_META[tone].color} strokeWidth={2.8} strokeLinejoin="round" />
        {[0, 12, 24, 36, 48, 60].map((m) => (
          <text key={m} x={dx(m)} y={DH - 8} textAnchor="middle" fontSize={11} fill="var(--polis-muted)" fontFamily="var(--font-mono)">
            {m === 0 ? 'now' : `${m / 12}yr`}
          </text>
        ))}
        <text x={DW - DR - 4} y={DT + 4} textAnchor="end" fontSize={12} fontWeight={700} fill={TONE_META[tone].color}>
          D(t) current settings
        </text>
        <text x={DW - DR - 4} y={DT + 20} textAnchor="end" fontSize={11.5} fill="var(--polis-muted)">┄ D(t) today</text>
      </svg>
      <p className="text-[12px] leading-[1.5] text-polis-muted">
        Sensitivity, not prophecy: one lever moves at a time, prices and behaviour hold still,
        and transfers, household pooling, and informal income are outside the model.
        The point is the shape — small monthly gaps, financed, become large stocks of debt.
      </p>
    </div>
  );
}
export { SensitivityLab };
