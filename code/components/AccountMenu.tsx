import { useEffect, useState } from 'react';
import {
  Bookmark, Check, ChevronDown, CircleUserRound, Globe2, Languages, LogOut, PenLine, Settings, Sparkles, UserPlus,
} from 'lucide-react';
import { LANGS, useI18n } from '../i18n';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import {
  clearProfile, loadBookmarks, loadLocalPosts, loadProfile, onLocalChange,
  typologyLabel, type Profile,
} from '../services/local-store';

/**
 * Account dropdown (v0.5.0) — robust in both states, honest pre-auth.
 *
 * Signed out: explains there is no password sign-in yet (accounts have not
 * launched), offers the local profile at /welcome, and lists what it unlocks.
 * Signed in (local profile from onboarding, services/local-store): avatar,
 * handle, home locale, typology, my-posts + saved counts, settings, locale
 * and language switching, and local sign-out. Radix Popover collision
 * handling + bottom-sheet on small screens (global.css `.polis-popover`).
 */
function readLocaleLabel(): string {
  try {
    const raw = JSON.parse(localStorage.getItem('polis-locale') || 'null');
    if (raw?.href) {
      const parts = [raw.city, raw.county, raw.state].filter(Boolean);
      return parts.length ? parts.join(' · ') : raw.href;
    }
  } catch { /* ignore */ }
  return 'Gwinnett · GA';
}

