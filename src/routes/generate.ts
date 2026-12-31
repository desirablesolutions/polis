/**
 * POLIS route generation — registry patterns × seed data → concrete paths.
 *
 * This is the ONLY routes module that touches data. The registry stays pure
 * literals; each collection expansion names a source, and the source table
 * below turns data rows into { params, props, title?, description? }.
 * Screens receive exactly the props their v0.4.0 page received ({ c }, { s },
 * { p }, { issue }, { mod, nextModule }, { profile, records }, …) plus
 * `route` and `params` added by the catch-all.
 *
 * SERVER/BUILD ONLY: importing this bundles seed JSON. Never import it from
 * a client island — use registry.ts / match.ts there.
 *
 * New-collection data contract (v0.5.0 addenda, tolerant by design):
 *   ledgerEntries        src/data/ledger.json         { cases: [{ slug, name, summary, … }] }
 *   infrastructureAssets src/data/infrastructure.json { sectors: [{ slug, label, blurb, … }] }
 *   newsSources          src/data/news.json           { sources: [{ slug, name, … }] }
 *                        (src/data/news-sources.json { sources: [...] } also accepted)
 * Missing file / missing array → zero concrete paths; the pattern, match,
 * and sitemap row still exist and say "none seeded yet". Detail screens get
 * the row as `entry` plus a named alias (`ledgerCase` / `sector` / `source`).
 *
 * v0.7.0 Enemies of the People contract (same tolerant rule):
 *   enemyCases           src/data/enemies.json | enemy-cases.json |
 *                        enemies-cases.json | enemies.ts (or .ts twins)
 *                        { cases|enemies|items|entries: [{ slug, name|title,
 *                        summary|blurb|description, … }] } — a bare array,
 *                        a named export array, or a slug-keyed map also work.
 *   Detail screen props: `entry` + aliases `enemyCase` / `case` / `enemy`.
 *   Absent data → zero /enemies/case/[slug] paths; the six static enemies
 *   pages, nav, search entries, and sitemap rows still exist.
 */
import { isSafeRoutePath, isSafeSegment } from '../main/prelude';
import { issues, people } from '../services/data';
import { normalizeModules } from '../services/local-store';
import {
  entities as repoEntities,
  officialsNational,
  posts as repoPosts,
  seededCities,
  seededCounties,
  stateByCode,
  states,
} from '../services/repository';
import { typologyMeta } from '../services/typology';
// Server-only profile data layer (merged national + Gwinnett profiles).
// It lives under components/profile/ for historical reasons; routes may
// import it at build time, client islands must not.
import {
  entities as entityProfiles,
  officials as officialProfiles,
  recordsFor,
  users as userProfiles,
} from '../components/profile/data';
import educationData from '../data/education.json';
import { ROUTES, type ExpansionSource, type RouteDef } from './registry';
import { fillPattern } from './match';

export interface ConcreteRoute {
  id: string;
  pattern: string;
  /** Concrete URL, no trailing slash (root is '/'). */
  url: string;
  /** Value for the [...path] catch-all param; undefined for root. */
  pathParam: string | undefined;
  screen: string;
  title: string;
  description?: string;
  group: string;
  about: string;
  /** Human label for sitemap examples. */
  label: string;
  params: Record<string, string>;
  props: Record<string, unknown>;
}

interface ExpansionRow {
  params: Record<string, string>;
  props: Record<string, unknown>;
  /** Fields available to {placeholder} title/description templates. */
  fields?: Record<string, unknown>;
  title?: string;
  description?: string;
  label?: string;
}

/* ---------- tolerant loading of addenda datasets ---------- */
const addenda = import.meta.glob('../data/{ledger,infrastructure,news,news-sources}.json', {
  eager: true,
}) as Record<string, { default: any }>;

const rowsFrom = (file: string, ...keys: string[]): any[] => {
  const raw = addenda[`../data/${file}.json`]?.default;
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === 'object') {
    for (const key of keys) if (Array.isArray(raw[key])) return raw[key];
  }
  return [];
};

