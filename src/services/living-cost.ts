/**
 * POLIS v0.6.0 — Living-Cost Observatory: math lane.
 * Definitions and proofs: docs/LIVING_COST.md.
 *
 * Conventions
 * - Money is nominal USD/month unless stated. Baskets include taxes, so the
 *   comparison income is GROSS pay: income >= basket means gross pay covers
 *   necessities + the tax bill modeled inside the basket.
 * - All adults in a household work full-time at the same hourly wage
 *   (MIT "both working" convention for two-adult households). A one-earner
 *   two-adult household can be modeled by passing hourlyWage and reading
 *   gapMinimal against half the household income — see docs §2.
 * - hoursNeeded* are hours per week PER ADULT at the given wage.
 */
import {
  HOUSEHOLDS,
  SECTORS,
  type CostStatus,
  type HouseholdKey,
  type LocaleCost,
  type SectorKey,
} from '../data/living-cost';

export const STATUS_META: Record<
  CostStatus,
  { label: string; threshold: string; description: string }
> = {
  green: {
    label: 'Flourishing',
    threshold: 'income >= flourishingMonthly (minimal × 1.25)',
    description: 'Full-time pay at the applicable floor covers necessities plus savings, modest leisure, debt service and contingency.',
  },
  yellow: {
    label: 'Surviving',
    threshold: 'minimalMonthly <= income < flourishingMonthly',
    description: 'Full-time pay covers the minimal basket but leaves no room for savings, leisure, debt service or shocks.',
  },
  red: {
    label: 'Underwater',
    threshold: 'income < minimalMonthly',
    description: 'Full-time pay at the applicable floor does not cover the minimal basket; the gap must be closed by debt, assistance, extra hours/jobs, or going without.',
  },
};

/** Gross monthly income for one worker: hourly × hours/week × 52/12. */
export function monthlyIncome(hourly: number, hoursPerWeek = 40): number {
  return (hourly * hoursPerWeek * 52) / 12;
}

const adultsOf = (household: HouseholdKey) =>
  HOUSEHOLDS.find((h) => h.key === household)?.adults ?? 1;

export function minimalMonthly(locale: LocaleCost, household: HouseholdKey = 'single'): number {
  const sectors = locale.households[household].sectors;
  return SECTORS.reduce((acc, s) => acc + sectors[s.key], 0);
}

export interface StatusResult {
  status: CostStatus;
  minimalMonthly: number;
  flourishingMonthly: number;
  incomeMonthly: number;
  /** income − minimal (negative = shortfall). */
  gapMinimal: number;
  /** income − flourishing (negative = shortfall). */
  gapFlourishing: number;
  /** gapMinimal / minimalMonthly × 100. */
  gapPct: number;
  /** Hours/week per adult at the wage to reach the minimal basket. */
  hoursNeededMinimal: number;
  hoursNeededFlourishing: number;
  /** Hourly wage per adult (all adults working FT) that exactly covers minimal. */
  livingWageHourly: number;
}

export function statusFor(
  locale: LocaleCost,
  household: HouseholdKey = 'single',
  hourlyWage?: number,
): StatusResult {
  const wage = hourlyWage ?? locale.minWage;
  const adults = adultsOf(household);
  const minimal = minimalMonthly(locale, household);
  const flourishing = locale.households[household].flourishingMonthly;
  const income = monthlyIncome(wage) * adults;
  const status: CostStatus = income >= flourishing ? 'green' : income >= minimal ? 'yellow' : 'red';
  const hoursFor = (target: number) =>
    wage > 0 ? target / adults / wage / (52 / 12) : Number.POSITIVE_INFINITY;
  return {
    status,
    minimalMonthly: minimal,
    flourishingMonthly: flourishing,
    incomeMonthly: Math.round(income),
    gapMinimal: Math.round(income - minimal),
    gapFlourishing: Math.round(income - flourishing),
    gapPct: minimal > 0 ? ((income - minimal) / minimal) * 100 : 0,
    hoursNeededMinimal: hoursFor(minimal),
    hoursNeededFlourishing: hoursFor(flourishing),
    livingWageHourly: minimal / adults / ((40 * 52) / 12),
  };
}

/**
 * Integral gap ∫(C − W)dt over the locale series (single household),
 * trapezoid rule on annual points; monthly gap × 12 = annual dollars.
 * Returns per-interval cumulative totals aligned to series years
 * (cumulative[0] = 0 at the first year).
 */
export function integralGap(locale: LocaleCost): { years: number[]; cumulative: number[]; total: number } {
  const years = locale.series.map((p) => p.year);
  const cumulative: number[] = [0];
  for (let i = 1; i < locale.series.length; i++) {
    const prev = locale.series[i - 1];
    const curr = locale.series[i];
    const dt = curr.year - prev.year;
    const gapPrev = (prev.costMonthly - prev.wageMonthly) * 12;
    const gapCurr = (curr.costMonthly - curr.wageMonthly) * 12;
    cumulative.push(cumulative[i - 1] + ((gapPrev + gapCurr) / 2) * dt);
  }
  return { years, cumulative, total: cumulative[cumulative.length - 1] ?? 0 };
}

/** Sector shares of the minimal basket, descending. share is 0–1. */
export function sectorShares(
  locale: LocaleCost,
  household: HouseholdKey = 'single',
): { key: SectorKey; label: string; monthly: number; share: number }[] {
  const sectors = locale.households[household].sectors;
  const total = minimalMonthly(locale, household);
  return SECTORS.map((s) => ({
    key: s.key,
    label: s.label,
    monthly: sectors[s.key],
    share: total > 0 ? sectors[s.key] / total : 0,
  })).sort((a, b) => b.monthly - a.monthly);
}

/**
 * Debt dynamics D′ = max(G, 0) + r·D, discrete monthly steps.
 * gapMonthly G is the monthly shortfall (positive = underwater);
 * rate r is the MONTHLY interest rate (e.g. 0.02 ≈ 24% APR nominal).
 * Surplus months (G <= 0) do not pay debt down in this worst-case form —
 * see docs §6 for the signed variant and closed form.
 * Returns the debt balance after each month (length = months).
 */
export function simulateDebt(opts: { gapMonthly: number; rate: number; months: number }): number[] {
  const { gapMonthly, rate, months } = opts;
  const balances: number[] = [];
  let debt = 0;
  for (let m = 0; m < months; m++) {
    debt = debt + Math.max(gapMonthly, 0) + rate * debt;
    balances.push(debt);
  }
  return balances;
}

/** Closed form of simulateDebt: D_n = G·((1+r)^n − 1)/r for G>0, r≠0. */
export function debtClosedForm(opts: { gapMonthly: number; rate: number; months: number }): number {
  const { gapMonthly, rate, months } = opts;
  const g = Math.max(gapMonthly, 0);
  if (g === 0) return 0;
  if (rate === 0) return g * months;
  return (g * (Math.pow(1 + rate, months) - 1)) / rate;
}

/**
 * Gap growth: dG/dt ≈ (cost growth − wage growth) on the series endpoints,
 * in $/month per year (single household). Positive = gap widening.
 */
export function gapDerivative(locale: LocaleCost): number {
  const s = locale.series;
  if (s.length < 2) return 0;
  const first = s[0];
  const last = s[s.length - 1];
  const gapFirst = first.costMonthly - first.wageMonthly;
  const gapLast = last.costMonthly - last.wageMonthly;
  return (gapLast - gapFirst) / (last.year - first.year);
}