export function AccountMenu({ variant = 'avatar' }: { variant?: 'avatar' | 'pill' }) {
  const { lang, t, setLang } = useI18n();
  const [langOpen, setLangOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState(0);
  const [saved, setSaved] = useState(0);
  const [localeLabel, setLocaleLabel] = useState('Gwinnett · GA');
  const [confirmOut, setConfirmOut] = useState(false);

  const refresh = () => {
    const p = loadProfile();
    setProfile(p);
    setPosts(p ? loadLocalPosts().filter((x) => x.authorHandle === p.handle).length : loadLocalPosts().length);
    setSaved(loadBookmarks().length);
    setLocaleLabel(readLocaleLabel());
  };
  useEffect(() => {
    refresh();
    const off = onLocalChange(refresh);
    const onLocale = () => setLocaleLabel(readLocaleLabel());
    window.addEventListener('polis-locale-change', onLocale);
    return () => { off(); window.removeEventListener('polis-locale-change', onLocale); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (open) { refresh(); setConfirmOut(false); } }, [open ]); // eslint-disable-line react-hooks/exhaustive-deps

  const initials = profile
    ? (profile.name || profile.handle).slice(0, 2).toUpperCase()
    : null;
  const homeLocale = profile
    ? [profile.city, profile.county && `${profile.county} County`, profile.state].filter(Boolean).join(' · ')
    : localeLabel;

  const signOut = () => {
    clearProfile();
    try {
      localStorage.removeItem('polis-node-name');
      localStorage.removeItem('polis-node-place');
    } catch { /* ignore */ }
    setProfile(null);
    setConfirmOut(false);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={variant === 'avatar' ? 'header-avatar account-trigger' : 'pill-action'}
          aria-label={profile ? `${t('account.account')}: @${profile.handle}` : t('account.account')}
          data-label={t('account.account')}
          title={profile ? `@${profile.handle}` : t('account.account')}
        >
          <span className="pill-action-disc">
            {initials ?? <CircleUserRound size={19} strokeWidth={1.75} aria-hidden="true" />}
          </span>
          {variant === 'pill' && (
            <span className="pill-action-label">{profile ? `@${profile.handle}` : t('nav.profile')}</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent aria-label={t('account.account')} className="w-[min(340px,calc(100vw-24px))]">
        {profile ? (
          <>
            <div className="account-head">
              <div className="avatar bevel-chip" aria-hidden="true">{initials}</div>
              <div style={{ minWidth: 0 }}>
                <strong className="account-name">{profile.name || `@${profile.handle}`}</strong>
                <span className="small muted account-sub">@{profile.handle} · {t('account.onThisDevice')}</span>
                <span className="account-chips">
                  <span className="chip gold">{typologyLabel(profile.typology)}</span>
                  <span className="chip">{homeLocale}</span>
                </span>
              </div>
            </div>
            <p className="small muted" style={{ margin: '8px 2px 0' }}>{t('account.signedInLocal')}</p>
            <div className="menu-list" style={{ marginTop: 10 }}>
              <a className="menu-row" href="/">
                <PenLine size={17} strokeWidth={1.75} aria-hidden="true" />
                <span className="menu-row-label">{t('account.myPosts')}</span>
                <span className="chip">{posts}</span>
              </a>
              <a className="menu-row" href="/?tab=watching">
                <Bookmark size={17} strokeWidth={1.75} aria-hidden="true" />
                <span className="menu-row-label">{t('account.saved')}</span>
                <span className="chip">{saved}</span>
              </a>
              <a className="menu-row" href="/welcome">
                <Settings size={17} strokeWidth={1.75} aria-hidden="true" />
                <span className="menu-row-label">{t('nav.settings')} · {t('account.editProfile')}</span>
              </a>
              <a className="menu-row" href="/nation">
                <Globe2 size={17} strokeWidth={1.75} aria-hidden="true" />
                <span className="menu-row-label">{t('account.switchLocale')}</span>
                <span className="small muted">{localeLabel}</span>
              </a>
              <button type="button" className="menu-row" aria-expanded={langOpen} onClick={() => setLangOpen((o) => !o)}>
                <Languages size={17} strokeWidth={1.75} aria-hidden="true" />
                <span className="menu-row-label">{t('account.language')}</span>
                <span className="chip gold">{LANGS.find((l) => l.code === lang)?.native}</span>
                <ChevronDown size={15} strokeWidth={1.75} aria-hidden="true" />
              </button>
              {langOpen && (
                <div role="radiogroup" aria-label={t('common.chooseLanguage')} className="menu-list account-lang-list">
                  {LANGS.map((l) => (
                    <button key={l.code} type="button" role="radio" aria-checked={lang === l.code}
                      className={`menu-row${lang === l.code ? ' is-active' : ''}`} onClick={() => setLang(l.code)}>
                      <span className="menu-row-label" lang={l.code} dir={l.dir}>{l.native}</span>
                      <span className="small muted">{l.english}</span>
                      {lang === l.code && <Check size={16} strokeWidth={2} aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              )}
              {confirmOut ? (
                <div className="account-confirm">
                  <p className="small" style={{ margin: '0 0 8px' }}>{t('account.signOutNote')}</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button type="button" className="btn primary" onClick={signOut}>
                      <LogOut size={15} strokeWidth={1.75} aria-hidden="true" /> {t('account.signOutLocal')}
                    </button>
                    <button type="button" className="btn" onClick={() => setConfirmOut(false)}>
                      {t('common.close')}
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" className="menu-row" onClick={() => setConfirmOut(true)}>
                  <LogOut size={17} strokeWidth={1.75} aria-hidden="true" />
                  <span className="menu-row-label">{t('account.signOutLocal')}</span>
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="account-head">
              <div className="avatar bevel-chip" aria-hidden="true">
                <CircleUserRound size={20} strokeWidth={1.75} />
              </div>
              <div style={{ minWidth: 0 }}>
                <strong className="account-name">{t('account.guest')}</strong>
                <span className="small muted account-sub">{localeLabel}</span>
              </div>
            </div>
            <p className="eyebrow" style={{ margin: '12px 0 6px' }}>{t('account.signIn')}</p>
            <p className="small muted" style={{ margin: 0, lineHeight: 1.55 }}>{t('account.signInNote')}</p>
            <a className="btn primary account-cta" href="/welcome">
              <UserPlus size={16} strokeWidth={1.75} aria-hidden="true" /> {t('account.createLocal')}
            </a>
            <p className="small muted" style={{ margin: '6px 2px 0' }}>{t('account.createLocalNote')}</p>
            <p className="eyebrow" style={{ margin: '14px 0 6px' }}>
              <Sparkles size={12} strokeWidth={1.75} aria-hidden="true" /> {t('account.benefitsTitle')}
            </p>
            <ul className="account-benefits">
              <li>{t('account.benefit1')}</li>
              <li>{t('account.benefit2')}</li>
              <li>{t('account.benefit3')}</li>
            </ul>
            <div className="menu-list" style={{ marginTop: 10 }}>
              <a className="menu-row" href="/nation">
                <Globe2 size={17} strokeWidth={1.75} aria-hidden="true" />
                <span className="menu-row-label">{t('account.switchLocale')}</span>
                <span className="small muted">{localeLabel}</span>
              </a>
              <button type="button" className="menu-row" aria-expanded={langOpen} onClick={() => setLangOpen((o) => !o)}>
                <Languages size={17} strokeWidth={1.75} aria-hidden="true" />
                <span className="menu-row-label">{t('account.language')}</span>
                <span className="chip gold">{LANGS.find((l) => l.code === lang)?.native}</span>
                <ChevronDown size={15} strokeWidth={1.75} aria-hidden="true" />
              </button>
              {langOpen && (
                <div role="radiogroup" aria-label={t('common.chooseLanguage')} className="menu-list account-lang-list">
                  {LANGS.map((l) => (
                    <button key={l.code} type="button" role="radio" aria-checked={lang === l.code}
                      className={`menu-row${lang === l.code ? ' is-active' : ''}`} onClick={() => setLang(l.code)}>
                      <span className="menu-row-label" lang={l.code} dir={l.dir}>{l.native}</span>
                      <span className="small muted">{l.english}</span>
                      {lang === l.code && <Check size={16} strokeWidth={2} aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
