/**
 * POLIS v0.5.0 data repository (src/services/, formerly src/lib/).
 *
 * Today the site is static: LocalRepository reads the JSON seed files in
 * src/data (locales / officials-national / entities / users / posts, owned by
 * the data lane) at build time. Files that have not landed yet are simply
 * absent from the glob, and the locale layer falls back to an honest
 * 50-state scaffold (Georgia / Gwinnett / Duluth seeded from the v3 corpus)
 * so every route exists before it is deep. Nothing here invents officials,
 * entities, users, or posts: unseeded means scaffold, labeled as such.
 *
 * DbRepository is the future Postgres implementation (see docs/DB_AUTH.md
 * and db/schema.sql). It is a stub on purpose: it throws NotConfiguredError
 * rather than pretending a database is connected.
 */

// Version identity lives in the prelude (leaf module); re-exported here for
// the many existing importers. Bump it in src/main/prelude.ts only.
import { POLIS_VERSION } from '../main/prelude';
export { POLIS_VERSION };

export type StateLocale = {
  code: string; name: string; capital: string;
  population?: number | null; region: string; seeded: boolean;
};
export type CountyLocale = {
  slug: string; state: string; name: string;
  population?: number | null; seat?: string; seeded: boolean;
};
export type CityLocale = {
  slug: string; state: string; county?: string; name: string;
  population?: number | null; seeded: boolean;
};
export type Tag = { slug: string; label: string; kind?: string };
export type Official = {
  slug: string; name: string; role?: string; level?: string;
  state?: string; locale?: string; party?: string; tags: string[];
  summary?: string; href: string;
};
export type Entity = {
  slug: string; name: string; type?: string; state?: string; locale?: string;
  tags: string[]; summary?: string; href: string;
};
export type UserProfile = {
  handle: string; name: string; type?: string; state?: string; locale?: string;
  tags: string[]; summary?: string; href: string;
};
export type Post = {
  slug: string; title: string; author?: string; kind?: string;
  state?: string; locale?: string; tags: string[]; summary?: string; href: string;
};
export type Locales = { states: StateLocale[]; counties: CountyLocale[]; cities: CityLocale[]; tags: Tag[] };

/* ---------- tolerant loading of the data lane's JSON ---------- */
const modules = import.meta.glob('../data/{locales,officials-national,entities,users,posts}.json', {
  eager: true,
}) as Record<string, { default: any }>;
const pick = (name: string): any => {
  const key = Object.keys(modules).find((k) => k.endsWith(`/${name}.json`));
  return key ? modules[key].default : undefined;
};
const asArray = (v: any, ...keys: string[]): any[] => {
  if (Array.isArray(v)) return v;
  if (v && typeof v === 'object') {
    for (const k of keys) if (Array.isArray(v[k])) return v[k];
    const first = Object.values(v).find(Array.isArray);
    if (first) return first as any[];
  }
  return [];
};
export const slugify = (s: string) =>
  String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const str = (...vals: any[]): string | undefined => {
  for (const v of vals) if (typeof v === 'string' && v.trim()) return v.trim();
  return undefined;
};
const tagsOf = (x: any): string[] =>
  asArray(x?.tags ?? x?.tagSlugs ?? []).map((t: any) =>
    typeof t === 'string' ? t : str(t?.slug, t?.label, t?.name) || '',
  ).filter(Boolean);
const stateOf = (x: any): string | undefined => {
  const raw = str(x?.state, x?.stateCode, x?.locale?.state, typeof x?.locale === 'string' ? x.locale : undefined);
  return raw && raw.length === 2 ? raw.toUpperCase() : raw;
};
const localeOf = (x: any): string | undefined =>
  str(typeof x?.locale === 'string' ? x.locale : undefined, x?.city, x?.county, x?.district, x?.place);

