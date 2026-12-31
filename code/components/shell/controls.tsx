import { useEffect, useMemo, useState } from 'react';
import { Bell, Moon, Search, Sun, X } from 'lucide-react';
import { useI18n } from '../../i18n';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';

/** Small shell controls: theme, Cmd-K search (legacy), deadline bell, node avatar. */

export function ThemeToggle({ variant = 'icon' }: { variant?: 'icon' | 'pill' }) {
  const { t } = useI18n();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  useEffect(() => {
    const saved = (localStorage.getItem('polis-theme') as 'dark' | 'light') || 'dark';
    setTheme(saved);
    document.documentElement.dataset.theme = saved;
  }, []);
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('polis-theme', next); } catch { /* ignore */ }
  };
  const label = theme === 'dark' ? t('common.themeLight') : t('common.themeDark');
  if (variant === 'pill') {
    return (
      <button type="button" className="btn" aria-label={label} aria-pressed={theme === 'light'} onClick={toggle}>
        {theme === 'dark' ? <Sun size={16} strokeWidth={1.75} /> : <Moon size={16} strokeWidth={1.75} />}
        <span>{theme === 'dark' ? t('common.light') : t('common.dark')}</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      className="hbtn theme-first"
      aria-label={label}
      aria-pressed={theme === 'light'}
      data-label={label}
      title={label}
      onClick={toggle}
    >
      <span className="pill-action-disc">
        {theme === 'dark' ? <Sun size={18} strokeWidth={1.75} aria-hidden="true" /> : <Moon size={18} strokeWidth={1.75} aria-hidden="true" />}
      </span>
    </button>
  );
}

const PAGES: Array<[string, string]> = [
  ['Agora (feed)', '/'], ['Nation', '/nation'], ['Directory', '/directory'],
  ['Plane', '/plane'], ['Education', '/education'], ['Raise', '/raise'],
  ['Sitemap', '/sitemap'], ['Structure', '/structure'], ['Issues', '/issues'],
  ['Meetings', '/meetings'], ['Deadlines / events', '/events'], ['People', '/people'],
  ['Orgs', '/orgs'], ['Playbook', '/playbook'], ['Budget audit', '/budget'],
  ['Sources', '/sources'], ['About POLIS', '/about'],
];

export type SearchItem = { label: string; href: string; kind: string };

/** Legacy palette — GlobalSearch supersedes it; kept for existing imports. */
export function SearchPalette({ items, variant = 'pill' }: { items: SearchItem[]; variant?: 'pill' | 'header' }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const all = useMemo(
    () => [...PAGES.map(([label, href]) => ({ label, href, kind: 'Page' })), ...items],
    [items],
  );
  const hits = all
    .filter((x) => `${x.label} ${x.kind}`.toLowerCase().includes(q.trim().toLowerCase()))
    .slice(0, 12);
  return (
    <>
      {variant === 'header' ? (
        <button type="button" className="header-search" onClick={() => setOpen(true)} aria-label={t('common.searchLabel')}>
          <Search size={16} strokeWidth={1.75} />
          <span className="hs-label">{t('nav.search')}</span>
          <span className="kbd" aria-hidden="true">⌘K</span>
        </button>
      ) : (
        <button type="button" className="btn" onClick={() => setOpen(true)} aria-label={t('common.searchLabel')}>
          <Search size={16} strokeWidth={1.75} />
          <span>{t('nav.search')}</span>
          <span className="kbd" aria-hidden="true">⌘K</span>
        </button>
      )}
      {open && (
        <div className="palette" data-pill-no-bump role="dialog" aria-modal="true" aria-label={t('common.searchLabel')} onClick={() => setOpen(false)}>
          <div className="palette-box" onClick={(e) => e.stopPropagation()}>
            <div className="row">
              <input
                autoFocus
                type="search"
                placeholder={t('common.searchPlaceholder')}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label={t('nav.search')}
              />
              <button type="button" className="iconbtn" onClick={() => setOpen(false)} aria-label={t('common.close')}>
                <X size={17} strokeWidth={1.75} />
              </button>
            </div>
            <div className="search-results" style={{ marginTop: 8 }}>
              {hits.map((h) => (
                <a key={h.href + h.label} href={h.href}>
                  <span>{h.label}</span>
                  <span className="chip">{h.kind}</span>
                </a>
              ))}
              {!hits.length && <p className="muted small">{t('common.noMatches')}</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function DeadlineBell({ variant = 'pill' }: { variant?: 'pill' | 'icon' }) {
  const { t } = useI18n();
  return (
    <Popover>
      <PopoverTrigger asChild>
        {variant === 'icon' ? (
          <button
            type="button"
            className="pill-action"
            aria-label={`${t('nav.deadlines')}: Jan 5 (3)`}
            data-label={t('nav.deadlines')}
            title={t('common.deadlineBell')}
          >
            <span className="pill-action-disc">
              <Bell size={18} strokeWidth={1.75} aria-hidden="true" />
              <span className="bell-badge" aria-hidden="true">3</span>
            </span>
            <span className="pill-action-label">{t('nav.deadlines')}</span>
          </button>
        ) : (
          <button type="button" className="btn" aria-label={t('nav.deadlines')}>
            <Bell size={16} strokeWidth={1.75} aria-hidden="true" />
            <span className="chip gold">Jan 5</span>
          </button>
        )}
      </PopoverTrigger>
      <PopoverContent aria-label={t('common.deadlineBell')} className="w-[min(320px,calc(100vw-24px))]">
        <p className="eyebrow" style={{ margin: '0 0 8px' }}>{t('common.deadlineBell')}</p>
        <p className="small" style={{ margin: '0 0 8px' }}>
          <strong>Jan 5, 2027</strong> — Gwinnett budget adoption. Your comment is in:
          confirmation <span className="mono">90164</span>.
        </p>
        <p className="small muted" style={{ margin: '0 0 12px' }}>
          Jan 6–16: DSA Gwinnett Branch Coordinator self-nominations.
          Jan 20: Pathways acceptance deadline.
        </p>
        <a className="btn primary" href="/budget">{t('common.openBudget')}</a>
      </PopoverContent>
    </Popover>
  );
}

export function NodeAvatar() {
  const [initials, setInitials] = useState('YO');
  const [name, setName] = useState('Your node');
  useEffect(() => {
    const saved = localStorage.getItem('polis-node-name') || 'Your node';
    setName(saved);
    setInitials(saved.slice(0, 2).toUpperCase());
  }, []);
  return (
    <a className="header-avatar" href="/about" aria-label={`${name} — your citizen node`} title={`${name} · your node`}>
      {initials}
    </a>
  );
}
