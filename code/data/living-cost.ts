/**
 * POLIS v0.6.0 — Living-Cost Observatory: data lane.
 *
 * HONESTY CONTRACT
 * - `dataQuality: 'sourced'` locales (Georgia, Gwinnett County) reproduce the
 *   MIT Living Wage Calculator expense tables updated 2026-02-15 (costs in
 *   Dec-2025 dollars), re-bucketed into the ten POLIS sectors. Totals are
 *   preserved exactly; only the housing/utilities and civic+other splits are
 *   modeled (see docs/LIVING_COST.md §3).
 * - Every other locale is `dataQuality: 'modeled'`: the Georgia sourced
 *   basket scaled by BEA Regional Price Parities (2024) and a documented
 *   metro/city premium factor. Modeled values are estimates with the stated
 *   `uncertaintyPct`; their last digits are not significant. We deliberately
 *   do NOT republish MIT values for >10 locations (MIT asks bulk users to
 *   license); the modeled cross-check error vs published state living wages
 *   is documented in docs/LIVING_COST.md §4.
 * - Minimum wages are the applicable statutory floor in late 2026 (DOL state
 *   table, revised 2026-11-05; city ordinances where seeded). Tipped cash
 *   wages are included only where sourced; absence means "not seeded", not 0.
 * - `series` 2015–2026 is modeled for every locale: cost back-cast with
 *   BLS CPI-U annual averages, wage from Jan-1 statutory history (2026 =
 *   current applicable floor). See docs §5.
 */

export type SectorKey =
  | 'housing'
  | 'food'
  | 'transportation'
  | 'healthcare'
  | 'utilities'
  | 'childcare'
  | 'taxes'
  | 'communications'
  | 'clothingPersonal'
  | 'education';

export type HouseholdKey = 'single' | 'singleChild' | 'twoAdults' | 'twoAdultsTwoChildren';

export type CostStatus = 'green' | 'yellow' | 'red';

export const SECTORS: { key: SectorKey; label: string; icon: string }[] = [
  { key: 'housing', label: 'Housing', icon: 'home' },
  { key: 'food', label: 'Food', icon: 'shopping-basket' },
  { key: 'transportation', label: 'Transportation', icon: 'car' },
  { key: 'healthcare', label: 'Healthcare', icon: 'heart-pulse' },
  { key: 'utilities', label: 'Utilities', icon: 'zap' },
  { key: 'childcare', label: 'Childcare', icon: 'baby' },
  { key: 'taxes', label: 'Taxes', icon: 'landmark' },
  { key: 'communications', label: 'Communications', icon: 'smartphone' },
  { key: 'clothingPersonal', label: 'Clothing & personal', icon: 'shirt' },
  { key: 'education', label: 'Education & civic', icon: 'graduation-cap' },
];

export const HOUSEHOLDS: { key: HouseholdKey; label: string; adults: number; children: number }[] = [
  { key: 'single', label: 'Single adult', adults: 1, children: 0 },
  { key: 'singleChild', label: 'Single adult, 1 child', adults: 1, children: 1 },
  { key: 'twoAdults', label: 'Two adults, both working', adults: 2, children: 0 },
  { key: 'twoAdultsTwoChildren', label: 'Two adults, 2 children, both working', adults: 2, children: 2 },
];

