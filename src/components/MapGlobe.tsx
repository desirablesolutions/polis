import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Crosshair, List, Minus, Plus, X } from 'lucide-react';
import { cn } from '../services/utils';
import {
  SEEDED_PLACES, filterForPlace, type LocalePlace,
} from '../services/geolocation';
import {
  clearLocaleFilter, readLocaleFilter, subscribeLocaleFilter, writeLocaleFilter,
  type LocaleFilter, type LocaleLevel,
} from '../services/locale-filter';

/**
 * MapGlobe — POLIS locale drill-down on a canvas orthographic globe.
 *
 * No external tiles, no CDN, no map library: land is drawn as dots sampled
 * from coarse continent polygons embedded below, projected orthographically
 * (x = cosφ·sinΔλ, y = cosφ₀·sinφ − sinφ₀·cosφ·cosΔλ; visible when
 * cos c > 0). Drag rotates with inertia, pinch / buttons / Ctrl+wheel zoom,
 * and selecting a marker tweens center+scale through
 * nation › state › county › city. Markers are the seeded locales from
 * services/geolocation (coords embedded there; locales.json has none yet).
 *
 * Accessibility: the canvas is decorative-adjacent — a real button list of
 * the same markers sits beside/below it, arrow keys rotate when the globe
 * is focused, and prefers-reduced-motion disables spin, inertia, and tweens.
 * Colors read the --polis-* theme vars, so light/dark both work.
 */

/* Coarse continent outlines as [lng, lat] rings — dot-grid approximation,
   deliberately low-resolution (a locator, not a boundary map). */
const LAND: Array<Array<[number, number]>> = [
  // North America (Hudson Bay carved by the even-odd fill rule)
  [[-168,65],[-161,70],[-150,70],[-140,70],[-130,70],[-120,69],[-110,68],[-100,69],[-92,69],[-85,66],[-90,63],[-93,57],[-94,51],[-89,48],[-85,47],[-79,51],[-76,55],[-78,62],[-72,62],[-68,58],[-64,58],[-60,52],[-65,50],[-60,46],[-66,44],[-70,42],[-74,40],[-76,35],[-79,33],[-81,31],[-80,27],[-81,25],[-82,28],[-84,30],[-87,30],[-89,30],[-92,29],[-97,26],[-97,22],[-94,18],[-90,21],[-88,16],[-83,9],[-79,9],[-77,7],[-83,9],[-87,13],[-92,15],[-97,16],[-102,18],[-105,20],[-110,24],[-114,29],[-117,33],[-122,37],[-124,42],[-124,47],[-130,54],[-135,58],[-145,60],[-152,58],[-158,56],[-162,58],[-165,60]],
  // Greenland
  [[-58,64],[-52,60],[-44,60],[-40,63],[-32,68],[-22,70],[-20,76],[-30,82],[-45,80],[-55,76],[-58,70]],
  // South America
  [[-77,7],[-72,12],[-64,10],[-52,5],[-44,-3],[-35,-8],[-39,-15],[-40,-22],[-48,-26],[-52,-33],[-58,-39],[-62,-41],[-65,-45],[-67,-50],[-68,-55],[-71,-54],[-73,-46],[-73,-37],[-71,-30],[-70,-20],[-70,-15],[-75,-10],[-80,-5],[-80,1],[-77,4]],
  // Africa
  [[-17,15],[-10,31],[0,36],[10,37],[11,34],[20,32],[30,31],[35,28],[38,22],[40,15],[43,12],[48,11],[51,12],[48,5],[42,-2],[40,-10],[38,-18],[35,-24],[32,-28],[27,-34],[20,-35],[17,-32],[14,-22],[12,-15],[13,-5],[9,0],[9,4],[-8,4],[-13,8],[-17,12]],
  // Eurasia
  [[-9,37],[-9,43],[-2,49],[2,51],[7,54],[10,57],[18,56],[24,59],[30,60],[40,64],[50,68],[70,72],[90,75],[110,74],[130,72],[150,70],[170,66],[178,65],[162,60],[156,51],[142,50],[141,42],[135,35],[122,38],[120,32],[122,28],[115,23],[108,15],[106,9],[103,2],[100,7],[98,13],[92,16],[89,22],[86,20],[80,15],[77,8],[72,20],[66,25],[61,25],[57,26],[51,28],[48,30],[50,24],[55,24],[59,22],[55,17],[45,12],[43,12],[39,20],[35,28],[34,31],[36,36],[30,36],[27,37],[23,36],[19,40],[15,38],[12,44],[7,44],[3,43],[0,39],[-2,37]],
  // Australia
  [[113,-22],[114,-28],[115,-34],[118,-35],[124,-33],[130,-32],[135,-35],[138,-36],[140,-38],[145,-38],[150,-37],[153,-30],[153,-25],[151,-20],[149,-15],[146,-11],[142,-11],[142,-14],[141,-17],[136,-15],[136,-12],[132,-11],[126,-14],[122,-17],[118,-20]],
  // Islands / archipelagos (blobs at this resolution)
  [[-5,50],[-3,53],[-5,56],[-3,58],[-1,55],[1,52]], // Britain
  [[130,31],[133,34],[137,35],[140,36],[141,40],[142,44],[140,42],[139,38],[135,34],[131,33]], // Japan
  [[95,5],[100,0],[104,-3],[106,-6],[102,-4],[97,2]], // Sumatra
  [[109,1],[113,4],[117,6],[119,1],[117,-3],[110,-3]], // Borneo
  [[131,-1],[138,-2],[146,-6],[150,-9],[142,-8],[136,-4],[132,-4]], // New Guinea
  [[120,18],[122,14],[121,10],[122,7],[120,10],[119,15]], // Philippines
  [[167,-45],[170,-43],[173,-41],[176,-38],[178,-37],[175,-37],[173,-40],[169,-46]], // New Zealand
  [[44,-12],[49,-14],[50,-18],[47,-24],[45,-25],[43,-20],[44,-16]], // Madagascar
  [[-85,23],[-80,23],[-74,20],[-77,21],[-84,22]], // Cuba
];

