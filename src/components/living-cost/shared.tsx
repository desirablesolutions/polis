/**
 * Living-Cost Observatory (POLIS v0.6.0) — shared normalizers + formatting.
 *
 * Data contract (parallel lane):
 *   ../../data/living-cost     SECTORS, HOUSEHOLDS, LIVING_COST_LOCALES,
 *                              LIVING_COST_SOURCES, getLivingCostByPath,
 *                              types SectorKey/HouseholdKey/CostStatus/LocaleCost
 *   ../../services/living-cost statusFor, integralGap, sectorShares,
 *                              STATUS_META, monthlyIncome, simulateDebt
 *
 * Every service return is validated; if a shape differs from the contract
 * the UI falls back to computing from the raw LocaleCost record, so a
 * detector reading is never blank or NaN.
 */
import {
  Baby, Briefcase, Bus, Coins, GraduationCap, HeartPulse, Home, Landmark,
  PiggyBank, Receipt, Shirt, ShoppingBasket, Smartphone, Sparkles, Wifi,
  Zap, type LucideIcon,
} from 'lucide-react';
import {
  HOUSEHOLDS, LIVING_COST_LOCALES, LIVING_COST_SOURCES, SECTORS,
  getLivingCostByPath,
  type CostStatus, type HouseholdKey, type LocaleCost, type SectorKey,
} from '../../data/living-cost';
import {
  STATUS_META, integralGap, monthlyIncome, sectorShares, simulateDebt,
  statusFor,
} from '../../services/living-cost';

export type { CostStatus, HouseholdKey, LocaleCost, SectorKey };
export { LIVING_COST_LOCALES, LIVING_COST_SOURCES };

/* ---------- tokens (match src/components/tokens.ts + bevel utilities) --- */
export const card =
  'bevel-card min-w-0 rounded-2xl border border-polis-border bg-polis-surface p-4';
export const chip =
  'bevel-chip inline-flex items-center gap-1.5 rounded-full border border-polis-border bg-polis-surface px-2.5 py-1 text-[11.5px] font-semibold leading-[1.4]';
export const btn =
  'bevel-btn inline-flex items-center gap-1.5 rounded-full border border-polis-border bg-polis-surface px-3 py-1.5 text-[12.5px] font-semibold transition hover:border-polis-rose/60 motion-reduce:transition-none';
export const eyebrow =
  'text-[10px] font-bold uppercase tracking-[0.18em] text-polis-gold';
export const h2 = 'text-[17px] font-semibold leading-tight tracking-[-0.01em]';
export const h3 = 'text-[14.5px] font-semibold leading-snug';
export const muted = 'text-polis-muted';
export const selectCls =
  'bevel-input min-w-0 w-full rounded-xl border border-polis-border bg-polis-surface px-3 py-2 text-[13px] font-medium text-[color:var(--polis-text)]';
export const inputCls = selectCls;

/* ---------- formatting --------------------------------------------------- */
export const fmt$ = (n: number | undefined | null, digits = 0): string =>
  n == null || !Number.isFinite(n)
    ? '—'
    : n.toLocaleString('en-US', {
        style: 'currency', currency: 'USD',
        minimumFractionDigits: digits, maximumFractionDigits: digits,
      });
export const fmtSigned$ = (n: number | undefined | null): string =>
  n == null || !Number.isFinite(n) ? '—' : `${n > 0 ? '+' : n < 0 ? '−' : ''}${fmt$(Math.abs(n))}`;
export const fmtPct = (n: number | undefined | null, digits = 0): string =>
  n == null || !Number.isFinite(n) ? '—' : `${n.toFixed(digits)}%`;
export const fmtHrs = (n: number | undefined | null): string =>
  n == null || !Number.isFinite(n) ? '—' : `${n.toFixed(1)} hrs/wk`;
export const titleCase = (k: string): string =>
  k.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/* ---------- sectors ------------------------------------------------------ */
