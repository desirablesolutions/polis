/**
 * POLIS geolocation — permission-gated, session-only, never stored/sent.
 *
 * `locateNearestLocale()` asks the browser for a position ONLY when called
 * (wire it to an explicit button click), resolves it in memory to the
 * nearest seeded POLIS locale by haversine distance, and returns just that
 * place + a rounded distance. The raw coordinates are never returned,
 * never written to storage, and never transmitted — they exist in one
 * local variable for the duration of the nearest-place computation.
 * What the caller may persist is the resulting named locale filter
 * (see ./locale-filter), e.g. { state:'GA', county:'gwinnett-ga', … }.
 *
 * Coordinate source: src/data/locales.json carries no lat/lng today, so
 * this module embeds approximate public city-center / county-seat /
 * state-centroid coordinates for every seeded locale, keyed by the exact
 * slugs/codes in locales.json. `placesFromLocales()` merges the JSON over
 * this table and prefers lat/lng from the JSON if a future data lane adds
 * them — no component changes needed then.
 */

import type { LocaleFilter, LocaleLevel } from './locale-filter';

export interface LocalePlace {
  /** Stable id: 'nation', state code, or county/city slug. */
  id: string;
  level: LocaleLevel;
  name: string;
  state?: string;
  county?: string;
  city?: string;
  lat: number;
  lng: number;
  population?: number | null;
  seeded: boolean;
  /** Canonical route: /nation, /state/ga, /county/ga/gwinnett-ga, /city/ga/duluth-ga */
  href: string;
  /** Display label, e.g. 'Duluth, Gwinnett County, GA'. */
  label: string;
}

/* Approximate coordinates (city centers / county seats / state centroids).
   Good to a few km — plenty for globe markers and nearest-locale lookup;
   NOT survey or boundary data, and labeled approximate in the UI. */
const CITY_COORDS: Record<string, [number, number]> = {
  'lawrenceville-ga': [33.956, -83.988], 'duluth-ga': [34.003, -84.145],
  'atlanta-ga': [33.749, -84.388], 'decatur-ga': [33.775, -84.296],
  'marietta-ga': [33.953, -84.55], 'savannah-ga': [32.081, -81.091],
  'athens-ga': [33.951, -83.358], 'chicago-il': [41.878, -87.63],
  'houston-tx': [29.76, -95.37], 'phoenix-az': [33.449, -112.074],
  'los-angeles-ca': [34.052, -118.244], 'seattle-wa': [47.606, -122.332],
  'miami-fl': [25.762, -80.192], 'detroit-mi': [42.331, -83.046],
  'philadelphia-pa': [39.953, -75.165], 'austin-tx': [30.267, -97.743],
  'denver-co': [39.739, -104.99], 'minneapolis-mn': [44.978, -93.265],
  'pittsburgh-pa': [40.441, -79.996], 'portland-or': [45.515, -122.679],
  'raleigh-nc': [35.78, -78.639], 'nashville-tn': [36.163, -86.782],
  'new-york-ny': [40.713, -74.006], 'washington-dc': [38.907, -77.037],
};

const COUNTY_COORDS: Record<string, [number, number]> = {
  'gwinnett-ga': [33.959, -83.917], 'fulton-ga': [33.79, -84.467],
  'dekalb-ga': [33.772, -84.227], 'cobb-ga': [33.899, -84.57],
  'chatham-ga': [32.028, -81.106], 'clarke-ga': [33.947, -83.389],
  'cook-il': [41.737, -87.697], 'harris-tx': [29.859, -95.393],
  'maricopa-az': [33.349, -112.491], 'los-angeles-ca': [34.32, -118.225],
  'king-wa': [47.491, -121.834], 'miami-dade-fl': [25.612, -80.512],
  'wayne-mi': [42.279, -83.237], 'philadelphia-pa': [39.953, -75.165],
  'travis-tx': [30.328, -97.777], 'denver-co': [39.739, -104.99],
  'hennepin-mn': [45.006, -93.476], 'allegheny-pa': [40.473, -79.981],
  'multnomah-or': [45.547, -122.417], 'wake-nc': [35.789, -78.55],
  'davidson-tn': [36.166, -86.777], 'new-york-ny': [40.777, -73.969],
  'district-of-columbia-dc': [38.907, -77.037],
};

