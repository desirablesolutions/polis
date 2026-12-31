import { useMemo, useState } from 'react';
import { ExternalLink, Scale, Search } from 'lucide-react';
import ledger from '../data/ledger.json';

const L: any = ledger;
export const STATUS_STYLE: Record<string, string> = {
  conviction: 'border-red-400/60 text-red-300', 'pleaded-guilty': 'border-red-400/60 text-red-300',
  indictment: 'border-amber-400/60 text-amber-300', charge: 'border-amber-400/60 text-amber-300',
  allegation: 'border-polis-border text-polis-muted', pardoned: 'border-sky-400/60 text-sky-300',
  commuted: 'border-sky-400/60 text-sky-300', dismissed: 'border-emerald-400/60 text-emerald-300',
  expelled: 'border-purple-400/60 text-purple-300',
};
export function LedgerStatusBadge({ status, label }: { status: string; label?: string }) {
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide ${STATUS_STYLE[status] ?? STATUS_STYLE.allegation}`}>{label ?? status}</span>;
}
const card = 'rounded-2xl border border-polis-border bg-polis-surface p-4';
const chip = 'rounded-full border border-polis-border px-2.5 py-1 text-[11.5px] font-semibold';

export default function LedgerExplorer() {
  const [q, setQ] = useState(''); const [status, setStatus] = useState('all'); const [party, setParty] = useState('all');
  const cases = useMemo(() => L.cases.filter((c: any) =>
    (status === 'all' || c.legalStatus === status) && (party === 'all' || c.party === party) &&
    (`${c.name} ${c.office} ${c.summary}`.toLowerCase().includes(q.toLowerCase()))), [q, status, party]);
  return (
    <div className="flex flex-col gap-3">
      <section className={card}>
        <p className="flex items-center gap-2 text-[13px] text-polis-muted"><Scale size={15} className="text-polis-gold" />
          Exact labels only: allegation ≠ charge ≠ indictment ≠ conviction. Pardoned/commuted/dismissed are labeled as themselves.
          No speculation about living persons; appearing in a file is not evidence of a crime.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {L.policy.vocabulary.map((v: any) => <span key={v.term} title={v.meaning} className={chip}>{v.term}</span>)}
        </div>
        <p className="mt-2 text-[12px] text-polis-muted">{L.policy.correctionPolicy}</p>
      </section>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1.5 rounded-full border border-polis-border px-3 py-1.5">
          <Search size={14} /><input aria-label="Search ledger" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, office…" className="bg-transparent text-[13px] outline-none" /></label>
        {['all', 'conviction', 'pleaded-guilty', 'indictment', 'pardoned', 'commuted', 'dismissed'].map((s) =>
          <button key={s} onClick={() => setStatus(s)} className={`${chip} ${status === s ? 'border-polis-rose text-polis-rose' : ''}`}>{s}</button>)}
        {['all', 'Democratic', 'Republican', '—'].map((p) =>
          <button key={p} onClick={() => setParty(p)} className={`${chip} ${party === p ? 'border-polis-gold text-polis-gold' : ''}`}>{p === '—' ? 'no office' : p}</button>)}
        <span className="text-[12px] text-polis-muted">{cases.length} of {L.cases.length} dossiers</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {cases.map((c: any) => (
          <a key={c.slug} href={`/ledger/${c.slug}`} className={`${card} transition hover:-translate-y-px hover:border-polis-rose/50`}>
            <div className="flex flex-wrap items-center gap-2"><h3 className="text-[15px] font-semibold">{c.name}</h3><LedgerStatusBadge status={c.legalStatus} /></div>
            <p className="mt-0.5 text-[12px] text-polis-muted">{c.office} · {c.party} · {c.jurisdiction}</p>
            <p className="mt-2 text-[13px] leading-relaxed">{c.statusLabel}</p>
            <p className="mt-1 line-clamp-3 text-[12.5px] text-polis-muted">{c.summary}</p>
          </a>))}
      </div>
      {cases.length === 0 && <p className={card}>No dossiers match — clear a filter.</p>}
    </div>
  );
}

export function LedgerDetail({ slug }: { slug?: string }) {
  const c = L.cases.find((x: any) => x.slug === slug) ?? L.cases[0];
  const [scores, setScores] = useState<Record<string, number>>({});
  const weighted = c.successorCriteria.reduce((a: number, s: any) => a + (scores[s.criterion] ?? 0) * s.weight, 0);
  const max = c.successorCriteria.reduce((a: number, s: any) => a + 5 * s.weight, 0);
  return (
    <div className="flex flex-col gap-3">
      <section className={card}>
        <div className="flex flex-wrap items-center gap-2"><h2 className="text-[19px] font-semibold">{c.name}</h2><LedgerStatusBadge status={c.legalStatus} label={c.statusLabel} /></div>
        <p className="mt-1 text-[12.5px] text-polis-muted">{c.office} · {c.party} · {c.jurisdiction} · reviewed {c.lastReviewed}</p>
        <p className="mt-2 text-[13.5px] leading-relaxed">{c.summary}</p>
        <p className="mt-2 text-[12px] italic text-polis-muted">{c.correctionNote}</p>
      </section>
      <section className={card}><h3 className="font-semibold">Charges / counts</h3>
        <ul className="mt-2 list-disc pl-5 text-[13px]">{c.charges.map((x: string) => <li key={x}>{x}</li>)}</ul>
        <h3 className="mt-4 font-semibold">Evidence on the record</h3>
        <ul className="mt-2 list-disc pl-5 text-[13px]">{c.evidence.map((x: string) => <li key={x}>{x}</li>)}</ul></section>
      <section className={card}><h3 className="font-semibold">Timeline — every claim sourced</h3>
        <ol className="mt-3 flex flex-col gap-3 border-l border-polis-border pl-4">
          {c.timeline.map((t: any) => (
            <li key={t.date + t.label} className="relative">
              <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-polis-gold" />
              <p className="text-[13px]"><span className="font-mono text-[11.5px] text-polis-muted">{t.date}</span>{' '}
                <strong>{t.label}</strong> <LedgerStatusBadge status={t.legalStatus} /></p>
              <p className="text-[12.5px] text-polis-muted">{t.detail}{' '}
                <a className="font-semibold text-polis-rose hover:underline" href={t.sourceUrl} target="_blank" rel="noreferrer">source <ExternalLink size={11} className="inline" /></a></p>
            </li>))}
        </ol></section>
      <section className={card}><h3 className="font-semibold">Removal requirements — {c.removal.officeType}</h3>
        <div className="mt-2 flex flex-col gap-2">{c.removal.mechanisms.map((m: any) => (
          <div key={m.name} className="rounded-xl border border-polis-border p-3">
            <p className="text-[13px] font-semibold">{m.name} <span className="font-normal text-polis-muted">· {m.applies}</span></p>
            <p className="text-[12.5px] text-polis-muted">{m.requirement}</p></div>))}</div>
        <p className="mt-3 text-[13px]"><strong>Suited successor:</strong> {c.removal.successor}</p></section>
      <section className={card}><h3 className="font-semibold">Score a would-be successor (0–5 each, weighted)</h3>
        {c.successorCriteria.map((s: any) => (
          <label key={s.criterion} className="mt-3 block text-[13px]">
            <span className="flex justify-between"><span><strong>{s.criterion}</strong> <span className="text-polis-muted">×{s.weight} — {s.why}</span></span>
            <span className="font-mono">{scores[s.criterion] ?? 0}/5</span></span>
            <input type="range" min={0} max={5} step={1} value={scores[s.criterion] ?? 0}
              onChange={(e) => setScores({ ...scores, [s.criterion]: +e.target.value })} className="w-full accent-[var(--polis-rose)]" />
          </label>))}
        <p className="mt-2 text-[13px]">Weighted suitability: <strong className="text-polis-gold">{Math.round((weighted / max) * 100)}%</strong> — a citizen scoring aid, not an endorsement.</p>
      </section>
      <p><a className="text-[13px] font-semibold text-polis-rose hover:underline" href="/ledger">← All ledger dossiers</a></p>
    </div>
  );
}
