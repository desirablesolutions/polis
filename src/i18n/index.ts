/**
 * POLIS i18n service + hook (v0.7.0; enemies nav/headings keys added x6).
 *
 * Languages: en / es / zh / tl / vi / ar (Arabic = RTL). Persisted to
 * localStorage `polis-lang`; applying a language updates <html lang> and
 * <html dir> and broadcasts `polis-lang-change` so every island re-renders
 * without a reload. Honest scope: UI chrome / nav / pill actions / account /
 * key headings. Dossiers, posts, and lessons are NOT machine-translated —
 * see `common.coverageNote` (rendered by <I18nCoverageNote/> in I18nMenu).
 */
import { useCallback, useEffect, useState } from 'react';
import { en, type MessageKey } from './en';
import { es } from './es';
import { zh } from './zh';
import { tl } from './tl';
import { vi } from './vi';
import { ar } from './ar';

export type { MessageKey };
export type Lang = 'en' | 'es' | 'zh' | 'tl' | 'vi' | 'ar';

export const LANGS: Array<{ code: Lang; native: string; english: string; dir: 'ltr' | 'rtl' }> = [
  { code: 'en', native: 'English', english: 'English', dir: 'ltr' },
  { code: 'es', native: 'Español', english: 'Spanish', dir: 'ltr' },
  { code: 'zh', native: '中文', english: 'Chinese (Simplified)', dir: 'ltr' },
  { code: 'tl', native: 'Tagalog', english: 'Tagalog', dir: 'ltr' },
  { code: 'vi', native: 'Tiếng Việt', english: 'Vietnamese', dir: 'ltr' },
  { code: 'ar', native: 'العربية', english: 'Arabic', dir: 'rtl' },
];

const DICTS: Record<Lang, Record<MessageKey, string>> = { en, es, zh, tl, vi, ar };
export const LANG_KEY = 'polis-lang';
export const LANG_EVENT = 'polis-lang-change';

const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.code === v);

export function getLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (isLang(saved)) return saved;
    const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    if (isLang(nav)) return nav;
  } catch { /* SSR / private mode */ }
  return 'en';
}

export function dirFor(lang: Lang): 'ltr' | 'rtl' {
  return LANGS.find((l) => l.code === lang)?.dir ?? 'ltr';
}

/** Apply to <html> without persisting (pre-paint / mount sync). */
export function applyLang(lang: Lang): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  document.documentElement.dir = dirFor(lang);
}

export function setLang(lang: Lang): void {
  applyLang(lang);
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent<Lang>(LANG_EVENT, { detail: lang }));
}

export function translate(lang: Lang, key: MessageKey, vars?: Record<string, string | number>): string {
  let s = DICTS[lang][key] ?? en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

export type TFunction = (key: MessageKey, vars?: Record<string, string | number>) => string;

/** Hook: current language, translator, setter. Syncs across islands + tabs. */
export function useI18n(): { lang: Lang; dir: 'ltr' | 'rtl'; t: TFunction; setLang: (l: Lang) => void } {
  const [lang, setLangState] = useState<Lang>('en');
  useEffect(() => {
    const initial = getLang();
    setLangState(initial);
    applyLang(initial);
    const onChange = (e: Event) => {
      const next = (e as CustomEvent<Lang>).detail;
      if (isLang(next)) setLangState(next);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === LANG_KEY && isLang(e.newValue)) {
        setLangState(e.newValue);
        applyLang(e.newValue);
      }
    };
    window.addEventListener(LANG_EVENT, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(LANG_EVENT, onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);
  const t = useCallback<TFunction>((key, vars) => translate(lang, key, vars), [lang]);
  return { lang, dir: dirFor(lang), t, setLang };
}

export const I18N_KEY_COUNT = Object.keys(en).length;
