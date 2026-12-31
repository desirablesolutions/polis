/**
 * Breadcrumb trail builder (v0.5.0 integration) — Nation › State › County ›
 * City › leaf, resolved against the repository locales.
 *
 * Profile data is inconsistent about place shape: national rows carry slugs
 * ('gwinnett-ga', 'duluth-ga'), Gwinnett dossier rows carry names
 * ('Gwinnett'). This resolver accepts either, links only seeded locales
 * (the only county/city routes that exist), and keeps an unresolved place
 * as an unlinked crumb rather than dropping it or inventing a URL.
 *
 * Server/build use from .astro screens; returns plain Crumb data for
 * src/components/Breadcrumbs.tsx.
 */
import type { Crumb } from '../components/Breadcrumbs';
import {
  cities,
  cityHref,
  counties,
  countyHref,
  stateByCode,
  stateHref,
} from './repository';

export interface TrailPlace {
  state?: string;
  county?: string;
  city?: string;
  /** Current page label appended last (profile name, section, …). */
  leaf?: string;
}

const norm = (v?: string) => (v || '').trim().toLowerCase();
const bare = (slug: string) => slug.replace(/-[a-z]{2}$/, '');

function resolveCounty(state: string | undefined, county?: string) {
  const want = norm(county);
  if (!want) return undefined;
  return counties.find(
    (c) =>
      (!state || c.state === state) &&
      (c.slug === want ||
        bare(c.slug) === bare(want) ||
        norm(c.name) === want ||
        norm(c.name.replace(/ county$/i, '')) === want),
  );
}

function resolveCity(state: string | undefined, city?: string) {
  const want = norm(city);
  if (!want) return undefined;
  return cities.find(
    (c) =>
      (!state || c.state === state) &&
      (c.slug === want || bare(c.slug) === bare(want) || norm(c.name) === want),
  );
}

/** Nation › State › County › City › leaf trail for any locale/profile. */
export function breadcrumbTrail(place: TrailPlace): Crumb[] {
  const trail: Crumb[] = [{ label: 'Nation', href: '/nation' }];
  const state = place.state?.trim().toUpperCase() || undefined;
  const st = state ? stateByCode(state) : undefined;
  if (state) {
    trail.push(
      st
        ? { label: st.name, href: stateHref(st.code) }
        : { label: state },
    );
  }

  const city = resolveCity(state, place.city);
  // A resolved city knows its county even when the profile omits it.
  const county =
    resolveCounty(state, place.county) ??
    (city?.county ? resolveCounty(state, city.county) : undefined);

  if (county) {
    trail.push(
      county.seeded
        ? { label: county.name, href: countyHref(county) }
        : { label: county.name },
    );
  } else if (place.county) {
    trail.push({ label: place.county });
  }

  if (city) {
    trail.push(
      city.seeded
        ? { label: city.name, href: cityHref(city) }
        : { label: city.name },
    );
  } else if (place.city) {
    trail.push({ label: place.city });
  }

  if (place.leaf) trail.push({ label: place.leaf });
  return trail;
}
