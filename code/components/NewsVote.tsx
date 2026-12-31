import { useEffect, useMemo, useState } from 'react';
import { Vote } from 'lucide-react';
import news from '../data/news.json';
import { BiasBar, biasWord, card, chip } from './NewsExplorer';

const N: any = news;
const KEY = 'polis-news-votes-v1';
type VoteT = { bias: number; trust: number };
const LEANS = ['Left', 'Lean Left', 'Center', 'Lean Right', 'Right'];

export default function NewsVote() {
  const [votes, setVotes] = useState<Record<string, VoteT>>({});
  const [filter, setFilter] = useState('all');
  useEffect(() => { try { setVotes(JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { /* fresh */ } }, []);
  const save = (next: Record<string, VoteT>) => { setVotes(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ } };
  const vote = (slug: string, patch: Partial<VoteT>, base: any) =>
    save({ ...votes, [slug]: { bias: votes[slug]?.bias ?? base.bias, trust: votes[slug]?.trust ?? 3, ...patch } });

  const voted = N.sources.filter((s: any) => votes[s.slug]);
  const dist = LEANS.map((l, i) => ({ lean: l, n: voted.filter((s: any) => votes[s.slug].bias === i - 2).length }));
  const max = Math.max(1, ...dist.map((d) => d.n));
  const list = useMemo(() => N.sources.filter((s: any) =>
    filter === 'all' ? true : filter === 'voted' ? !!votes[s.slug] :
    filter === 'agree' ? votes[s.slug] && votes[s.slug].bias === s.bias :
    filter === 'disagree' ? votes[s.slug] && votes[s.slug].bias !== s.bias :
    biasWord(votes[s.slug]?.bias ?? s.bias) === filter), [filter, votes]);

  return (
    <div className="flex flex-col gap-3">
      <section className={card}>
        <h3 className="flex items-center gap-2 font-semibold"><Vote size={16} className="text-polis-gold" /> Your bias distribution</h3>
        <p className="mt-1 text-[12.5px] text-polis-muted">Ground-News-style: vote where <em>you</em> place each source and how much you trust it (1–5). Votes live in this browser's localStorage only — pre-auth, nothing is sent anywhere. Editorial scores stay visible beside yours.</p>
        <div className="mt-3 flex flex-col gap-1.5">
          {dist.map((d) => (
            <div key={d.lean} className="flex items-center gap-2 text-[12px]">
              <span className="w-20 shrink-0">{d.lean}</span>
              <span className="h-3 flex-1 rounded-full bg-polis-border"><span className="block h-full rounded-full bg-[linear-gradient(90deg,var(--polis-plum),var(--polis-rose),var(--polis-gold))]" style={{ width: `${(d.n / max) * 100}%` }} /></span>
              <span className="font-mono">{d.n}</span></div>))}
        </div>
        <p className="mt-2 text-[12px] text-polis-muted">{voted.length} of {N.sources.length} sources voted on.
          {voted.length > 0 && <> Average trust you assigned: {(voted.reduce((a: number, s: any) => a + votes[s.slug].trust, 0) / voted.length).toFixed(1)}/5.</>}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {['all', 'voted', 'agree', 'disagree', ...LEANS].map((f) =>
            <button key={f} onClick={() => setFilter(f)} className={`${chip} ${filter === f ? 'border-polis-rose text-polis-rose' : ''}`}>{f}</button>)}
          {voted.length > 0 && <button onClick={() => save({})} className={chip}>clear my votes</button>}
        </div>
      </section>
      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((s: any) => {
          const v = votes[s.slug];
          return (
            <section key={s.slug} className={`${card} ${s.classification !== 'standard' ? 'border-red-500/60' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <a href={`/news/source/${s.slug}`} className="font-semibold hover:text-polis-rose">{s.name}</a>
                <span className="font-mono text-[12px]">editorial {s.totalScore}/100</span></div>
              {s.classification !== 'standard' && <p className="text-[10.5px] font-black text-red-400">RED/BLACK-LISTED PROPAGANDA (POLIS editorial classification)</p>}
              <p className="mt-1 text-[11.5px] text-polis-muted">Editorial placement: {biasWord(s.bias)}</p>
              <BiasBar bias={s.bias} />
              <p className="mt-2 text-[11.5px] font-semibold">Your placement: {v ? biasWord(v.bias) : 'not voted'}</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {LEANS.map((l, i) => (
                  <button key={l} onClick={() => vote(s.slug, { bias: i - 2 }, s)}
                    className={`${chip} ${v?.bias === i - 2 ? 'border-polis-gold text-polis-gold' : ''}`}>{l}</button>))}
              </div>
              <label className="mt-2 flex items-center gap-2 text-[12px]">Your trust
                <input type="range" min={1} max={5} step={1} value={v?.trust ?? 3}
                  onChange={(e) => vote(s.slug, { trust: +e.target.value }, s)} className="flex-1 accent-[var(--polis-rose)]" />
                <span className="font-mono">{v?.trust ?? '–'}/5</span></label>
              {v && <BiasBar bias={v.bias} />}
            </section>); })}
      </div>
      {list.length === 0 && <p className={card}>Nothing matches this filter yet — vote on a source first.</p>}
    </div>);
}