export const LIVING_COST_SOURCES: { id: string; name: string; year: number; url: string; note: string }[] = [
  {
    id: 'mit-gwinnett-2026',
    name: 'MIT Living Wage Calculator — Gwinnett County, Georgia',
    year: 2026,
    url: 'https://livingwage.mit.edu/counties/13135',
    note: 'Updated 2026-02-15; costs in Dec-2025 dollars. Single-adult living wage $27.32/hr ($56,821/yr before tax); expense table reproduced for Gwinnett.',
  },
  {
    id: 'mit-georgia-2026',
    name: 'MIT Living Wage Calculator — Georgia',
    year: 2026,
    url: 'https://livingwage.mit.edu/states/13',
    note: 'Updated 2026-02-15. Single-adult living wage $24.21/hr ($50,351/yr); expense table is the sourced template scaled for modeled locales.',
  },
  {
    id: 'mit-methodology-2026',
    name: 'MIT Living Wage Calculator — Methodology',
    year: 2026,
    url: 'https://livingwage.mit.edu/pages/methodology',
    note: 'Eight basic needs + taxes, 2,080 hrs/yr, no public/private assistance, no savings/debt/leisure. MIT does not publish a national estimate; bulk use >10 locations requires a license, hence modeled non-Georgia locales.',
  },
  {
    id: 'dol-state-min-2026',
    name: 'U.S. Department of Labor, Wage & Hour Division — State Minimum Wage Laws',
    year: 2026,
    url: 'https://www.dol.gov/agencies/whd/minimum-wage/state',
    note: 'Applicable state floors in late 2026 (e.g. GA $5.15 state / $7.25 federal for FLSA-covered work, WA $17.13, CA $16.90, DC $18.40 from 2026-07-01, FL $15.00 from 2026-09-30, OR $15.55 standard / $16.80 Portland metro from 2026-07-01).',
  },
  {
    id: 'dol-consolidated-2026',
    name: 'U.S. Department of Labor — Consolidated Minimum Wage Table',
    year: 2026,
    url: 'https://www.dol.gov/agencies/whd/mw-consolidated',
    note: 'Effective 2026-09-30, revised 2026-11-05. Cross-check for state floors; notes local ordinances may be higher.',
  },
  {
    id: 'dol-tipped-2026',
    name: 'U.S. Department of Labor — Minimum Wages for Tipped Employees (via DOL table revised 2026-11-05)',
    year: 2026,
    url: 'https://tippoolcalculators.com/tipped-minimum-wage/',
    note: 'Federal tipped cash wage $2.13 with tip credit ≤$5.12 to reach $7.25; CA/OR/WA/MN allow no tip credit (full minimum before tips). Cash wage + tips must reach the full minimum or the employer makes up the difference.',
  },
  {
    id: 'bea-rpp-2024',
    name: 'U.S. Bureau of Economic Analysis — Regional Price Parities by state, 2024',
    year: 2024,
    url: 'https://bea.gov/news/2026/real-personal-consumption-expenditures-state-and-real-personal-income-state-2024',
    note: 'Released 2026-02-19. All-items RPP (US=100): CA 110.7, DC 109.9, NY 107.9, WA 107.0, GA 96.3, TN 91.9 (full seeded-state table in docs). Modeled locales scale the Georgia basket by RPP/96.3.',
  },
  {
    id: 'bls-cpi-u',
    name: 'U.S. Bureau of Labor Statistics — CPI-U annual averages',
    year: 2025,
    url: 'https://www.bls.gov/pir/spm/spm_chart_2025data.htm',
    note: 'CPI-U (1982–84=100): 2015 237.017 … 2025 321.943; 2026 partial-year ≈333.1 modeled. Used only to back-cast the 2015–2026 cost series.',
  },
  {
    id: 'bls-oews-2025',
    name: 'U.S. Bureau of Labor Statistics — Occupational Employment & Wage Statistics, May 2025',
    year: 2025,
    url: 'http://www.bls.gov/oes/tables.htm',
    note: 'All-occupations 10th-percentile wage: US $31,200/yr ($15.00/hr), Georgia $27,930/yr ($13.43/hr). Seeded as lowestDecileWage for US/GA/Gwinnett/Duluth only.',
  },
  {
    id: 'census-acs-2024',
    name: 'U.S. Census Bureau QuickFacts (ACS 2020–2024) — Duluth city & Gwinnett County',
    year: 2024,
    url: 'https://www.census.gov/quickfacts/fact/table/duluthcitygeorgia,gwinnettcountygeorgia/RHI425224',
    note: 'Median gross rent Duluth $1,828 vs Gwinnett $1,810 (+1.0%); median household income $95,331 vs $87,890. Duluth basket = Gwinnett basket with housing+utilities ×1.01.',
  },
  {
    id: 'hud-fmr-fy2026',
    name: 'U.S. HUD — FY2026 Fair Market Rents, Atlanta-Sandy Springs-Roswell HUD Metro FMR Area',
    year: 2026,
    url: 'https://www.huduser.gov/portal/datasets/fmr/fmrs/FY2026_code/2026summary.odn?cbsasub=METRO12060M12060&year=2026&fmrtype=Final&dallas_sa_override=TRUE&selection_type=hmfa',
    note: '40th-percentile gross rent incl. utilities: studio $1,585, 1BR $1,660, 2BR $1,820 (FY2027: $1,554/$1,619/$1,762). Cross-check: MIT Gwinnett single housing $20,823/yr = $1,735/mo, between 1BR FMR and ACS median gross rent $1,810.',
  },
  {
    id: 'epi-family-budget-2026',
    name: 'Economic Policy Institute — Family Budget Calculator',
    year: 2026,
    url: 'https://www.epi.org/resources/budget/',
    note: 'March 2026 update, 2025 dollars; modest-but-adequate budgets for 10 family types in every county (housing, food, childcare, transport, health, taxes, other). Used as a methodological cross-check, not as seeded values.',
  },
  {
    id: 'city-ordinances-2026',
    name: 'City/county minimum-wage ordinances in force late 2026 (compilation; verify with city)',
    year: 2026,
    url: 'https://laborlawbystate.com/en/city-minimum-wage/',
    note: 'Seattle $21.30 (2026-01-01), Denver $19.29, Los Angeles $18.42 (2026-07-01), Chicago $17.05 (2026-07-01), Minneapolis $16.37, Portland metro $16.80 via Oregon tier, NYC $17.00 via New York tier.',
  },
  {
    id: 'wage-history-jan1',
    name: 'State minimum wage on Jan 1, 2015–2026 (compilation of official state sources, checked 2026-12-25)',
    year: 2026,
    url: 'https://hiringbasics.com/state-minimum-wage-history/',
    note: 'Jan-1 statutory history used for series wageMonthly; federal floor $7.25 unchanged since 2009-07-24. Mid-year steps (FL/OR/DC 2026) enter via the 2026 current floor.',
  },
  {
    id: 'ga-preemption',
    name: 'Georgia Code § 34-4-3.1 — local wage/benefit mandates preempted',
    year: 2025,
    url: 'https://law.justia.com/codes/georgia/title-34/chapter-4/section-34-4-3-1/',
    note: 'Georgia local governments may not adopt wage mandates above state/federal law (own employees excepted). Duluth/Gwinnett/Atlanta therefore have no local minimum wage to seed.',
  },
];