export interface SectorMeta {
  key: SectorKey; label: string; description?: string; color: string; Icon: LucideIcon;
}
const SECTOR_PALETTE = [
  '#b31942', '#e8c476', '#7fe3c3', '#ff9db0', '#8fb8ff', '#c9a7ff',
  '#ffb37f', '#9be15d', '#6fd3e7', '#f2e38a', '#e78ac3', '#a3b8ff',
  '#ffd9de', '#7fd8be',
];
function sectorIcon(key: string): LucideIcon {
  const k = key.toLowerCase();
  if (/hous|rent|mortgage|shelter|home/.test(k)) return Home;
  if (/food|grocer|meal|nutrition/.test(k)) return ShoppingBasket;
  if (/health|medical|dental|mental|care(?!.*child)/.test(k)) return HeartPulse;
  if (/child|depend|family/.test(k)) return Baby;
  if (/transport|transit|car|fuel|travel/.test(k)) return Bus;
  if (/util|energy|electric|water|heat/.test(k)) return Zap;
  if (/communic|phone|internet|broadband|wifi/.test(k)) return Wifi;
  if (/educ|school|tuition|learn/.test(k)) return GraduationCap;
  if (/cloth|apparel/.test(k)) return Shirt;
  if (/tax/.test(k)) return Landmark;
  if (/debt|loan|interest/.test(k)) return Receipt;
  if (/saving|retire|emergency|buffer/.test(k)) return PiggyBank;
  if (/flourish|leisure|culture|joy|particip/.test(k)) return Sparkles;
  if (/personal|household|misc|other/.test(k)) return Smartphone;
  if (/work|job/.test(k)) return Briefcase;
  return Coins;
}
const SECTOR_BLURB: Record<string, string> = {
  housing: 'Rent or mortgage, insurance, and basic upkeep for a modest, safe dwelling.',
  food: 'Groceries for a nutritionally adequate diet cooked mostly at home.',
  healthcare: 'Premiums, out-of-pocket care, dental, vision, and mental-health care.',
  health: 'Premiums, out-of-pocket care, dental, vision, and mental-health care.',
  transportation: 'Getting to work, school, care, and groceries — vehicle or transit, whichever the locale realistically requires.',
  transport: 'Getting to work, school, care, and groceries — vehicle or transit, whichever the locale realistically requires.',
  childcare: 'Licensed care that makes full-time work possible.',
  utilities: 'Electricity, water, heating, cooling, and waste.',
  communication: 'Phone and broadband — now prerequisites for work, school, and benefits.',
  communications: 'Phone and broadband — now prerequisites for work, school, and benefits.',
  education: 'School costs, supplies, and continuing education.',
  clothing: 'Clothing and shoes adequate for work, school, and weather.',
  taxes: 'Payroll and income taxes owed at this income level.',
  tax: 'Payroll and income taxes owed at this income level.',
  debt: 'Minimum debt service carried into the month.',
  savings: 'A minimal emergency buffer so one shock is not a spiral.',
  personal: 'Household supplies, hygiene, and personal necessities.',
  miscellaneous: 'The small recurring costs no basket survives without.',
  other: 'The small recurring costs no basket survives without.',
  clothingpersonal: 'Clothing, shoes, hygiene, and personal necessities adequate for work, school, and weather.',
  flourishing: 'The uplift from bare survival to participation: rest, culture, giving, saving, joy.',
};

function rawSectorEntries(): { key: string; label?: string; description?: string; color?: string }[] {
  const raw: any = SECTORS as any;
  if (Array.isArray(raw))
    return raw.map((s: any) =>
      typeof s === 'string'
        ? { key: s }
        : { key: s.key ?? s.id ?? s.name, label: s.label ?? s.name, description: s.description ?? s.blurb, color: s.color });
  if (raw && typeof raw === 'object')
    return Object.entries(raw).map(([key, v]: [string, any]) =>
      typeof v === 'string'
        ? { key, label: v }
        : { key, label: v?.label ?? v?.name, description: v?.description ?? v?.blurb, color: v?.color });
  return [];
}

/** Sector metas, unioned with any sector keys actually present in the data. */
export function sectorMetas(locale?: LocaleCost, household?: HouseholdKey): SectorMeta[] {
  const entries = rawSectorEntries().filter((e) => e.key);
  const seen = new Set(entries.map((e) => e.key));
  const probe = locale ?? (LIVING_COST_LOCALES as LocaleCost[])[0];
  const hh = household ?? defaultHouseholdKey(probe);
  const present = probe?.households?.[hh]?.sectors ?? {};
  for (const key of Object.keys(present))
    if (!seen.has(key)) entries.push({ key });
  // Keep data-present sectors first in their data order when we have a locale.
  const ordered = locale
    ? [...entries].sort((a, b) => {
        const ka = Object.keys(present).indexOf(a.key);
        const kb = Object.keys(present).indexOf(b.key);
        return (ka < 0 ? 99 : ka) - (kb < 0 ? 99 : kb);
      })
    : entries;
  return ordered.map((e, i) => ({
    key: e.key as SectorKey,
    label: e.label ?? titleCase(e.key),
    description: e.description ?? SECTOR_BLURB[e.key.toLowerCase()],
    color: e.color ?? SECTOR_PALETTE[i % SECTOR_PALETTE.length],
    Icon: sectorIcon(e.key),
  }));
}

