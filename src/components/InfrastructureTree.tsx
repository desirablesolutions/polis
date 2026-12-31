import { useMemo, useState } from 'react';
import {
  BookOpen, Bus, ChevronDown, ChevronRight, Coins, Droplets, Flame, Gavel, GraduationCap,
  HeartPulse, Home, Landmark, Leaf, RadioTower, Recycle, Scale, Shield, Sprout, Stethoscope,
  TrendingUp, Trees, Utensils, Waves, Wifi, Zap,
} from 'lucide-react';
import infra from '../data/infrastructure.json';

const I: any = infra;
const ICONS: Record<string, any> = {
  Sprout, Zap, Utensils, GraduationCap, Droplets, Bus, Home, HeartPulse, Shield, Recycle,
  RadioTower, Landmark, Scale, Leaf, TrendingUp, BookOpen, Coins, Flame, Gavel, Stethoscope, Trees, Waves, Wifi,
};
const card = 'rounded-2xl border border-polis-border bg-polis-surface p-4';
const chip = 'rounded-full border border-polis-border px-2.5 py-1 text-[11.5px] font-semibold';

export function Emblem({ icon, label, size = 18 }: { icon: string; label: string; size?: number }) {
  const Icon = ICONS[icon] ?? Landmark;
  return (
    <span title={label} aria-label={label} role="img"
      className="inline-grid shrink-0 place-items-center rounded-full border border-polis-gold/50 bg-[radial-gradient(circle_at_35%_30%,rgba(232,196,118,.35),transparent_70%)] text-polis-gold"
      style={{ width: size + 14, height: size + 14 }}>
      <Icon size={size} />
    </span>);
}

/** Recursive tree node: expand/collapse at every depth, icon-only emblem + tooltip. */
export function TreeNode({ node, depth = 0, defaultOpen = false }: { node: any; depth?: number; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen || depth === 0);
  const hasKids = (node.children?.length ?? 0) > 0;
  return (
    <li className="relative">
      <div className="flex items-center gap-2 py-1" style={{ paddingLeft: depth * 18 }}>
        {hasKids
          ? <button aria-expanded={open} aria-label={`${open ? 'Collapse' : 'Expand'} ${node.label}`} onClick={() => setOpen(!open)}
              className="rounded-full border border-polis-border p-0.5 hover:border-polis-rose">{open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}</button>
          : <span className="w-[22px]" />}
        <Emblem icon={node.icon} label={node.label} size={depth === 0 ? 18 : 13} />
        <span title={node.description} className={depth === 0 ? 'text-[15px] font-semibold' : depth === 1 ? 'text-[13.5px] font-semibold' : 'text-[13px]'}>
          {node.label}</span>
        {depth === 0 && <a className="text-[11.5px] font-semibold text-polis-rose hover:underline" href={`/infrastructure/${node.id}`}>sector page →</a>}
      </div>
      {open && (
        <>
          <p className="pb-1 text-[12px] text-polis-muted" style={{ paddingLeft: depth * 18 + 58 }}>{node.description}</p>
          {(node.entities?.length ?? 0) > 0 && (
            <p className="flex flex-wrap gap-1.5 pb-1" style={{ paddingLeft: depth * 18 + 58 }}>
              {node.entities.map((e: string) => <span key={e} className={chip}>{e}</span>)}</p>)}
          {hasKids && <ul>{node.children.map((c: any) => <TreeNode key={c.id} node={c} depth={depth + 1} />)}</ul>}
        </>)}
    </li>);
}

