import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import data from '../data/additions.json';
import { card, chip } from './NewsExplorer';

const D: any = data;
const KEY = 'polis-additions-v1';
type Store = Record<string, any>;

function useStore(): [Store, (slug: string, v: any) => void] {
  const [store, setStore] = useState<Store>({});
  useEffect(() => { try { setStore(JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { /* fresh */ } }, []);
  const set = (slug: string, v: any) => {
    const next = { ...store, [slug]: v }; setStore(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
  };
  return [store, set];
}

/** Working mini-tool per addition; type + config come from additions.json. */
function Widget({ a, value, set }: { a: any; value: any; set: (v: any) => void }) {
  const [left, setLeft] = useState<number | null>(null);
  const timer = useRef<any>(null);
  useEffect(() => () => clearInterval(timer.current), []);
  const input = 'w-full rounded-xl border border-polis-border bg-transparent px-3 py-2 text-[13px] outline-none';
  switch (a.widget) {
    case 'calculator': {
      const x = value?.a ?? ''; const y = value?.b ?? '';
      const result = x !== '' && y !== '' ? (+x * +y) / 100 : null;
      return (<div className="flex flex-col gap-2">
        <label className="text-[12px]">{a.config.aLabel}<input type="number" className={input} value={x} onChange={(e) => set({ a: e.target.value, b: y })} /></label>
        <label className="text-[12px]">{a.config.bLabel}<input type="number" className={input} value={y} onChange={(e) => set({ a: x, b: e.target.value })} /></label>
        <p className="text-[13px]">Result (a × b ÷ 100): <strong className="text-polis-gold">{result === null ? '—' : result.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong></p></div>);
    }
    case 'checklist': {
      const done: boolean[] = value ?? a.config.items.map(() => false);
      return (<div className="flex flex-col gap-1.5">{a.config.items.map((item: string, i: number) => (
        <label key={item} className="flex items-center gap-2 text-[13px]">
          <input type="checkbox" checked={!!done[i]} className="accent-[var(--polis-rose)]"
            onChange={() => set(done.map((d, j) => (j === i ? !d : d)))} />
          <span className={done[i] ? 'line-through opacity-60' : ''}>{item}</span></label>))}
        <p className="text-[12px] text-polis-muted">{done.filter(Boolean).length}/{a.config.items.length} done — saved on this device.</p></div>);
    }
    case 'quiz': {
      const answers: Record<number, number> = value ?? {};
      const score = a.config.questions.filter((q: any, i: number) => answers[i] === q.answer).length;
      return (<div className="flex flex-col gap-3">{a.config.questions.map((q: any, i: number) => (
        <div key={q.q}><p className="text-[13px] font-semibold">{q.q}</p>
          <div className="mt-1 flex flex-wrap gap-1.5">{q.options.map((o: string, j: number) => (
            <button key={o} onClick={() => set({ ...answers, [i]: j })}
              className={`${chip} ${answers[i] === j ? (j === q.answer ? 'border-emerald-400 text-emerald-300' : 'border-red-400 text-red-300') : ''}`}>{o}</button>))}</div></div>))}
        <p className="text-[12px] text-polis-muted">Score: {score}/{a.config.questions.length}</p></div>);
    }
    case 'tracker': case 'counter': {
      const n = value?.n ?? 0; const log: string[] = value?.log ?? [];
      return (<div className="flex flex-col gap-2">
        <p className="text-[13px]">Count: <strong className="font-mono text-polis-gold">{n}</strong> {a.config.unit}</p>
        <div className="flex gap-2">
          <button className={chip} onClick={() => set({ n: n + 1, log: [`${new Date().toLocaleDateString()} +1`, ...log].slice(0, 8) })}>+1 today</button>
          <button className={chip} onClick={() => set({ n: Math.max(0, n - 1), log })}>−1</button>
          <button className={chip} onClick={() => set({ n: 0, log: [] })}>reset</button></div>
        {log.length > 0 && <ul className="text-[11.5px] text-polis-muted">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>}</div>);
    }
    case 'timer': {
      const total = (a.config.minutes ?? 10) * 60;
      const start = () => {
        clearInterval(timer.current); let s = total; setLeft(s);
        timer.current = setInterval(() => { s -= 1; setLeft(s); if (s <= 0) { clearInterval(timer.current); set({ done: (value?.done ?? 0) + 1 }); } }, 1000);
      };
      return (<div className="flex flex-col gap-2">
        <p className="font-mono text-[20px]">{left === null ? `${a.config.minutes}:00` : `${Math.floor(Math.max(0, left) / 60)}:${String(Math.max(0, left) % 60).padStart(2, '0')}`}</p>
        <div className="flex gap-2"><button className={chip} onClick={start}>start {a.config.minutes} min</button>
          <button className={chip} onClick={() => { clearInterval(timer.current); setLeft(null); }}>stop</button></div>
        <p className="text-[12px] text-polis-muted">Completed sessions: {value?.done ?? 0}</p></div>);
    }
    case 'poll': {
      const votes: Record<string, number> = value ?? {};
      const total = Object.values(votes).reduce((x: number, y: any) => x + y, 0) || 1;
      return (<div className="flex flex-col gap-1.5">{a.config.options.map((o: string) => (
        <button key={o} onClick={() => set({ ...votes, [o]: (votes[o] ?? 0) + 1 })} className="text-left text-[12.5px]">
          <span className="flex justify-between"><span>{o}</span><span className="font-mono">{votes[o] ?? 0}</span></span>
          <span className="block h-2 rounded-full bg-polis-border"><span className="block h-full rounded-full bg-[linear-gradient(90deg,var(--polis-plum),var(--polis-gold))]" style={{ width: `${((votes[o] ?? 0) / total) * 100}%` }} /></span>
        </button>))}<p className="text-[11.5px] text-polis-muted">Tap to vote (this device only).</p></div>);
    }
    case 'lookup':
      return (<div className="flex flex-col gap-2">
        <a href={a.link} className="font-semibold text-polis-rose hover:underline">Open the live surface → {a.link}</a>
        <textarea aria-label={`Notes for ${a.name}`} className={input} rows={2} placeholder="Note what you found…"
          value={value?.note ?? ''} onChange={(e) => set({ note: e.target.value })} /></div>);
    default: // journal
      return (<textarea aria-label={a.name} className={input} rows={3} placeholder={a.config.prompt ?? a.blurb}
        value={value?.text ?? ''} onChange={(e) => set({ text: e.target.value })} />);
  }
}

export default function NewsAdditions() {
  const [store, set] = useStore();
  const [q, setQ] = useState(''); const [cat, setCat] = useState('all'); const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => D.additions.filter((a: any) =>
    (cat === 'all' || a.category === cat) && `${a.name} ${a.blurb} ${a.category}`.toLowerCase().includes(q.toLowerCase())), [q, cat]);
  const used = D.additions.filter((a: any) => store[a.slug] !== undefined).length;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[13px] text-polis-muted">{D.note} <strong>{D.count} implemented</strong> · you've used {used} on this device.</p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1.5 rounded-full border border-polis-border px-3 py-1.5"><Search size={14} />
          <input aria-label="Search additions" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search 100 additions…" className="bg-transparent text-[13px] outline-none" /></label>
        {['all', ...D.categories].map((c: string) =>
          <button key={c} onClick={() => setCat(c)} className={`${chip} ${cat === c ? 'border-polis-rose text-polis-rose' : ''}`}>{c}</button>)}
        <span className="text-[12px] text-polis-muted">{list.length} shown</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((a: any) => (
          <section key={a.slug} className={card}>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-polis-gold">#{a.id} · {a.category} · {a.widget}</p>
            <h3 className="mt-0.5 text-[14.5px] font-semibold">{a.name}</h3>
            <p className="mt-1 text-[12.5px] text-polis-muted">{a.blurb}</p>
            <button className={`${chip} mt-2`} aria-expanded={open === a.slug}
              onClick={() => setOpen(open === a.slug ? null : a.slug)}>{open === a.slug ? 'close tool' : 'open tool'}</button>
            {open === a.slug && <div className="mt-3 border-t border-polis-border pt-3">
              <Widget a={a} value={store[a.slug]} set={(v) => set(a.slug, v)} /></div>}
          </section>))}
      </div>
      {list.length === 0 && <p className={card}>No additions match — clear search/filter.</p>}
    </div>);
}
