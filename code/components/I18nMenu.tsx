import { Check, Languages } from 'lucide-react';
import { LANGS, useI18n, type Lang } from '../i18n';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';

/**
 * Language dropdown for the header pill (v0.5.0). Radix Popover with
 * collision padding; on small screens the popover becomes a bottom sheet
 * (see `.polis-popover` in global.css), so it never leaves the viewport.
 * Selecting a language persists it, flips <html lang/dir> (Arabic = RTL),
 * and re-renders every island via `polis-lang-change`.
 */
export function I18nMenu({ variant = 'pill' }: { variant?: 'pill' | 'row' }) {
  const { lang, t, setLang } = useI18n();
  const current = LANGS.find((l) => l.code === lang);
  return (
    <Popover>
      <PopoverTrigger asChild>
        {variant === 'row' ? (
          <button type="button" className="menu-row" aria-label={t('common.chooseLanguage')}>
            <Languages size={17} strokeWidth={1.75} aria-hidden="true" />
            <span className="menu-row-label">{t('common.language')}</span>
            <span className="chip gold">{current?.native}</span>
          </button>
        ) : (
          <button
            type="button"
            className="pill-action"
            aria-label={`${t('common.chooseLanguage')}: ${current?.english ?? lang}`}
            data-label={t('common.language')}
            title={t('common.chooseLanguage')}
          >
            <span className="pill-action-disc">
              <Languages size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="pill-action-label">{current?.native}</span>
          </button>
        )}
      </PopoverTrigger>
      <PopoverContent aria-label={t('common.chooseLanguage')} className="w-[min(320px,calc(100vw-24px))]">
        <p className="eyebrow" style={{ margin: '0 0 8px' }}>{t('common.chooseLanguage')}</p>
        <div role="radiogroup" aria-label={t('common.chooseLanguage')} className="menu-list">
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              role="radio"
              aria-checked={lang === l.code}
              className={`menu-row${lang === l.code ? ' is-active' : ''}`}
              onClick={() => setLang(l.code as Lang)}
            >
              <span className="menu-row-label" lang={l.code} dir={l.dir}>{l.native}</span>
              <span className="small muted">{l.english}</span>
              {lang === l.code && <Check size={16} strokeWidth={2} aria-hidden="true" />}
            </button>
          ))}
        </div>
        <I18nCoverageNote />
      </PopoverContent>
    </Popover>
  );
}

/** Honest i18n coverage note — drop into menus, footer, about. */
export function I18nCoverageNote({ className = '' }: { className?: string }) {
  const { t } = useI18n();
  return (
    <p className={`small muted i18n-coverage-note ${className}`} style={{ margin: '10px 2px 0', lineHeight: 1.5 }}>
      {t('common.coverageNote')}
    </p>
  );
}
