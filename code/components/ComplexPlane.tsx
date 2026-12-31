import { useMemo, useState } from "react";
import { ArrowRight, Info, SearchX } from "lucide-react";
import { Avatar, EmptyState, SearchInput } from "../ui";
import {
  initials,
  partyColor,
  planeSummary,
  quadrantLabel,
  type PlanePosition,
} from "../services/typology";
import { cn } from "../services/utils";
import { body, card, faint, h3, mono, muted, small } from "./tokens";
import { PartyBadge } from "./profile/TypologyBadge";
import type { PlanePoint } from "./profile/data";

/**
 * The POLIS complex plane: party (x, Republican −1 … Democrat +1) against
 * ideology (y, Conservative −1 … Progressive +1). Positions are estimates
 * from the public record — the halo around each dot is the uncertainty,
 * and the basis + confidence travel with every point. Never a verdict.
 */

const W = 720, H = 540, PAD = 46;
const px = (x: number) => PAD + ((x + 1) / 2) * (W - PAD * 2);
const py = (y: number) => H - PAD - ((y + 1) / 2) * (H - PAD * 2);

const selectCls =
  "h-9 rounded-full border border-polis-border bg-polis-surface px-3 text-[12.5px] font-semibold text-polis-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-polis-gold";

function Axes({ mini = false }: { mini?: boolean }) {
  const grid = [-0.5, 0.5];
  return (
    <g aria-hidden>
      {/* quadrant washes */}
      <rect x={px(0)} y={py(1)} width={px(1) - px(0)} height={py(0) - py(1)} fill="rgba(110,168,255,0.07)" />
      <rect x={px(-1)} y={py(1)} width={px(0) - px(-1)} height={py(0) - py(1)} fill="rgba(127,227,195,0.05)" />
      <rect x={px(-1)} y={py(0)} width={px(0) - px(-1)} height={py(-1) - py(0)} fill="rgba(255,122,122,0.07)" />
      <rect x={px(0)} y={py(0)} width={px(1) - px(0)} height={py(-1) - py(0)} fill="rgba(232,196,118,0.05)" />
      {grid.map((g) => (
        <g key={g} stroke="var(--polis-border)" strokeDasharray="3 5">
          <line x1={px(g)} y1={py(-1)} x2={px(g)} y2={py(1)} />
          <line x1={px(-1)} y1={py(g)} x2={px(1)} y2={py(g)} />
        </g>
      ))}
      <line x1={px(0)} y1={py(-1)} x2={px(0)} y2={py(1)} stroke="var(--polis-muted)" strokeOpacity="0.55" />
      <line x1={px(-1)} y1={py(0)} x2={px(1)} y2={py(0)} stroke="var(--polis-muted)" strokeOpacity="0.55" />
      <rect x={px(-1)} y={py(1)} width={px(1) - px(-1)} height={py(-1) - py(1)}
        fill="none" stroke="var(--polis-border)" rx="14" />
      {!mini && (
        <g fill="var(--polis-faint)" fontSize="12.5" fontWeight="700" letterSpacing="0.08em">
          <text x={px(-0.97)} y={py(0.93)}>PROGRESSIVE · REPUBLICAN</text>
          <text x={px(0.97)} y={py(0.93)} textAnchor="end">PROGRESSIVE · DEMOCRAT</text>
          <text x={px(-0.97)} y={py(-0.9)}>CONSERVATIVE · REPUBLICAN</text>
          <text x={px(0.97)} y={py(-0.9)} textAnchor="end">CONSERVATIVE · DEMOCRAT</text>
        </g>
      )}
      <g fill="var(--polis-muted)" fontSize={mini ? 15 : 13} fontWeight="700">
        <text x={px(-1)} y={H - 14}>← Republican</text>
        <text x={px(1)} y={H - 14} textAnchor="end">Democrat →</text>
        <text x={16} y={py(1) + 4} transform={`rotate(-90 16 ${py(0)})`} textAnchor="middle">
          Conservative ↓ · Progressive ↑
        </text>
      </g>
    </g>
  );
}