export interface LocaleCost {
  id: string;
  name: string;
  level: 'nation' | 'state' | 'county' | 'city';
  stateCode?: string;
  path: string;
  minWage: number;
  tippedWage?: number;
  lowestDecileWage?: number;
  wageSourceId: string;
  dataQuality: 'sourced' | 'modeled';
  uncertaintyPct: number;
  households: Record<HouseholdKey, { sectors: Record<SectorKey, number>; flourishingMonthly: number }>;
  series: { year: number; costMonthly: number; wageMonthly: number }[];
}

/* ------------------------------------------------------------------ */
/* Sourced templates: MIT annual expenses → POLIS monthly sectors.     */
/* Split rules (modeled, total-preserving):                            */
/*   housing = 88% of MIT Housing, utilities = 12% (gross-rent basis) */
/*   clothingPersonal = 75% of (Civic + Other)                        */
/*   education        = 25% of (Civic + Other)  [education & civic]   */
/*   communications   = MIT Internet & Mobile                         */
/* ------------------------------------------------------------------ */

type MitRow = {
  food: number; childcare: number; medical: number; housing: number;
  transportation: number; civic: number; internet: number; other: number; taxes: number;
};

const MIT_GEORGIA: Record<HouseholdKey, MitRow> = {
  single:                { food: 4424, childcare: 0,     medical: 3118, housing: 15860, transportation: 9260,  civic: 2583, internet: 1660, other: 4067, taxes: 9379 },
  singleChild:           { food: 6490, childcare: 9227,  medical: 8455, housing: 18733, transportation: 10717, civic: 4360, internet: 1660, other: 7395, taxes: 11716 },
  twoAdults:             { food: 8110, childcare: 0,     medical: 6539, housing: 16740, transportation: 10717, civic: 4360, internet: 2233, other: 7395, taxes: 9879 },
  twoAdultsTwoChildren:  { food: 12947, childcare: 18095, medical: 9682, housing: 18733, transportation: 15533, civic: 5749, internet: 2233, other: 8801, taxes: 15517 } // taxes incl. $798 MIT table residual so total = required income $107,290,
};

const MIT_GWINNETT: Record<HouseholdKey, MitRow> = {
  single:                { food: 4288, childcare: 0,     medical: 3098, housing: 20823, transportation: 9384,  civic: 2583, internet: 1580, other: 4067, taxes: 10997 },
  singleChild:           { food: 6290, childcare: 11221, medical: 8373, housing: 23911, transportation: 10860, civic: 4360, internet: 1580, other: 7395, taxes: 14050 },
  twoAdults:             { food: 7861, childcare: 0,     medical: 6488, housing: 21809, transportation: 10860, civic: 4360, internet: 2154, other: 7395, taxes: 11480 },
  twoAdultsTwoChildren:  { food: 12549, childcare: 21916, medical: 9600, housing: 23911, transportation: 15741, civic: 5749, internet: 2154, other: 8801, taxes: 18411 } // taxes incl. $799 MIT table residual so total = required income $118,832,
};