/* ---------- v0.7.0 enemies data (tolerant glob, parallel-lane safe) ---------- */
const enemyMods = {
  ...(import.meta.glob('../data/{enemies,enemy-cases,enemies-cases,enemy}.json', {
    eager: true,
  }) as Record<string, any>),
  ...(import.meta.glob('../data/{enemies,enemy-cases,enemies-cases,enemy}.ts', {
    eager: true,
  }) as Record<string, any>),
};

/** True once an enemies data module is present in the build. */
export const enemyDataPresent: boolean = Object.keys(enemyMods).length > 0;

const enemyArraysFrom = (value: any, depth = 0): any[][] => {
  if (depth > 2 || !value || typeof value !== 'object') return [];
  if (Array.isArray(value)) {
    // Case rows carry an explicit `slug` (plus name/summary/claims). This
    // deliberately excludes sibling arrays like ENEMIES_SOURCES, whose rows
    // have `id` + `url` and must never become /enemies/case/[slug] routes.
    return value.some(
      (r) =>
        r && typeof r === 'object' && typeof r.slug === 'string' &&
        (r.name ?? r.title) && (r.summary ?? r.claims ?? r.blurb ?? r.description),
    )
      ? [value]
      : [];
  }
  const out: any[][] = [];
  for (const key of ['cases', 'enemies', 'items', 'entries', 'caseFiles', 'files']) {
    if (Array.isArray(value[key])) out.push(...enemyArraysFrom(value[key], depth + 1));
  }
  if (!out.length) {
    // Slug-keyed map of case rows: { [slug]: { name, … } }.
    const rows = Object.entries(value)
      .filter(([, v]) => v && typeof v === 'object' && !Array.isArray(v))
      .map(([slug, v]: [string, any]) => ({ slug: v.slug ?? slug, ...v }));
    if (rows.length && rows.every((r) => r.name ?? r.title)) out.push(rows);
  }
  return out;
};

/** Every seeded enemy case row, deduped by slug, unsafe slugs dropped. */
export function enemyCaseRows(): any[] {
  const seen = new Set<string>();
  const rows: any[] = [];
  for (const mod of Object.values(enemyMods)) {
    const candidates = [
      ...enemyArraysFrom(mod?.default),
      ...Object.entries(mod ?? {})
        .filter(([key]) => key !== 'default')
        .flatMap(([, value]) => enemyArraysFrom(value)),
    ];
    for (const row of candidates.flat()) {
      const slug = String(row?.slug ?? row?.id ?? '').trim();
      if (!isSafeSegment(slug) || seen.has(slug)) continue;
      seen.add(slug);
      rows.push(row);
    }
  }
  return rows;
}

export interface EnemyCaseSummary {
  slug: string;
  name: string;
  summary?: string;
  href: string;
  tags: string[];
  /** Search text: name/summary/role/status/tags, only fields present. */
  text: string;
}

/** Search/nav summaries for seeded cases ([] until the data lane lands). */
export function enemyCases(): EnemyCaseSummary[] {
  return enemyCaseRows().map((row) => {
    const slug = String(row.slug ?? row.id).trim();
    const name = String(row.name ?? row.title ?? row.label ?? slug).trim();
    const summaryRaw = row.summary ?? row.blurb ?? row.description ?? row.subtitle;
    const summary = typeof summaryRaw === 'string' && summaryRaw.trim() ? summaryRaw.trim() : undefined;
    const tags = ['enemies', ...(Array.isArray(row.tags) ? row.tags.filter((t: any) => typeof t === 'string') : [])];
    const text = [name, summary, row.role, row.office, row.org, row.organization, row.status, row.label, row.classification, ...tags]
      .filter((v) => typeof v === 'string' && v.trim())
      .join(' ');
    return { slug, name, summary, href: `/enemies/case/${slug}`, tags, text };
  });
}

const slugOf = (row: any): string => String(row?.slug ?? row?.id ?? '').trim();
const nameOf = (row: any): string =>
  String(row?.name ?? row?.title ?? row?.label ?? slugOf(row)).trim();

