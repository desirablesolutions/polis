import { useEffect, useRef, useState } from 'react';
import { ArrowUp, WifiOff, X } from 'lucide-react';

/**
 * NavEnhancements — the global navigation layer mounted once in Layout.
 * Everything here is progressive: the pills and links work without it.
 *
 *  - Navigation progress bar + aria-busy on <main> for internal link clicks
 *  - Offline / back-online banner (aria-live) with a route to /offline
 *  - Back-to-top disc above the footer pill after 640px of scroll
 *  - Keyboard: `/` opens Cmd-K search, `?` opens the shortcut sheet,
 *    `g` then h/n/m/d/r/e/l/s/p jumps to a section (never while typing)
 *  - Hover/focus/touch prefetch of internal routes (skipped on Save-Data
 *    or 2G), one prefetch per href per page
 *  - Scroll restoration: position saved per URL, restored on back/forward
 *    and reload only — fresh navigations still start at the top
 *  - Deep-link active sync: [data-nav-sync] links get aria-current/.active
 *    from the real pathname + ?tab=, hash fragments included
 */

const SHORTCUTS: Array<[string, string]> = [
  ['⌘K / Ctrl+K or /', 'Search everything'],
  ['[  ]', 'Previous / next pill action set (hover or focus a pill)'],
  ['1 2 3', 'Jump to a pill action set'],
  ['← → Home End', 'Move between pill actions'],
  ['g then h', 'Agora (home)'],
  ['g then n / m / d', 'News / Map / Directory'],
  ['g then r / e / l', 'Raise / Education / Ledger'],
  ['g then s / p', 'Sitemap / People'],
  ['?', 'This shortcut sheet'],
  ['Esc', 'Close dialog or search'],
];

const GO: Record<string, string> = {
  h: '/', n: '/news', m: '/map', d: '/directory', r: '/raise',
  e: '/education', l: '/ledger', s: '/sitemap', p: '/people',
};

const SCROLL_KEY = 'polis-scroll-v1';

function isTyping(el: EventTarget | null): boolean {
  return !!(el as HTMLElement | null)?.closest?.(
    'input, textarea, select, [contenteditable="true"]',
  );
}