/* ---------- 50-state scaffold (used until / merged under locales.json) ---------- */
// [code, name, capital, census region] — population intentionally omitted:
// scaffold rows must not carry numbers nobody sourced.
const STATE_SCAFFOLD: Array<[string, string, string, string]> = [
  ['AL','Alabama','Montgomery','South'],['AK','Alaska','Juneau','West'],['AZ','Arizona','Phoenix','West'],
  ['AR','Arkansas','Little Rock','South'],['CA','California','Sacramento','West'],['CO','Colorado','Denver','West'],
  ['CT','Connecticut','Hartford','Northeast'],['DE','Delaware','Dover','South'],['DC','District of Columbia','Washington','South'],
  ['FL','Florida','Tallahassee','South'],['GA','Georgia','Atlanta','South'],['HI','Hawaii','Honolulu','West'],
  ['ID','Idaho','Boise','West'],['IL','Illinois','Springfield','Midwest'],['IN','Indiana','Indianapolis','Midwest'],
  ['IA','Iowa','Des Moines','Midwest'],['KS','Kansas','Topeka','Midwest'],['KY','Kentucky','Frankfort','South'],
  ['LA','Louisiana','Baton Rouge','South'],['ME','Maine','Augusta','Northeast'],['MD','Maryland','Annapolis','South'],
  ['MA','Massachusetts','Boston','Northeast'],['MI','Michigan','Lansing','Midwest'],['MN','Minnesota','Saint Paul','Midwest'],
  ['MS','Mississippi','Jackson','South'],['MO','Missouri','Jefferson City','Midwest'],['MT','Montana','Helena','West'],
  ['NE','Nebraska','Lincoln','Midwest'],['NV','Nevada','Carson City','West'],['NH','New Hampshire','Concord','Northeast'],
  ['NJ','New Jersey','Trenton','Northeast'],['NM','New Mexico','Santa Fe','West'],['NY','New York','Albany','Northeast'],
  ['NC','North Carolina','Raleigh','South'],['ND','North Dakota','Bismarck','Midwest'],['OH','Ohio','Columbus','Midwest'],
  ['OK','Oklahoma','Oklahoma City','South'],['OR','Oregon','Salem','West'],['PA','Pennsylvania','Harrisburg','Northeast'],
  ['RI','Rhode Island','Providence','Northeast'],['SC','South Carolina','Columbia','South'],['SD','South Dakota','Pierre','Midwest'],
  ['TN','Tennessee','Nashville','South'],['TX','Texas','Austin','South'],['UT','Utah','Salt Lake City','West'],
  ['VT','Vermont','Montpelier','Northeast'],['VA','Virginia','Richmond','South'],['WA','Washington','Olympia','West'],
  ['WV','West Virginia','Charleston','South'],['WI','Wisconsin','Madison','Midwest'],['WY','Wyoming','Cheyenne','West'],
];

function loadLocales(): Locales {
  const raw = pick('locales');
  const seededStates = new Map<string, StateLocale>();
  for (const s of asArray(raw?.states, 'states')) {
    const code = String(s.code || '').toUpperCase();
    if (!code) continue;
    seededStates.set(code, {
      code, name: s.name || code, capital: s.capital || '',
      population: typeof s.population === 'number' ? s.population : null,
      region: s.region || '', seeded: s.seeded === true,
    });
  }
  const states = STATE_SCAFFOLD.map(([code, name, capital, region]) => {
    const fromData = seededStates.get(code);
    if (fromData) return { ...fromData, capital: fromData.capital || capital, region: fromData.region || region, name: fromData.name || name };
    // Georgia is seeded by the v3 Gwinnett corpus even before locales.json lands.
    return { code, name, capital, region, population: null, seeded: code === 'GA' };
  });
  for (const [code, s] of seededStates) if (!states.some((x) => x.code === code)) states.push(s);

  let counties: CountyLocale[] = asArray(raw?.counties, 'counties').map((c: any) => ({
    slug: c.slug || slugify(c.name), state: String(c.state || '').toUpperCase(), name: c.name,
    population: typeof c.population === 'number' ? c.population : null, seat: c.seat, seeded: c.seeded === true,
  }));
  let cities: CityLocale[] = asArray(raw?.cities, 'cities').map((c: any) => ({
    slug: c.slug || slugify(c.name), state: String(c.state || '').toUpperCase(), county: c.county,
    name: c.name, population: typeof c.population === 'number' ? c.population : null, seeded: c.seeded === true,
  }));
  if (!counties.length) counties = [{ slug: 'gwinnett', state: 'GA', name: 'Gwinnett County', seat: 'Lawrenceville', population: null, seeded: true }];
  if (!cities.length) cities = [{ slug: 'duluth', state: 'GA', county: 'gwinnett', name: 'Duluth', population: null, seeded: true }];

  const tags: Tag[] = asArray(raw?.tags, 'tags').map((t: any) =>
    typeof t === 'string' ? { slug: slugify(t), label: t } : { slug: t.slug || slugify(t.label || t.name || ''), label: t.label || t.name || t.slug, kind: t.kind },
  ).filter((t) => t.slug);
  return { states, counties, cities, tags };
}

export const locales: Locales = loadLocales();
export const states = locales.states;
export const counties = locales.counties;
export const cities = locales.cities;
export const localeTags = locales.tags;
export const seededStates = states.filter((s) => s.seeded);
export const seededCounties = counties.filter((c) => c.seeded);
export const seededCities = cities.filter((c) => c.seeded);
export const stateByCode = (code: string) => states.find((s) => s.code === String(code).toUpperCase());
export const countiesIn = (code: string) => counties.filter((c) => c.state === code.toUpperCase());
export const citiesIn = (code: string) => cities.filter((c) => c.state === code.toUpperCase());

export const stateHref = (code: string) => `/state/${code.toLowerCase()}`;
export const countyHref = (c: CountyLocale) => `/county/${c.state.toLowerCase()}/${c.slug}`;
export const cityHref = (c: CityLocale) => `/city/${c.state.toLowerCase()}/${c.slug}`;
export const fmtPop = (n?: number | null) =>
  typeof n === 'number' && n > 0 ? n.toLocaleString('en-US') : '—';

export const officialsNational: Official[] = asArray(pick('officials-national'), 'officials', 'people').map((o: any) => {
  const slug = o.slug || o.id || slugify(o.name || '');
  return {
    slug, name: o.name || slug, role: str(o.role, o.title, o.office), level: str(o.level),
    state: stateOf(o), locale: localeOf(o), party: str(o.party), tags: tagsOf(o),
    summary: str(o.summary, o.bio, o.stance_signals), href: `/official/${slug}`,
  };
}).filter((o) => o.slug);

