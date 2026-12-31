/**
 * POLIS boot sequence — boot / init / secure.
 *
 * POLIS is a static Astro build, so "boot" is a build-time (and dev-server)
 * act, not a browser one: `src/pages/[...path].astro` calls `boot()` inside
 * `getStaticPaths()`, which validates the route registry before a single page
 * is generated. If the registry is malformed, the build fails loudly here
 * instead of shipping a half-routed site.
 *
 *   boot()    validate the registry + screens, return the app context
 *   init()    derive runtime context (version, origin, locale) — pure, no I/O
 *   secure()  assert every concrete path about to be generated is safe
 *
 * Boundary: main may import routes + prelude. Routes may import prelude only
 * (never main — that would cycle). Screens/components/ui never import main;
 * they receive everything through props.
 */
import { ROUTES, type RouteDef } from '../routes/registry';
import {
  APP_LONG_NAME,
  APP_NAME,
  CANONICAL_ORIGIN,
  DEFAULT_LOCALE,
  POLIS_VERSION,
  SECURE_HEADERS,
  isSafeRoutePath,
  publicEnv,
} from './prelude';

export interface AppContext {
  name: string;
  longName: string;
  version: string;
  origin: string;
  locale: string;
  routePatterns: number;
  secureHeaders: Readonly<Record<string, string>>;
}

export class BootError extends Error {
  constructor(message: string) {
    super(`POLIS boot failed: ${message}`);
    this.name = 'BootError';
  }
}

/** init — pure derivation of the app context. Safe anywhere, no side effects. */
export function init(): AppContext {
  return {
    name: APP_NAME,
    longName: APP_LONG_NAME,
    version: POLIS_VERSION,
    origin: (publicEnv('PUBLIC_SITE_URL') || CANONICAL_ORIGIN).replace(/\/$/, ''),
    locale: DEFAULT_LOCALE,
    routePatterns: ROUTES.length,
    secureHeaders: SECURE_HEADERS,
  };
}

/**
 * secure — the last gate before generation. Every concrete URL the router is
 * about to emit must be a clean absolute path (see prelude.isSafeRoutePath).
 * Throws BootError listing every offender rather than failing one at a time.
 */
export function secure(urls: Iterable<string>): void {
  const bad = [...urls].filter((u) => !isSafeRoutePath(u));
  if (bad.length) {
    throw new BootError(`unsafe route path(s): ${bad.join(', ')}`);
  }
}

function validateRegistry(routes: readonly RouteDef[], screenKeys?: Iterable<string>): void {
  const ids = new Set<string>();
  const patterns = new Set<string>();
  for (const route of routes) {
    if (ids.has(route.id)) throw new BootError(`duplicate route id "${route.id}"`);
    if (patterns.has(route.pattern)) throw new BootError(`duplicate route pattern "${route.pattern}"`);
    ids.add(route.id);
    patterns.add(route.pattern);
    if (!route.pattern.startsWith('/')) {
      throw new BootError(`route "${route.id}" pattern must start with "/": ${route.pattern}`);
    }
    if (!route.screen.endsWith('Screen')) {
      throw new BootError(`route "${route.id}" screen must be a *Screen component: ${route.screen}`);
    }
    // Pattern params and expansion must agree: a [param] pattern needs a
    // collection expansion, a static pattern must not declare one.
    const params = [...route.pattern.matchAll(/\[([a-zA-Z]+)\]/g)].map((m) => m[1]);
    if (params.length && route.expansion.kind !== 'collection') {
      throw new BootError(`route "${route.id}" has params [${params}] but expansion is "${route.expansion.kind}"`);
    }
    if (!params.length && route.expansion.kind === 'collection') {
      throw new BootError(`route "${route.id}" is static but declares a collection expansion`);
    }
  }
  if (screenKeys) {
    const available = new Set([...screenKeys].map((k) => k.split('/').pop()?.replace(/\.astro$/, '')));
    const missing = routes.filter((r) => !available.has(r.screen));
    if (missing.length) {
      throw new BootError(
        `route screen(s) not found in src/screens/: ${missing.map((r) => `${r.id} -> ${r.screen}`).join(', ')}`,
      );
    }
  }
}

let booted: AppContext | undefined;

/**
 * boot — validate once, return the context. `screenKeys` are the keys of the
 * catch-all's `import.meta.glob('../screens/*.astro')`, passed in so main
 * never needs filesystem access and stays bundle-safe.
 */
export function boot(screenKeys?: Iterable<string>): AppContext {
  validateRegistry(ROUTES, screenKeys);
  booted ??= init();
  return booted;
}
