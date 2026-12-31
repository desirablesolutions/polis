import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Crosshair, Loader2, MapPin, ShieldCheck, X } from 'lucide-react';
import { cn } from '../services/utils';
import {
  SEEDED_PLACES, formatDistanceKm, geolocationSupported, locateNearestLocale,
  type LocalePlace, type LocateResult,
} from '../services/geolocation';
import {
  clearLocaleFilter, describeFilter, filterHref, isFilterActive,
  readLocaleFilter, subscribeLocaleFilter, writeLocaleFilter,
  type LocaleFilter,
} from '../services/locale-filter';

/**
 * AutoLocate — "scope POLIS to where I am", honestly.
 *
 * Nothing happens until the button is clicked (the browser then shows its
 * own permission prompt). The position is resolved in-memory to the nearest
 * seeded locale; coordinates are never stored or transmitted — only the
 * named locale filter ({state, county, city, label}) is saved on-device
 * via services/locale-filter, where every screen can read/subscribe to it.
 * Denied / unavailable / timeout / unsupported are stated plainly, with the
 * manual path (globe list, locale switcher) always still available.
 */

type Status =
  | { kind: 'idle' }
  | { kind: 'locating' }
  | { kind: 'located'; place: LocalePlace; distanceKm: number }
  | { kind: 'denied' | 'unavailable' | 'timeout' | 'unsupported' };

const ERROR_COPY: Record<'denied' | 'unavailable' | 'timeout' | 'unsupported', string> = {
  denied:
    'Location permission was denied, so nothing was read or saved. You can allow it in your browser settings, or pick your locale manually from the globe list below.',
  unavailable:
    'Your device could not produce a position right now. Nothing was saved — try again, or pick your locale manually from the globe list below.',
  timeout:
    'Locating timed out before your device answered. Nothing was saved — try again, or pick your locale manually from the globe list below.',
  unsupported:
    'This browser does not offer geolocation. Pick your locale manually from the globe list below — scoping works exactly the same.',
};

