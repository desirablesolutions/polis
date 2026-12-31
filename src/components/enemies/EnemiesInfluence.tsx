/**
 * /enemies/influence — tech giants per municipality: reach (x, how many
 * residents a platform touches) against dependence (y, how hard it is for
 * residents and the municipality itself to do without it). High reach +
 * high dependence = infrastructural power that no election granted.
 */
import { useMemo, useState } from 'react';
import { ALL_CASES, body, btn, card, h2, inputCls, labelCls, muted, roleMeta, small } from './shared';

const W = 720, H = 500, PAD = 56;
const px = (x: number) => PAD + x * (W - PAD * 2);
const py = (y: number) => H - PAD - y * (H - PAD * 2);

export default function EnemiesInfluence() {
  const municipalities = useMemo(
    () => [...new Set(ALL_CASES.flatMap((c) => c.influence.map((i) => i.municipality)))].sort(),
    [],
  );
  const [muni, setMuni] = useState('');
  const selected = muni && municipalities.includes(muni) ? muni : municipalities[0];
  const points = useMemo(
    () => ALL_CASES.flatMap((c) =>
      c.influence.filter((i) => i.municipality === selected).map((i) => ({ c, ...i }))),
    [selected],
  );
  const [active, setActive] = useState<string | null>(null);
  const current = points.find((p) => p.c.slug === active) ?? points[0];

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section className={card} aria-label="Municipal influence graph">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className={h2}>Reach × dependence, by municipality</h2>
          {municipalities.length > 0 && (
            <label className={labelCls}>
              Municipality
              <select className={`${inputCls} normal-case tracking-normal`} value={selected}
                onChange={(e) => { setMuni(e.target.value); setActive(null); }}>
                {municipalities.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </label>
          )}
        </div>
        <p className={`${body} ${muted} mt-1`}>
          <strong>Reach</strong> is the share of residents a platform touches in a month.{' '}
          <strong>Dependence</strong> is the cost of leaving: data locked in, services with no
          public alternative, municipal systems running on private rails. The top-right corner is
          the concern — not popularity, but unaccountable infrastructure.
        </p>
        {points.length === 0 ? (
          <p className={`${body} ${muted} mt-3`}>
            No municipal influence data is published yet. Estimates are printed only with their
            sources on the underlying case file; until then this plane stays honestly empty rather
            than decoratively full. See the <a className="font-semibold text-polis-rose underline-offset-4 hover:underline" href="/enemies/methodology">methodology</a> for
            how reach and dependence are scored.
          </p>
        ) : (
          <>
            <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full" role="img"
              aria-label={`Influence graph for ${selected}: ${points.length} platforms by reach and dependence`}>
              <g aria-hidden>
                <rect x={px(0.5)} y={py(1)} width={px(1) - px(0.5)} height={py(0.5) - py(1)} fill="rgba(179,25,66,0.10)" />
                <rect x={px(0)} y={py(0.5)} width={px(0.5) - px(0)} height={py(0) - py(0.5)} fill="rgba(127,227,195,0.05)" />
                {[0.25, 0.5, 0.75].map((g) => (
                  <g key={g} stroke="var(--polis-border)" strokeDasharray="3 5">
                    <line x1={px(g)} y1={py(0)} x2={px(g)} y2={py(1)} />
                    <line x1={px(0)} y1={py(g)} x2={px(1)} y2={py(g)} />
                  </g>
                ))}
                <rect x={px(0)} y={py(1)} width={px(1) - px(0)} height={py(0) - py(1)} fill="none" stroke="var(--polis-border)" rx="14" />
                <g fill="var(--polis-muted)" fontSize="12" fontWeight="700" letterSpacing="0.06em">
                  <text x={px(0.98)} y={py(0.94)} textAnchor="end">UNACCOUNTABLE INFRASTRUCTURE</text>
                  <text x={px(0.02)} y={py(0.06)}>EASILY LEFT</text>
                  <text x={px(0)} y={H - 16}>← Reach: few residents</text>
                  <text x={px(1)} y={H - 16} textAnchor="end">nearly everyone →</text>
                  <text x={18} y={py(0.5)} transform={`rotate(-90 18 ${py(0.5)})`} textAnchor="middle">
                    Dependence: easy to leave ↓ · hard to leave ↑
                  </text>
                </g>
              </g>
              {points.map((p) => {
                const cx = px(p.reach), cy = py(p.dependence);
                const color = roleMeta(p.c.role).color;
                const isActive = current?.c.slug === p.c.slug;
                return (
                  <g key={p.c.slug}>
                    <circle cx={cx} cy={cy} r={14 + p.c.graph.uncertainty * 30} fill={color}
                      opacity={isActive ? 0.2 : 0.11} aria-hidden />
                    <a href={`/enemies/case/${p.c.slug}`}
                      aria-label={`${p.c.name} in ${selected}: reach ${p.reach.toFixed(2)}, dependence ${p.dependence.toFixed(2)}. Open case file.`}
                      onMouseEnter={() => setActive(p.c.slug)} onFocus={() => setActive(p.c.slug)}>
                      <circle cx={cx} cy={cy} r={isActive ? 11 : 9} fill={color}
                        stroke="var(--polis-bg)" strokeWidth="2" />
                      <text x={cx} y={cy - 20} textAnchor="middle" fontSize="12.5" fontWeight="700"
                        fill="var(--polis-text)">{p.c.name}</text>
                    </a>
                  </g>
                );
              })}
            </svg>
            {current && (
              <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-polis-border pt-3" aria-live="polite">
                <strong className="text-[14px]">{current.c.name}</strong>
                <span className={`${small} ${muted} font-mono`}>
                  {selected} · reach {current.reach.toFixed(2)} · dependence {current.dependence.toFixed(2)}
                  {' '}· lock-in index {(current.reach * current.dependence).toFixed(2)}
                </span>
                <a className={btn} href={`/enemies/case/${current.c.slug}`}>Open case →</a>
                {current.note && <p className={`${small} ${muted} w-full`}>{current.note}</p>}
              </div>
            )}
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[300px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-polis-border text-[10.5px] font-bold uppercase tracking-[0.12em] text-polis-gold">
                    <th scope="col" className="py-1.5 pr-3">Platform</th>
                    <th scope="col" className="py-1.5 pr-3">Reach</th>
                    <th scope="col" className="py-1.5 pr-3">Dependence</th>
                    <th scope="col" className="py-1.5">Lock-in</th>
                  </tr>
                </thead>
                <tbody>
                  {[...points].sort((a, b) => b.reach * b.dependence - a.reach * a.dependence).map((p) => (
                    <tr key={p.c.slug} className="border-b border-polis-border/50">
                      <th scope="row" className={`${small} py-2 pr-3 font-semibold`}>
                        <a className="hover:text-polis-rose" href={`/enemies/case/${p.c.slug}`}>{p.c.name}</a>
                      </th>
                      <td className={`${small} py-2 pr-3 font-mono`}>{p.reach.toFixed(2)}</td>
                      <td className={`${small} py-2 pr-3 font-mono`}>{p.dependence.toFixed(2)}</td>
                      <td className={`${small} py-2 font-mono`}>{(p.reach * p.dependence).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        <p className={`${small} ${muted} mt-2`}>
          Lock-in index = reach × dependence. The remedy this graph argues for is not punishment
          but <em className="font-serif italic">alternatives</em>: public, interoperable, locally
          governed infrastructure that lowers dependence until leaving is cheap again.
        </p>
      </section>
    </div>
  );
}