function Dot({
  point, active, onActivate, mini = false,
}: {
  point: PlanePoint;
  active: boolean;
  onActivate?: (p: PlanePoint | null) => void;
  mini?: boolean;
}) {
  const r = mini ? 26 : 17;
  const cx = px(point.x), cy = py(point.y);
  const color = partyColor(point.party);
  const halo = point.confidence === undefined ? r + 7 : r + 4 + (1 - point.confidence) * 22;
  const clipId = `plane-clip-${point.slug}${mini ? "-mini" : ""}`;
  const dot = (
    <g>
      <circle cx={cx} cy={cy} r={halo} fill={color} opacity={active ? 0.22 : 0.1} />
      <clipPath id={clipId}><circle cx={cx} cy={cy} r={r} /></clipPath>
      <circle cx={cx} cy={cy} r={r} fill="var(--polis-card)" />
      {point.photo ? (
        <image href={point.photo} x={cx - r} y={cy - r} width={r * 2} height={r * 2}
          clipPath={`url(#${clipId})`} preserveAspectRatio="xMidYMid slice" />
      ) : (
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central"
          fontSize={r * 0.78} fontWeight="800" fill={color}>
          {initials(point.name)}
        </text>
      )}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color}
        strokeWidth={active ? 3.5 : 2.25} />
    </g>
  );
  if (mini) return dot;
  return (
    <a
      href={`/official/${point.slug}`}
      aria-label={`${point.name}${point.office ? `, ${point.office}` : ""} — ${planeSummary(point)}. Open profile.`}
      onMouseEnter={() => onActivate?.(point)}
      onFocus={() => onActivate?.(point)}
      className="cursor-pointer outline-none [&:focus-visible_circle]:stroke-[var(--polis-gold)]"
    >
      <title>{`${point.name} — ${planeSummary(point)}`}</title>
      {dot}
    </a>
  );
}

/** Small single-official plot for profile pages. */
export function MiniPlane({
  name, party, photo, plane, slug,
}: {
  name: string; party?: string; photo?: string; plane: PlanePosition; slug: string;
}) {
  const point: PlanePoint = {
    slug, name, party, photo,
    x: plane.x, y: plane.y, confidence: plane.confidence, basis: plane.basis,
  };
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img"
        aria-label={`Complex plane position for ${name}: ${planeSummary(plane)}`}>
        <Axes mini />
        <Dot point={point} active mini />
      </svg>
      <p className={cn(small, muted, "mt-1")}>
        <strong className="text-polis-text">{quadrantLabel(plane)}</strong>
        <span className={mono}> · x {plane.x >= 0 ? "+" : ""}{plane.x.toFixed(2)} · y {plane.y >= 0 ? "+" : ""}{plane.y.toFixed(2)}</span>
        {plane.confidence !== undefined && <> · confidence {Math.round(plane.confidence * 100)}%</>}
      </p>
      {plane.basis && <p className={cn(small, faint, "mt-1")}>Basis: {plane.basis}</p>}
      <a href="/plane" className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-bold text-polis-rose underline-offset-4 hover:underline">
        See everyone on the plane <ArrowRight size={12} strokeWidth={2} aria-hidden />
      </a>
    </div>
  );
}