export default function AutoLocate({
  places = SEEDED_PLACES,
  onLocated,
  className,
}: {
  places?: LocalePlace[];
  /** Called with the resolved place after a successful locate. */
  onLocated?: (place: LocalePlace, distanceKm: number) => void;
  className?: string;
}) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [filter, setFilter] = useState<LocaleFilter | null>(null);
  // Last located filter, kept in memory only so the toggle can re-apply it
  // without asking for position again. Never persisted beyond the filter.
  const lastLocated = useRef<LocaleFilter | null>(null);
  const supported = geolocationSupported();

  useEffect(() => {
    setFilter(readLocaleFilter());
    return subscribeLocaleFilter(setFilter);
  }, []);

  const locate = useCallback(async () => {
    setStatus({ kind: 'locating' });
    const result: LocateResult = await locateNearestLocale(places);
    if (result.status === 'ok') {
      lastLocated.current = result.filter;
      if (result.filter) writeLocaleFilter(result.filter);
      setStatus({ kind: 'located', place: result.place, distanceKm: result.distanceKm });
      onLocated?.(result.place, result.distanceKm);
    } else {
      setStatus({ kind: result.status });
    }
  }, [places, onLocated]);

  const active = isFilterActive(filter);
  const toggle = () => {
    if (active) clearLocaleFilter();
    else if (lastLocated.current) writeLocaleFilter(lastLocated.current);
  };

  return (
    <section
      aria-label="Auto-locate your locale"
      className={cn(
        'rounded-2xl border border-polis-border bg-polis-surface p-4 shadow-[0_10px_30px_rgba(10,2,16,0.16)]',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-polis-gold">
            Your locale
          </p>
          <h3 className="mt-0.5 text-[15px] font-semibold leading-snug tracking-[-0.005em]">
            {active ? (
              <>
                Scoped to <span className="font-serif italic font-normal text-polis-rose">{describeFilter(filter)}</span>
              </>
            ) : (
              'Scope POLIS to where you are'
            )}
          </h3>
          <p className="mt-1 max-w-[52ch] text-[12.5px] leading-[1.5] text-polis-muted">
            Feeds, officials, and actions narrow to your city, county, and state.
            Locating happens only when you tap the button.
          </p>
        </div>
        <button
          type="button"
          onClick={locate}
          disabled={status.kind === 'locating' || !supported}
          aria-describedby="autolocate-privacy"
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-transparent bg-[linear-gradient(120deg,var(--polis-plum),#c94f83)] px-3.5 py-2 text-[12.5px] font-bold text-white shadow-[0_6px_20px_rgba(201,79,131,0.35)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
        >
          {status.kind === 'locating' ? (
            <Loader2 size={15} strokeWidth={2} aria-hidden className="animate-spin motion-reduce:animate-none" />
          ) : (
            <Crosshair size={15} strokeWidth={2} aria-hidden />
          )}
          {status.kind === 'locating' ? 'Locating…' : active ? 'Locate again' : 'Use my location'}
        </button>
      </div>

      <p id="autolocate-privacy" className="mt-2.5 flex items-start gap-1.5 text-[12px] leading-[1.5] text-polis-muted">
        <ShieldCheck size={14} strokeWidth={1.75} aria-hidden className="mt-0.5 shrink-0 text-polis-teal" />
        <span>
          Your coordinates are <strong className="text-[color:var(--polis-text)]">never stored or sent anywhere</strong>.
          They are matched on this device to the nearest seeded POLIS locale, then discarded.
          Only that place name is saved, on this device, so screens can scope to it.
        </span>
      </p>

      <div aria-live="polite">
        {status.kind === 'located' && (
          <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] leading-[1.5]">
            <Check size={14} strokeWidth={2} aria-hidden className="shrink-0 text-polis-teal" />
            <span>
              Nearest seeded locale: <strong>{status.place.label}</strong>{' '}
              <span className="text-polis-muted">
                (approx. {formatDistanceKm(status.distanceKm)} away
                {status.distanceKm > 400
                  ? ' — POLIS has not seeded anywhere closer yet, so this scope is a starting point, not your hometown'
                  : ''})
              </span>
            </span>
            <a
              href={status.place.href}
              className="inline-flex items-center gap-1 font-semibold text-polis-rose underline-offset-4 hover:underline"
            >
              Open {status.place.name} <ArrowRight size={13} strokeWidth={2} aria-hidden />
            </a>
          </p>
        )}
        {(status.kind === 'denied' || status.kind === 'unavailable' ||
          status.kind === 'timeout' || status.kind === 'unsupported') && (
          <p role="status" className="mt-2.5 text-[12.5px] leading-[1.5] text-polis-gold">
            {ERROR_COPY[status.kind]}
          </p>
        )}
        {!supported && status.kind === 'idle' && (
          <p role="status" className="mt-2.5 text-[12.5px] leading-[1.5] text-polis-gold">
            {ERROR_COPY.unsupported}
          </p>
        )}
      </div>

      {(active || lastLocated.current) && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-polis-border pt-3">
          <button
            type="button"
            role="switch"
            aria-checked={active}
            aria-label={`Locale scoping ${active ? 'on' : 'off'}${active ? `: ${describeFilter(filter)}` : ''}`}
            onClick={toggle}
            className="inline-flex min-h-9 items-center gap-2 rounded-full border border-polis-border bg-polis-surface px-2.5 py-1.5 text-[12.5px] font-semibold transition hover:border-polis-rose/60 motion-reduce:transition-none"
          >
            <span
              aria-hidden
              className={cn(
                'relative h-5 w-9 shrink-0 rounded-full transition motion-reduce:transition-none',
                active ? 'bg-[linear-gradient(120deg,var(--polis-plum),#c94f83)]' : 'bg-[color:var(--polis-surface-2)]',
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all motion-reduce:transition-none',
                  active ? 'left-[18px]' : 'left-0.5',
                )}
              />
            </span>
            {active ? 'Scoping on' : 'Scoping off'}
          </button>
          {active && (
            <>
              <a
                href={filterHref(filter)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-polis-border bg-polis-surface px-3 py-1.5 text-[12.5px] font-semibold transition hover:border-polis-rose/60 motion-reduce:transition-none"
              >
                <MapPin size={13} strokeWidth={1.75} aria-hidden /> {describeFilter(filter)}
              </a>
              <button
                type="button"
                onClick={() => clearLocaleFilter()}
                className="inline-flex min-h-9 items-center gap-1 rounded-full border border-polis-border bg-polis-surface px-3 py-1.5 text-[12.5px] font-semibold transition hover:border-polis-rose/60 motion-reduce:transition-none"
              >
                <X size={13} strokeWidth={2} aria-hidden /> Clear — show whole nation
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