const genericRows = (
  rows: any[],
  alias: string,
  describe: (row: any) => string | undefined,
): ExpansionRow[] =>
  rows
    .filter((row) => isSafeSegment(slugOf(row)))
    .map((row) => ({
      params: { slug: slugOf(row) },
      props: { entry: row, [alias]: row },
      fields: { ...row, name: nameOf(row), summary: row.summary ?? row.blurb },
      description: describe(row),
      label: nameOf(row),
    }));

/* ---------- expansion sources ---------- */
const SOURCES: Record<ExpansionSource, () => ExpansionRow[]> = {
  states: () =>
    states.map((s) => {
      const deep =
        s.seeded ||
        officialsNational.some((o) => o.state === s.code) ||
        repoEntities.some((e) => e.state === s.code) ||
        repoPosts.some((p) => p.state === s.code);
      return {
        params: { code: s.code.toLowerCase() },
        props: { s },
        fields: { ...s },
        description: `POLIS in ${s.name}: ${deep ? 'seeded officials, entities, posts, counties and cities.' : 'scaffold route, ready to seed.'}`,
        label: s.name,
      };
    }),
  seededCounties: () =>
    seededCounties.map((c) => ({
      params: { state: c.state.toLowerCase(), slug: c.slug },
      props: { c },
      fields: { ...c, stateName: stateByCode(c.state)?.name || c.state },
      description: `POLIS in ${c.name}: seeded county locale.`,
      label: c.name,
    })),
  seededCities: () =>
    seededCities.map((c) => ({
      params: { state: c.state.toLowerCase(), slug: c.slug },
      props: { c },
      fields: { ...c, stateName: stateByCode(c.state)?.name || c.state },
      description: `POLIS in ${c.name}: seeded city locale.`,
      label: c.name,
    })),
  people: () =>
    people.map((p: any) => ({
      params: { slug: p.slug },
      props: { p },
      fields: { ...p },
      label: p.name,
    })),
  issues: () =>
    (issues as any[]).map((issue) => ({
      params: { slug: issue.slug },
      props: { issue },
      fields: { ...issue },
      label: issue.name,
    })),
  educationModules: () => {
    const modules = normalizeModules(educationData);
    return modules.map((mod, i) => ({
      params: { module: mod.slug },
      props: {
        mod,
        nextModule: modules[i + 1]
          ? { slug: modules[i + 1].slug, title: modules[i + 1].title }
          : null,
      },
      fields: { ...mod },
      label: mod.title,
    }));
  },
  officialProfiles: () =>
    officialProfiles.map((profile) => ({
      params: { slug: profile.slug },
      props: { profile, records: recordsFor(profile.slug) },
      fields: { ...profile },
      description: `${profile.name}${profile.office ? `, ${profile.office}` : ''} — photo, complex-plane position, and 5-year sourced record on POLIS.`,
      label: profile.name,
    })),
  entityProfiles: () =>
    entityProfiles.map((profile) => {
      const meta = typologyMeta(profile.typology);
      return {
        params: { slug: profile.slug },
        props: { profile },
        fields: { ...profile },
        title: `${profile.name} — POLIS ${meta.label.toLowerCase()} profile`,
        description: `${profile.name} (${meta.label}) on POLIS — ${meta.blurb}`,
        label: profile.name,
      };
    }),
  userProfiles: () =>
    userProfiles.map((profile) => {
      const meta = typologyMeta(profile.typology);
      return {
        params: { handle: profile.handle },
        props: { profile },
        fields: { ...profile },
        description: `${profile.name} is a ${meta.label.toLowerCase()} node on POLIS, the People's Oversight & Local Intelligence System.`,
        label: `@${profile.handle}`,
      };
    }),
  ledgerEntries: () =>
    genericRows(rowsFrom('ledger', 'cases', 'entries', 'items'), 'ledgerCase', (row) =>
      row.summary ? String(row.summary) : undefined,
    ),
  infrastructureAssets: () =>
    genericRows(rowsFrom('infrastructure', 'sectors', 'assets', 'items'), 'sector', (row) =>
      row.blurb ? String(row.blurb) : row.summary ? String(row.summary) : undefined,
    ),
  enemyCases: () =>
    enemyCaseRows().map((row) => {
      const slug = slugOf(row);
      const summary = row.summary ?? row.blurb ?? row.description ?? row.subtitle;
      return {
        params: { slug },
        props: { entry: row, enemyCase: row, case: row, enemy: row },
        fields: { ...row, name: nameOf(row), summary },
        description: summary ? String(summary) : undefined,
        label: nameOf(row),
      };
    }),
  newsSources: () =>
    genericRows(
      [...rowsFrom('news', 'sources'), ...rowsFrom('news-sources', 'sources')],
      'source',
      (row) =>
        [row.name, row.type, row.owner ? `owned by ${row.owner}` : '', row.classification]
          .filter(Boolean)
          .join(' · ') || undefined,
    ),
};