export function NavEnhancements() {
  const [progress, setProgress] = useState(false);
  const [offline, setOffline] = useState(false);
  const [backOnline, setBackOnline] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [help, setHelp] = useState(false);
  const helpCloseRef = useRef<HTMLButtonElement>(null);
  const helpReturnRef = useRef<HTMLElement | null>(null);

  // ---- offline / online -------------------------------------------------
  useEffect(() => {
    setOffline(!navigator.onLine);
    let timer = 0;
    const onOffline = () => { setOffline(true); setDismissed(false); setBackOnline(false); };
    const onOnline = () => {
      setOffline(false);
      setBackOnline(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setBackOnline(false), 4000);
    };
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
      window.clearTimeout(timer);
    };
  }, []);

  // ---- progress bar + aria-busy on internal navigation ------------------
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      setProgress(true);
      document.getElementById('main')?.setAttribute('aria-busy', 'true');
    };
    const clear = () => {
      setProgress(false);
      document.getElementById('main')?.removeAttribute('aria-busy');
    };
    document.addEventListener('click', onClick, true);
    window.addEventListener('pageshow', clear);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('pageshow', clear);
    };
  }, []);

  // ---- prefetch internal routes on intent --------------------------------
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? '')) return;
    const done = new Set<string>();
    const prefetch = (e: Event) => {
      const a = (e.target as HTMLElement).closest?.('a[href^="/"]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href') ?? '';
      if (!href || href.startsWith('//') || done.has(href)) return;
      if (href.split('#')[0] === window.location.pathname + window.location.search) return;
      done.add(href);
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.as = 'document';
      link.href = href;
      document.head.appendChild(link);
    };
    document.addEventListener('pointerover', prefetch, { passive: true });
    document.addEventListener('focusin', prefetch);
    document.addEventListener('touchstart', prefetch, { passive: true });
    return () => {
      document.removeEventListener('pointerover', prefetch);
      document.removeEventListener('focusin', prefetch);
      document.removeEventListener('touchstart', prefetch);
    };
  }, []);

  // ---- scroll restoration (back/forward + reload only) -------------------
  useEffect(() => {
    try { history.scrollRestoration = 'manual'; } catch { /* older Safari */ }
    const key = window.location.pathname + window.location.search;
    const navType = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (!window.location.hash && (navType?.type === 'back_forward' || navType?.type === 'reload')) {
      try {
        const saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || '{}') as Record<string, number>;
        const y = saved[key];
        if (typeof y === 'number' && y > 0) window.scrollTo(0, y);
      } catch { /* private mode */ }
    }
    let raf = 0;
    const save = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        try {
          const saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || '{}') as Record<string, number>;
          saved[key] = window.scrollY;
          // Keep the map small: newest ~40 routes.
          const keys = Object.keys(saved);
          if (keys.length > 40) delete saved[keys[0]];
          sessionStorage.setItem(SCROLL_KEY, JSON.stringify(saved));
        } catch { /* private mode / quota */ }
      });
    };
    window.addEventListener('scroll', save, { passive: true });
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('scroll', save);
      window.removeEventListener('pagehide', save);
      cancelAnimationFrame(raf);
    };
  }, []);

  // ---- deep-link active sync for rail / footer links ----------------------
  useEffect(() => {
    const sync = () => {
      const { pathname, search } = window.location;
      const tab = new URLSearchParams(search).get('tab');
      document.querySelectorAll<HTMLAnchorElement>('a[data-nav-sync]').forEach((a) => {
        const href = a.dataset.navSync ?? '';
        const [path, query] = href.split('?');
        const wantTab = query ? new URLSearchParams(query).get('tab') : null;
        const active = wantTab
          ? pathname === path && tab === wantTab
          : path === '/'
            ? pathname === '/' && !tab
            : pathname === path || pathname.startsWith(`${path}/`);
        a.classList.toggle('active', active);
        if (active) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    };
    sync();
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  // ---- back-to-top visibility ---------------------------------------------
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setShowTop(window.scrollY > 640));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  // ---- keyboard shortcuts ---------------------------------------------------
  useEffect(() => {
    let goArmedUntil = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      const now = performance.now();
      if (now < goArmedUntil && GO[e.key.toLowerCase()]) {
        e.preventDefault();
        goArmedUntil = 0;
        window.location.href = GO[e.key.toLowerCase()];
        return;
      }
      if (e.key === 'g') { goArmedUntil = now + 900; return; }
      if (e.key === '/') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('polis:open-search'));
      } else if (e.key === '?') {
        e.preventDefault();
        helpReturnRef.current = document.activeElement as HTMLElement;
        setHelp(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Help sheet: focus in on open, Esc closes, focus returns to invoker.
  useEffect(() => {
    if (!help) return;
    helpCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setHelp(false);
        helpReturnRef.current?.focus?.();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [help]);

  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    document.getElementById('main')?.focus({ preventScroll: true });
  };

  return (
    <>
      <div
        className={`polis-nav-progress${progress ? ' is-active' : ''}`}
        role="progressbar"
        aria-label="Loading page"
        aria-hidden={!progress}
      />
      {(offline && !dismissed) || backOnline ? (
        <div className="polis-offline-banner" role="status" aria-live="polite">
          <WifiOff size={15} strokeWidth={2} aria-hidden="true" />
          {backOnline ? (
            <span>Back online.</span>
          ) : (
            <>
              <span>You are offline — saved pages still work.</span>
              <a href="/offline">Offline guide</a>
              <button type="button" aria-label="Dismiss offline notice" onClick={() => setDismissed(true)}>
                <X size={15} strokeWidth={2} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      ) : null}
      <button
        type="button"
        className={`polis-back-top${showTop ? ' is-visible' : ''}`}
        aria-label="Back to top"
        title="Back to top"
        tabIndex={showTop ? 0 : -1}
        aria-hidden={!showTop}
        onClick={toTop}
      >
        <ArrowUp size={18} strokeWidth={2} aria-hidden="true" />
      </button>
      {help && (
        <div className="palette" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" onClick={() => setHelp(false)}>
          <div className="palette-box polis-shortcut-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="row">
              <h2 style={{ fontSize: 16 }}>Keyboard shortcuts</h2>
              <button ref={helpCloseRef} type="button" className="iconbtn" aria-label="Close shortcuts" onClick={() => { setHelp(false); helpReturnRef.current?.focus?.(); }}>
                <X size={17} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
            <dl className="polis-shortcut-list">
              {SHORTCUTS.map(([keys, what]) => (
                <div key={keys} className="row">
                  <dt><kbd className="kbd">{keys}</kbd></dt>
                  <dd>{what}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </>
  );
}
