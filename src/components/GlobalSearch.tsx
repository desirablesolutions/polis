import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useI18n } from '../i18n';

/**
 * Global search: one Cmd-K palette across officials, entities, users,
 * posts, issues, locales, and pages — filterable by text, tag, locale
 * (state), and type, with grouped results and full keyboard navigation
 * (arrows wrap, Home/End, PageUp/PageDown, Enter, Esc). Combobox
 * semantics (aria-expanded/controls/activedescendant), focus trapped in
 * the palette and restored to the trigger on close, recently opened
 * results remembered locally and offered first on an empty query, and a
 * useful empty state instead of a dead end. Opens via the header disc,
 * Cmd/Ctrl+K, or the `/` shortcut (polis:open-search event).
 * The index is built server-side in Layout.astro and passed in as items.
 */
export type GlobalSearchItem = {
  label: string;
  href: string;
  kind: string; // Official | Entity | User | Post | Issue | Locale | Page | Person
  tags?: string[];
  locale?: string; // state code or place label
  text?: string; // extra searchable text
};

const GROUP_ORDER = ['Official', 'Person', 'Entity', 'User', 'Post', 'Issue', 'Locale', 'Page'];
const RECENT_KEY = 'polis-recent-search-v1';
const LIST_ID = 'polis-search-listbox';

function loadRecents(): GlobalSearchItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((r) => r && r.href && r.label).slice(0, 6) : [];
  } catch { return []; }
}

/** Bold the first query token inside a result label (plain text otherwise). */
function Highlight({ label, q }: { label: string; q: string }) {
  const token = q.trim().split(/\s+/)[0];
  if (!token) return <>{label}</>;
  const at = label.toLowerCase().indexOf(token.toLowerCase());
  if (at < 0) return <>{label}</>;
  return (
    <>
      {label.slice(0, at)}
      <mark className="polis-search-mark">{label.slice(at, at + token.length)}</mark>
      {label.slice(at + token.length)}
    </>
  );
}

