import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * POLIS v3 pane resizer. One island per center edge, placed as grid items
 * between the rails and the center column (see Layout.astro / global.css).
 *
 * Model: dragging trades width between the center and the adjacent rail,
 * keeping their pair-sum constant so nothing else in the shell jumps.
 *   left handle  → drag left widens center, drag right widens left rail
 *   right handle → drag right widens center, drag left widens right rail
 * Widths live in CSS vars on <html> (--polis-left-w/-center-w/-right-w),
 * are persisted to localStorage, and are restored pre-paint by the inline
 * script in Layout.astro (keep DEFAULTS / STORAGE_KEY in sync with it).
 */
export const SHELL_STORAGE_KEY = 'polis-shell-v3';
export const SHELL_DEFAULTS = { left: 248, center: 800, right: 352 } as const;
const LIMITS = {
  left: { min: 200, max: 340 },
  center: { min: 560, max: 980 },
  right: { min: 260, max: 440 },
} as const;

type Widths = { left: number; center: number; right: number };
type Side = 'left' | 'right';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function readWidths(): Widths {
  try {
    const raw = localStorage.getItem(SHELL_STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        left: clamp(+p.left || SHELL_DEFAULTS.left, LIMITS.left.min, LIMITS.left.max),
        center: clamp(+p.center || SHELL_DEFAULTS.center, LIMITS.center.min, LIMITS.center.max),
        right: clamp(+p.right || SHELL_DEFAULTS.right, LIMITS.right.min, LIMITS.right.max),
      };
    }
  } catch { /* private mode etc. — fall through to defaults */ }
  return { ...SHELL_DEFAULTS };
}

function applyWidths(w: Widths, persist: boolean) {
  const root = document.documentElement;
  root.style.setProperty('--polis-left-w', `${Math.round(w.left)}px`);
  root.style.setProperty('--polis-center-w', `${Math.round(w.center)}px`);
  root.style.setProperty('--polis-right-w', `${Math.round(w.right)}px`);
  if (persist) {
    try { localStorage.setItem(SHELL_STORAGE_KEY, JSON.stringify(w)); } catch { /* ignore */ }
  }
  window.dispatchEvent(new CustomEvent<Widths>('polis-shell-change', { detail: w }));
}

/** Trade `dx` px of pointer travel between the center and the `side` rail. */
function trade(start: Widths, side: Side, dx: number): Widths {
  const pair = start.center + start[side];
  // Left handle: moving right grows the rail. Right handle: moving right grows the center.
  const wantedRail = side === 'left' ? start.left + dx : start.right - dx;
  let rail = clamp(wantedRail, LIMITS[side].min, LIMITS[side].max);
  let center = clamp(pair - rail, LIMITS.center.min, LIMITS.center.max);
  rail = clamp(pair - center, LIMITS[side].min, LIMITS[side].max);
  center = pair - rail;
  return { ...start, [side]: rail, center };
}

export function ResizeHandle({ side }: { side: Side }) {
  const [centerW, setCenterW] = useState<number>(SHELL_DEFAULTS.center);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ startX: number; start: Widths } | null>(null);

  // Keep aria-valuenow honest when the *other* handle (or a reset) moves things.
  useEffect(() => {
    setCenterW(readWidths().center);
    const onChange = (e: Event) => setCenterW(Math.round((e as CustomEvent<Widths>).detail.center));
    window.addEventListener('polis-shell-change', onChange);
    return () => window.removeEventListener('polis-shell-change', onChange);
  }, []);

  const animateBriefly = useCallback(() => {
    const root = document.documentElement;
    root.classList.add('polis-shell-anim');
    window.setTimeout(() => root.classList.remove('polis-shell-anim'), 420);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startX: e.clientX, start: readWidths() };
    setDragging(true);
    document.documentElement.classList.add('polis-dragging');
  };
  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!drag.current) return;
    // Direct CSS-var writes: no React re-render per move, pointer stays 1:1.
    applyWidths(trade(drag.current.start, side, e.clientX - drag.current.startX), false);
  };
  const endDrag = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!drag.current) return;
    applyWidths(trade(drag.current.start, side, e.clientX - drag.current.startX), true);
    drag.current = null;
    setDragging(false);
    document.documentElement.classList.remove('polis-dragging');
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 48 : 16;
    // Arrow keys move the handle itself, same direction semantics as dragging.
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      animateBriefly();
      applyWidths(trade(readWidths(), side, e.key === 'ArrowRight' ? step : -step), true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      reset();
    }
  };

  const reset = useCallback(() => {
    animateBriefly();
    applyWidths({ ...SHELL_DEFAULTS }, true);
  }, [animateBriefly]);

  return (
    <button
      type="button"
      className={`polis-handle polis-handle-${side}${dragging ? ' dragging' : ''}`}
      role="separator"
      aria-orientation="vertical"
      aria-label={`Resize center column (${side} edge). Drag, use arrow keys, or double-click to reset.`}
      aria-valuemin={LIMITS.center.min}
      aria-valuemax={LIMITS.center.max}
      aria-valuenow={centerW}
      aria-valuetext={`Center column ${centerW} pixels wide`}
      title="Drag to resize · double-click to reset"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={reset}
      onKeyDown={onKeyDown}
    >
      <span className="grip" aria-hidden="true" />
    </button>
  );
}