/* ---------- households --------------------------------------------------- */
export interface HouseholdMeta { key: HouseholdKey; label: string; description?: string; adults?: number; children?: number }
export function householdMetas(locale?: LocaleCost): HouseholdMeta[] {
  const raw: any = HOUSEHOLDS as any;
  let list: HouseholdMeta[] = [];
  if (Array.isArray(raw))
    list = raw.map((h: any) =>
      typeof h === 'string'
        ? { key: h as HouseholdKey, label: titleCase(h) }
        : { key: (h.key ?? h.id ?? h.name) as HouseholdKey, label: h.label ?? h.name ?? titleCase(h.key ?? h.id ?? ''), description: h.description ?? h.blurb, adults: h.adults, children: h.children });
  else if (raw && typeof raw === 'object')
    list = Object.entries(raw).map(([key, v]: [string, any]) => ({
      key: key as HouseholdKey,
      label: typeof v === 'string' ? v : v?.label ?? v?.name ?? titleCase(key),
      description: typeof v === 'object' ? v?.description ?? v?.blurb : undefined,
    }));
  const probe = locale ?? (LIVING_COST_LOCALES as LocaleCost[])[0];
  for (const key of Object.keys(probe?.households ?? {}))
    if (!list.some((h) => h.key === key))
      list.push({ key: key as HouseholdKey, label: titleCase(key) });
  return list.filter((h) => h.key);
}
export function defaultHouseholdKey(locale?: LocaleCost): HouseholdKey {
  const metas = householdMetas(locale);
  const pref = metas.find((h) =>
    /single|1[-_ ]?adult|one[-_ ]?adult|adult[-_ ]?alone/i.test(`${h.key} ${h.label}`));
  return (pref ?? metas[0])?.key as HouseholdKey;
}
export const adultsOf = (key: HouseholdKey, locale?: LocaleCost): number =>
  householdMetas(locale).find((h) => h.key === key)?.adults ?? 1;
export const householdLabel = (key: HouseholdKey, locale?: LocaleCost): string =>
  householdMetas(locale).find((h) => h.key === key)?.label ?? titleCase(String(key));

/* ---------- locales ------------------------------------------------------ */
export const allLocales = (): LocaleCost[] =>
  [...((LIVING_COST_LOCALES as LocaleCost[]) ?? [])].filter(Boolean);
export function defaultLocale(): LocaleCost | undefined {
  const ls = allLocales();
  return (
    ls.find((l) => /gwinnett/i.test(`${l.id} ${l.name} ${l.path}`)) ??
    ls.find((l) => /duluth/i.test(`${l.id} ${l.name} ${l.path}`)) ??
    ls.find((l) => /georgia|\bga\b/i.test(`${l.id} ${l.name} ${l.path} ${l.stateCode ?? ''}`)) ??
    ls[0]
  );
}
export function resolveLocale(opts: {
  locale?: LocaleCost; localeId?: string; path?: string;
}): LocaleCost | undefined {
  if (opts.locale) return opts.locale;
  const ls = allLocales();
  if (opts.localeId) {
    const hit = ls.find((l) => l.id === opts.localeId);
    if (hit) return hit;
  }
  if (opts.path) {
    try {
      const hit = getLivingCostByPath(opts.path) as LocaleCost | undefined;
      if (hit) return hit;
    } catch { /* fall through to local match */ }
    const norm = (p: string) => `/${p.replace(/^\/+|\/+$/g, '')}`;
    const hit = ls.find((l) => norm(l.path ?? '') === norm(opts.path!) || l.id === opts.path);
    if (hit) return hit;
  }
  return undefined;
}
export const localeHref = (l: LocaleCost): string =>
  l.path ? (l.path.startsWith('/') ? l.path : `/${l.path}`) : `/living-cost?locale=${encodeURIComponent(l.id)}`;