const round = (n: number) => Math.round(n);

function mitToSectors(row: MitRow): Record<SectorKey, number> {
  const civicOther = row.civic + row.other;
  return {
    housing: round((row.housing * 0.88) / 12),
    food: round(row.food / 12),
    transportation: round(row.transportation / 12),
    healthcare: round(row.medical / 12),
    utilities: round((row.housing * 0.12) / 12),
    childcare: round(row.childcare / 12),
    taxes: round(row.taxes / 12),
    communications: round(row.internet / 12),
    clothingPersonal: round((civicOther * 0.75) / 12),
    education: round((civicOther * 0.25) / 12),
  };
}

const sumSectors = (s: Record<SectorKey, number>) => SECTORS.reduce((acc, x) => acc + s[x.key], 0);

/** Flourishing basket = minimal × 1.25 (docs §2: +10% savings/emergency,
 *  +7% modest leisure, +5% debt service, +3% contingency). */
export const FLOURISHING_MULTIPLIER = 1.25;

function householdsFromTemplates(
  templates: Record<HouseholdKey, Record<SectorKey, number>>,
): LocaleCost['households'] {
  const out = {} as LocaleCost['households'];
  for (const h of HOUSEHOLDS) {
    const sectors = templates[h.key];
    out[h.key] = { sectors, flourishingMonthly: round(sumSectors(sectors) * FLOURISHING_MULTIPLIER) };
  }
  return out;
}

const GEORGIA_TEMPLATES = Object.fromEntries(
  HOUSEHOLDS.map((h) => [h.key, mitToSectors(MIT_GEORGIA[h.key])]),
) as Record<HouseholdKey, Record<SectorKey, number>>;

const GWINNETT_TEMPLATES = Object.fromEntries(
  HOUSEHOLDS.map((h) => [h.key, mitToSectors(MIT_GWINNETT[h.key])]),
) as Record<HouseholdKey, Record<SectorKey, number>>;

/** Duluth: Gwinnett basket, housing+utilities ×1.01 (ACS median gross rent ratio). */
const DULUTH_TEMPLATES = Object.fromEntries(
  HOUSEHOLDS.map((h) => {
    const s = { ...GWINNETT_TEMPLATES[h.key] };
    s.housing = round(s.housing * 1.01);
    s.utilities = round(s.utilities * 1.01);
    return [h.key, s];
  }),
) as Record<HouseholdKey, Record<SectorKey, number>>;

/** Modeled households: Georgia sector shares, scaled to factor × Georgia totals. */
function modeledHouseholds(factor: number): LocaleCost['households'] {
  const templates = {} as Record<HouseholdKey, Record<SectorKey, number>>;
  for (const h of HOUSEHOLDS) {
    const base = GEORGIA_TEMPLATES[h.key];
    const scaled = {} as Record<SectorKey, number>;
    for (const s of SECTORS) scaled[s.key] = round(base[s.key] * factor);
    templates[h.key] = scaled;
  }
  return householdsFromTemplates(templates);
}

/* ------------------------------------------------------------------ */
/* Series 2015–2026 (modeled): CPI back-cast + Jan-1 wage history.     */
/* ------------------------------------------------------------------ */

const CPI_U: Record<number, number> = {
  2015: 237.017, 2016: 240.007, 2017: 245.12, 2018: 251.107, 2019: 255.657,
  2020: 258.811, 2021: 270.97, 2022: 292.655, 2023: 304.702, 2024: 313.689,
  2025: 321.943, 2026: 333.1, // 2026: partial-year average, modeled
};
const SERIES_YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
const MONTHLY_HOURS = (40 * 52) / 12; // 173.333…