/* ---------- template filling ---------- */
function fillTemplate(
  template: string | undefined,
  fields: Record<string, unknown>,
): string | undefined {
  if (!template) return undefined;
  let missing = false;
  const filled = template.replace(/\{([a-zA-Z]+)\}/g, (_, name: string) => {
    const value = fields[name];
    if (value === undefined || value === null || value === '') {
      missing = true;
      return '';
    }
    return String(value);
  });
  const clean = filled.replace(/\s+/g, ' ').trim();
  // A template whose placeholders did not resolve is not a title/description.
  return missing || !clean ? undefined : clean;
}

function concretize(route: RouteDef, row: ExpansionRow): ConcreteRoute {
  const url = fillPattern(route.pattern, row.params);
  const fields = { ...row.params, ...(row.fields ?? {}) };
  return {
    id: route.id,
    pattern: route.pattern,
    url,
    pathParam: url === '/' ? undefined : url.slice(1),
    screen: route.screen,
    title: row.title ?? fillTemplate(route.title, fields) ?? route.title,
    description: row.description ?? fillTemplate(route.description, fields),
    group: route.group,
    about: route.about,
    label: row.label ?? fillTemplate(route.title, fields) ?? route.id,
    params: row.params,
    props: row.props,
  };
}

let cache: ConcreteRoute[] | undefined;

/**
 * Expand every registry route into concrete paths. Memoized per build.
 * Throws on duplicate URLs or unsafe paths — a bad slug in seed data must
 * fail the build here, not ship as a broken link.
 */
export function expandRoutes(): ConcreteRoute[] {
  if (cache) return cache;
  const concrete: ConcreteRoute[] = [];
  for (const route of ROUTES) {
    if (route.expansion.kind === 'static') {
      concrete.push(concretize(route, { params: {}, props: {}, label: route.title }));
    } else {
      for (const row of SOURCES[route.expansion.source]()) {
        concrete.push(concretize(route, row));
      }
    }
  }
  const seen = new Map<string, string>();
  for (const route of concrete) {
    const prior = seen.get(route.url);
    if (prior) {
      throw new Error(
        `POLIS routes: duplicate concrete URL ${route.url} (routes "${prior}" and "${route.id}")`,
      );
    }
    seen.set(route.url, route.id);
  }
  const unsafe = concrete.map((r) => r.url).filter((url) => !isSafeRoutePath(url));
  if (unsafe.length) {
    throw new Error(`POLIS routes: unsafe concrete path(s): ${unsafe.join(', ')}`);
  }
  cache = concrete;
  return concrete;
}

/** Concrete routes grouped by registry route id (sitemap counts/examples). */
export function expandByRouteId(): Map<string, ConcreteRoute[]> {
  const byId = new Map<string, ConcreteRoute[]>();
  for (const route of expandRoutes()) {
    const list = byId.get(route.id) ?? [];
    list.push(route);
    byId.set(route.id, list);
  }
  return byId;
}