/* ---------- status ------------------------------------------------------- */
export type Tone = 'green' | 'yellow' | 'red';
export interface StatusInfo {
  status: CostStatus | string;
  tone: Tone;
  label: string;
  description?: string;
  minimalMonthly: number;
  flourishingMonthly: number;
  incomeMonthly: number;
  gapMinimal: number;      // cost − income; positive = shortfall
  gapFlourishing: number;
  gapPct: number;          // gapMinimal as % of minimal cost
  hoursNeededMinimal: number;
  hoursNeededFlourishing: number;
  livingWageHourly: number;          // hourly for minimal at 40 hrs/wk
  flourishingWageHourly: number;
  hourly: number;
}
export const TONE_META: Record<Tone, { label: string; color: string; bg: string; blurb: string }> = {
  green: {
    label: 'Flourishing (green)', color: '#2fbf8f', bg: 'rgba(47,191,143,0.14)',
    blurb: 'Full-time pay at the applicable floor covers necessities plus savings, modest leisure, debt service and contingency.',
  },
  yellow: {
    label: 'Surviving (yellow)', color: '#d9ae4e', bg: 'rgba(217,174,78,0.16)',
    blurb: 'Full-time pay covers the minimal basket but leaves no room for savings, leisure, debt service or shocks.',
  },
  red: {
    label: 'Underwater (red)', color: '#ff6b81', bg: 'rgba(255,107,129,0.14)',
    blurb: 'Full-time pay at the applicable floor does not cover the minimal basket; the gap must be closed by debt, assistance, extra hours/jobs, or going without.',
  },
};
export function toneOf(status: string | undefined, info?: { incomeMonthly: number; minimalMonthly: number; flourishingMonthly: number }): Tone {
  const s = String(status ?? '').toLowerCase();
  if (/green|flourish|sustain|secure|thriv/.test(s)) return 'green';
  if (/red|unten|deficit|below|crisis|shortfall/.test(s)) return 'red';
  if (/yellow|amber|strain|minimal|at[-_ ]?risk|surviv|tight/.test(s)) return 'yellow';
  if (info) {
    if (info.incomeMonthly >= info.flourishingMonthly) return 'green';
    if (info.incomeMonthly >= info.minimalMonthly) return 'yellow';
    return 'red';
  }
  return 'yellow';
}
function metaFor(status: string): { label?: string; description?: string } {
  const raw: any = STATUS_META as any;
  const m = raw?.[status] ?? raw?.[toneOf(status)];
  if (!m) return {};
  if (typeof m === 'string') return { label: m };
  return { label: m.label ?? m.name ?? m.title, description: m.description ?? m.blurb ?? m.meaning };
}
export const incomeAt = (hourly: number, hoursPerWeek = 40): number => {
  try {
    const v = (monthlyIncome as any)(hourly, hoursPerWeek);
    if (Number.isFinite(v) && v > 0 && Math.abs(v - (hourly * hoursPerWeek * 52) / 12) / v < 0.35) return v;
  } catch { /* local formula below */ }
  return (hourly * hoursPerWeek * 52) / 12;
};
export const sectorSum = (locale: LocaleCost, household: HouseholdKey): number =>
  Object.values(locale.households?.[household]?.sectors ?? {}).reduce(
    (a, b) => a + (Number.isFinite(b) ? b : 0), 0);