/* Seeded-state centroids (only states seeded in locales.json). */
const STATE_COORDS: Record<string, [number, number]> = {
  AZ: [34.274, -111.66], CA: [37.2, -119.6], CO: [39.0, -105.5],
  DC: [38.907, -77.037], FL: [27.833, -81.717], GA: [32.641, -83.442],
  IL: [40.042, -89.196], MI: [44.347, -85.41], MN: [46.392, -94.636],
  NY: [43.0, -75.5], NC: [35.539, -79.387], OR: [43.939, -120.572],
  PA: [40.878, -77.8], TN: [35.858, -86.35], TX: [31.475, -99.331],
  WA: [47.38, -120.447],
};

export const NATION_PLACE: LocalePlace = {
  id: 'nation', level: 'nation', name: 'United States',
  lat: 39.8, lng: -98.6, seeded: true, href: '/nation', label: 'United States',
};

/** Shape of src/data/locales.json (lat/lng optional, future-proof). */
export interface LocalesJson {
  states?: Array<{ code: string; name: string; population?: number; seeded?: boolean; lat?: number; lng?: number }>;
  counties?: Array<{ slug: string; state: string; name: string; population?: number; seeded?: boolean; lat?: number; lng?: number }>;
  cities?: Array<{ slug: string; state: string; county?: string; name: string; population?: number; seeded?: boolean; lat?: number; lng?: number }>;
}