function pointInRing(lng: number, lat: number, ring: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/** Pre-sampled land dots [lng, lat], denser at the equator. */
const LAND_DOTS: Array<[number, number]> = (() => {
  const dots: Array<[number, number]> = [];
  for (let lat = -56; lat <= 82; lat += 1.9) {
    const step = 1.9 / Math.max(0.38, Math.cos((lat * Math.PI) / 180));
    for (let lng = -180; lng < 180; lng += step) {
      if (LAND.some((ring) => pointInRing(lng, lat, ring))) dots.push([lng, lat]);
    }
  }
  return dots;
})();

const LEVEL_ZOOM: Record<LocaleLevel, number> = {
  nation: 1.55, state: 3.1, county: 5.6, city: 8.5,
};
const LEVEL_LABEL: Record<LocaleLevel, string> = {
  nation: 'Nation', state: 'State', county: 'County', city: 'City',
};
const LEVELS: LocaleLevel[] = ['nation', 'state', 'county', 'city'];
const rad = (deg: number) => (deg * Math.PI) / 180;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export interface MapGlobeProps {
  places?: LocalePlace[];
  initialPlaceId?: string;
  onSelect?: (place: LocalePlace) => void;
  className?: string;
}

export default function MapGlobe({
  places = SEEDED_PLACES,
  initialPlaceId,
  onSelect,
  className,
}: MapGlobeProps) {
  const nation = useMemo(
    () => places.find((p) => p.level === 'nation') ?? places[0],
    [places],
  );
  const [selected, setSelected] = useState<LocalePlace>(
    () => places.find((p) => p.id === initialPlaceId) ?? nation,
  );
  const [hover, setHover] = useState<{ place: LocalePlace; x: number; y: number } | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<LocaleFilter | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const view = useRef({ lon: -96, lat: 38, zoom: LEVEL_ZOOM.nation });
  const velocity = useRef({ lon: 0, lat: 0 });
  const tween = useRef<null | {
    from: { lon: number; lat: number; zoom: number };
    to: { lon: number; lat: number; zoom: number };
    start: number; duration: number;
  }>(null);
  const drag = useRef<null | {
    pointers: Map<number, { x: number; y: number }>;
    moved: number; startedAt: number; pinchDist: number;
  }>(null);
  const interacted = useRef(false);
  const size = useRef({ w: 560, h: 460 });
  const colors = useRef({ rose: '#f2a7c3', gold: '#e8c476', teal: '#7fe3c3', blush: '#ffd6e8', plum: '#8b3a6b', border: 'rgba(255,214,232,0.14)' });
  const colorsAt = useRef(0);
  const stateRef = useRef({ selected, hover, reducedMotion });
  stateRef.current = { selected, hover, reducedMotion };

  const level = selected.level;

  /** Markers visible at the current drill level. */
  const markers = useMemo<LocalePlace[]>(() => {
    if (level === 'nation') return places.filter((p) => p.level === 'state');
    if (level === 'state') {
      const counties = places.filter((p) => p.level === 'county' && p.state === selected.state);
      return counties.length ? counties : places.filter((p) => p.level === 'county');
    }
    const countySlug = selected.level === 'county' ? selected.id : selected.county;
    const cities = places.filter((p) => p.level === 'city' && p.county === countySlug);
    if (cities.length) return cities;
    return places.filter((p) => p.level === 'city' && p.state === selected.state);
  }, [places, level, selected]);
  const markersRef = useRef(markers);
  markersRef.current = markers;

  const ancestorAt = useCallback(
    (target: LocaleLevel): LocalePlace | null => {
      if (target === 'nation') return nation;
      if (target === selected.level) return selected;
      if (target === 'state') return places.find((p) => p.level === 'state' && p.state === selected.state) ?? null;
      if (target === 'county') {
        const slug = selected.level === 'county' ? selected.id : selected.county;
        return places.find((p) => p.level === 'county' && p.id === slug) ?? null;
      }
      return null; // cannot zoom to a city that is not selected
    },
    [places, selected, nation],
  );

  const flyTo = useCallback((place: LocalePlace) => {
    const to = { lon: place.lng, lat: place.lat, zoom: LEVEL_ZOOM[place.level] };
    if (stateRef.current.reducedMotion) {
      view.current = { ...to };
      tween.current = null;
      return;
    }
    // Shortest longitude path so the globe never spins the long way round.
    const from = { ...view.current };
    while (to.lon - from.lon > 180) to.lon -= 360;
    while (to.lon - from.lon < -180) to.lon += 360;
    tween.current = { from, to, start: performance.now(), duration: 950 };
    velocity.current = { lon: 0, lat: 0 };
  }, []);

  const select = useCallback(
    (place: LocalePlace, fly = true) => {
      interacted.current = true;
      setSelected(place);
      setHover(null);
      if (fly) flyTo(place);
      onSelect?.(place);
    },
    [flyTo, onSelect],
  );

  useEffect(() => {
    setFilter(readLocaleFilter());
    const unsub = subscribeLocaleFilter(setFilter);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMq);
    if (initialPlaceId) {
      const place = places.find((p) => p.id === initialPlaceId);
      if (place) view.current = { lon: place.lng, lat: place.lat, zoom: LEVEL_ZOOM[place.level] };
    }
    return () => { unsub(); mq.removeEventListener('change', onMq); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------- projection + drawing ---------------- */
  const project = useCallback((lng: number, lat: number) => {
    const { lon: lon0, lat: lat0, zoom } = view.current;
    const { w, h } = size.current;
    const R = (Math.min(w, h) / 2 - 14) * zoom;
    const phi = rad(lat), phi0 = rad(lat0), dLambda = rad(lng - lon0);
    const cosC = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(dLambda);
    return {
      x: w / 2 + R * Math.cos(phi) * Math.sin(dLambda),
      y: h / 2 - R * (Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(dLambda)),
      cosC, R,
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const w = wrap.clientWidth;
      const h = clamp(Math.round(w * 0.84), 320, 560);
      size.current = { w, h };
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const readColors = () => {
      const now = performance.now();
      if (now - colorsAt.current < 600) return;
      colorsAt.current = now;
      const cs = getComputedStyle(document.documentElement);
      const get = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
      colors.current = {
        rose: get('--polis-rose', colors.current.rose),
        gold: get('--polis-gold', colors.current.gold),
        teal: get('--polis-teal', colors.current.teal),
        blush: get('--polis-blush', colors.current.blush),
        plum: get('--polis-plum', colors.current.plum),
        border: get('--polis-border', colors.current.border),
      };
    };

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    io.observe(wrap);

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible || document.hidden) return;
      readColors();
      const { selected: sel, hover: hov, reducedMotion: reduced } = stateRef.current;

      // Motion: tween > inertia > gentle idle spin (nation, pre-interaction).
      if (tween.current) {
        const t = clamp((now - tween.current.start) / tween.current.duration, 0, 1);
        const e = easeInOut(t);
        const { from, to } = tween.current;
        view.current = {
          lon: from.lon + (to.lon - from.lon) * e,
          lat: from.lat + (to.lat - from.lat) * e,
          zoom: Math.exp(Math.log(from.zoom) + (Math.log(to.zoom) - Math.log(from.zoom)) * e),
        };
        if (t >= 1) tween.current = null;
      } else if (!drag.current && (Math.abs(velocity.current.lon) > 0.005 || Math.abs(velocity.current.lat) > 0.005)) {
        view.current.lon += velocity.current.lon;
        view.current.lat = clamp(view.current.lat + velocity.current.lat, -72, 80);
        velocity.current.lon *= 0.94;
        velocity.current.lat *= 0.94;
      } else if (!reduced && !interacted.current && sel.level === 'nation' && !drag.current) {
        view.current.lon -= 0.018;
      }

      const { w, h } = size.current;
      const { zoom } = view.current;
      const R = (Math.min(w, h) / 2 - 14) * zoom;
      const cx = w / 2, cy = h / 2;
      const c = colors.current;
      ctx.clearRect(0, 0, w, h);

      // Atmosphere + sphere
      const glow = ctx.createRadialGradient(cx, cy, R * 0.55, cx, cy, R * 1.18);
      glow.addColorStop(0, 'rgba(201,79,131,0.20)');
      glow.addColorStop(1, 'rgba(201,79,131,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      const sphere = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      sphere.addColorStop(0, 'rgba(139,58,107,0.55)');
      sphere.addColorStop(0.65, 'rgba(60,24,64,0.72)');
      sphere.addColorStop(1, 'rgba(21,10,26,0.92)');
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = sphere;
      ctx.fill();
      ctx.strokeStyle = c.border;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      // Graticule every 15°
      ctx.strokeStyle = 'rgba(255,214,232,0.13)';
      ctx.lineWidth = 0.7;
      const line = (pts: Array<[number, number]>) => {
        ctx.beginPath();
        let pen = false;
        for (const [lng, lat] of pts) {
          const p = project(lng, lat);
          if (p.cosC <= 0.01) { pen = false; continue; }
          if (!pen) { ctx.moveTo(p.x, p.y); pen = true; } else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      };
      for (let lng = -180; lng < 180; lng += 15) {
        line(Array.from({ length: 41 }, (_, i) => [lng, -80 + i * 4] as [number, number]));
      }
      for (let lat = -75; lat <= 75; lat += 15) {
        line(Array.from({ length: 73 }, (_, i) => [-180 + i * 5, lat] as [number, number]));
      }

      // Land dots, limb-faded
      const dotR = clamp(1.15 * Math.sqrt(zoom), 1.1, 3.1);
      ctx.fillStyle = c.blush;
      for (const [lng, lat] of LAND_DOTS) {
        const p = project(lng, lat);
        if (p.cosC <= 0.02 || p.x < -6 || p.x > w + 6 || p.y < -6 || p.y > h + 6) continue;
        ctx.globalAlpha = 0.22 + 0.6 * p.cosC;
        ctx.beginPath();
        ctx.arc(p.x, p.y, dotR * (0.55 + 0.45 * p.cosC), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Markers
      for (const place of markersRef.current) {
        const p = project(place.lng, place.lat);
        if (p.cosC <= 0.03 || p.x < -20 || p.x > w + 20 || p.y < -20 || p.y > h + 20) continue;
        const isSel = sel.id === place.id && sel.level === place.level;
        const isHov = hov?.place.id === place.id && hov?.place.level === place.level;
        const color = place.level === 'city' ? c.teal : place.level === 'county' ? c.gold : c.rose;
        if (isSel && !reduced) {
          const pulse = 9 + 4 * Math.sin(now / 380);
          ctx.beginPath();
          ctx.arc(p.x, p.y, pulse, 0, Math.PI * 2);
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.55;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, isSel || isHov ? 6 : 4.2, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = 'rgba(21,10,26,0.85)';
        ctx.stroke();
        if (isSel || isHov) {
          ctx.font = '600 12px Geist, system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(21,10,26,0.72)';
          const label = place.name;
          const tw = ctx.measureText(label).width + 12;
          const lx = clamp(p.x - tw / 2, 4, w - tw - 4);
          const ly = clamp(p.y - 30, 4, h - 24);
          ctx.beginPath();
          ctx.roundRect(lx, ly, tw, 19, 9);
          ctx.fill();
          ctx.fillStyle = '#fff4f8';
          ctx.fillText(label, lx + tw / 2, ly + 13.5);
        }
      }
      ctx.restore();
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [project]);

  /* ---------------- pointer interaction ---------------- */
  const hitTest = useCallback(
    (x: number, y: number): LocalePlace | null => {
      let best: { place: LocalePlace; dist: number } | null = null;
      for (const place of markersRef.current) {
        const p = project(place.lng, place.lat);
        if (p.cosC <= 0.03) continue;
        const dist = Math.hypot(p.x - x, p.y - y);
        if (dist <= 20 && (!best || dist < best.dist)) best = { place, dist };
      }
      return best?.place ?? null;
    },
    [project],
  );

  const localPoint = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    interacted.current = true;
    tween.current = null;
    canvasRef.current?.setPointerCapture(e.pointerId);
    const point = localPoint(e);
    if (!drag.current) {
      drag.current = { pointers: new Map(), moved: 0, startedAt: performance.now(), pinchDist: 0 };
    }
    drag.current.pointers.set(e.pointerId, point);
    if (drag.current.pointers.size === 2) {
      const [a, b] = [...drag.current.pointers.values()];
      drag.current.pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
    velocity.current = { lon: 0, lat: 0 };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const point = localPoint(e);
    if (!drag.current || !drag.current.pointers.has(e.pointerId)) {
      if (e.pointerType === 'mouse') {
        const hit = hitTest(point.x, point.y);
        setHover(hit ? { place: hit, x: point.x, y: point.y } : null);
      }
      return;
    }
    const prev = drag.current.pointers.get(e.pointerId)!;
    drag.current.pointers.set(e.pointerId, point);
    if (drag.current.pointers.size === 2) {
      const [a, b] = [...drag.current.pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (drag.current.pinchDist > 0) {
        view.current.zoom = clamp(view.current.zoom * (dist / drag.current.pinchDist), 0.9, 11);
      }
      drag.current.pinchDist = dist;
      drag.current.moved += 10;
      return;
    }
    const dx = point.x - prev.x;
    const dy = point.y - prev.y;
    drag.current.moved += Math.abs(dx) + Math.abs(dy);
    const R = (Math.min(size.current.w, size.current.h) / 2 - 14) * view.current.zoom;
    const degPerPx = 57.3 / Math.max(40, R);
    const dLon = -dx * degPerPx;
    const dLat = dy * degPerPx;
    view.current.lon += dLon;
    view.current.lat = clamp(view.current.lat + dLat, -72, 80);
    velocity.current = reducedMotion ? { lon: 0, lat: 0 } : { lon: dLon * 0.85, lat: dLat * 0.85 };
    setHover(null);
  };

  const endPointer = (e: React.PointerEvent, cancelled = false) => {
    if (!drag.current) return;
    const wasClick =
      !cancelled && drag.current.pointers.size === 1 &&
      drag.current.moved < 7 && performance.now() - drag.current.startedAt < 500;
    drag.current.pointers.delete(e.pointerId);
    if (drag.current.pointers.size === 0) drag.current = null;
    if (wasClick) {
      const point = localPoint(e);
      const hit = hitTest(point.x, point.y);
      if (hit) select(hit);
      velocity.current = { lon: 0, lat: 0 };
    }
  };

  // Ctrl/Cmd+wheel zoom (plain wheel keeps scrolling the page — no trap).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      interacted.current = true;
      tween.current = null;
      view.current.zoom = clamp(view.current.zoom * Math.exp(-e.deltaY * 0.0016), 0.9, 11);
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 15 : 6;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => { view.current.lon += step; },
      ArrowRight: () => { view.current.lon -= step; },
      ArrowUp: () => { view.current.lat = clamp(view.current.lat - step, -72, 80); },
      ArrowDown: () => { view.current.lat = clamp(view.current.lat + step, -72, 80); },
      '+': () => { view.current.zoom = clamp(view.current.zoom * 1.25, 0.9, 11); },
      '=': () => { view.current.zoom = clamp(view.current.zoom * 1.25, 0.9, 11); },
      '-': () => { view.current.zoom = clamp(view.current.zoom / 1.25, 0.9, 11); },
      '0': () => select(nation),
    };
    const action = keys[e.key];
    if (action) {
      e.preventDefault();
      interacted.current = true;
      tween.current = null;
      velocity.current = { lon: 0, lat: 0 };
      action();
    }
  };

  const scopedHere =
    selected.level !== 'nation' &&
    filter?.state === selected.state &&
    (selected.level === 'state' ? !filter?.county && !filter?.city
      : selected.level === 'county' ? filter?.county === selected.id && !filter?.city
      : filter?.city === selected.id);

  const listPlaces = markers.filter(
    (p) => !query || p.label.toLowerCase().includes(query.toLowerCase()),
  );

  const chipBtn =
    'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-polis-border bg-polis-surface px-3 py-1.5 text-[12.5px] font-semibold transition hover:border-polis-rose/60 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none';

  return (
    <div className={cn('grid gap-3 lg:grid-cols-[minmax(0,1fr)_300px]', className)}>
      <div className="min-w-0">
        {/* Level drill-down */}
        <div className="mb-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Zoom level">
          {LEVELS.map((l) => {
            const target = ancestorAt(l);
            const isCurrent = l === level;
            return (
              <button
                key={l}
                type="button"
                disabled={!target}
                aria-pressed={isCurrent}
                onClick={() => target && select(target)}
                className={cn(
                  chipBtn,
                  isCurrent &&
                    'border-transparent bg-[linear-gradient(120deg,var(--polis-plum),#c94f83)] font-bold text-white shadow-[0_6px_20px_rgba(201,79,131,0.35)]',
                )}
              >
                {LEVEL_LABEL[l]}
                {target && l !== 'nation' && (
                  <span className={cn('max-w-[16ch] truncate font-normal', isCurrent ? 'text-white/85' : 'text-polis-muted')}>
                    {target.name}
                  </span>
                )}
              </button>
            );
          })}
          <span className="ml-auto flex gap-1.5">
            <button type="button" aria-label="Zoom in" className={chipBtn}
              onClick={() => { interacted.current = true; view.current.zoom = clamp(view.current.zoom * 1.3, 0.9, 11); }}>
              <Plus size={15} strokeWidth={2} aria-hidden />
            </button>
            <button type="button" aria-label="Zoom out" className={chipBtn}
              onClick={() => { interacted.current = true; view.current.zoom = clamp(view.current.zoom / 1.3, 0.9, 11); }}>
              <Minus size={15} strokeWidth={2} aria-hidden />
            </button>
            <button type="button" aria-label="Reset view to nation" className={chipBtn}
              onClick={() => select(nation)}>
              <Crosshair size={15} strokeWidth={2} aria-hidden />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </span>
        </div>

        <div
          ref={wrapRef}
          tabIndex={0}
          role="application"
          aria-label={`Globe showing seeded ${LEVEL_LABEL[level].toLowerCase()} locales. Drag to rotate, arrow keys rotate, plus and minus zoom, zero resets. Or use the locale list beside the globe.`}
          onKeyDown={onKeyDown}
          className="relative overflow-hidden rounded-2xl border border-polis-border bg-[radial-gradient(600px_320px_at_50%_0%,rgba(242,167,195,0.14),transparent_65%)]"
        >
          <canvas
            ref={canvasRef}
            aria-hidden
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => endPointer(e)}
            onPointerCancel={(e) => endPointer(e, true)}
            onPointerLeave={() => setHover(null)}
            className={cn('block touch-none select-none', hover ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing')}
          />
          {hover && (
            <span
              aria-hidden
              className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-full bg-[rgba(21,10,26,0.85)] px-2.5 py-1 text-[11.5px] font-semibold text-white"
              style={{ left: hover.x, top: Math.max(6, hover.y - 38) }}
            >
              {hover.place.label}
            </span>
          )}
          <p className="pointer-events-none absolute bottom-2 left-3 text-[11px] font-semibold text-polis-muted">
            Drag to rotate · pinch or Ctrl+scroll to zoom · tap a marker
          </p>
          <p className="pointer-events-none absolute bottom-2 right-3 hidden text-[11px] text-[color:var(--polis-faint)] sm:block">
            Approximate locations · dot globe, no tiles
          </p>
        </div>

        {/* Selected locale card */}
        <article
          aria-live="polite"
          className="mt-3 rounded-2xl border border-polis-border bg-polis-surface p-4 shadow-[0_10px_30px_rgba(10,2,16,0.16)]"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-polis-gold">
                {LEVEL_LABEL[selected.level]} · seeded
                {selected.population ? ` · pop. ${selected.population.toLocaleString('en-US')}` : ''}
              </p>
              <h3 className="mt-0.5 text-[17px] font-semibold leading-tight tracking-[-0.01em]">
                {selected.label}
              </h3>
              <p className="mt-1 max-w-[56ch] text-[12.5px] leading-[1.5] text-polis-muted">
                {selected.level === 'nation'
                  ? 'Pick a seeded state marker — or use the list — to drill into its counties and cities. Scoping narrows every feed to the place you choose.'
                  : selected.level === 'state'
                    ? 'Counties seeded in this state are marked on the globe. Pick one to keep drilling down, or scope POLIS to the whole state.'
                    : selected.level === 'county'
                      ? 'Seeded cities in this county are marked. Counties decide budgets, zoning, transit, and schools — scope here to audit at the level that decides.'
                      : 'City hall is the closest decider: zoning, streets, libraries, and the two-minute comment that actually lands.'}
              </p>
            </div>
            {selected.level !== 'nation' && (
              <button
                type="button"
                aria-label="Clear selection, back to nation"
                onClick={() => select(nation)}
                className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full border border-polis-border bg-polis-surface px-2.5 py-1.5 text-[12px] font-semibold transition hover:border-polis-rose/60 motion-reduce:transition-none"
              >
                <X size={13} strokeWidth={2} aria-hidden /> Nation
              </button>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={selected.href}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-transparent bg-[linear-gradient(120deg,var(--polis-plum),#c94f83)] px-3.5 py-1.5 text-[12.5px] font-bold text-white shadow-[0_6px_20px_rgba(201,79,131,0.35)] transition hover:brightness-110 motion-reduce:transition-none"
            >
              Open {selected.name} <ArrowRight size={14} strokeWidth={2} aria-hidden />
            </a>
            {selected.level === 'nation' ? (
              filter && (
                <button type="button" className={chipBtn} onClick={() => clearLocaleFilter()}>
                  Clear locale scope — show whole nation
                </button>
              )
            ) : scopedHere ? (
              <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-polis-border bg-polis-surface px-3 py-1.5 text-[12.5px] font-semibold text-polis-teal">
                <Check size={14} strokeWidth={2} aria-hidden /> Feeds scoped here
              </span>
            ) : (
              <button
                type="button"
                className={chipBtn}
                onClick={() => {
                  const f = filterForPlace(selected);
                  if (f) writeLocaleFilter(f);
                }}
              >
                Scope feeds to {selected.name}
              </button>
            )}
          </div>
        </article>
      </div>

      {/* Keyboard-accessible marker list (the canvas's equal, not a fallback) */}
      <section
        aria-label={`Seeded ${LEVEL_LABEL[level].toLowerCase()} locales list`}
        className="min-w-0 rounded-2xl border border-polis-border bg-polis-surface p-3.5 shadow-[0_10px_30px_rgba(10,2,16,0.16)]"
      >
        <h3 className="flex items-center gap-1.5 text-[14px] font-semibold leading-snug">
          <List size={15} strokeWidth={1.75} aria-hidden className="text-polis-rose" />
          {level === 'nation' ? 'Seeded states' : level === 'state' ? `Counties in ${selected.name}` : `Cities in ${selected.name}`}
          <span className="font-mono text-[11.5px] tabular-nums text-polis-muted">({markers.length})</span>
        </h3>
        <label className="mt-2 block">
          <span className="sr-only">Filter locales by name</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name…"
            className="min-h-9 w-full rounded-full border border-polis-border bg-polis-surface px-3 py-1.5 text-[12.5px] font-medium placeholder:text-[color:var(--polis-faint)]"
          />
        </label>
        <ul className="mt-2 flex max-h-[420px] flex-col gap-1 overflow-y-auto pr-0.5">
          {listPlaces.map((place) => {
            const isSel = selected.id === place.id && selected.level === place.level;
            return (
              <li key={`${place.level}-${place.id}`}>
                <button
                  type="button"
                  aria-pressed={isSel}
                  onClick={() => select(place)}
                  className={cn(
                    'flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-[12.5px] transition motion-reduce:transition-none',
                    isSel
                      ? 'border-polis-rose/60 bg-[color:var(--polis-surface-2)] font-bold'
                      : 'border-transparent font-semibold hover:border-polis-border hover:bg-[color:var(--polis-surface-2)]',
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate">{place.name}</span>
                    <span className="block truncate text-[11px] font-medium text-polis-muted">
                      {place.label}
                      {place.population ? ` · ${place.population.toLocaleString('en-US')}` : ''}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      'h-2.5 w-2.5 shrink-0 rounded-full',
                      place.level === 'city' ? 'bg-polis-teal' : place.level === 'county' ? 'bg-polis-gold' : 'bg-polis-rose',
                    )}
                  />
                </button>
              </li>
            );
          })}
          {listPlaces.length === 0 && (
            <li className="px-1 py-3 text-[12.5px] text-polis-muted">
              No seeded locales match “{query}” at this level.
            </li>
          )}
        </ul>
        <p className="mt-2 text-[11.5px] leading-[1.5] text-[color:var(--polis-faint)]">
          Seeded = POLIS carries local data here. Unseeded states still have honest
          scaffold routes from the nation index.
        </p>
      </section>
    </div>
  );
}
