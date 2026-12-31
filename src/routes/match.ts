/**
 * POLIS route matching — pattern → params, id → href, unknown → error.
 *
 * Pure functions over the registry (no data access): safe in browser code,
 * the shell nav, and tests. Concrete-path generation from data lives in
 * generate.ts; this module only knows patterns.
 */
import { ERROR_ROUTE, ROUTES, routeById, type RouteDef } from './registry';

export interface RouteMatch {
  route: RouteDef;
  params: Record<string, string>;
  /** True when nothing matched and this is the error-route fallback. */
  fallback: boolean;
}

/** '/people/' → '/people'; '' → '/'; query/hash stripped. */
export function normalizePath(pathname: string): string {
  let path = String(pathname || '/').split(/[?#]/)[0];
  if (!path.startsWith('/')) path = `/${path}`;
  if (path.length > 1) path = path.replace(/\/+$/, '');
  return path || '/';
}

const patternSegments = (pattern: string): string[] =>
  pattern === '/' ? [] : pattern.slice(1).split('/');

const isParam = (segment: string): boolean => segment.startsWith('[') && segment.endsWith(']');

/**
 * Match a pathname against the registry. Static segments outrank params at
 * the same position (so /news/sources beats /news/source/[slug] shapes and
 * /people beats /people/[slug] by length). Unknown paths resolve to the
 * error route with `fallback: true` — the router never returns undefined.
 */
export function matchRoute(pathname: string): RouteMatch {
  const path = normalizePath(pathname);
  const segments = path === '/' ? [] : path.slice(1).split('/').map(decodeURIComponent);
  let best: { route: RouteDef; params: Record<string, string>; score: number } | undefined;

  for (const route of ROUTES) {
    const parts = patternSegments(route.pattern);
    if (parts.length !== segments.length) continue;
    const params: Record<string, string> = {};
    let score = 0;
    let ok = true;
    for (let i = 0; i < parts.length; i++) {
      if (isParam(parts[i])) {
        params[parts[i].slice(1, -1)] = segments[i];
        score += 1;
      } else if (parts[i] === segments[i]) {
        score += 2;
      } else {
        ok = false;
        break;
      }
    }
    if (ok && (!best || score > best.score)) best = { route, params, score };
  }

  if (best) return { route: best.route, params: best.params, fallback: false };
  return { route: ERROR_ROUTE, params: {}, fallback: true };
}

/** Fill a pattern's [params]. Throws on a missing param — never emit '[slug]'. */
export function fillPattern(pattern: string, params: Record<string, string>): string {
  return pattern.replace(/\[([a-zA-Z]+)\]/g, (_, name: string) => {
    const value = params[name];
    if (!value) throw new Error(`POLIS routes: missing param "${name}" for pattern ${pattern}`);
    return encodeURIComponent(value);
  });
}

/** Link by route id: hrefFor('person', { slug: 'ben-ku' }) → '/people/ben-ku'. */
export function hrefFor(id: string, params: Record<string, string> = {}): string {
  const route = routeById(id);
  if (!route) throw new Error(`POLIS routes: unknown route id "${id}"`);
  return fillPattern(route.pattern, params);
}

/** Param names declared by a pattern, in order. */
export function patternParams(pattern: string): string[] {
  return patternSegments(pattern).filter(isParam).map((s) => s.slice(1, -1));
}
