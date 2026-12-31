import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useI18n } from '../../i18n';

/**
 * SpringPill — one floating pill, infinite action STATES.
 *
 * Five-at-a-time, full-width contract: every state in BOTH pills shows
 * exactly five icon actions, each in an EQUAL flex cell (`flex: 1 1 0`,
 * no gap, no clustering — see .pill-set in global.css). The circular
 * highlight (.pill-action-disc) is centered in its cell, so icon centers
 * sit at padding + cell*(i + 0.5) and the row breathes across the whole
 * component width at every viewport. Labels live in aria-label/title and
 * the hover/focus tooltip, never as visible text stretching the disc.
 *
 * Touch (iPhone-smooth): horizontal drags follow the finger 1:1 (then
 * rubber-band) via a transform-only track update written straight to the
 * DOM inside rAF; release snaps by projected position (distance +
 * velocity) and settles with a spring-overshoot transition.
 * `touch-action: pan-y` leaves vertical page scroll + momentum native.
 *
 * One "bump" — wheel over the pill, horizontal swipe/flick, tap on either
 * side arrow, [ / ], PageUp/PageDown, or 1..N for a direct jump (while
 * hovered or focus-within) — springs to the next set. The index is
 * unbounded, so bumping wraps seamlessly forever in both directions.
 * Arrow keys move focus between actions; focus is restored to the same
 * position after a set swap so keyboard users never lose their place.
 * prefers-reduced-motion = instant swap, no drag paint, no haptics.
 *
 * Anchors (theme / wordmark / search / account) live outside the swapping
 * sets so they never unmount; only the middle action set springs.
 */
export type PillState = { id: string; label: string; content: ReactNode };

const SPRING = { type: 'spring' as const, stiffness: 380, damping: 24, mass: 0.9 };

/** Guarded haptic tick: unsupported / blocked / reduced-motion = no-op. */
function haptic(reduce: boolean | null) {
  if (reduce) return;
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(8);
  } catch { /* some browsers throw without a user gesture */ }
}

