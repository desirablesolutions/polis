/**
 * POLIS main — the single entry point for boot/init/secure and app identity.
 *
 *   import { boot, init, secure, POLIS_VERSION } from '../main';
 *
 * `prelude.ts` holds the leaf constants/policy; `main.ts` holds the boot
 * sequence. Import from here, not from the individual files, so the boot
 * contract has exactly one public surface.
 */
export { boot, init, secure, BootError, type AppContext } from './main';
export {
  APP_NAME,
  APP_LONG_NAME,
  POLIS_VERSION,
  CANONICAL_ORIGIN,
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  SECURE_HEADERS,
  isSafeRoutePath,
  isSafeSegment,
  publicEnv,
  type SupportedLocale,
} from './prelude';