export function GlobalSearch({ items, variant = 'header' }: { items: GlobalSearchItem[]; variant?: 'header' | 'pill' }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [tag, setTag] = useState('');
  const [locale, setLocale] = useState('');
  const [kind, setKind] = useState('');
  const [cursor, setCursor] = useState(0);
  const [recents, setRecents] = useState<GlobalSearchItem[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('polis:open-search', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('polis:open-search', onOpen);
    };
  }, []);

  const allTags = useMemo(
    () => [...new Set(items.flatMap((i) => i.tags || []))].sort().slice(0, 60),
    [items],
  );
  const allLocales = useMemo(
    () => [...new Set(items.map((i) => i.locale).filter(Boolean) as string[])].sort(),
    [items],
  );
  const allKinds = useMemo(() => GROUP_ORDER.filter((k) => items.some((i) => i.kind === k)), [items]);

  const hits = useMemo(() => {
    const tokens = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const scored = items
      .filter((i) => !kind || i.kind === kind)
      .filter((i) => !locale || (i.locale || '').toLowerCase() === locale.toLowerCase())
      .filter((i) => !tag || (i.tags || []).some((x) => x.toLowerCase() === tag.toLowerCase()))
      .map((i) => {
        const hay = `${i.label} ${i.kind} ${i.locale || ''} ${(i.tags || []).join(' ')} ${i.text || ''}`.toLowerCase();
        if (!tokens.every((x) => hay.includes(x))) return null;
        const label = i.label.toLowerCase();
        let score = 0;
        for (const x of tokens) {
          if (label.startsWith(x)) score += 4;
          else if (label.includes(x)) score += 2;
          else score += 1;
        }
        return { item: i, score };
      })
      .filter(Boolean) as Array<{ item: GlobalSearchItem; score: number }>;
    scored.sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label));
    return scored.slice(0, 40).map((s) => s.item);
  }, [items, q, tag, locale, kind]);

  const showRecents = !q.trim() && !tag && !locale && !kind && recents.length > 0;
  const groups = useMemo(() => {
    if (showRecents) return [{ kind: 'Recent', rows: recents }];
    const by = new Map<string, GlobalSearchItem[]>();
    for (const h of hits) by.set(h.kind, [...(by.get(h.kind) || []), h]);
    return GROUP_ORDER.filter((k) => by.has(k)).map((k) => ({ kind: k, rows: by.get(k)! }));
  }, [hits, recents, showRecents]);
  const flat = useMemo(() => groups.flatMap((g) => g.rows), [groups]);

  useEffect(() => { setCursor(0); }, [q, tag, locale, kind, open]);
  useEffect(() => {
    if (!open) return;
    setRecents(loadRecents());
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open ]);

  const remember = (item: GlobalSearchItem) => {
    try {
      const next = [item, ...loadRecents().filter((r) => r.href !== item.href)].slice(0, 6);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch { /* private mode */ }
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    const last = flat.length - 1;
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => (c >= last ? 0 : c + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => (c <= 0 ? last : c - 1)); }
    else if (e.key === 'Home') { e.preventDefault(); setCursor(0); }
    else if (e.key === 'End') { e.preventDefault(); setCursor(Math.max(0, last)); }
    else if (e.key === 'PageDown') { e.preventDefault(); setCursor((c) => Math.min(last, c + 5)); }
    else if (e.key === 'PageUp') { e.preventDefault(); setCursor((c) => Math.max(0, c - 5)); }
    else if (e.key === 'Enter' && flat[cursor]) {
      e.preventDefault();
      remember(flat[cursor]);
      window.location.href = flat[cursor].href;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  };

  // Focus trap: Tab cycles inside the palette while it is open.
  const onBoxKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !boxRef.current) return;
    const focusables = Array.from(
      boxRef.current.querySelectorAll<HTMLElement>('input, select, button, a[href]'),
    ).filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const lastEl = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  };

  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${cursor}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  let idx = -1;
  return (
    <>
      {variant === 'header' ? (
        <button
          ref={triggerRef}
          type="button"
          className="header-search"
          onClick={() => setOpen(true)}
          aria-label={t('common.searchLabel')}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-keyshortcuts="Meta+K Control+K"
          data-label={t('nav.search')}
          title={`${t('nav.search')} (⌘K)`}
        >
          <span className="pill-action-disc">
            <Search size={16} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="hs-label">{t('nav.search')}</span>
          <span className="kbd" aria-hidden="true">⌘K</span>
        </button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          className="btn"
          onClick={() => setOpen(true)}
          aria-label={t('common.searchLabel')}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-keyshortcuts="Meta+K Control+K"
        >
          <Search size={16} strokeWidth={1.75} aria-hidden="true" /><span>{t('nav.search')}</span><span className="kbd" aria-hidden="true">⌘K</span>
        </button>
      )}
      {open && (
        <div className="palette" data-pill-no-bump role="dialog" aria-modal="true" aria-label={t('common.searchLabel')} onClick={close}>
          <div className="palette-box palette-global" ref={boxRef} onClick={(e) => e.stopPropagation()} onKeyDown={onBoxKey}>
            <div className="row">
              <input
                autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)}
                onKeyDown={onInputKey} aria-label="Search query"
                role="combobox"
                aria-expanded="true"
                aria-controls={LIST_ID}
                aria-activedescendant={flat[cursor] ? `polis-search-opt-${cursor}` : undefined}
                aria-autocomplete="list"
                placeholder={t('common.searchPlaceholder')}
              />
              <button type="button" className="iconbtn" onClick={close} aria-label={t('common.close')}>
                <X size={17} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
            <div className="search-filters" aria-label="Search filters">
              <select aria-label="Filter by type" value={kind} onChange={(e) => setKind(e.target.value)}>
                <option value="">{t('common.allTypes')}</option>
                {allKinds.map((k) => <option key={k} value={k}>{k}s</option>)}
              </select>
              <select aria-label="Filter by locale" value={locale} onChange={(e) => setLocale(e.target.value)}>
                <option value="">{t('common.allLocales')}</option>
                {allLocales.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              <select aria-label="Filter by tag" value={tag} onChange={(e) => setTag(e.target.value)}>
                <option value="">{t('common.allTags')}</option>
                {allTags.map((x) => <option key={x} value={x}>#{x}</option>)}
              </select>
              {(q || tag || locale || kind) && (
                <button type="button" className="btn" onClick={() => { setQ(''); setTag(''); setLocale(''); setKind(''); }}>
                  {t('common.clear')}
                </button>
              )}
              {showRecents && (
                <button
                  type="button" className="btn"
                  onClick={() => { try { localStorage.removeItem(RECENT_KEY); } catch { /* ignore */ } setRecents([]); }}
                >
                  Clear recent
                </button>
              )}
            </div>
            <span className="sr-only" role="status" aria-live="polite">
              {flat.length} result{flat.length === 1 ? '' : 's'}
            </span>
            <div className="search-results noscroll" ref={listRef} role="listbox" id={LIST_ID} aria-label="Search results">
              {groups.map((g) => (
                <div key={g.kind} className="search-group">
                  <p className="eyebrow">{g.kind === 'Recent' ? 'Recent' : `${g.kind}s`} · {g.rows.length}</p>
                  {g.rows.map((h) => {
                    idx += 1;
                    const my = idx;
                    return (
                      <a
                        key={h.href + h.label} href={h.href} data-idx={my} role="option"
                        id={`polis-search-opt-${my}`}
                        aria-selected={cursor === my} className={cursor === my ? 'cursor' : ''}
                        onMouseEnter={() => setCursor(my)}
                        onClick={() => remember(h)}
                      >
                        <span className="search-label">
                          <Highlight label={h.label} q={q} />
                          {(h.locale || (h.tags && h.tags.length > 0)) && (
                            <small className="muted">
                              {h.locale ? ` · ${h.locale}` : ''}
                              {h.tags?.length ? ` · ${h.tags.slice(0, 3).map((x) => '#' + x).join(' ')}` : ''}
                            </small>
                          )}
                        </span>
                        <span className="chip">{h.kind}</span>
                      </a>
                    );
                  })}
                </div>
              ))}
              {!flat.length && (
                <div className="polis-search-empty">
                  <p className="muted small" style={{ margin: '10px 2px' }}>
                    {t('common.noMatches')}{q ? ` “${q}”` : ''} — try a name, a place, or clear the filters.
                  </p>
                  <div className="row" style={{ justifyContent: 'flex-start', flexWrap: 'wrap', gap: 6 }}>
                    <button type="button" className="btn" onClick={() => { setQ(''); setTag(''); setLocale(''); setKind(''); }}>
                      {t('common.clear')}
                    </button>
                    <a className="btn" href="/news">News</a>
                    <a className="btn" href="/map">Map</a>
                    <a className="btn" href="/raise">Raise</a>
                  </div>
                </div>
              )}
            </div>
            <p className="small muted" style={{ margin: '8px 2px 0' }}>
              ↑↓ · Home/End · Enter · Esc · {t('common.indexed', { count: items.length })}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
