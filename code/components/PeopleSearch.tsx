import { useDeferredValue, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, SearchX } from 'lucide-react';
import { Avatar, Badge, Expandable, Input, Progress, SpotlightCard, Tabs } from '../ui';
import { cn } from '../services/utils';
import { faint, h3, mono, muted, small } from './tokens';

/** Searchable dossier cards: Input + Tabs filter, ally meter, expandable stance. */
export default function PeopleSearch({ people }: { people: any[] }) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState('');
  const [f, setF] = useState('all');
  const dq = useDeferredValue(q);
  const shown = useMemo(
    () => people.filter((p) =>
      (f === 'all' || p.ally_label.includes(f)) &&
      (p.name + ' ' + p.role + ' ' + p.district).toLowerCase().includes(dq.toLowerCase())),
    [people, dq, f],
  );
  const tone = (s: number) => (s >= 4 ? 'teal' : s <= 2 ? 'rose' : 'gold') as 'teal' | 'rose' | 'gold';

  return (
    <div className="flex flex-col gap-3">
      <Input type="search" placeholder={`Search ${people.length} officials…`} value={q}
        onChange={(e: any) => setQ(typeof e === 'string' ? e : e.target.value)}
        aria-label="Search officials" />
      <Tabs tabs={['all', 'ally', 'swing', 'blocker']} value={f} onChange={setF} label="Ally filter" />
      <p className={cn(small, faint)} aria-live="polite">
        <span className={mono}>{shown.length}</span> of {people.length} dossiers
        {f !== 'all' ? ` · ${f}` : ''}{dq ? ` · “${dq}”` : ''}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {shown.map((p, idx) => (
          <motion.article key={p.slug}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }}
            whileHover={reduce ? undefined : { y: -2 }}
            transition={{ duration: 0.3, delay: Math.min(idx, 6) * 0.04, ease: [0.22, 1, 0.36, 1] }}>
            <SpotlightCard className="h-full p-4">
              <div className="flex items-start gap-3">
                <Avatar label={p.name} name={p.name}
                  fallback={p.name.split(' ').slice(0, 2).map((w: string) => w[0]).join('')} size={38} />
                <div className="min-w-0 flex-1">
                  <h3 className={h3}>
                    <a href={'/people/' + p.slug} className="underline-offset-4 hover:text-polis-rose hover:underline">
                      {p.name}
                    </a>
                  </h3>
                  <p className={cn(small, muted)}>{p.role} · {p.district}</p>
                  <div className="mt-1.5">
                    <Badge tone={tone(p.ally_score_1_5)}>ally {p.ally_score_1_5}/5 · {p.ally_label}</Badge>
                  </div>
                </div>
                <a href={'/people/' + p.slug} aria-label={`Open dossier: ${p.name}`}
                  className={cn('rounded-full p-1 transition hover:bg-[color:var(--polis-surface-2)] motion-reduce:transition-none', faint)}>
                  <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden />
                </a>
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                <div className="flex-1"><Progress value={p.ally_score_1_5 * 20} label={`Ally score ${p.ally_score_1_5} of 5`} /></div>
                <span className={cn(mono, 'text-[10.5px]', faint)}>{p.ally_score_1_5}/5</span>
              </div>
              {(p.stance_signals || p.public_route) && (
                <div className="mt-2.5">
                  <Expandable title="Stance + public route" label="Stance + public route" trigger="Stance + public route">
                    {p.stance_signals && <p className={cn(small, muted)}>{p.stance_signals}</p>}
                    {p.public_route && <p className={cn(small, faint, 'mt-1 break-words')}>{p.public_route}</p>}
                    {p.next_election && <p className={cn(small, faint)}>Next election: {p.next_election}</p>}
                  </Expandable>
                </div>
              )}
            </SpotlightCard>
          </motion.article>
        ))}
      </div>
      {!shown.length && (
        <SpotlightCard className="p-6 text-center">
          <SearchX size={20} strokeWidth={1.75} className={cn('mx-auto', faint)} aria-hidden />
          <h3 className={cn(h3, 'mt-2')}>No officials match</h3>
          <p className={cn(small, muted, 'mt-1')}>Try a surname, a district, or clear the ally filter.</p>
          <button onClick={() => { setQ(''); setF('all'); }}
            className="mt-3 text-[12.5px] font-bold text-polis-rose underline-offset-4 hover:underline">
            Clear search + filter
          </button>
        </SpotlightCard>
      )}
    </div>
  );
}
