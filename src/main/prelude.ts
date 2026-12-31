/**
 * POLIS prelude — the constants and guardrails every other module may assume.
 *
 * Import order contract (v0.5.0): `main/prelude` is a leaf. It imports nothing
 * from the app, so routes/services/screens can all depend on it without cycles.
 * `main/main.ts` is the boot sequence built on top of it; `main/index.ts` is
 * the only entry other code should import from.
 *
 * What lives here: identity/version, locale defaults, and the "secure by
 * default" policy values (path safety, public-env allowlist, response-header
 * intent). What does NOT live here: data, routing tables, UI, secrets.
 * No secret may ever be read in the prelude — this module is safe to bundle
 * for the browser, and the allowlist below is how that stays true.
 */

export const APP_NAME = 'POLIS';
export const APP_LONG_NAME = "People's Oversight & Local Intelligence System";
export const POLIS_VERSION = '0.9.0';

/** Canonical production origin, used when no request/site origin exists. */
export const CANONICAL_ORIGIN = 'https://gwinnett-townhall.vercel.app';

export const DEFAULT_LOCALE = 'en';
export const SUPPORTED_LOCALES = ['en', 'es', 'zh', 'tl', 'vi'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

/**
 * Only PUBLIC_-prefixed env vars may reach client code. `publicEnv()` is the
 * single gate: asking for anything else returns undefined instead of leaking
 * a server secret into a bundle by accident.
 */
const PUBLIC_ENV_PREFIX = 'PUBLIC_';
export function publicEnv(name: string): string | undefined {
  if (!name.startsWith(PUBLIC_ENV_PREFIX)) return undefined;
  const env = (import.meta as any).env as Record<string, string | undefined> | undefined;
  const value = env?.[name];
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

/**
 * Response-header intent for the host/Layout lane. POLIS is a static build,
 * so these are policy data, not applied headers: the deploy host (Vercel
 * config) or a future SSR adapter applies them. Kept here so there is one
 * auditable place that says what "secure" means for this app.
 */
export const SECURE_HEADERS: Readonly<Record<string, string>> = Object.freeze({
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(self)',
});

/**
 * A route path is safe to generate/link iff it is a clean absolute path:
 * leading slash, no traversal, no backslashes, no empty segments, no
 * whitespace or control characters. Dynamic segments come from seed data,
 * so this is the check that keeps a malformed slug from becoming a
 * malformed (or escaping) URL at build time.
 */
export function isSafeRoutePath(path: string): boolean {
  if (typeof path !== 'string' || !path.startsWith('/')) return false;
  if (path === '/') return true;
  if (/[\s\\\u0000-\u001f\u007f]/.test(path)) return false;
  if (path.includes('..') || path.includes('//') || path.endsWith('/')) return false;
  return path
    .slice(1)
    .split('/')
    .every((seg) => /^[a-z0-9][a-z0-9._~-]*$/i.test(seg));
}

/** Slug shape for a single dynamic segment (state code, handle, entry slug). */
export function isSafeSegment(segment: string): boolean {
  return /^[a-z0-9][a-z0-9._~-]*$/i.test(segment) && !segment.includes('..');
}