export function SpringPill({
  id,
  label,
  states,
  initialState = 0,
  leading,
  trailing,
  className = '',
  as: Tag = 'div',
}: {
  id: string;
  label: string;
  states: PillState[];
  initialState?: number;
  leading?: ReactNode;
  trailing?: ReactNode;
  className?: string;
  as?: 'header' | 'nav' | 'div';
}) {
  const { t, dir } = useI18n();
  const reduce = useReducedMotion();
  const n = states.length;
  // Unbounded index: direction + wrap fall out of modulo; keying the animated
  // set by this number makes every bump a fresh spring, forever, both ways.
  const [index, setIndex] = useState(initialState);
  const [direction, setDirection] = useState(1);
  // Live region stays silent on mount; it speaks only after a real change.
  const [announced, setAnnounced] = useState(false);
  const active = ((index % n) + n) % n;

  const rootRef = useRef<HTMLElement | null>(null);
  const hoverRef = useRef(false);
  const wheelAcc = useRef(0);
  const wheelLock = useRef(0);
  const wheelLast = useRef(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  // Drag-follow state (refs only — pointermove never re-renders).
  const trackRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef({ x: 0, y: 0, lastX: 0, lastT: 0, vx: 0, captured: false, raf: 0 });
  // Focus position inside the set, so a swap can restore it (see effect).
  const focusPos = useRef(-1);
  const focusWasInside = useRef(false);

  const noteFocus = () => {
    focusWasInside.current =
      !!document.activeElement?.closest?.('.pill-set .pill-action') &&
      !!rootRef.current?.contains(document.activeElement);
  };
  const bump = useCallback((step: number) => {
    noteFocus();
    setDirection(step >= 0 ? 1 : -1);
    setAnnounced(true);
    haptic(reduce);
    setIndex((i) => i + step);
  }, [reduce]);
  const goTo = useCallback(
    (target: number) => {
      noteFocus();
      setAnnounced(true);
      haptic(reduce);
      setIndex((i) => {
        const cur = ((i % n) + n) % n;
        let delta = target - cur;
        if (delta > n / 2) delta -= n;
        if (delta < -n / 2) delta += n;
        setDirection(delta >= 0 ? 1 : -1);
        return i + delta;
      });
    },
    [n, reduce],
  );

  // Focus retention: if the focused action unmounted in a set swap, land
  // focus on the same-position action of the new set instead of <body>.
  useEffect(() => {
    if (!focusWasInside.current) return;
    focusWasInside.current = false;
    const root = rootRef.current;
    if (!root || root.contains(document.activeElement)) return;
    const actions = root.querySelectorAll<HTMLElement>('.pill-set .pill-action');
    const target = actions[Math.min(Math.max(focusPos.current, 0), actions.length - 1)];
    target?.focus({ preventScroll: true });
  }, [index]);

  // Wheel over the pill = bump. Non-passive so the page doesn't also scroll.
  // deltaMode normalized (lines/pages on some mice), stale accumulation
  // decays so a slow trickle never fires a surprise bump seconds later.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest('[data-pill-no-bump]')) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientWidth : 1;
      const dx = e.deltaX * unit;
      const dy = e.deltaY * unit;
      const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (!delta) return;
      e.preventDefault();
      const now = performance.now();
      if (now < wheelLock.current) return;
      if (now - wheelLast.current > 240) wheelAcc.current = 0;
      wheelLast.current = now;
      wheelAcc.current += delta;
      if (Math.abs(wheelAcc.current) >= 24) {
        bump(wheelAcc.current > 0 ? 1 : -1);
        wheelAcc.current = 0;
        wheelLock.current = now + 380; // one notch per gesture, like a dial
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [bump]);

  // Keyboard while hovered or focus-within (never while typing):
  // [ / ] and PageUp/PageDown bump, 1..N jump straight to a set.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
      const focused = rootRef.current?.contains(document.activeElement);
      if (!hoverRef.current && !focused) return;
      if (e.key === '[' || e.key === ']' || e.key === 'PageUp' || e.key === 'PageDown') {
        e.preventDefault();
        bump(e.key === ']' || e.key === 'PageDown' ? 1 : -1);
      } else if (/^[1-9]$/.test(e.key) && Number(e.key) <= n) {
        e.preventDefault();
        goTo(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bump, goTo, n]);

  // Arrow/Home/End roving focus across the visible set's actions.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    const root = rootRef.current;
    if (!root) return;
    const actions = Array.from(root.querySelectorAll<HTMLElement>('.pill-set .pill-action'));
    const cur = actions.indexOf(document.activeElement as HTMLElement);
    if (cur < 0) return;
    e.preventDefault();
    const rtl = dir === 'rtl' ? -1 : 1;
    const next =
      e.key === 'Home' ? 0
      : e.key === 'End' ? actions.length - 1
      : (cur + (e.key === 'ArrowRight' ? rtl : -rtl) + actions.length) % actions.length;
    actions[next]?.focus({ preventScroll: true });
  };

  const onFocusCapture = (e: React.FocusEvent) => {
    const root = rootRef.current;
    if (!root) return;
    const actions = Array.from(root.querySelectorAll<HTMLElement>('.pill-set .pill-action'));
    const pos = actions.indexOf(e.target as HTMLElement);
    if (pos >= 0) focusPos.current = pos;
  };

  const paintDrag = (dx: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.style.transition = 'none';
    // 1:1 with the finger, then rubber-band resistance past 56px so the
    // set stretches instead of sliding away (iOS-style edge feel).
    const abs = Math.abs(dx);
    const shown = abs <= 56 ? dx : Math.sign(dx) * (56 + (abs - 56) * 0.32);
    track.style.transform = `translate3d(${shown}px, 0, 0)`;
  };
  const settleDrag = () => {
    const track = trackRef.current;
    if (!track) return;
    // Spring settle: overshoot bezier approximates the Motion spring.
    track.style.transition = reduce
      ? 'none'
      : 'transform 460ms cubic-bezier(0.22, 1.45, 0.36, 1)';
    track.style.transform = 'translate3d(0, 0, 0)';
    rootRef.current?.removeAttribute('data-dragging');
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement).closest('[data-pill-no-bump]')) return;
    touchStart.current = { x: e.clientX, y: e.clientY };
    drag.current = {
      x: e.clientX, y: e.clientY, lastX: e.clientX,
      lastT: performance.now(), vx: 0, captured: false, raf: 0,
    };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const start = touchStart.current;
    if (!start || reduce) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    // Vertical intent = page scroll (native momentum); abandon the drag.
    if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
      touchStart.current = null;
      settleDrag();
      return;
    }
    if (Math.abs(dx) < 6) return;
    if (!drag.current.captured) {
      drag.current.captured = true;
      rootRef.current?.setAttribute('data-dragging', 'true');
      try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* older Safari */ }
    }
    const now = performance.now();
    const dt = Math.max(1, now - drag.current.lastT);
    drag.current.vx = 0.8 * ((e.clientX - drag.current.lastX) / dt) + 0.2 * drag.current.vx;
    drag.current.lastX = e.clientX;
    drag.current.lastT = now;
    if (!drag.current.raf) {
      drag.current.raf = requestAnimationFrame(() => {
        drag.current.raf = 0;
        paintDrag(dx);
      });
    }
  };
  const endDrag = (e: React.PointerEvent, cancelled: boolean) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (drag.current.raf) cancelAnimationFrame(drag.current.raf);
    drag.current.raf = 0;
    settleDrag();
    if (!start || cancelled) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    // Snap by projected landing point: a short fast flick counts, a long
    // slow drag that reverses at the end does not.
    const projected = dx + drag.current.vx * 140;
    const flick = Math.abs(dx) >= 12 && Math.abs(drag.current.vx) >= 0.4;
    if ((Math.abs(projected) >= 44 || flick) && Math.abs(dx) > Math.abs(dy) * 1.2) {
      // Swipe/flick left = next set (mirrored in RTL, follows reading flow).
      const step = (projected < 0 ? 1 : -1) * (dir === 'rtl' ? -1 : 1);
      suppressClick.current = true;
      bump(step);
      window.setTimeout(() => { suppressClick.current = false; }, 350);
    } else if (Math.abs(dx) >= 8) {
      suppressClick.current = true;
      window.setTimeout(() => { suppressClick.current = false; }, 350);
    }
  };
  const onPointerUp = (e: React.PointerEvent) => endDrag(e, false);
  const onPointerCancel = (e: React.PointerEvent) => endDrag(e, true);
  const onClickCapture = (e: React.MouseEvent) => {
    if (suppressClick.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const stateLabel = t('pill.setOf', { label: states[active].label, n: active + 1, total: n });

  return (
    <Tag
      ref={rootRef as never}
      id={id}
      className={`spring-pill bevel-pill ${className}`}
      aria-label={label}
      aria-roledescription="action pill"
      aria-describedby={`${id}-hint`}
      data-active-set={states[active].id}
      onPointerEnter={() => { hoverRef.current = true; }}
      onPointerLeave={() => { hoverRef.current = false; }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onClickCapture={onClickCapture}
      onKeyDown={onKeyDown}
      onFocusCapture={onFocusCapture}
    >
      <span className="pill-notch" aria-hidden="true" />
      <button
        type="button"
        className="pill-edge pill-edge-prev"
        aria-label={`${t('pill.previousSet')} (${stateLabel})`}
        aria-keyshortcuts="["
        title={t('pill.previousSet')}
        onClick={() => bump(-1)}
      >
        <ChevronLeft size={15} strokeWidth={2.25} aria-hidden="true" />
      </button>

      {leading}

      <div className="pill-viewport">
       <div className="pill-track" ref={trackRef}>
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={index}
            className="pill-set"
            role="group"
            aria-label={states[active].label}
            custom={direction}
            initial={reduce ? { opacity: 0 } : { x: direction * 64, opacity: 0, scale: 0.98 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { x: direction * -64, opacity: 0, scale: 0.98 }}
            transition={reduce ? { duration: 0 } : SPRING}
          >
            {states[active].content}
          </motion.div>
        </AnimatePresence>
       </div>
      </div>

      <div className="pill-dots" role="group" aria-label={stateLabel}>
        {states.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={`pill-dot${i === active ? ' is-active' : ''}`}
            aria-label={`${t('pill.goToSet', { label: s.label })} (${i + 1} / ${n})`}
            aria-current={i === active ? 'true' : undefined}
            aria-keyshortcuts={String(i + 1)}
            title={s.label}
            onClick={() => goTo(i)}
          />
        ))}
      </div>

      {trailing}

      <button
        type="button"
        className="pill-edge pill-edge-next"
        aria-label={`${t('pill.nextSet')} (${stateLabel})`}
        aria-keyshortcuts="]"
        title={t('pill.nextSet')}
        onClick={() => bump(1)}
      >
        <ChevronRight size={15} strokeWidth={2.25} aria-hidden="true" />
      </button>

      <span className="sr-only" id={`${id}-hint`}>{t('pill.bumpHint')}</span>
      <span className="sr-only" role="status" aria-live="polite">
        {announced ? stateLabel : ''}
      </span>
    </Tag>
  );
}

/** One icon action inside a pill set. The anchor is the equal flex CELL
 *  (full-height touch target); the disc span is the circular highlight
 *  centered in that cell — same treatment for every action, no privileged
 *  icons, active = the one shared disc + gold pip. */
export function PillAction({
  href, label, active = false, badge, children,
}: {
  href: string;
  label: string;
  active?: boolean;
  badge?: string;
  /** @deprecated Five-at-a-time contract: every action shows at every width. */
  extra?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className="pill-action"
      aria-label={badge ? `${label} (${badge})` : label}
      data-label={label}
      title={label}
      aria-current={active ? 'page' : undefined}
    >
      <span className="pill-action-disc">
        {children}
        {badge && <span className="bell-badge" aria-hidden="true">{badge}</span>}
      </span>
      <span className="pill-action-label">{label}</span>
    </a>
  );
}

/** Route match helper: exact for '/', prefix otherwise; query-aware for feed tabs.
 *  Hash fragments never affect active state (deep links keep their section lit). */
export function routeActive(pathname: string, href: string, search = ''): boolean {
  const cleanPath = pathname.split('#')[0];
  const [path, query] = href.split('?');
  if (query) {
    const want = new URLSearchParams(query).get('tab');
    const have = new URLSearchParams(search).get('tab');
    return cleanPath === path && want === have;
  }
  if (path === '/') return cleanPath === '/' && !new URLSearchParams(search).get('tab');
  return cleanPath === path || cleanPath.startsWith(`${path}/`);
}
