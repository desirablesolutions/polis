/**
 * POLIS locale filter — the one scoping contract every screen can import.
 *
 * A filter says "show me this place": `{ state, county, city, label }`.
 * It is stored on-device only, in localStorage under `polis:locale-filter`,
 * and broadcast on `polis:locale-filter-change` (plus the native `storage`
 * event, so other tabs stay in sync). It never contains coordinates — the
 * geolocation service resolves a position to a named seeded locale and only
 * that name/slug set is ever written here.
 *
 * Usage in any island/screen:
 *   import { readLocaleFilter, subscribeLocaleFilter, filterByLocale }
 *     from '../services/locale-filter';
 *   const visible = filterByLocale(posts, readLocaleFilter());
 *
 * Slug conventions in the seed data: state = 'GA', county = 'gwinnett-ga',
 * city = 'duluth-ga'. Older/local rows may carry bare slugs ('gwinnett',
 * 'duluth'), so matching normalizes the trailing `-<state>` suffix away.
 */

export type LocaleLevel = 'nation' | 'state' | 'county' | 'city';

export interface LocaleFilter {
  /** Two-letter state code, uppercase, e.g. 'GA'. Absent = whole nation. */
  state?: string;
  /** County slug as in locales.json, e.g. 'gwinnett-ga'. */
  county?: string;
  /** City slug as in locales.json, e.g. 'duluth-ga'. */
  city?: string;
  /** Human label, e.g. 'Duluth, Gwinnett County, GA'. Display only. */
  label?: string;
}

export const LOCALE_FILTER_KEY = 'polis:locale-filter';
export const LOCALE_FILTER_EVENT = 'polis:locale-filter-change';

/** The deepest level a filter pins down. */
export function filterLevel(filter: LocaleFilter | null | undefined): LocaleLevel {
  if (!filter) return 'nation';
  if (filter.city) return 'city';
  if (filter.county) return 'county';
  if (filter.state) return 'state';
  return 'nation';
}

export function isFilterActive(filter: LocaleFilter | null | undefined): boolean {
  return filterLevel(filter) !== 'nation';
}

/** Route for the place a filter points at. */
export function filterHref(filter: LocaleFilter | null | undefined): string {
  if (!filter?.state) return '/nation';
  const st = filter.state.toLowerCase();
  if (filter.city) return `/city/${st}/${filter.city}`;
  if (filter.county) return `/county/${st}/${filter.county}`;
  return `/state/${st}`;
}

export function describeFilter(filter: LocaleFilter | null | undefined): string {
  if (!isFilterActive(filter)) return 'Whole nation';
  if (filter?.label) return filter.label;
  const parts = [filter?.city, filter?.county, filter?.state].filter(Boolean) as string[];
  return parts
    .map((p) => p.replace(/-[a-z]{2}$/i, '').replace(/-/g, ' '))
    .map((p) => (p.length === 2 ? p.toUpperCase() : p.replace(/\b\w/g, (c) => c.toUpperCase())))
    .join(', ');
}

function sanitize(raw: unknown): LocaleFilter | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
  const filter: LocaleFilter = {
    state: str(r.state)?.toUpperCase(),
    county: str(r.county)?.toLowerCase(),
    city: str(r.city)?.toLowerCase(),
    label: str(r.label),
  };
  // A county/city without its state cannot be routed or matched reliably.
  if (!filter.state) return null;
  return filter;
}

/** Read the persisted filter. Returns null on the server / when unset. */
export function readLocaleFilter(): LocaleFilter | null {
  if (typeof window === 'undefined') return null;
  try {
    return sanitize(JSON.parse(window.localStorage.getItem(LOCALE_FILTER_KEY) || 'null'));
  } catch {
    return null;
  }
}

function broadcast(filter: LocaleFilter | null): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<LocaleFilter | null>(LOCALE_FILTER_EVENT, { detail: filter }));
}