/** Full interactive plane for /plane. */
export default function ComplexPlane({
  points,
  unplotted = 0,
}: {
  points: PlanePoint[];
  unplotted?: number;
}) {
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("all");
  const [state, setState] = useState("all");
  const [party, setParty] = useState("all");
  const [active, setActive] = useState<PlanePoint | null>(null);

  const levels = useMemo(() => [...new Set(points.map((p) => p.level).filter(Boolean))].sort() as string[], [points]);
  const states = useMemo(() => [...new Set(points.map((p) => p.state).filter(Boolean))].sort() as string[], [points]);
  const parties = useMemo(() => [...new Set(points.map((p) => p.party).filter(Boolean))].sort() as string[], [points]);

  const shown = useMemo(() => points.filter((p) =>
    (level === "all" || p.level === level) &&
    (state === "all" || p.state === state) &&
    (party === "all" || p.party === party) &&
    (!q || `${p.name} ${p.office ?? ""} ${p.state ?? ""}`.toLowerCase().includes(q.toLowerCase()))),
  [points, level, state, party, q]);

  if (!points.length) {
    return (
      <EmptyState
        title="No plane positions yet"
        body="Officials appear here once POLIS scores a party/ideology position from their public record, with a stated basis and confidence. Nobody gets plotted on a guess."
      />
    );
  }

  const clear = () => { setQ(""); setLevel("all"); setState("all"); setParty("all"); };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-[170px] flex-1">
          <SearchInput placeholder="Find an official on the plane…" value={q}
            onChange={(e: any) => setQ(e.target.value)} aria-label="Search officials on the plane" />
        </div>
        {levels.length > 1 && (
          <>
            <label className="sr-only" htmlFor="plane-level">Filter by level</label>
            <select id="plane-level" className={selectCls} value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="all">All levels</option>
              {levels.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </>
        )}
        {states.length > 1 && (
          <>
            <label className="sr-only" htmlFor="plane-state">Filter by state</label>
            <select id="plane-state" className={selectCls} value={state} onChange={(e) => setState(e.target.value)}>
              <option value="all">All states</option>
              {states.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </>
        )}
        {parties.length > 1 && (
          <>
            <label className="sr-only" htmlFor="plane-party">Filter by party</label>
            <select id="plane-party" className={selectCls} value={party} onChange={(e) => setParty(e.target.value)}>
              <option value="all">All parties</option>
              {parties.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </>
        )}
      </div>

      <p className={cn(small, faint)} aria-live="polite">
        <span className={mono}>{shown.length}</span> of {points.length} plotted officials
        {unplotted > 0 && <> · {unplotted} not yet scored</>}
        {" "}· hover or tab to a dot to preview, click to open the profile
      </p>

      <div className="relative overflow-hidden rounded-3xl border border-polis-border bg-polis-surface"
        onMouseLeave={() => setActive(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="group"
          aria-label="Complex plane scatter: party on the horizontal axis, ideology on the vertical axis">
          <Axes />
          {shown.map((p) => (
            <Dot key={p.slug} point={p} active={active?.slug === p.slug} onActivate={setActive} />
          ))}
        </svg>
        {active && (
          <div
            className="pointer-events-none absolute z-10 w-56 -translate-x-1/2 rounded-2xl border border-polis-border bg-polis-card/95 p-3 shadow-[0_18px_44px_rgba(10,2,16,0.5)] backdrop-blur"
            style={{
              left: `${Math.min(82, Math.max(18, (px(active.x) / W) * 100))}%`,
              top: active.y > 0.35 ? undefined : `${(py(active.y) / H) * 100 + 4}%`,
              bottom: active.y > 0.35 ? `${100 - (py(active.y) / H) * 100 + 4}%` : undefined,
            }}
            role="status"
          >
            <div className="flex items-center gap-2">
              <Avatar name={active.name} src={active.photo} fallback={initials(active.name)} size={34} />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold leading-tight">{active.name}</p>
                <p className={cn(small, faint, "truncate")}>
                  {[active.office, active.state].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>
            <p className={cn(small, muted, "mt-2")}>{planeSummary(active)}</p>
            {active.basis && <p className={cn(small, faint, "mt-1 line-clamp-3")}>{active.basis}</p>}
          </div>
        )}
        {!shown.length && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div>
              <SearchX size={20} strokeWidth={1.75} className={cn("mx-auto", faint)} aria-hidden />
              <p className={cn(small, muted, "mt-2")}>Nobody matches those filters.</p>
              <button type="button" onClick={clear}
                className="mt-2 text-[12.5px] font-bold text-polis-rose underline-offset-4 hover:underline">
                Clear filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Selected / preview card — also the touch & keyboard landing spot */}
      {active && (
        <section className={card} aria-label={`Selected: ${active.name}`}>
          <div className="flex flex-wrap items-center gap-3">
            <Avatar name={active.name} src={active.photo} fallback={initials(active.name)} size={48} />
            <div className="min-w-0 flex-1">
              <h3 className={h3}>{active.name}</h3>
              <p className={cn(small, muted)}>
                {[active.office, active.level, active.state].filter(Boolean).join(" · ")}
              </p>
              <p className={cn(small, faint)}>{planeSummary(active)}</p>
            </div>
            <PartyBadge party={active.party} />
            <a href={`/official/${active.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(120deg,var(--polis-plum),#c94f83)] px-3.5 py-1.5 text-[12.5px] font-bold text-white transition hover:brightness-110 motion-reduce:transition-none">
              Open profile <ArrowRight size={13} strokeWidth={2} aria-hidden />
            </a>
          </div>
          {active.basis && <p className={cn(body, muted, "mt-2.5")}>Basis: {active.basis}</p>}
        </section>
      )}

      {/* Accessible list alternative to the scatter */}
      <section className={card} aria-label="Plotted officials as a list">
        <h3 className={h3}>Plotted officials</h3>
        <ul className="mt-2 grid gap-1 sm:grid-cols-2">
          {[...shown]
            .sort((a, b) => b.y - a.y || b.x - a.x)
            .map((p) => (
              <li key={p.slug}>
                <a href={`/official/${p.slug}`}
                  onMouseEnter={() => setActive(p)} onFocus={() => setActive(p)}
                  className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition hover:bg-[color:var(--polis-surface-2)] motion-reduce:transition-none">
                  <Avatar name={p.name} src={p.photo} fallback={initials(p.name)} size={28} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold">{p.name}</span>
                    <span className={cn(small, faint, "block truncate")}>
                      {quadrantLabel(p)}{p.state ? ` · ${p.state}` : ""}
                    </span>
                  </span>
                  <span className={cn(mono, faint)}>
                    {p.x >= 0 ? "+" : ""}{p.x.toFixed(2)}, {p.y >= 0 ? "+" : ""}{p.y.toFixed(2)}
                  </span>
                </a>
              </li>
            ))}
        </ul>
      </section>

      <p className={cn(small, faint, "flex gap-1.5")}>
        <Info size={13} strokeWidth={1.75} aria-hidden className="mt-0.5 shrink-0" />
        <span>
          Methodology: x scores party alignment (voting with party, endorsements, registration),
          y scores ideology (record on budgets, rights, labor, housing, policing). Each position
          carries a basis and confidence; the halo widens as confidence drops. Estimates from the
          public record, revised as the record grows — argue with the basis, not the dot.
        </span>
      </p>
    </div>
  );
}