const titleCaseSlug = (slug: string) =>
  slug.replace(/-[a-z]{2}$/i, '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * Build the place catalog from locales.json, merging embedded coordinates.
 * Only seeded locales with known coordinates become places (markers and
 * nearest-locale candidates); unseeded scaffold states stay list-only.
 * With no argument, builds from the embedded tables alone (names derived
 * from slugs) so components work standalone without a data prop.
 */
export function placesFromLocales(locales?: LocalesJson | null): LocalePlace[] {
  const places: LocalePlace[] = [NATION_PLACE];
  const countyName = new Map<string, string>();

  const counties: NonNullable<LocalesJson['counties']> = locales?.counties?.length
    ? locales.counties
    : Object.keys(COUNTY_COORDS).map((slug) => ({
        slug, state: slug.slice(-2).toUpperCase(),
        name: `${titleCaseSlug(slug)} County`, seeded: true,
      }));
  for (const c of counties) countyName.set(c.slug, c.name);

  const states: NonNullable<LocalesJson['states']> = locales?.states?.length
    ? locales.states.filter((s) => s.seeded)
    : Object.keys(STATE_COORDS).map((code) => ({ code, name: code, seeded: true }));
  for (const s of states) {
    const coord = typeof s.lat === 'number' && typeof s.lng === 'number'
      ? [s.lat, s.lng] as [number, number] : STATE_COORDS[s.code];
    if (!coord) continue;
    places.push({
      id: s.code, level: 'state', name: s.name, state: s.code,
      lat: coord[0], lng: coord[1], population: s.population ?? null,
      seeded: true, href: `/state/${s.code.toLowerCase()}`,
      label: `${s.name} (${s.code})`,
    });
  }

  for (const c of counties) {
    if (locales?.counties?.length && !c.seeded) continue;
    const coord = typeof c.lat === 'number' && typeof c.lng === 'number'
      ? [c.lat, c.lng] as [number, number] : COUNTY_COORDS[c.slug];
    if (!coord) continue;
    places.push({
      id: c.slug, level: 'county', name: c.name, state: c.state, county: c.slug,
      lat: coord[0], lng: coord[1], population: c.population ?? null,
      seeded: true, href: `/county/${c.state.toLowerCase()}/${c.slug}`,
      label: `${c.name}, ${c.state}`,
    });
  }

  const cities: NonNullable<LocalesJson['cities']> = locales?.cities?.length
    ? locales.cities
    : Object.keys(CITY_COORDS).map((slug) => ({
        slug, state: slug.slice(-2).toUpperCase(), name: titleCaseSlug(slug), seeded: true,
        county: undefined as string | undefined,
      }));
  for (const c of cities) {
    if (locales?.cities?.length && !c.seeded) continue;
    const coord = typeof c.lat === 'number' && typeof c.lng === 'number'
      ? [c.lat, c.lng] as [number, number] : CITY_COORDS[c.slug];
    if (!coord) continue;
    const county = c.county ? countyName.get(c.county) : undefined;
    places.push({
      id: c.slug, level: 'city', name: c.name, state: c.state,
      county: c.county, city: c.slug,
      lat: coord[0], lng: coord[1], population: c.population ?? null,
      seeded: true, href: `/city/${c.state.toLowerCase()}/${c.slug}`,
      label: [c.name, county, c.state].filter(Boolean).join(', '),
    });
  }
  return places;
}

/** Default catalog (embedded tables; pass locales.json for real names/pops). */
export const SEEDED_PLACES: LocalePlace[] = placesFromLocales();

/** The locale filter that scopes POLIS to a place. */
export function filterForPlace(place: LocalePlace): LocaleFilter | null {
  if (place.level === 'nation' || !place.state) return null;
  return {
    state: place.state,
    county: place.level === 'county' || place.level === 'city' ? place.county ?? (place.level === 'county' ? place.id : undefined) : undefined,
    city: place.level === 'city' ? place.city ?? place.id : undefined,
    label: place.label,
  };
}

/* ------------------------------------------------------------------ */
/* Distance                                                            */
/* ------------------------------------------------------------------ */

const EARTH_RADIUS_KM = 6371;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in km between two lat/lng points. */
export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Nearest place to a point. Defaults to seeded cities (the finest scope);
 * falls back to counties, then states, if a catalog lacks cities.
 * Pure function — the point is used and discarded by the caller.
 */
export function nearestPlace(
  point: { lat: number; lng: number },
  places: readonly LocalePlace[] = SEEDED_PLACES,
): { place: LocalePlace; distanceKm: number } | null {
  for (const level of ['city', 'county', 'state'] as const) {
    let best: { place: LocalePlace; distanceKm: number } | null = null;
    for (const place of places) {
      if (place.level !== level) continue;
      const distanceKm = haversineKm(point, place);
      if (!best || distanceKm < best.distanceKm) best = { place, distanceKm };
    }
    if (best) return best;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Permission-gated locate                                             */
/* ------------------------------------------------------------------ */

export type LocateResult =
  | { status: 'ok'; place: LocalePlace; distanceKm: number; filter: LocaleFilter | null }
  | { status: 'denied' }
  | { status: 'unavailable' }
  | { status: 'timeout' }
  | { status: 'unsupported' };

export function geolocationSupported(): boolean {
  return typeof navigator !== 'undefined' && 'geolocation' in navigator;
}

/** Current permission state without prompting, when the browser allows asking. */
export async function geolocationPermission(): Promise<PermissionState | 'unknown'> {
  try {
    if (typeof navigator === 'undefined' || !navigator.permissions?.query) return 'unknown';
    const status = await navigator.permissions.query({ name: 'geolocation' });
    return status.state;
  } catch {
    return 'unknown';
  }
}

/**
 * Ask for the device position (browser shows its own permission prompt)
 * and resolve it to the nearest seeded locale. Call ONLY from an explicit
 * user action. Coordinates never leave this function: the result carries
 * the named place and a distance rounded to whole km.
 */
export function locateNearestLocale(
  places: readonly LocalePlace[] = SEEDED_PLACES,
  options: { timeoutMs?: number } = {},
): Promise<LocateResult> {
  if (!geolocationSupported()) return Promise.resolve({ status: 'unsupported' });
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // Session-only: read once, compute, let it go out of scope.
        const point = { lat: position.coords.latitude, lng: position.coords.longitude };
        const hit = nearestPlace(point, places);
        if (!hit) {
          resolve({ status: 'unavailable' });
          return;
        }
        resolve({
          status: 'ok',
          place: hit.place,
          distanceKm: Math.round(hit.distanceKm),
          filter: filterForPlace(hit.place),
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) resolve({ status: 'denied' });
        else if (error.code === error.TIMEOUT) resolve({ status: 'timeout' });
        else resolve({ status: 'unavailable' });
      },
      {
        enableHighAccuracy: false, // city-level is all POLIS needs
        timeout: options.timeoutMs ?? 10_000,
        maximumAge: 5 * 60_000,
      },
    );
  });
}

/** '12 km (7 mi)' — distances in the UI are always approximate. */
export function formatDistanceKm(km: number): string {
  const mi = km * 0.621371;
  const fmt = (n: number) => (n < 10 ? n.toFixed(1) : String(Math.round(n)));
  return `${fmt(km)} km (${fmt(mi)} mi)`;
}