/** Jan-1 statutory minimum wage 2015–2026 by state (federal floor applied). */
const WAGE_HISTORY: Record<string, number[]> = {
  US: [7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25],
  AZ: [8.05, 8.05, 10.0, 10.5, 11.0, 12.0, 12.15, 12.8, 13.85, 14.35, 14.7, 15.15],
  CA: [9.0, 10.0, 10.5, 11.0, 12.0, 13.0, 14.0, 15.0, 15.5, 16.0, 16.5, 16.9],
  CO: [8.23, 8.31, 9.3, 10.2, 11.1, 12.0, 12.32, 12.56, 13.65, 14.42, 14.81, 15.16],
  DC: [9.5, 10.5, 11.5, 12.5, 13.25, 14.0, 15.0, 15.2, 16.1, 17.0, 17.5, 17.95],
  FL: [8.05, 8.05, 8.1, 8.25, 8.46, 8.56, 8.65, 10.0, 11.0, 12.0, 13.0, 14.0],
  GA: [7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25],
  IL: [8.25, 8.25, 8.25, 8.25, 8.25, 9.25, 11.0, 12.0, 13.0, 14.0, 15.0, 15.0],
  MI: [8.15, 8.5, 8.9, 9.25, 9.25, 9.65, 9.65, 9.87, 10.1, 10.33, 10.56, 13.73],
  MN: [8.0, 9.0, 9.5, 9.65, 9.86, 10.0, 10.08, 10.33, 10.59, 10.85, 11.13, 11.41],
  NY: [8.75, 9.0, 9.7, 10.4, 11.1, 11.8, 12.5, 13.2, 14.2, 15.0, 15.5, 16.0],
  NC: [7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25],
  OR: [9.25, 9.25, 9.75, 10.25, 10.75, 11.25, 12.0, 12.75, 13.5, 14.2, 14.7, 15.05],
  PA: [7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25],
  TN: [7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25],
  TX: [7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25, 7.25],
  WA: [9.47, 9.47, 11.0, 11.5, 12.0, 13.5, 13.69, 14.49, 15.74, 16.28, 16.66, 17.13],
};

function buildSeries(singleMinimalMonthly: number, stateCode: string, currentMinWage: number) {
  const history = WAGE_HISTORY[stateCode] ?? WAGE_HISTORY.US;
  return SERIES_YEARS.map((year, i) => ({
    year,
    costMonthly: round((singleMinimalMonthly * CPI_U[year]) / CPI_U[2025]),
    // 2026 uses the current applicable floor (captures FL/OR/DC mid-year steps
    // and city ordinances); earlier years are Jan-1 state history.
    wageMonthly: round((year === 2026 ? currentMinWage : history[i]) * MONTHLY_HOURS),
  }));
}

/* ------------------------------------------------------------------ */
/* Locale seeds. factor = cost level relative to Georgia state basket. */
/* State factor = BEA RPP 2024 / 96.3. County = state × metro premium. */
/* City = county × city premium. Premiums are modeled (docs §4).       */
/* ------------------------------------------------------------------ */

const RPP: Record<string, number> = {
  US: 100, AZ: 100.7, CA: 110.7, CO: 103.1, DC: 109.9, FL: 103.4, GA: 96.3,
  IL: 100.0, MI: 96.2, MN: 98.6, NY: 107.9, NC: 94.3, OR: 103.4, PA: 97.6,
  TN: 91.9, TX: 97.1, WA: 107.0,
};
const stateFactor = (code: string) => RPP[code] / RPP.GA;

interface Seed {
  id: string; name: string; level: LocaleCost['level']; stateCode?: string;
  path: string; minWage: number; tippedWage?: number; lowestDecileWage?: number;
  wageSourceId: string; dataQuality: LocaleCost['dataQuality'];
  uncertaintyPct: number; factor: number;
  templates?: Record<HouseholdKey, Record<SectorKey, number>>;
}

const DOL = 'dol-state-min-2026';
const CITY = 'city-ordinances-2026';