export default function InfrastructureTree() {
  const [q, setQ] = useState(''); const [muni, setMuni] = useState('gwinnett-county-ga');
  const sectors = useMemo(() => I.sectors.filter((s: any) =>
    `${s.label} ${s.blurb} ${s.gwinnettEntities.join(' ')}`.toLowerCase().includes(q.toLowerCase())), [q]);
  const m = I.municipalities.find((x: any) => x.slug === muni);
  return (
    <div className="flex flex-col gap-3">
      <section className={card}>
        <div className="flex flex-wrap items-center gap-2">
          {I.municipalities.map((x: any) => (
            <button key={x.slug} onClick={() => setMuni(x.slug)} className={`${chip} ${muni === x.slug ? 'border-polis-gold text-polis-gold' : ''}`}>{x.name}</button>))}
          <input aria-label="Filter sectors" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter sectors/entities…"
            className="rounded-full border border-polis-border bg-transparent px-3 py-1.5 text-[13px] outline-none" />
        </div>
        <p className="mt-2 text-[12.5px] text-polis-muted">{m?.note} {I.schema.description}</p>
        <p className="mt-2 flex flex-wrap gap-2" aria-label="Sector emblems">
          {I.sectors.map((s: any) => <a key={s.slug} href={`/infrastructure/${s.slug}`}><Emblem icon={s.icon} label={s.label} /></a>)}
        </p>
      </section>
      <section className={card}>
        <h3 className="font-semibold">The grand tree — {sectors.length} of {I.sectors.length} sectors</h3>
        <ul className="mt-2">{sectors.map((s: any) => <TreeNode key={s.slug} node={s.tree} />)}</ul>
      </section>
    </div>);
}

export function InfrastructureDetail({ slug }: { slug?: string }) {
  const s = I.sectors.find((x: any) => x.slug === slug) ?? I.municipalities.find((x: any) => x.slug === slug);
  if (s && !s.tree) { // municipality detail
    return (
      <div className="flex flex-col gap-3">
        <section className={card}><h2 className="text-[19px] font-semibold">{s.name}</h2>
          <p className="mt-1 text-[13px] text-polis-muted">{s.note}</p></section>
        <div className="grid gap-3 sm:grid-cols-3">{I.sectors.map((x: any) => (
          <a key={x.slug} href={`/infrastructure/${x.slug}`} className={`${card} flex items-center gap-2 hover:border-polis-rose/50`}>
            <Emblem icon={x.icon} label={x.label} /><span className="text-[13.5px] font-semibold">{x.label}</span></a>))}</div>
      </div>);
  }
  const sec = s ?? I.sectors[0];
  return (
    <div className="flex flex-col gap-3">
      <section className={card}>
        <div className="flex items-center gap-3"><Emblem icon={sec.icon} label={sec.label} size={24} />
          <div><h2 className="text-[19px] font-semibold">{sec.label}</h2><p className="text-[13px] text-polis-muted">{sec.blurb}</p></div></div>
        <p className="mt-3 text-[13px]"><strong>Duluth:</strong> {sec.duluthNote}</p>
        <p className="mt-2 flex flex-wrap gap-1.5">{sec.gwinnettEntities.map((e: string) => <span key={e} className={chip}>{e}</span>)}</p>
      </section>
      <section className={card}><h3 className="font-semibold">{sec.label} tree</h3>
        <ul className="mt-2"><TreeNode node={sec.tree} defaultOpen /></ul></section>
      <div className="grid gap-3 sm:grid-cols-3">
        {[['Watch these metrics', sec.metrics], ['Risks', sec.risks], ['Citizen actions', sec.citizenActions]].map(([t, items]: any) => (
          <section key={t} className={card}><h3 className="font-semibold">{t}</h3>
            <ul className="mt-2 list-disc pl-5 text-[13px]">{items.map((x: string) => <li key={x}>{x}</li>)}</ul></section>))}
      </div>
      <section className={card}><h3 className="font-semibold">Sources</h3>
        {sec.sources.map((x: any) => <p key={x.url}><a className="text-[13px] font-semibold text-polis-rose hover:underline" href={x.url} target="_blank" rel="noreferrer">{x.label}</a></p>)}
        <p className="mt-2 text-[12px] text-polis-muted">Schema for any municipality: node fields {I.schema.nodeFields.join(', ')}; municipality fields {I.schema.municipalityFields.join(', ')}.</p></section>
      <p><a className="text-[13px] font-semibold text-polis-rose hover:underline" href="/infrastructure">← Grand tree</a></p>
    </div>);
}