/** Persist + broadcast a filter. Pass null (or a nation-level filter) to clear. */
export function writeLocaleFilter(filter: LocaleFilter | null): LocaleFilter | null {
  const clean = sanitize(filter);
  if (typeof window !== 'undefined') {
    try {
      if (clean) window.localStorage.setItem(LOCALE_FILTER_KEY, JSON.stringify(clean));
      else window.localStorage.removeItem(LOCALE_FILTER_KEY);
    } catch {
      /* private mode / quota: the in-memory broadcast below still applies */
    }
  }
  broadcast(clean);
  return clean;
}

export function clearLocaleFilter(): void {
  writeLocaleFilter(null);
}

/**
 * Subscribe to filter changes (this tab via CustomEvent, other tabs via
 * `storage`). Returns an unsubscribe function. The callback receives the
 * new filter, or null when cleared.
 */
export function subscribeLocaleFilter(
  cb: (filter: LocaleFilter | null) => void,
): () => void {
  if (typeof window === 'undefined') return () => {};
  const onEvent = (e: Event) => cb((e as CustomEvent<LocaleFilter | null>).detail ?? null);
  const onStorage = (e: StorageEvent) => {
    if (e.key === LOCALE_FILTER_KEY) cb(readLocaleFilter());
  };
  window.addEventListener(LOCALE_FILTER_EVENT, onEvent);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(LOCALE_FILTER_EVENT, onEvent);
    window.removeEventListener('storage', onStorage);
  };
}

/* ------------------------------------------------------------------ */
/* Matching                                                            */
/* ------------------------------------------------------------------ */

/** Anything locale-tagged: posts, users, entities, officials… */
export interface LocaleTagged {
  state?: string | null;
  county?: string | null;
  city?: string | null;
  /** Some rows carry a single locale slug instead of county/city. */
  locale?: string | null;
}

/** 'gwinnett-ga' and 'gwinnett' are the same county; compare suffix-free. */
export function normalizeLocaleSlug(slug: string | null | undefined, state?: string): string {
  if (!slug) return '';
  let s = String(slug).trim().toLowerCase();
  if (state) {
    const suffix = `-${state.toLowerCase()}`;
    if (s.endsWith(suffix)) s = s.slice(0, -suffix.length);
  } else {
    // No state context: strip a trailing two-letter segment only when a
    // longer name precedes it ('duluth-ga' → 'duluth', 'new-york-ny' → 'new-york').
    s = s.replace(/-([a-z]{2})$/, (m, _code, offset: number) => (offset > 2 ? '' : m));
  }
  return s;
}

export function localeSlugMatches(
  a: string | null | undefined,
  b: string | null | undefined,
  state?: string,
): boolean {
  if (!a || !b) return false;
  return normalizeLocaleSlug(a, state) === normalizeLocaleSlug(b, state);
}

/**
 * Does a locale-tagged row fall inside the filter's scope?
 *
 * Scope is containment, not equality: a state filter includes every county
 * and city in it; a county filter includes its cities. A row tagged only
 * at a *broader* level than the filter (e.g. state-only row, city filter)
 * is excluded — POLIS does not claim a statewide item is local to a city.
 * Rows with no locale tags at all are excluded whenever a filter is active
 * (they cannot be proven in-scope); with no filter, everything matches.
 */
export function matchesLocaleFilter(
  item: LocaleTagged,
  filter: LocaleFilter | null | undefined,
): boolean {
  if (!isFilterActive(filter)) return true;
  const f = filter as LocaleFilter;
  if (!item.state || item.state.toUpperCase() !== f.state) return false;
  if (f.city) {
    return (
      localeSlugMatches(item.city, f.city, f.state) ||
      localeSlugMatches(item.locale, f.city, f.state)
    );
  }
  if (f.county) {
    return (
      localeSlugMatches(item.county, f.county, f.state) ||
      localeSlugMatches(item.locale, f.county, f.state)
    );
  }
  return true; // state scope
}

/** Convenience: `filterByLocale(posts, readLocaleFilter())`. */
export function filterByLocale<T extends LocaleTagged>(
  items: readonly T[],
  filter: LocaleFilter | null | undefined,
): T[] {
  if (!isFilterActive(filter)) return [...items];
  return items.filter((item) => matchesLocaleFilter(item, filter));
}
