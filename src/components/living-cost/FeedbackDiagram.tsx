/**
 * FeedbackDiagram — the gap's reinforcing loops, as an SVG box/arrow diagram.
 * Health, housing, and labour channels feed back into the gap G itself,
 * which is why a static gap understates the dynamics.
 */
const TXT = { fill: 'var(--polis-text)', fontSize: 13, fontWeight: 700 } as const;
const SUB = { fill: 'var(--polis-muted)', fontSize: 11 } as const;

function Node({ x, y, w = 168, title, sub, accent }: {
  x: number; y: number; w?: number; title: string; sub: string; accent: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={52} rx={12} style={{ fill: 'var(--polis-surface-2)', stroke: accent, strokeWidth: 1.4 }} />
      <text x={x + w / 2} y={y + 22} textAnchor="middle" {...TXT}>{title}</text>
      <text x={x + w / 2} y={y + 39} textAnchor="middle" {...SUB}>{sub}</text>
    </g>
  );
}
function Arrow({ d, label, lx, ly, color = 'var(--polis-gold)' }: {
  d: string; label: string; lx: number; ly: number; color?: string;
}) {
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={1.8} markerEnd="url(#lc-arrow)" />
      <text x={lx} y={ly} textAnchor="middle" fontSize={11} fontWeight={600} fill={color}>{label}</text>
    </g>
  );
}

export default function FeedbackDiagram() {
  return (
    <svg viewBox="0 0 720 400" className="h-auto w-full" role="img"
      aria-label="Feedback loops: a positive gap forces debt and going without; deferred healthcare worsens health and cuts hours and earnings; housing instability risks eviction and job loss; extra hours and exhaustion cut productivity and care capacity. Each channel widens the gap that started it.">
      <defs>
        <marker id="lc-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="context-stroke" />
        </marker>
      </defs>
      {/* centre: the gap */}
      <Node x={276} y={174} title="Gap G = C − W > 0" sub="every month, again" accent="#ff6b81" />
      {/* channels */}
      <Node x={276} y={18} title="Debt D" sub="D′ = max(G,0) + rD" accent="#e8c476" />
      <Node x={24} y={96} title="Deferred care" sub="health ↓, capacity ↓" accent="#7fe3c3" />
      <Node x={528} y={96} title="Housing instability" sub="arrears → eviction risk" accent="#ff9db0" />
      <Node x={24} y={268} title="Extra hours" sub="exhaustion, care squeezed" accent="#8fb8ff" />
      <Node x={528} y={268} title="Going without" sub="food, heat, transport" accent="#c9a7ff" />
      <Node x={276} y={330} title="Earnings W ↓ / costs C ↑" sub="the gap widens itself" accent="#ff6b81" />

      <Arrow d="M360,174 L360,78" label="financed" lx={392} ly={128} />
      <Arrow d="M444,196 C510,180 560,150 596,154" label="rent short" lx={540} ly={168} color="#ff9db0" />
      <Arrow d="M276,196 C210,180 160,150 124,154" label="care skipped" lx={180} ly={168} color="#7fe3c3" />
      <Arrow d="M276,214 C210,240 160,262 124,272" label="second job" lx={176} ly={252} color="#8fb8ff" />
      <Arrow d="M444,214 C510,240 560,262 596,272" label="cut necessities" lx={544} ly={252} color="#c9a7ff" />
      <Arrow d="M108,148 C70,220 150,320 268,348" label="hours lost" lx={92} ly={252} color="#7fe3c3" />
      <Arrow d="M612,148 C650,220 570,320 452,348" label="job / address lost" lx={628} ly={252} color="#ff9db0" />
      <Arrow d="M360,330 L360,234" label="dG/dt > 0" lx={396} ly={286} color="#ff6b81" />
      <Arrow d="M276,44 C120,30 60,60 84,90" label="interest is a cost" lx={150} ly={36} color="#e8c476" />
      <text x={360} y={394} textAnchor="middle" {...SUB}>
        Reinforcing loops: each channel is a way the gap pays for itself out of next month's capacity.
      </text>
    </svg>
  );
}
export { FeedbackDiagram };