/* ---------- living-cost integration adapter (v0.6.0, Lane 3) ---------- */
/**
 * Tolerant bridge to the Living-Cost Observatory lanes, in the same spirit
 * as the addenda glob above: the data/service/component files are loaded by
 * glob, so this module builds whether or not they have landed yet and picks
 * them up the moment they do. Absent data => `undefined` => screens render
 * an honest no-data state. Nothing here invents a status or a number.
 *
 * Contract (verified against src/components/living-cost/shared.tsx):
 *   src/data/living-cost.ts     LIVING_COST_LOCALES: LocaleCost[]
 *                               { id, name, path, stateCode?, minWage,
 *                                 households: { [key]: { sectors,
 *                                 flourishingMonthly? } }, series? }
 *                               getLivingCostByPath(path)
 *   src/services/living-cost.ts statusFor(locale, household?, hourly?) =>
 *                               { status, minimalMonthly, flourishingMonthly,
 *                                 incomeMonthly, gapMinimal, gapFlourishing,
 *                                 gapPct, livingWageHourly, ... }
 *   src/components/living-cost/ StatusChip { tone, label, size } (no path
 *                               prop), MiniCostGraph { path, localeId }
 *
 * Status semantics (shared.tsx TONE_META): green = flourishing reachable,
 * yellow = surviving, not flourishing, red = below minimal cost — all at
 * full-time minimum wage for the default household unless statusFor says
 * otherwise. Locale paths in the dataset may drop the state suffix the
 * POLIS routes carry (/county/ga/gwinnett vs /county/ga/gwinnett-ga), so
 * matching canonicalizes that suffix away on both sides.
 *
 * SERVER/BUILD ONLY, like the rest of this module: screens and Layout call
 * these in frontmatter and pass plain summaries to client islands.
 */
export type LivingCostStatus = 'green' | 'yellow' | 'red' | 'unknown';

export interface LivingCostSummary {
  /** Dataset id (e.g. 'ga-gwinnett'), when the row carries one. */
  id?: string;
  name: string;
  level?: string;
  stateCode?: string;
  /** Canonical POLIS locale route this summary was resolved for. */
  path: string;
  status: LivingCostStatus;
  /** Human status label (service STATUS_META), e.g. 'Underwater'. */
  statusLabel: string;
  /** One honest sentence derived from the status numbers, when present. */
  summary?: string;
  /** [label, formatted value] pairs — only fields the data actually has. */
  facts: Array<[string, string]>;
}

export const LIVING_COST_STATUS_META: Record<
  LivingCostStatus,
  { label: string; color: string }
> = {
  green: { label: 'Flourishing', color: '#2fbf8f' },
  yellow: { label: 'Surviving', color: '#d9ae4e' },
  red: { label: 'Underwater', color: '#ff6b81' },
  unknown: { label: 'No living-cost data yet', color: 'var(--polis-muted)' },
};

const lcDataMods = import.meta.glob('../data/living-cost.ts', {
  eager: true,
}) as Record<string, any>;
const lcServiceMods = import.meta.glob('../services/living-cost.ts', {
  eager: true,
}) as Record<string, any>;
const lcData: any = Object.values(lcDataMods)[0] ?? {};
const lcService: any = Object.values(lcServiceMods)[0] ?? {};

/** True once the data lane's module is present in the build. */
export const livingCostDataPresent: boolean =
  Object.keys(lcDataMods).length > 0;

const lcStr = (...vals: any[]): string | undefined => {
  for (const v of vals) if (typeof v === 'string' && v.trim()) return v.trim();
  return undefined;
};
const lcNum = (v: any): number | undefined =>
  typeof v === 'number' && Number.isFinite(v) ? v : undefined;

/** '/county/ga/gwinnett-ga/' -> '/county/ga/gwinnett'; 'state/ga' -> '/state/ga'. */
export function canonicalLivingCostPath(path: string): string {
  let p = `/${String(path || '').replace(/^\/+|\/+$/g, '')}`;
  const parts = p.split('/').filter(Boolean);
  if (
    (parts[0] === 'county' || parts[0] === 'city') &&
    parts.length === 3 &&
    parts[2].endsWith(`-${parts[1]}`)
  ) {
    parts[2] = parts[2].slice(0, -(parts[1].length + 1));
    p = `/${parts.join('/')}`;
  }
  return p;
}

const lcRows = (): any[] => {
  const raw = lcData.LIVING_COST_LOCALES;
  const rows = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object'
      ? Object.values(raw)
      : [];
  return rows.filter((r) => r && typeof r === 'object');
};

