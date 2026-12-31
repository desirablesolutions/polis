/**
 * /enemies index — dignified ledger of case files. Framing: grace and
 * surgical curing, not vengeance; every subject holds a right of reply,
 * printed at the same prominence as the claims against them.
 */
import { useMemo, useState } from 'react';
import { HeartHandshake, Search, ShieldCheck } from 'lucide-react';
import {
  ALL_CASES, ReplyBadge, RoleBadge, TIER_LEGEND, TierBadge,
  body, btn, card, chip, h2, inputCls, labelCls, muted, small, titleCase,
} from './shared';
import { LincolnIcon } from './LincolnIcon';

type SortKey = 'power' | 'harm' | 'claims' | 'name';

export default function EnemiesIndex() {
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('all');
  const [role, setRole] = useState('all');
  const [tier, setTier] = useState('all');
  const [sort, setSort] = useState<SortKey>('power');

  const kinds = useMemo(() => [...new Set(ALL_CASES.map((c) => c.kind))], []);
  const roles = useMemo(() => [...new Set(ALL_CASES.map((c) => c.role))], []);
  const tiers = useMemo(() => [...new Set(ALL_CASES.map((c) => c.strongestTier))], []);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const rows = ALL_CASES.filter((c) =>
      (kind === 'all' || c.kind === kind) &&
      (role === 'all' || c.role === role) &&
      (tier === 'all' || c.strongestTier === tier) &&
      (!needle || `${c.name} ${c.summary} ${c.kind} ${c.role}`.toLowerCase().includes(needle)));
    const by: Record<SortKey, (a: typeof rows[0], b: typeof rows[0]) => number> = {
      power: (a, b) => b.graph.power - a.graph.power,
      harm: (a, b) => a.graph.benefit - b.graph.benefit,
      claims: (a, b) => b.claims.length - a.claims.length,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return [...rows].sort(by[sort]);
  }, [q, kind, role, tier, sort]);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section className={card} aria-label="Framing and right of reply">
        <div className="flex items-start gap-3">
          <span className="shrink-0 text-polis-gold"><LincolnIcon size={34} /></span>
          <div className="min-w-0">
            <h2 className={h2}>Grace first. <em className="font-serif italic font-normal text-polis-rose">Surgery, not vengeance.</em></h2>
            <p className={`${body} ${muted} mt-1`}>
              “Enemy of the people” is a diagnosis, not a death sentence. A case file here names
              conduct that harms the commons so it can be <strong>cured</strong> — stopped, repaired,
              repaid, reformed — with the least force that actually works. The person is never the
              disease; the pattern is. Where a subject repents, restitutes, and changes course, the
              file records that at the same prominence as the harm, and exoneration closes it in public.
            </p>
            <p className={`${body} ${muted} mt-2`}>
              <HeartHandshake size={14} aria-hidden className="mr-1 inline text-polis-teal" />
              <strong className="text-polis-teal">Right of reply, always.</strong> Every subject is
              invited to respond before publication where feasible, and their reply — or their
              refusal — is printed on the case file itself, unedited except for length and law.
              Allegation is never printed as guilt; each claim carries its evidence tier and status.
            </p>
          </div>
        </div>
      </section>

      <section className={card} aria-label="Evidence tier legend">
        <h2 className={h2}><ShieldCheck size={16} aria-hidden className="mr-1.5 inline text-polis-gold" />How to read a tier</h2>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {TIER_LEGEND.map((t) => (
            <li key={t.key} className="min-w-0">
              <span className={`${chip} ${t.cls}`}>{t.label}</span>
              <span className={`${small} ${muted} ml-1 font-mono`}>weight {t.weight.toFixed(2)}</span>
              <p className={`${small} ${muted} mt-1`}>{t.blurb}</p>
            </li>
          ))}
        </ul>
        <p className={`${small} ${muted} mt-2`}>
          Full rules — inclusion, removal, exoneration, correction — are on the{' '}
          <a className="font-semibold text-polis-rose underline-offset-4 hover:underline" href="/enemies/methodology">methodology page</a>.
        </p>
      </section>

      <section className={card} aria-label="Filter case files">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          <label className={`${labelCls} sm:col-span-2 lg:col-span-1`}>
            Search
            <span className="relative block">
              <Search size={14} aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-polis-muted" />
              <input className={`${inputCls} pl-8 normal-case tracking-normal`} type="search" value={q}
                onChange={(e) => setQ(e.target.value)} placeholder="Name, conduct, role…" />
            </span>
          </label>
          {([
            ['Kind', kind, setKind, kinds],
            ['Role', role, setRole, roles],
            ['Strongest tier', tier, setTier, tiers],
          ] as const).map(([label, value, set, options]) => (
            <label key={label} className={labelCls}>
              {label}
              <select className={`${inputCls} normal-case tracking-normal`} value={value}
                onChange={(e) => set(e.target.value)}>
                <option value="all">All</option>
                {options.map((o) => <option key={o} value={o}>{titleCase(o)}</option>)}
              </select>
            </label>
          ))}
          <label className={labelCls}>
            Sort
            <select className={`${inputCls} normal-case tracking-normal`} value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="power">Power / influence</option>
              <option value="harm">Public harm</option>
              <option value="claims">Most claims</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
        </div>
        <p className={`${small} ${muted} mt-2`} role="status">
          {shown.length} of {ALL_CASES.length} case files shown.
        </p>
      </section>

      {shown.length === 0 ? (
        <section className={card}>
          <h2 className={h2}>No case files match</h2>
          <p className={`${body} ${muted} mt-1`}>
            {ALL_CASES.length === 0
              ? 'The case registry is being compiled under the methodology’s due-process rules. Nothing is listed until its claims are tiered and its subject has been offered a reply.'
              : 'Loosen a filter — or, if you hold cited evidence that belongs here, submit it for audit.'}
          </p>
          <a className={`${btn} mt-3`} href="/enemies/submit-evidence">Submit evidence</a>
        </section>
      ) : (
        <ul className="grid min-w-0 gap-3 sm:grid-cols-2" aria-label="Case files">
          {shown.map((c) => {
            const fileNo = `EN-${String(ALL_CASES.indexOf(c) + 1).padStart(3, '0')}`;
            return (
              <li key={c.slug} className="min-w-0">
                <article className={`${card} relative h-full overflow-hidden`}>
                  <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,var(--polis-navy),var(--polis-red),var(--polis-gold))]" />
                  <p className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-polis-muted">
                    <span>Case file {fileNo}</span>
                    <span>{titleCase(c.kind)}</span>
                  </p>
                  <h3 className="mt-1.5 text-[17px] font-semibold leading-tight">
                    <a className="hover:text-polis-rose" href={`/enemies/case/${c.slug}`}>{c.name}</a>
                  </h3>
                  {c.summary && <p className={`${body} ${muted} mt-1 line-clamp-4`}>{c.summary}</p>}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <span className={chip}>{titleCase(c.tier)} case</span>
                    <TierBadge tier={c.strongestTier} />
                    <RoleBadge role={c.role} />
                    <ReplyBadge status={c.reply.status} />
                  </div>
                  <dl className={`${small} ${muted} mt-3 grid grid-cols-3 gap-2 border-t border-polis-border pt-2.5`}>
                    <div><dt className="font-bold uppercase tracking-wide">Claims</dt><dd className="font-mono text-[13px] text-[color:var(--polis-text)]">{c.claims.length}</dd></div>
                    <div><dt className="font-bold uppercase tracking-wide">Power</dt><dd className="font-mono text-[13px] text-[color:var(--polis-text)]">{c.graph.power.toFixed(2)}</dd></div>
                    <div><dt className="font-bold uppercase tracking-wide">Benefit</dt><dd className="font-mono text-[13px] text-[color:var(--polis-text)]">{c.graph.benefit.toFixed(2)}</dd></div>
                  </dl>
                  <a className={`${btn} mt-3`} href={`/enemies/case/${c.slug}`}>Open dossier →</a>
                </article>
              </li>
            );
          })}
        </ul>
      )}
      <p className={`${small} ${muted}`}>
        Power and benefit are estimates on the <a className="font-semibold text-polis-rose underline-offset-4 hover:underline" href="/enemies/graph">complex plane</a>,
        printed with uncertainty — a map for scrutiny, never a verdict.
      </p>
    </div>
  );
}
