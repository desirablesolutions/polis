/**
 * /enemies/graph — complex plane: power/influence (x) against public
 * benefit/harm (y). Halo = uncertainty. Click a point to open its case.
 * Role typologies carry modern sociological definitions; position is an
 * estimate from the public record, never a verdict.
 */
import { useMemo, useState } from 'react';
import {
  ALL_CASES, ROLE_META, RoleBadge, TierBadge, body, btn, card, h2, h3,
  muted, roleMeta, small,
} from './shared';

const W = 720, H = 540, PAD = 52;
const px = (x: number) => PAD + ((x + 1) / 2) * (W - PAD * 2);
const py = (y: number) => H - PAD - ((y + 1) / 2) * (H - PAD * 2);

export default function EnemiesGraph() {
  const [active, setActive] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState('all');
  const roles = useMemo(() => [...new Set(ALL_CASES.map((c) => c.role))], []);
  const shown = ALL_CASES.filter((c) => roleFilter === 'all' || c.role === roleFilter);
  const current = ALL_CASES.find((c) => c.slug === active) ?? shown[0];

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section className={card} aria-label="Complex plane">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={h2}>Power × public benefit</h2>
          <label className={`${small} ${muted} flex items-center gap-2 font-semibold`}>
            Role
            <select aria-label="Filter by role" value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bevel-input rounded-full border border-polis-border bg-polis-surface px-3 py-1.5 text-[12.5px] font-semibold text-[color:var(--polis-text)]">
              <option value="all">All roles</option>
              {roles.map((r) => <option key={r} value={r}>{roleMeta(r).label}</option>)}
            </select>
          </label>
        </div>
        {ALL_CASES.length === 0 ? (
          <p className={`${body} ${muted} mt-2`}>
            No cases are plotted yet. Points appear only when a file’s claims are tiered and its
            subject has been offered a reply — the plane is a map for scrutiny, not a wall of shame.
          </p>
        ) : (
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full" role="img"
            aria-label={`Complex plane plotting ${shown.length} cases by power and public benefit`}>
            <g aria-hidden>
              <rect x={px(0)} y={py(1)} width={px(1) - px(0)} height={py(0) - py(1)} fill="rgba(127,227,195,0.06)" />
              <rect x={px(0)} y={py(0)} width={px(1) - px(0)} height={py(-1) - py(0)} fill="rgba(179,25,66,0.10)" />
              <rect x={px(-1)} y={py(1)} width={px(0) - px(-1)} height={py(0) - py(1)} fill="rgba(143,184,255,0.05)" />
              <rect x={px(-1)} y={py(0)} width={px(0) - px(-1)} height={py(-1) - py(0)} fill="rgba(232,196,118,0.05)" />
              {[-0.5, 0.5].map((g) => (
                <g key={g} stroke="var(--polis-border)" strokeDasharray="3 5">
                  <line x1={px(g)} y1={py(-1)} x2={px(g)} y2={py(1)} />
                  <line x1={px(-1)} y1={py(g)} x2={px(1)} y2={py(g)} />
                </g>
              ))}
              <line x1={px(0)} y1={py(-1)} x2={px(0)} y2={py(1)} stroke="var(--polis-muted)" strokeOpacity="0.55" />
              <line x1={px(-1)} y1={py(0)} x2={px(1)} y2={py(0)} stroke="var(--polis-muted)" strokeOpacity="0.55" />
              <rect x={px(-1)} y={py(1)} width={px(1) - px(-1)} height={py(-1) - py(1)} fill="none" stroke="var(--polis-border)" rx="14" />
              <g fill="var(--polis-muted)" fontSize="12" fontWeight="700" letterSpacing="0.06em">
                <text x={px(0.97)} y={py(0.93)} textAnchor="end">POWERFUL · BENEFICIAL</text>
                <text x={px(0.97)} y={py(-0.9)} textAnchor="end">POWERFUL · HARMFUL</text>
                <text x={px(-0.97)} y={py(0.93)}>MODEST POWER · BENEFICIAL</text>
                <text x={px(-0.97)} y={py(-0.9)}>MODEST POWER · HARMFUL</text>
                <text x={px(-1)} y={H - 16}>← Less power / influence</text>
                <text x={px(1)} y={H - 16} textAnchor="end">More power / influence →</text>
                <text x={18} y={py(0)} transform={`rotate(-90 18 ${py(0)})`} textAnchor="middle">
                  Public harm ↓ · Public benefit ↑
                </text>
              </g>
            </g>
            {shown.map((c) => {
              const cx = px(c.graph.power), cy = py(c.graph.benefit);
              const color = roleMeta(c.role).color;
              const halo = 12 + c.graph.uncertainty * 42;
              const isActive = current?.slug === c.slug;
              return (
                <g key={c.slug}>
                  <circle cx={cx} cy={cy} r={halo} fill={color} opacity={isActive ? 0.22 : 0.12} aria-hidden />
                  <a href={`/enemies/case/${c.slug}`}
                    aria-label={`${c.name}: power ${c.graph.power.toFixed(2)}, benefit ${c.graph.benefit.toFixed(2)}, uncertainty ${c.graph.uncertainty.toFixed(2)}. Open case file.`}
                    onMouseEnter={() => setActive(c.slug)} onFocus={() => setActive(c.slug)}>
                    <circle cx={cx} cy={cy} r={isActive ? 11 : 9} fill={color}
                      stroke="var(--polis-bg)" strokeWidth="2" />
                    <text x={cx} y={cy - halo - 4} textAnchor="middle" fontSize="12.5" fontWeight="700"
                      fill="var(--polis-text)">{c.name}</text>
                  </a>
                </g>
              );
            })}
          </svg>
        )}
        {current && (
          <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-polis-border pt-3" aria-live="polite">
            <strong className="text-[14px]">{current.name}</strong>
            <RoleBadge role={current.role} />
            <TierBadge tier={current.strongestTier} />
            <span className={`${small} ${muted} font-mono`}>
              power {current.graph.power.toFixed(2)} · benefit {current.graph.benefit.toFixed(2)} · ±{current.graph.uncertainty.toFixed(2)}
            </span>
            <a className={btn} href={`/enemies/case/${current.slug}`}>Open case →</a>
          </div>
        )}
        <p className={`${small} ${muted} mt-2`}>
          <strong>Methodology note:</strong> coordinates are editorial estimates synthesized from each
          file’s tiered claims (adjudicated and official-record claims move a point; unverified leads
          barely do), and the halo is the honest part — wide halo, weak evidence. A point’s position
          argues for scrutiny and reply; it convicts no one. Formula and removal rules:{' '}
          <a className="font-semibold text-polis-rose underline-offset-4 hover:underline" href="/enemies/methodology">methodology</a>.
        </p>
      </section>

      <section className={card} aria-label="Role typologies">
        <h2 className={h2}>The cast — role typologies</h2>
        <p className={`${body} ${muted} mt-1`}>
          Borrowed from drama, defined sociologically: a role describes an actor’s function in the
          system that produces harm or repair — never their worth as a person. Roles change as
          conduct changes; a file records the movement.
        </p>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          {Object.values(ROLE_META).map((r) => (
            <div key={r.key} className="min-w-0">
              <dt className={`${h3} flex items-center gap-2`}>
                <span aria-hidden className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: r.color }} />
                {r.label}
                <span className={`${small} ${muted} font-mono font-normal`}>
                  {ALL_CASES.filter((c) => c.role === r.key).length} filed
                </span>
              </dt>
              <dd className={`${small} ${muted} mt-0.5`}>{r.definition}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