/** Every path a dataset row could be addressed by, canonicalized. */
function lcRowPaths(row: any): string[] {
  const paths = new Set<string>();
  const raw = lcStr(row.path, row.href, row.route, row.url, row.localePath);
  if (raw) {
    paths.add(canonicalLivingCostPath(raw));
    // Bare 'ga/gwinnett' style: also offer the locale-route readings.
    const seg = raw.replace(/^\/+|\/+$/g, '').split('/');
    if (seg.length === 1 && seg[0].length === 2) paths.add(`/state/${seg[0]}`);
    if (seg.length === 2 && seg[0].length === 2) {
      paths.add(canonicalLivingCostPath(`/county/${seg[0]}/${seg[1]}`));
      paths.add(canonicalLivingCostPath(`/city/${seg[0]}/${seg[1]}`));
    }
  }
  const level = (lcStr(row.level, row.kind, row.type) || '').toLowerCase();
  const state = (
    lcStr(row.stateCode, row.state, row.code) || ''
  ).toLowerCase();
  const slug = lcStr(row.slug, row.id);
  if (state.length === 2) {
    if (level.includes('state') || (!level && !raw)) paths.add(`/state/${state}`);
    if (level.includes('county') && slug)
      paths.add(canonicalLivingCostPath(`/county/${state}/${slug}`));
    if (level.includes('city') && slug)
      paths.add(canonicalLivingCostPath(`/city/${state}/${slug}`));
  }
  return [...paths];
}

function normalizeLivingCostStatus(raw: string | undefined): LivingCostStatus {
  const s = String(raw ?? '').toLowerCase();
  if (/green|flourish|sustain|secure|thriv|covered|affordable/.test(s))
    return 'green';
  if (/red|unten|deficit|below|crisis|shortfall|unaffordable/.test(s))
    return 'red';
  if (/yellow|amber|strain|minimal|at[-_ ]?risk|surviv|tight|watch/.test(s))
    return 'yellow';
  return 'unknown';
}