export function statusInfo(
  locale: LocaleCost,
  household?: HouseholdKey,
  hourly?: number,
): StatusInfo {
  const hh = household ?? defaultHouseholdKey(locale);
  const wage = hourly ?? locale.minWage;
  const minimalLocal = sectorSum(locale, hh);
  const flourishingLocal =
    locale.households?.[hh]?.flourishingMonthly ?? minimalLocal * 1.25;
  const adults = adultsOf(hh, locale);
  const incomeLocal = incomeAt(wage) * adults;
  let r: any;
  try { r = (statusFor as any)(locale, hh, wage); } catch { r = undefined; }
  const num = (v: any, fallback: number) => (Number.isFinite(v) ? v : fallback);
  const minimalMonthly = num(r?.minimalMonthly, minimalLocal);
  const flourishingMonthly = num(r?.flourishingMonthly, flourishingLocal);
  const incomeMonthly = num(r?.incomeMonthly, incomeLocal);
  // Service convention: gap = income − cost (negative = shortfall).
  // UI convention: gap = cost − income (positive = shortfall to close).
  const gapMinimal = Number.isFinite(r?.gapMinimal) ? -r.gapMinimal : minimalMonthly - incomeMonthly;
  const gapFlourishing = Number.isFinite(r?.gapFlourishing) ? -r.gapFlourishing : flourishingMonthly - incomeMonthly;
  const status = String(r?.status ?? '');
  const tone = toneOf(status, { incomeMonthly, minimalMonthly, flourishingMonthly });
  const meta = metaFor(status);
  const hrs = (cost: number) => (wage > 0 ? (cost * 12) / (adults * wage * 52) : Infinity); // per adult
  return {
    status: status || tone,
    tone,
    label: meta.label ?? TONE_META[tone].label,
    description: meta.description ?? TONE_META[tone].blurb,
    minimalMonthly, flourishingMonthly, incomeMonthly,
    gapMinimal, gapFlourishing,
    gapPct: minimalMonthly > 0 ? (gapMinimal / minimalMonthly) * 100 : 0,
    hoursNeededMinimal: num(r?.hoursNeededMinimal, hrs(minimalMonthly)),
    hoursNeededFlourishing: num(r?.hoursNeededFlourishing, hrs(flourishingMonthly)),
    livingWageHourly: num(r?.livingWageHourly, minimalMonthly > 0 ? (minimalMonthly * 12) / (adults * 40 * 52) : 0),
    flourishingWageHourly: flourishingMonthly > 0 ? (flourishingMonthly * 12) / (adults * 40 * 52) : 0,
    hourly: wage,
  };
}

/** Sector rows with shares — service first, local computation as fallback. */
export function sectorRows(locale: LocaleCost, household: HouseholdKey) {
  const metas = sectorMetas(locale, household);
  const sectors = locale.households?.[household]?.sectors ?? {};
  const total = sectorSum(locale, household) || 1;
  let shares: Record<string, number> = {};
  try {
    const raw: any = (sectorShares as any)(locale, household);
    if (Array.isArray(raw))
      for (const row of raw) {
        const k = row?.key ?? row?.sector ?? row?.id;
        const v = row?.share ?? row?.pct ?? row?.percent;
        if (k && Number.isFinite(v)) shares[k] = v > 1.5 ? v / 100 : v;
      }
    else if (raw && typeof raw === 'object')
      for (const [k, v] of Object.entries(raw))
        if (Number.isFinite(v as number)) shares[k] = (v as number) > 1.5 ? (v as number) / 100 : (v as number);
    const sum = Object.values(shares).reduce((a, b) => a + b, 0);
    if (sum < 0.5 || sum > 1.5) shares = {};
  } catch { shares = {}; }
  return metas
    .map((m) => {
      const monthly = Number.isFinite(sectors[m.key]) ? sectors[m.key] : 0;
      return { ...m, monthly, annual: monthly * 12, share: shares[m.key] ?? monthly / total };
    })
    .filter((r) => r.monthly > 0 || sectors[r.key] !== undefined)
    .sort((a, b) => b.monthly - a.monthly);
}

/** ∫(C−W) dt over the series (single-adult series), signed dollars. */
export function integralGapDollars(locale: LocaleCost, household?: HouseholdKey): number {
  void household; // series is the single-adult household by construction
  for (const args of [[locale]] as any[][]) {
    try {
      const raw: any = (integralGap as any)(...args);
      const v = typeof raw === 'number' ? raw : raw?.total ?? raw?.integral ?? raw?.value ?? raw?.dollars;
      if (Number.isFinite(v) && v >= 0) return v;
    } catch { /* try next signature, then local */ }
  }
  const s = [...(locale.series ?? [])].sort((a, b) => a.year - b.year);
  let total = 0;
  for (let i = 1; i < s.length; i++) {
    const g0 = s[i - 1].costMonthly - s[i - 1].wageMonthly;
    const g1 = s[i].costMonthly - s[i].wageMonthly;
    total += ((g0 + g1) / 2) * 12 * (s[i].year - s[i - 1].year);
  }
  return total;
}

