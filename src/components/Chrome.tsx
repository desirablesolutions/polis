import { useEffect, useState } from 'react';
import { MapPin, Pencil } from 'lucide-react';

/**
 * Chrome barrel: shell pieces live in ./shell/*, re-exported here so existing
 * imports (Layout, budget page) keep working. NodeCard + Countdown stay here.
 */
export { ThemeToggle, SearchPalette, DeadlineBell, NodeAvatar, type SearchItem } from './shell/controls';
export { FloatingHeader } from './shell/FloatingHeader';
export { FloatingFooter } from './shell/FloatingFooter';
export { SpringPill, PillAction, routeActive, type PillState } from './shell/SpringPill';
export { AccountMenu } from './AccountMenu';
export { I18nMenu, I18nCoverageNote } from './I18nMenu';
export { GlobalSearch, type GlobalSearchItem } from './GlobalSearch';
export { LocaleSwitcher, type LocaleData, type LocaleChoice } from './LocaleSwitcher';
export { ResizeHandle, SHELL_DEFAULTS, SHELL_STORAGE_KEY } from './shell/ResizeHandle';

/** Citizen-node profile pinned to the bottom of the left rail. Local only. */
export function NodeCard() {
  const [name, setName] = useState('Your node');
  const [place, setPlace] = useState('Duluth · District 1');
  const [edit, setEdit] = useState(false);
  useEffect(() => {
    setName(localStorage.getItem('polis-node-name') || 'Your node');
    setPlace(localStorage.getItem('polis-node-place') || 'Duluth · District 1');
  }, []);
  const save = () => {
    try {
      localStorage.setItem('polis-node-name', name);
      localStorage.setItem('polis-node-place', place);
    } catch { /* ignore */ }
    setEdit(false);
  };
  if (edit) {
    return (
      <section className="nodecard stack" aria-label="Edit your citizen node">
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} aria-label="Node name" />
        <input type="text" value={place} onChange={(e) => setPlace(e.target.value)} aria-label="Node place" />
        <button type="button" className="btn primary" onClick={save}>Save on this device</button>
        <span className="small muted">Local only — never posted or sent.</span>
      </section>
    );
  }
  return (
    <section className="nodecard" aria-label="Your citizen node">
      <div className="row" style={{ justifyContent: 'flex-start', gap: 10 }}>
        <div className="avatar" style={{ width: 38, height: 38, fontSize: 12 }} aria-hidden="true">
          {name.slice(0, 2).toUpperCase()}
        </div>
        <div className="node-meta" style={{ flex: 1, minWidth: 0 }}>
          <strong style={{ display: 'block', fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {name}
          </strong>
          <span className="small muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <MapPin size={12} strokeWidth={1.75} /> {place}
          </span>
        </div>
        <button type="button" className="iconbtn node-meta" onClick={() => setEdit(true)} aria-label="Edit node locally" title="Edit locally">
          <Pencil size={15} strokeWidth={1.75} />
        </button>
      </div>
      <p className="small muted node-meta" style={{ margin: '9px 2px 0', lineHeight: 1.5 }}>
        See the agenda first. Brief in one screen. Speak for two minutes. Route 5–20 people.
      </p>
    </section>
  );
}

export function Countdown() {
  const target = new Date('2027-01-05T10:00:00-05:00').getTime();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  const days = Math.max(0, Math.ceil((target - now) / 86_400_000));
  const pct = Math.min(100, Math.max(4, 100 - days * 4));
  return (
    <div style={{ textAlign: 'center' }}>
      <div className="ring" style={{ '--p': `${pct}%` } as React.CSSProperties}>
        <div>
          <span style={{ fontSize: 22, letterSpacing: '-0.02em' }}>{days}</span>
          <span className="small muted">days</span>
        </div>
      </div>
      <p className="small muted">
        to Jan 5 budget adoption
        <br />
        Comment filed · <span className="mono">90164</span>
      </p>
    </div>
  );
}