const fmtMoney = (n: number): string =>
  `${n < 0 ? '−' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;

function summarizeLivingCost(row: any, path: string): LivingCostSummary {
  const households =
    row.households && typeof row.households === 'object'
      ? Object.keys(row.households)
      : [];
  const household = households.includes('single') ? 'single' : households[0];
  const wage = lcNum(row.minWage);
  let detail: any;
  const statusFor = lcService.statusFor ?? lcData.statusFor;
  if (typeof statusFor === 'function') {
    for (const args of [
      [row, household, wage],
      [row],
      [path],
    ] as any[][]) {
      try {
        detail = statusFor(...args);
      } catch {
        detail = undefined;
      }
      if (detail && (typeof detail === 'string' || detail.status)) break;
    }
  }
  const d: any = detail && typeof detail === 'object' ? detail : {};
  let status = normalizeLivingCostStatus(
    typeof detail === 'string'
      ? detail
      : lcStr(d.status, d.tone, d.band, row.status, row.tone),
  );
  const minimal = lcNum(d.minimalMonthly);
  const flourishing = lcNum(d.flourishingMonthly);
  const income = lcNum(d.incomeMonthly);
  if (status === 'unknown' && minimal !== undefined && income !== undefined) {
    status =
      flourishing !== undefined && income >= flourishing
        ? 'green'
        : income >= minimal
          ? 'yellow'
          : 'red';
  }
  // Shortfall-positive gap, derived from the basket/income fields rather
  // than gapMinimal's sign (the service reports income − minimal).
  const gap =
    minimal !== undefined && income !== undefined
      ? minimal - income
      : lcNum(d.gapMinimal) !== undefined
        ? -lcNum(d.gapMinimal)!
        : undefined;
  const facts: Array<[string, string]> = [];
  if (gap !== undefined)
    facts.push([
      gap > 0 ? 'Monthly gap vs minimal basket' : 'Monthly surplus vs minimal basket',
      fmtMoney(Math.abs(gap)),
    ]);
  if (minimal !== undefined) facts.push(['Minimal basket / mo', fmtMoney(minimal)]);
  if (income !== undefined)
    facts.push(['Full-time min-wage income / mo', fmtMoney(income)]);
  const livingWage = lcNum(d.livingWageHourly);
  if (livingWage !== undefined)
    facts.push(['Living wage (minimal)', `$${livingWage.toFixed(2)}/hr`]);
  const name = lcStr(row.name, row.label, row.id) || path;
  const summary =
    lcStr(d.summary, d.headline, row.summary) ??
    (gap !== undefined && status !== 'unknown'
      ? gap > 0
        ? `Full-time minimum-wage income falls ${fmtMoney(gap)}/mo short of the minimal basket in ${name}.`
        : status === 'green'
          ? `Full-time minimum-wage income covers the minimal and flourishing baskets in ${name}.`
          : `Full-time minimum-wage income covers the minimal basket in ${name}, with little slack for shocks, rest, or saving.`
      : undefined);
  return {
    id: lcStr(row.id),
    name,
    level: lcStr(row.level, row.kind, row.type),
    stateCode: lcStr(row.stateCode, row.state),
    path,
    status,
    statusLabel:
      lcStr(d.label, d.statusLabel) ?? LIVING_COST_STATUS_META[status].label,
    summary,
    facts: facts.slice(0, 4),
  };
}

/**
 * Living-cost summary for a POLIS locale route ('/state/ga',
 * '/county/ga/gwinnett-ga', '/city/ga/duluth-ga'), or undefined when the
 * dataset has no row for it — the honest no-data signal.
 */
export function livingCostForPath(
  path: string,
): LivingCostSummary | undefined {
  if (!livingCostDataPresent) return undefined;
  const target = canonicalLivingCostPath(path);
  let row: any;
  const getter = lcData.getLivingCostByPath;
  if (typeof getter === 'function') {
    for (const arg of [path, target, target.slice(1)]) {
      try {
        row = getter(arg);
      } catch {
        row = undefined;
      }
      if (row) break;
    }
  }
  if (!row) row = lcRows().find((r) => lcRowPaths(r).includes(target));
  return row ? summarizeLivingCost(row, path) : undefined;
}

/** Every seeded living-cost locale, deduped by canonical path. */
export function livingCostLocales(): LivingCostSummary[] {
  if (!livingCostDataPresent) return [];
  const seen = new Set<string>();
  const out: LivingCostSummary[] = [];
  for (const row of lcRows()) {
    const paths = lcRowPaths(row);
    const rawPath = lcStr(row.path, row.href);
    const path = rawPath
      ? rawPath.startsWith('/')
        ? rawPath
        : `/${rawPath}`
      : (paths.find((p) => /^\/(state|county|city)\//.test(p)) ?? paths[0]);
    if (!path || seen.has(canonicalLivingCostPath(path))) continue;
    seen.add(canonicalLivingCostPath(path));
    out.push(summarizeLivingCost(row, path));
  }
  return out;
}

const lcComponentMods = import.meta.glob(
  '../components/living-cost/*.{astro,tsx,ts}',
) as Record<string, () => Promise<any>>;

/**
 * StatusChip / MiniCostGraph from the components lane, when present.
 * Returns {} until both the data and component lanes have landed, so
 * screens can render their own honest fallback instead of crashing.
 * Both components are pure renders (no hooks), so SSR without a client
 * directive is correct; MiniCostGraph takes { path, localeId }, StatusChip
 * takes { tone, label, size }.
 */
export async function loadLivingCostComponents(): Promise<{
  StatusChip?: any;
  MiniCostGraph?: any;
}> {
  if (!livingCostDataPresent) return {};
  const load = async (name: string) => {
    const key = Object.keys(lcComponentMods).find((k) =>
      new RegExp(`/${name}\\.(astro|tsx|ts)$`).test(k),
    );
    if (!key) return undefined;
    try {
      const mod = await lcComponentMods[key]();
      return mod.default ?? mod[name];
    } catch {
      return undefined;
    }
  };
  return {
    StatusChip: await load('StatusChip'),
    MiniCostGraph: await load('MiniCostGraph'),
  };
}
