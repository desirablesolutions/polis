import { useMemo, useState } from 'react';
import { ExternalLink, EyeOff, GitCompare, Search } from 'lucide-react';
import news from '../data/news.json';

const N: any = news;
export const card = 'rounded-2xl border border-polis-border bg-polis-surface p-4';
export const chip = 'rounded-full border border-polis-border px-2.5 py-1 text-[11.5px] font-semibold';
export const biasWord = (b: number) => ['Left', 'Left', 'Lean Left', 'Center', 'Lean Right', 'Right', 'Right'][b + 3];
export function BiasBar({ bias }: { bias: number }) {
  const pct = ((bias + 3) / 6) * 100;
  return (
    <div aria-label={`Bias ${biasWord(bias)}`} className="relative h-2 rounded-full bg-[linear-gradient(90deg,#5b8def,#b8c7e8_35%,#cdb8cc_50%,#e8b8a8_65%,#e05b5b)]">
      <span className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--polis-bg)] bg-white shadow" style={{ left: `${pct}%` }} />
    </div>);
}
export function ScoreBars({ source }: { source: any }) {
  return <div className="flex flex-col gap-1.5">{N.criteria.map((c: any) => (
    <div key={c.id} className="flex items-center gap-2 text-[11.5px]">
      <span className="w-36 shrink-0 text-polis-muted">{c.label}</span>
      <span className="h-1.5 flex-1 rounded-full bg-polis-border"><span className="block h-full rounded-full bg-[linear-gradient(90deg,var(--polis-plum),var(--polis-rose))]" style={{ width: `${source.scores[c.id] * 20}%` }} /></span>
      <span className="font-mono">{source.scores[c.id]}/5</span></div>))}</div>;
}
export function ClassificationBanner({ source }: { source: any }) {
  if (source.classification !== 'red-black-listed-propaganda') return null;
  return (
    <div className="rounded-xl border-2 border-red-500/70 bg-black/40 p-3 text-red-200">
      <p className="text-[13px] font-black tracking-wide">⛔ {source.classificationLabel}</p>
      <ul className="mt-2 list-disc pl-5 text-[12.5px] leading-relaxed">
        {source.classificationBasis.map((b: string) => <li key={b.slice(0, 32)}>{b}</li>)}
      </ul>
      <p className="mt-2 text-[11.5px] opacity-80">Criteria shown above/below are the same five applied to every source. Disagree? Vote at <a className="underline" href="/news/vote">/news/vote</a> — user votes display beside, never overwrite, editorial scores.</p>
    </div>);
}
function SourceCard({ s }: { s: any }) {
  const fox = s.classification === 'red-black-listed-propaganda';
  return (
    <a href={`/news/source/${s.slug}`} className={`${card} block transition hover:-translate-y-px ${fox ? 'border-red-500/70 bg-black/30' : 'hover:border-polis-rose/50'}`}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[15px] font-semibold">{s.name}</h3>
        <span className={`rounded-full px-2 py-0.5 font-mono text-[12px] font-bold ${s.totalScore >= 70 ? 'bg-emerald-500/20 text-emerald-300' : s.totalScore >= 45 ? 'bg-amber-500/20 text-amber-300' : 'bg-red-500/20 text-red-300'}`}>{s.totalScore}/100</span>
      </div>
      <p className="text-[12px] text-polis-muted">{s.type} · {s.owner}</p>
      {fox && <p className="mt-1 text-[11px] font-black tracking-wide text-red-400">RED / BLACK-LISTED — PROPAGANDA (POLIS editorial classification)</p>}
      <div className="mt-2"><BiasBar bias={s.bias} /><p className="mt-1 text-[11.5px] text-polis-muted">{s.biasLabel}</p></div>
      <p className="mt-2 line-clamp-3 text-[12.5px] text-polis-muted">{s.evidenceNote}</p>
    </a>);
}
export default function NewsExplorer() {
  const [q, setQ] = useState(''); const [lean, setLean] = useState('all'); const [sort, setSort] = useState('score');
  const list = useMemo(() => N.sources
    .filter((s: any) => (lean === 'all' || biasWord(s.bias) === lean) && s.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a: any, b: any) => sort === 'score' ? b.totalScore - a.totalScore : a.bias - b.bias), [q, lean, sort]);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[13px] text-polis-muted">{N.method}</p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1.5 rounded-full border border-polis-border px-3 py-1.5"><Search size={14} />
          <input aria-label="Search sources" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sources…" className="bg-transparent text-[13px] outline-none" /></label>
        {['all', 'Left', 'Lean Left', 'Center', 'Lean Right', 'Right'].map((l) =>
          <button key={l} onClick={() => setLean(l)} className={`${chip} ${lean === l ? 'border-polis-rose text-polis-rose' : ''}`}>{l}</button>)}
        <button onClick={() => setSort(sort === 'score' ? 'bias' : 'score')} className={chip}>sort: {sort}</button>
        <span className="text-[12px] text-polis-muted">{list.length} of {N.sources.length} sources</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">{list.map((s: any) => <SourceCard key={s.slug} s={s} />)}</div>
    </div>);
}
export function NewsRatings() {
  const rows = [...N.sources].sort((a: any, b: any) => b.totalScore - a.totalScore);
  return (
    <div className={`${card} overflow-x-auto`}>
      <table className="w-full min-w-[640px] text-left text-[12.5px]">
        <thead><tr className="text-polis-muted">{['#', 'Source', 'Bias', ...N.criteria.map((c: any) => c.label), 'Total'].map((h: string) => <th key={h} className="py-1.5 pr-2 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{rows.map((s: any, i: number) => (
          <tr key={s.slug} className={`border-t border-polis-border ${s.classification !== 'standard' ? 'bg-red-950/40' : ''}`}>
            <td className="py-1.5 pr-2 font-mono">{i + 1}</td>
            <td className="py-1.5 pr-2"><a className="font-semibold hover:text-polis-rose" href={`/news/source/${s.slug}`}>{s.name}</a>
              {s.classification !== 'standard' && <span className="block text-[10px] font-black text-red-400">RED/BLACK-LISTED PROPAGANDA (POLIS editorial)</span>}</td>
            <td className="py-1.5 pr-2">{biasWord(s.bias)}</td>
            {N.criteria.map((c: any) => <td key={c.id} className="py-1.5 pr-2 font-mono">{s.scores[c.id]}</td>)}
            <td className="py-1.5 font-mono font-bold">{s.totalScore}</td></tr>))}</tbody>
      </table>
      <p className="mt-2 text-[11.5px] text-polis-muted">Same formula for all: factuality 30, bias-distance 20, ownership 15, corrections 15, sourcing 20 (each 0–5).</p>
    </div>);
}
export function NewsCriteria() {
  return (
    <div className="flex flex-col gap-3">
      {N.criteria.map((c: any) => (
        <section key={c.id} className={card}>
          <h3 className="font-semibold">{c.label} <span className="font-mono text-polis-gold">{c.weight} pts</span></h3>
          <p className="mt-1 text-[13px] text-polis-muted">{c.description}</p>
          <p className="mt-1 text-[12px]">Top scorers: {[...N.sources].sort((a: any, b: any) => b.scores[c.id] - a.scores[c.id]).slice(0, 3).map((s: any) => `${s.name} (${s.scores[c.id]}/5)`).join(' · ')}</p>
        </section>))}
      <section className={card}><h3 className="font-semibold">The propaganda test (red/black list)</h3>
        <p className="mt-1 text-[13px] text-polis-muted">POLIS labels an outlet propaganda only when the record shows knowing or reckless falsehood in service of a political line — e.g. a court falsity finding plus settlement, or repeated promotion of claims the outlet's own staff doubted. Mere conservatism, progressivism, or opinion programming does not meet the test; those cost bias-distance points instead. The label is an editorial classification, always labeled as such, with basis and evidence links, and is removable if the record changes.</p></section>
    </div>);
}
export function NewsSourceDetail({ slug }: { slug?: string }) {
  const s = N.sources.find((x: any) => x.slug === slug) ?? N.sources[0];
  return (
    <div className="flex flex-col gap-3">
      <ClassificationBanner source={s} />
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-[19px] font-semibold">{s.name}</h2>
          <span className="font-mono text-[15px] font-bold">{s.totalScore}/100</span></div>
        <p className="text-[12.5px] text-polis-muted">{s.type} · Owner: {s.owner} · reviewed {s.lastReviewed}</p>
        <div className="mt-3"><BiasBar bias={s.bias} /><p className="mt-1 text-[12px] text-polis-muted">{s.biasLabel} (raters cited below; disagreement shown, not averaged away)</p></div>
        <div className="mt-3"><ScoreBars source={s} /></div>
        <p className="mt-3 text-[13px] leading-relaxed">{s.evidenceNote}</p>
        <h3 className="mt-4 font-semibold">Evidence</h3>
        <ul className="mt-1 flex flex-col gap-1">{s.evidenceLinks.map((l: any) => (
          <li key={l.url}><a className="text-[13px] font-semibold text-polis-rose hover:underline" href={l.url} target="_blank" rel="noreferrer">{l.label} <ExternalLink size={11} className="inline" /></a></li>))}</ul>
      </section>
      <p className="flex gap-4 text-[13px] font-semibold">
        <a className="text-polis-rose hover:underline" href="/news/sources">← All sources</a>
        <a className="text-polis-rose hover:underline" href="/news/vote">Vote on this source</a>
        <a className="text-polis-rose hover:underline" href="/news/compare">Compare</a></p>
    </div>);
}
export function NewsBlindspot() {
  const [lean, setLean] = useState('Center');
  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-2 text-[13px] text-polis-muted"><EyeOff size={15} className="text-polis-gold" />
        Ground-News-style blindspots: topics your side of the spectrum under-covers. Pick your usual lean; see what to go read elsewhere.</p>
      <div className="flex flex-wrap gap-2">{['Left', 'Lean Left', 'Center', 'Lean Right', 'Right'].map((l) =>
        <button key={l} onClick={() => setLean(l)} className={`${chip} ${lean === l ? 'border-polis-rose text-polis-rose' : ''}`}>I mostly read: {l}</button>)}</div>
      {N.blindspotTopics.map((t: any) => {
        const covered = t.coveredBy.map((slug: string) => N.sources.find((s: any) => s.slug === slug)).filter(Boolean);
        const inYourLean = covered.some((s: any) => biasWord(s.bias) === lean);
        return (
          <section key={t.topic} className={`${card} ${inYourLean ? 'opacity-70' : 'border-polis-gold/60'}`}>
            <h3 className="font-semibold">{t.topic} {!inYourLean && <span className="text-[11px] font-black uppercase text-polis-gold">· blindspot for {lean} readers</span>}</h3>
            <p className="mt-1 text-[13px] text-polis-muted">{t.note}</p>
            <p className="mt-2 flex flex-wrap gap-2">{covered.map((s: any) =>
              <a key={s.slug} href={`/news/source/${s.slug}`} className={chip}>{s.name} · {biasWord(s.bias)} · {s.totalScore}</a>)}</p>
          </section>); })}
    </div>);
}
export function NewsCompare() {
  const [a, setA] = useState('fox-news'); const [b, setB] = useState('msnbc');
  const A = N.sources.find((s: any) => s.slug === a); const B = N.sources.find((s: any) => s.slug === b);
  const sel = (v: string, set: (x: string) => void, label: string) => (
    <label className="text-[12px] text-polis-muted">{label}<select aria-label={label} value={v} onChange={(e) => set(e.target.value)}
      className="ml-2 rounded-full border border-polis-border bg-transparent px-2 py-1 text-[13px] text-polis-text">
      {N.sources.map((s: any) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</select></label>);
  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-2 text-[13px] text-polis-muted"><GitCompare size={15} className="text-polis-gold" /> Same five criteria, side by side — left and right alike.</p>
      <div className="flex flex-wrap gap-4">{sel(a, setA, 'Source A')}{sel(b, setB, 'Source B')}</div>
      <div className="grid gap-3 sm:grid-cols-2">{[A, B].map((s: any) => (
        <section key={s.slug} className={card}>
          <h3 className="font-semibold">{s.name} <span className="font-mono text-polis-gold">{s.totalScore}/100</span></h3>
          <p className="text-[12px] text-polis-muted">{s.owner}</p>
          <div className="mt-2"><BiasBar bias={s.bias} /><p className="mt-1 text-[11.5px] text-polis-muted">{s.biasLabel}</p></div>
          <div className="mt-2"><ScoreBars source={s} /></div>
          <div className="mt-2"><ClassificationBanner source={s} /></div>
          <p className="mt-2 text-[12.5px] text-polis-muted">{s.evidenceNote}</p>
        </section>))}</div>
      <p className="text-[13px]">Verdict by the published formula: <strong>{A.totalScore === B.totalScore ? 'tied' : `${(A.totalScore > B.totalScore ? A : B).name} scores higher`} ({A.totalScore} vs {B.totalScore})</strong>. Criteria, not team.</p>
    </div>);
}
