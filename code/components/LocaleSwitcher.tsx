import { useEffect, useMemo, useState } from 'react';
import { Globe2, MapPin } from 'lucide-react';
import { useI18n } from '../i18n';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';

/**
 * Nation → state → county → city switcher (v0.4.0; v0.5.0 Radix popover +
 * i18n). Persists to localStorage (`polis-locale`), broadcasts
 * `polis-locale-change`. Seeded (deep data) vs scaffold (route exists,
 * data not yet seeded) label travels with the selection. Compact variant is
 * a collision-safe popover / mobile bottom sheet — never off-screen.
 */
export type LocaleOption = { value: string; label: string; seeded?: boolean; href?: string };
export type LocaleData = {
  states: LocaleOption[];
  counties: Array<LocaleOption & { state: string }>;
  cities: Array<LocaleOption & { state: string; county?: string }>;
};
export type LocaleChoice = { level: 'nation' | 'state' | 'county' | 'city'; state?: string; county?: string; city?: string; href: string };

const KEY = 'polis-locale';

export function readLocale(): LocaleChoice {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && raw.href) return raw;
  } catch { /* ignore */ }
  return { level: 'county', state: 'GA', county: 'gwinnett-ga', href: '/county/ga/gwinnett-ga' };
}

export function LocaleSwitcher({ data, variant = 'full' }: { data: LocaleData; variant?: 'full' | 'compact' }) {
  const { t } = useI18n();
  const seedLabel = (seeded?: boolean) => t(seeded ? 'common.seeded' : 'common.scaffold');
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<LocaleChoice>({ level: 'nation', href: '/nation' });
  const [state, setState] = useState('GA');
  const [county, setCounty] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => {
    const c = readLocale();
    setChoice(c);
    if (c.state) setState(c.state);
    setCounty(c.county || '');
    setCity(c.city || '');
    const onChange = (e: Event) => setChoice((e as CustomEvent<LocaleChoice>).detail);
    window.addEventListener('polis-locale-change', onChange);
    return () => window.removeEventListener('polis-locale-change', onChange);
  }, []);

  const counties = useMemo(() => data.counties.filter((c) => c.state === state), [data, state]);
  const cities = useMemo(
    () => data.cities.filter((c) => c.state === state && (!county || !c.county || c.county === county)),
    [data, state, county],
  );
  const stateOpt = data.states.find((s) => s.value === state);
  const countyOpt = counties.find((c) => c.value === county);
  const cityOpt = cities.find((c) => c.value === city);

  const target: LocaleChoice = cityOpt?.href
    ? { level: 'city', state, county: county || cityOpt.county, city, href: cityOpt.href }
    : countyOpt?.href
      ? { level: 'county', state, county, href: countyOpt.href }
      : stateOpt?.href
        ? { level: 'state', state, href: stateOpt.href }
        : { level: 'nation', href: '/nation' };
  const targetSeeded = cityOpt ? cityOpt.seeded : countyOpt ? countyOpt.seeded : stateOpt?.seeded;

  const apply = (go: boolean) => {
    setChoice(target);
    try { localStorage.setItem(KEY, JSON.stringify(target)); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent('polis-locale-change', { detail: target }));
    if (go) window.location.href = target.href;
    else setOpen(false);
  };

  const form = (
    <div className="locale-form">
      <label>
        <span>{t('common.level')}</span>
        <select
          aria-label={t('common.level')}
          value={target.level}
          onChange={(e) => {
            const v = e.target.value;
            if (v === 'nation' || v === 'state') { setCounty(''); setCity(''); }
          }}
        >
          <option value="nation">{t('common.nationLevel')}</option>
          <option value="state">{t('common.state')}</option>
          <option value="county">{t('common.county')}</option>
          <option value="city">{t('common.city')}</option>
        </select>
      </label>
      <label>
        <span>{t('common.state')}</span>
        <select aria-label={t('common.state')} value={state} onChange={(e) => { setState(e.target.value); setCounty(''); setCity(''); }}>
          {data.states.map((s) => (
            <option key={s.value} value={s.value}>{s.label} ({s.value}) · {seedLabel(s.seeded)}</option>
          ))}
        </select>
      </label>
      <label>
        <span>{t('common.county')}</span>
        <select aria-label={t('common.county')} value={county} onChange={(e) => { setCounty(e.target.value); setCity(''); }}>
          <option value="">{counties.length ? t('common.wholeState') : t('common.noCounties')}</option>
          {counties.map((c) => (
            <option key={c.value} value={c.value}>{c.label} · {seedLabel(c.seeded)}</option>
          ))}
        </select>
      </label>
      <label>
        <span>{t('common.city')}</span>
        <select aria-label={t('common.city')} value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">{cities.length ? t('common.wholeCounty') : t('common.noCities')}</option>
          {cities.map((c) => (
            <option key={c.value} value={c.value}>{c.label} · {seedLabel(c.seeded)}</option>
          ))}
        </select>
      </label>
      <div className="locale-actions">
        <span className={`chip ${targetSeeded ? 'teal' : 'gold'}`}>{seedLabel(targetSeeded)}</span>
        <button type="button" className="btn" onClick={() => apply(false)}>{t('common.saveLocale')}</button>
        <button type="button" className="btn primary" onClick={() => apply(true)}>
          <MapPin size={14} strokeWidth={1.75} aria-hidden="true" /> {t('common.go')}
        </button>
      </div>
      <p className="small muted" style={{ margin: 0 }}>{t('common.localeNote')}</p>
    </div>
  );

  if (variant === 'compact') {
    const label = `${t('common.yourLocale')}: ${choice.level}${choice.state ? ` ${choice.state}` : ''}. ${t('common.changeLocale')}`;
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button type="button" className="pill-action" aria-label={label} data-label={t('common.yourLocale')} title={label}>
            <span className="pill-action-disc">
              <Globe2 size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="pill-action-label">{choice.state || t('common.yourLocale')}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent aria-label={t('common.changeLocale')} className="w-[min(340px,calc(100vw-24px))]">
          <p className="eyebrow" style={{ margin: '0 0 10px' }}>{t('common.yourLocale')}</p>
          {form}
        </PopoverContent>
      </Popover>
    );
  }
  return (
    <section className="card widget locale-card" aria-label={t('common.changeLocale')}>
      <h3><Globe2 size={16} strokeWidth={1.75} aria-hidden="true" /> {t('common.yourLocale')}</h3>
      {form}
      <p className="small muted" style={{ marginTop: 8 }}>
        {choice.href && (
          <a href={choice.href} style={{ color: 'var(--polis-accent)', fontWeight: 650 }}>{choice.href}</a>
        )}
      </p>
    </section>
  );
}