/** Debt path D′ = max(G,0) + rD, monthly steps. Service first if sane. */
export function debtPath(gapMonthly: number, months = 60, annualRate = 0.22): number[] {
  const local = () => {
    const r = annualRate / 12;
    const out = [0];
    let d = 0;
    for (let m = 1; m <= months; m++) { d += Math.max(gapMonthly, 0) + r * d; out.push(d); }
    return out;
  };
  const validate = (raw: any): number[] | undefined => {
    const arr = Array.isArray(raw) ? raw : raw?.path ?? raw?.series ?? raw?.debt;
    if (!Array.isArray(arr) || arr.length < 2) return undefined;
    const nums = arr.map((x: any) =>
      typeof x === 'number' ? x : x?.debt ?? x?.balance ?? x?.value);
    if (nums.some((n: number) => !Number.isFinite(n) || n < 0)) return undefined;
    if (gapMonthly > 0 && nums[nums.length - 1] <= 0) return undefined;
    return nums;
  };
  try {
    // Service contract: simulateDebt({gapMonthly, rate: monthly, months})
    // returns the balance after each month (length = months, no leading 0).
    const hit = validate((simulateDebt as any)({ gapMonthly, rate: annualRate / 12, months }));
    if (hit) return [0, ...hit];
  } catch { /* local integration below */ }
  return local();
}

/* ---------- sources ------------------------------------------------------ */
export interface SourceMeta {
  id: string; name: string; publisher?: string; url?: string;
  year?: string | number; accessed?: string; notes?: string;
}
export function sourceMetas(): SourceMeta[] {
  const raw: any = LIVING_COST_SOURCES as any;
  const norm = (s: any, id?: string): SourceMeta => ({
    id: s?.id ?? id ?? s?.name ?? s?.title ?? 'source',
    name: s?.name ?? s?.title ?? s?.label ?? id ?? 'Source',
    publisher: s?.publisher ?? s?.org ?? s?.organization,
    url: s?.url ?? s?.href ?? s?.link,
    year: s?.year ?? s?.vintage,
    accessed: s?.accessed ?? s?.accessedAt ?? s?.retrieved,
    notes: s?.notes ?? s?.note ?? s?.description ?? s?.covers,
  });
  if (Array.isArray(raw)) return raw.map((s) => norm(s));
  if (raw && typeof raw === 'object')
    return Object.entries(raw).map(([id, s]: [string, any]) =>
      typeof s === 'string' ? { id, name: s } : norm(s, id));
  return [];
}
export const sourceName = (id?: string): string =>
  sourceMetas().find((s) => s.id === id)?.name ?? (id ? titleCase(id) : '—');

/* ---------- legal flags (descriptive, not legal advice) ------------------ */
export interface LegalFlag { key: string; label: string; detail: string }
export function legalFlags(locale: LocaleCost): LegalFlag[] {
  const flags: LegalFlag[] = [];
  if (locale.tippedWage != null && locale.tippedWage < locale.minWage)
    flags.push({
      key: 'tipped', label: 'Tipped sub-minimum',
      detail: `Tipped cash wage ${fmt$(locale.tippedWage, 2)}/hr sits below the ${fmt$(locale.minWage, 2)}/hr floor; tips are expected to close the difference, and the employer must top up if they do not.`,
    });
  if (locale.minWage <= 7.25)
    flags.push({
      key: 'federal-floor', label: 'At the federal floor',
      detail: `The applicable minimum (${fmt$(locale.minWage, 2)}/hr) is the federal floor, unchanged since 2009. Any higher local floor would have to come from state or local law.`,
    });
  if (locale.stateCode === 'GA')
    flags.push({
      key: 'ga-preemption', label: 'Local wage preempted (GA)',
      detail: 'Georgia Code § 34-4-3.1 bars local governments from adopting wage mandates above state/federal law (their own employees excepted), so this locale has no local minimum wage of its own — the lever is the statehouse.',
    });
  if (locale.lowestDecileWage != null && locale.lowestDecileWage < locale.minWage)
    flags.push({
      key: 'below-floor-decile', label: 'Lowest decile below floor',
      detail: `The lowest-decile wage (${fmt$(locale.lowestDecileWage, 2)}/hr) sits below the stated minimum — a signal of exemptions, tipped/sub-minimum categories, informal work, or non-compliance worth auditing.`,
    });
  return flags;
}