const SEEDS: Seed[] = [
  // Nation (MIT publishes no national estimate → modeled from GA basket × RPP)
  { id: 'us', name: 'United States', level: 'nation', path: '/nation', minWage: 7.25, tippedWage: 2.13, lowestDecileWage: 15.0, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('US') },

  // Seeded states (locales.json seeded=true)
  { id: 'az', name: 'Arizona', level: 'state', stateCode: 'AZ', path: '/state/az', minWage: 15.15, tippedWage: 12.15, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('AZ') },
  { id: 'ca', name: 'California', level: 'state', stateCode: 'CA', path: '/state/ca', minWage: 16.9, tippedWage: 16.9, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('CA') },
  { id: 'co', name: 'Colorado', level: 'state', stateCode: 'CO', path: '/state/co', minWage: 15.16, tippedWage: 12.14, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('CO') },
  { id: 'dc', name: 'District of Columbia', level: 'state', stateCode: 'DC', path: '/state/dc', minWage: 18.4, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('DC') },
  { id: 'fl', name: 'Florida', level: 'state', stateCode: 'FL', path: '/state/fl', minWage: 15.0, tippedWage: 11.98, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('FL') },
  { id: 'ga', name: 'Georgia', level: 'state', stateCode: 'GA', path: '/state/ga', minWage: 7.25, tippedWage: 2.13, lowestDecileWage: 13.43, wageSourceId: DOL, dataQuality: 'sourced', uncertaintyPct: 5, factor: 1, templates: GEORGIA_TEMPLATES },
  { id: 'il', name: 'Illinois', level: 'state', stateCode: 'IL', path: '/state/il', minWage: 15.0, tippedWage: 9.0, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('IL') },
  { id: 'mi', name: 'Michigan', level: 'state', stateCode: 'MI', path: '/state/mi', minWage: 13.73, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('MI') },
  { id: 'mn', name: 'Minnesota', level: 'state', stateCode: 'MN', path: '/state/mn', minWage: 11.41, tippedWage: 11.41, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('MN') },
  { id: 'ny', name: 'New York', level: 'state', stateCode: 'NY', path: '/state/ny', minWage: 16.0, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('NY') },
  { id: 'nc', name: 'North Carolina', level: 'state', stateCode: 'NC', path: '/state/nc', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('NC') },
  { id: 'or', name: 'Oregon', level: 'state', stateCode: 'OR', path: '/state/or', minWage: 15.55, tippedWage: 15.55, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('OR') },
  { id: 'pa', name: 'Pennsylvania', level: 'state', stateCode: 'PA', path: '/state/pa', minWage: 7.25, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('PA') },
  { id: 'tn', name: 'Tennessee', level: 'state', stateCode: 'TN', path: '/state/tn', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('TN') },
  { id: 'tx', name: 'Texas', level: 'state', stateCode: 'TX', path: '/state/tx', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('TX') },
  { id: 'wa', name: 'Washington', level: 'state', stateCode: 'WA', path: '/state/wa', minWage: 17.13, tippedWage: 17.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('WA') },

  // Seeded counties (locales.json). Gwinnett sourced; rest state × metro premium.
  { id: 'gwinnett-ga', name: 'Gwinnett County', level: 'county', stateCode: 'GA', path: '/county/ga/gwinnett-ga', minWage: 7.25, tippedWage: 2.13, lowestDecileWage: 13.43, wageSourceId: DOL, dataQuality: 'sourced', uncertaintyPct: 5, factor: 56821 / 50351, templates: GWINNETT_TEMPLATES },
  { id: 'fulton-ga', name: 'Fulton County', level: 'county', stateCode: 'GA', path: '/county/ga/fulton-ga', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 10, factor: 1.1 },
  { id: 'dekalb-ga', name: 'DeKalb County', level: 'county', stateCode: 'GA', path: '/county/ga/dekalb-ga', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 10, factor: 1.08 },
  { id: 'cobb-ga', name: 'Cobb County', level: 'county', stateCode: 'GA', path: '/county/ga/cobb-ga', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 10, factor: 1.11 },
  { id: 'chatham-ga', name: 'Chatham County', level: 'county', stateCode: 'GA', path: '/county/ga/chatham-ga', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: 1.02 },
  { id: 'clarke-ga', name: 'Clarke County', level: 'county', stateCode: 'GA', path: '/county/ga/clarke-ga', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: 0.98 },
  { id: 'cook-il', name: 'Cook County', level: 'county', stateCode: 'IL', path: '/county/il/cook-il', minWage: 15.4, wageSourceId: CITY, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('IL') * 1.04 },
  { id: 'harris-tx', name: 'Harris County', level: 'county', stateCode: 'TX', path: '/county/tx/harris-tx', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('TX') * 1.02 },
  { id: 'maricopa-az', name: 'Maricopa County', level: 'county', stateCode: 'AZ', path: '/county/az/maricopa-az', minWage: 15.15, tippedWage: 12.15, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('AZ') * 1.04 },
  { id: 'los-angeles-ca', name: 'Los Angeles County', level: 'county', stateCode: 'CA', path: '/county/ca/los-angeles-ca', minWage: 18.47, tippedWage: 18.47, wageSourceId: CITY, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('CA') * 1.03 },
  { id: 'king-wa', name: 'King County', level: 'county', stateCode: 'WA', path: '/county/wa/king-wa', minWage: 17.13, tippedWage: 17.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('WA') * 1.12 },
  { id: 'miami-dade-fl', name: 'Miami-Dade County', level: 'county', stateCode: 'FL', path: '/county/fl/miami-dade-fl', minWage: 15.0, tippedWage: 11.98, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('FL') * 1.06 },
  { id: 'wayne-mi', name: 'Wayne County', level: 'county', stateCode: 'MI', path: '/county/mi/wayne-mi', minWage: 13.73, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('MI') * 0.98 },
  { id: 'philadelphia-pa', name: 'Philadelphia County', level: 'county', stateCode: 'PA', path: '/county/pa/philadelphia-pa', minWage: 7.25, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('PA') * 1.03 },
  { id: 'travis-tx', name: 'Travis County', level: 'county', stateCode: 'TX', path: '/county/tx/travis-tx', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('TX') * 1.06 },
  { id: 'denver-co', name: 'Denver County', level: 'county', stateCode: 'CO', path: '/county/co/denver-co', minWage: 19.29, tippedWage: 16.27, wageSourceId: CITY, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('CO') * 1.08 },
  { id: 'hennepin-mn', name: 'Hennepin County', level: 'county', stateCode: 'MN', path: '/county/mn/hennepin-mn', minWage: 11.41, tippedWage: 11.41, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('MN') * 1.06 },
  { id: 'allegheny-pa', name: 'Allegheny County', level: 'county', stateCode: 'PA', path: '/county/pa/allegheny-pa', minWage: 7.25, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('PA') * 0.98 },
  { id: 'multnomah-or', name: 'Multnomah County', level: 'county', stateCode: 'OR', path: '/county/or/multnomah-or', minWage: 16.8, tippedWage: 16.8, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('OR') * 1.08 },
  { id: 'wake-nc', name: 'Wake County', level: 'county', stateCode: 'NC', path: '/county/nc/wake-nc', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('NC') * 1.05 },
  { id: 'davidson-tn', name: 'Davidson County', level: 'county', stateCode: 'TN', path: '/county/tn/davidson-tn', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('TN') * 1.07 },
  { id: 'new-york-ny', name: 'New York County', level: 'county', stateCode: 'NY', path: '/county/ny/new-york-ny', minWage: 17.0, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 15, factor: stateFactor('NY') * 1.18 },
  { id: 'district-of-columbia-dc', name: 'District of Columbia', level: 'county', stateCode: 'DC', path: '/county/dc/district-of-columbia-dc', minWage: 18.4, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('DC') },

  // Seeded cities (locales.json). Duluth deep-modeled from Gwinnett + ACS.
  { id: 'duluth-ga', name: 'Duluth', level: 'city', stateCode: 'GA', path: '/city/ga/duluth-ga', minWage: 7.25, tippedWage: 2.13, lowestDecileWage: 13.43, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 8, factor: 56821 / 50351, templates: DULUTH_TEMPLATES },
  { id: 'lawrenceville-ga', name: 'Lawrenceville', level: 'city', stateCode: 'GA', path: '/city/ga/lawrenceville-ga', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 10, factor: (56821 / 50351) * 1.0 },
  { id: 'atlanta-ga', name: 'Atlanta', level: 'city', stateCode: 'GA', path: '/city/ga/atlanta-ga', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 10, factor: 1.1 * 1.02 },
  { id: 'decatur-ga', name: 'Decatur', level: 'city', stateCode: 'GA', path: '/city/ga/decatur-ga', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 11, factor: 1.08 * 1.02 },
  { id: 'marietta-ga', name: 'Marietta', level: 'city', stateCode: 'GA', path: '/city/ga/marietta-ga', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 11, factor: 1.11 * 1.01 },
  { id: 'savannah-ga', name: 'Savannah', level: 'city', stateCode: 'GA', path: '/city/ga/savannah-ga', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: 1.02 * 1.01 },
  { id: 'athens-ga', name: 'Athens', level: 'city', stateCode: 'GA', path: '/city/ga/athens-ga', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: 0.98 * 1.01 },
  { id: 'chicago-il', name: 'Chicago', level: 'city', stateCode: 'IL', path: '/city/il/chicago-il', minWage: 17.05, tippedWage: 12.96, wageSourceId: CITY, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('IL') * 1.04 * 1.02 },
  { id: 'houston-tx', name: 'Houston', level: 'city', stateCode: 'TX', path: '/city/tx/houston-tx', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('TX') * 1.02 * 1.01 },
  { id: 'phoenix-az', name: 'Phoenix', level: 'city', stateCode: 'AZ', path: '/city/az/phoenix-az', minWage: 15.15, tippedWage: 12.15, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('AZ') * 1.04 * 1.01 },
  { id: 'los-angeles-ca-city', name: 'Los Angeles', level: 'city', stateCode: 'CA', path: '/city/ca/los-angeles-ca', minWage: 18.42, tippedWage: 18.42, wageSourceId: CITY, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('CA') * 1.03 * 1.02 },
  { id: 'seattle-wa', name: 'Seattle', level: 'city', stateCode: 'WA', path: '/city/wa/seattle-wa', minWage: 21.3, tippedWage: 21.3, wageSourceId: CITY, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('WA') * 1.12 * 1.02 },
  { id: 'miami-fl', name: 'Miami', level: 'city', stateCode: 'FL', path: '/city/fl/miami-fl', minWage: 15.0, tippedWage: 11.98, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('FL') * 1.06 * 1.02 },
  { id: 'detroit-mi', name: 'Detroit', level: 'city', stateCode: 'MI', path: '/city/mi/detroit-mi', minWage: 13.73, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('MI') * 0.98 * 1.01 },
  { id: 'philadelphia-pa-city', name: 'Philadelphia', level: 'city', stateCode: 'PA', path: '/city/pa/philadelphia-pa', minWage: 7.25, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('PA') * 1.03 * 1.01 },
  { id: 'austin-tx', name: 'Austin', level: 'city', stateCode: 'TX', path: '/city/tx/austin-tx', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('TX') * 1.06 * 1.02 },
  { id: 'denver-co-city', name: 'Denver', level: 'city', stateCode: 'CO', path: '/city/co/denver-co', minWage: 19.29, tippedWage: 16.27, wageSourceId: CITY, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('CO') * 1.08 * 1.01 },
  { id: 'minneapolis-mn', name: 'Minneapolis', level: 'city', stateCode: 'MN', path: '/city/mn/minneapolis-mn', minWage: 16.37, tippedWage: 16.37, wageSourceId: CITY, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('MN') * 1.06 * 1.02 },
  { id: 'pittsburgh-pa', name: 'Pittsburgh', level: 'city', stateCode: 'PA', path: '/city/pa/pittsburgh-pa', minWage: 7.25, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('PA') * 0.98 * 1.01 },
  { id: 'portland-or', name: 'Portland', level: 'city', stateCode: 'OR', path: '/city/or/portland-or', minWage: 16.8, tippedWage: 16.8, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('OR') * 1.08 * 1.02 },
  { id: 'raleigh-nc', name: 'Raleigh', level: 'city', stateCode: 'NC', path: '/city/nc/raleigh-nc', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('NC') * 1.05 * 1.02 },
  { id: 'nashville-tn', name: 'Nashville', level: 'city', stateCode: 'TN', path: '/city/tn/nashville-tn', minWage: 7.25, tippedWage: 2.13, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 14, factor: stateFactor('TN') * 1.07 * 1.02 },
  { id: 'new-york-ny-city', name: 'New York', level: 'city', stateCode: 'NY', path: '/city/ny/new-york-ny', minWage: 17.0, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 15, factor: stateFactor('NY') * 1.18 * 1.02 },
  { id: 'washington-dc', name: 'Washington', level: 'city', stateCode: 'DC', path: '/city/dc/washington-dc', minWage: 18.4, wageSourceId: DOL, dataQuality: 'modeled', uncertaintyPct: 12, factor: stateFactor('DC') * 1.01 },
];

function buildLocale(seed: Seed): LocaleCost {
  const households = seed.templates
    ? householdsFromTemplates(seed.templates)
    : modeledHouseholds(seed.factor);
  const singleMinimal = sumSectors(households.single.sectors);
  const { factor: _factor, templates: _templates, ...rest } = seed;
  return {
    ...rest,
    households,
    series: buildSeries(singleMinimal, seed.stateCode ?? 'US', seed.minWage),
  };
}

export const LIVING_COST_LOCALES: LocaleCost[] = SEEDS.map(buildLocale);

const normalizePath = (p: string) => {
  const clean = `/${String(p || '').split(/[?#]/)[0].replace(/^\/+|\/+$/g, '')}`.toLowerCase();
  return clean === '/' ? '/nation' : clean;
};

export function getLivingCostByPath(path: string): LocaleCost | undefined {
  const target = normalizePath(path);
  return LIVING_COST_LOCALES.find((l) => l.path === target);
}

export function getLivingCostById(id: string): LocaleCost | undefined {
  return LIVING_COST_LOCALES.find((l) => l.id === id);
}