export const entities: Entity[] = asArray(pick('entities'), 'entities', 'orgs').map((e: any) => {
  const slug = e.slug || e.id || slugify(e.name || '');
  return {
    slug, name: e.name || slug, type: str(e.type, e.kind, e.typology), state: stateOf(e),
    locale: localeOf(e), tags: tagsOf(e), summary: str(e.summary, e.description, e.mission),
    href: `/entity/${slug}`,
  };
}).filter((e) => e.slug);

export const users: UserProfile[] = asArray(pick('users'), 'users', 'profiles').map((u: any) => {
  const handle = String(u.handle || u.username || u.slug || slugify(u.name || '')).replace(/^@/, '');
  return {
    handle, name: u.name || u.displayName || handle, type: str(u.type, u.kind, u.role),
    state: stateOf(u), locale: localeOf(u), tags: tagsOf(u),
    summary: str(u.summary, u.bio), href: `/u/${handle}`,
  };
}).filter((u) => u.handle);

export const posts: Post[] = asArray(pick('posts'), 'posts').map((p: any) => {
  const slug = p.slug || p.id || slugify(p.title || '');
  return {
    slug, title: p.title || p.headline || slug, author: str(p.author, p.authorHandle, p.by),
    kind: str(p.kind, p.type), state: stateOf(p), locale: localeOf(p), tags: tagsOf(p),
    summary: str(p.summary, p.excerpt, p.body, p.text)?.slice(0, 240), href: `/post/${slug}`,
  };
}).filter((p) => p.slug);

/** True once the data lane's files are actually in the tree. */
export const dataLanePresent = {
  locales: pick('locales') !== undefined,
  officials: pick('officials-national') !== undefined,
  entities: pick('entities') !== undefined,
  users: pick('users') !== undefined,
  posts: pick('posts') !== undefined,
};

/* ---------- repository interface (local now, DB later) ---------- */
export interface PolisRepository {
  readonly kind: 'local' | 'db';
  listStates(): Promise<StateLocale[]>;
  getState(code: string): Promise<StateLocale | undefined>;
  listCounties(state?: string): Promise<CountyLocale[]>;
  listCities(state?: string): Promise<CityLocale[]>;
  listOfficials(state?: string): Promise<Official[]>;
  listEntities(state?: string): Promise<Entity[]>;
  listUsers(state?: string): Promise<UserProfile[]>;
  listPosts(state?: string): Promise<Post[]>;
  listTags(): Promise<Tag[]>;
}

const inState = <T extends { state?: string }>(rows: T[], state?: string) =>
  state ? rows.filter((r) => !r.state || r.state === state.toUpperCase()) : rows;

export class LocalRepository implements PolisRepository {
  readonly kind = 'local' as const;
  async listStates() { return states; }
  async getState(code: string) { return stateByCode(code); }
  async listCounties(state?: string) { return state ? countiesIn(state) : counties; }
  async listCities(state?: string) { return state ? citiesIn(state) : cities; }
  async listOfficials(state?: string) { return inState(officialsNational, state); }
  async listEntities(state?: string) { return inState(entities, state); }
  async listUsers(state?: string) { return inState(users, state); }
  async listPosts(state?: string) { return inState(posts, state); }
  async listTags() { return localeTags; }
}

export class NotConfiguredError extends Error {
  constructor(what = 'database') {
    super(`POLIS ${what} is not configured. Set DATABASE_URL / Supabase env (see .env.example and docs/DB_AUTH.md); until then LocalRepository serves the static seed data.`);
    this.name = 'NotConfiguredError';
  }
}

/** Stub: same interface, no fake success. Wire a Postgres client here later. */
export class DbRepository implements PolisRepository {
  readonly kind = 'db' as const;
  constructor(private connectionString?: string) {}
  private fail(): never {
    throw new NotConfiguredError(this.connectionString ? 'database client (stub — not implemented yet)' : 'database');
  }
  async listStates(): Promise<StateLocale[]> { return this.fail(); }
  async getState(): Promise<StateLocale | undefined> { return this.fail(); }
  async listCounties(): Promise<CountyLocale[]> { return this.fail(); }
  async listCities(): Promise<CityLocale[]> { return this.fail(); }
  async listOfficials(): Promise<Official[]> { return this.fail(); }
  async listEntities(): Promise<Entity[]> { return this.fail(); }
  async listUsers(): Promise<UserProfile[]> { return this.fail(); }
  async listPosts(): Promise<Post[]> { return this.fail(); }
  async listTags(): Promise<Tag[]> { return this.fail(); }
}

export function getRepository(): PolisRepository {
  const url = (globalThis as any).process?.env?.DATABASE_URL as string | undefined;
  // Even with a URL set, the DB client is not implemented in v0.5.0 — return
  // the stub so callers fail loudly instead of silently reading stale seeds.
  return url ? new DbRepository(url) : new LocalRepository();
}
