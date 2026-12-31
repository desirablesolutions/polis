import { useEffect, useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, useReducedMotion } from 'motion/react';
import {
  Bookmark, CheckCircle2, ExternalLink, MapPin, MessageCircle, PenLine,
  ScanSearch, Sparkles, Trophy, Video, Zap,
} from 'lucide-react';
import {
  AnimatedCounter, Avatar, Badge, CopyButton, Expandable, GradientText,
  Marquee, Poll, Progress, PromptComposer, SpotlightCard, Textarea, Tooltip,
} from '../ui';
import { cn } from '../services/utils';
import { appendAudit } from '../services/effect-data';
import { body, chipGold, chipRose, chipTeal, eyebrow, faint, h3, mono, muted, small } from './tokens';

export type FeedItem = {
  id: string; kind: string; title: string; body: string; meta: string; href: string;
  external?: boolean; score?: number;
  author?: string; handle?: string; time?: string; provenance?: string; detail?: string;
};
type PollOption = { id: string; label: string; votes: number };
type Props = {
  items: FeedItem[];
  pollOptions?: PollOption[];
  ticker?: string[];
  stats?: { dossiers: number; issues: number; events: number; confirmation: number };
};

const TABS = [
  { id: 'for-gwinnett', label: 'For Gwinnett' },
  { id: 'watching', label: 'Watching' },
  { id: 'deadlines', label: 'Deadlines' },
  { id: 'wins', label: 'Wins' },
] as const;
type TabId = (typeof TABS)[number]['id'];

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28);
const textOf = (v: unknown): string =>
  typeof v === 'string' ? v : ((v as any)?.target?.value ?? '');
const actionBtn =
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold transition hover:bg-[color:var(--polis-surface-2)] motion-reduce:transition-none';

const client = new QueryClient();

function loadLocal(): { saved: string[]; draft: string } {
  try {
    return {
      saved: JSON.parse(localStorage.getItem('polis-bookmarks') || '[]'),
      draft: localStorage.getItem('polis-draft') || '',
    };
  } catch { return { saved: [], draft: '' }; }
}

function FeedInner({ items, pollOptions = [], ticker = [], stats }: Props) {
  const reduce = useReducedMotion();
  const qc = useQueryClient();
  const [tab, setTab] = useState<TabId>('for-gwinnett');
  const [note, setNote] = useState('');
  const [commenting, setCommenting] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [audited, setAudited] = useState<string[]>([]);

  // Client data (bookmarks + local draft) through TanStack Query.
  const { data: local } = useQuery({
    queryKey: ['polis-local'],
    queryFn: async () => loadLocal(),
    initialData: { saved: [] as string[], draft: '' },
    staleTime: Infinity,
  });
  const saved = local.saved;
  const [draft, setDraft] = useState('');
  useEffect(() => { if (local.draft && !draft) setDraft(local.draft); }, [local.draft]); // eslint-disable-line

  const toggleBookmark = useMutation({
    mutationFn: async (id: string) => {
      const cur = loadLocal().saved;
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      localStorage.setItem('polis-bookmarks', JSON.stringify(next));
      return next;
    },
    onSuccess: (next) =>
      qc.setQueryData(['polis-local'], (old: any) => ({ ...(old ?? loadLocal()), saved: next })),
  });

  // Header tabs in the shell may link /?tab=watching|deadlines|wins|for-gwinnett
  useEffect(() => {
    const read = () => {
      const t = new URLSearchParams(location.search).get('tab');
      const hit = TABS.find((x) => x.id === t || x.label.toLowerCase() === (t ?? '').toLowerCase());
      if (hit) setTab(hit.id);
    };
    read();
    addEventListener('popstate', read);
    return () => removeEventListener('popstate', read);
  }, []);
  const pickTab = (id: TabId) => {
    setTab(id);
    const url = new URL(location.href);
    if (id === 'for-gwinnett') url.searchParams.delete('tab'); else url.searchParams.set('tab', id);
    history.replaceState(null, '', url);
  };

  const matches = (i: FeedItem, t: TabId) =>
    t === 'for-gwinnett' ||
    (t === 'watching' && (i.kind === 'Action' || saved.includes(i.id))) ||
    (t === 'deadlines' && (i.kind === 'Meeting' || i.kind === 'Event')) ||
    (t === 'wins' && i.kind === 'Win');
  const shown = useMemo(() => items.filter((i) => matches(i, tab)), [items, tab, saved]); // eslint-disable-line
  const counts = useMemo(
    () => Object.fromEntries(TABS.map((t) => [t.id, items.filter((i) => matches(i, t.id)).length])),
    [items, saved], // eslint-disable-line
  );

  const onDraft = (v: unknown) => {
    const text = textOf(v);
    setDraft(text);
    try { localStorage.setItem('polis-draft', text); } catch { /* local only */ }
  };
  const audit = async (i: FeedItem) => {
    await appendAudit({ at: new Date().toISOString(), kind: 'audit', label: `Audited from feed: ${i.title}` });
    setAudited((a) => [...a, i.id]);
    setNote('Logged to your local audit trail: ' + i.title);
  };

  const statCells = stats
    ? [
        { label: 'people dossiers', value: stats.dossiers, suffix: '' },
        { label: 'issues scored', value: stats.issues, suffix: '' },
        { label: 'January events', value: stats.events, suffix: '' },
        { label: 'budget confirmation', value: stats.confirmation, suffix: '' },
      ]
    : [];

  return (
    <div className="flex flex-col gap-3">
      {statCells.length > 0 && (
        <section aria-label="POLIS at a glance" className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-polis-border bg-polis-border sm:grid-cols-4">
          {statCells.map((s) => (
            <div key={s.label} className="bg-polis-surface px-3.5 py-2.5">
              <div className="text-[19px] font-bold leading-none tracking-tight">
                <AnimatedCounter to={s.value} suffix={s.suffix} />
              </div>
              <div className={cn('mt-1 text-[10px] font-semibold uppercase tracking-[0.14em]', faint)}>{s.label}</div>
            </div>
          ))}
        </section>
      )}

      {ticker.length > 0 && <Marquee items={ticker} />}

      <SpotlightCard className="p-4">
        <div className="flex items-start gap-3">
          <Avatar label="Arepo" name="Arepo" fallback="AR" size={38} />
          <div className="min-w-0 flex-1">
            <p className={eyebrow}>
              Raise it in the <GradientText>agora</GradientText>
            </p>
            <p className={cn(small, muted, 'mt-0.5')}>
              Draft a public comment, question, or audit note. Saved only on this device — POLIS has no posting backend.
            </p>
          </div>
          <PenLine size={16} strokeWidth={1.75} className={faint} aria-hidden />
        </div>
        <div className="mt-3">
          <PromptComposer
            value={draft}
            onChange={onDraft}
            onSubmit={async (v: unknown) => {
              const text = textOf(v) || draft;
              try { await navigator.clipboard.writeText(text); setNote('Draft copied — paste it into the official form.'); }
              catch { setNote('Copy blocked by the browser — select the draft and copy manually.'); }
            }}
            placeholder="Chair Hendrickson and Commissioners — …"
            label="Draft a comment locally"
            submitLabel="Copy draft"
            storageKey="polis-draft"
          />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className={cn(small, faint)}>
            <span className={mono}>{draft.length}</span> characters · local draft · ~{Math.max(0, Math.round(draft.split(/\s+/).filter(Boolean).length / 2.4))}s spoken
          </span>
          <span className="flex items-center gap-2">
            <CopyButton text={draft} value={draft} label="Copy draft" aria-label="Copy draft"
              onCopy={() => setNote('Draft copied — paste it into the official form.')}>
              Copy draft
            </CopyButton>
            <a href="/playbook" className="text-[12.5px] font-bold text-polis-rose underline-offset-4 hover:underline">
              Comment playbook
            </a>
          </span>
        </div>
        {note && <p role="status" className={cn(small, 'mt-2 text-polis-teal')}>{note}</p>}
      </SpotlightCard>

      <div className="flex flex-col gap-3">
        {shown.map((i, idx) => {
          const author = i.author || i.kind;
          const handle = i.handle || '@' + slugify(author);
          const isSaved = saved.includes(i.id);
          const shareUrl = i.external ? i.href
            : (typeof location !== 'undefined' ? location.origin + i.href : i.href);
          return (
            <div key={i.id} className="contents">
              <motion.article
                initial={reduce ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                whileHover={reduce ? undefined : { y: -2 }}
                transition={{ duration: 0.35, delay: Math.min(idx, 6) * 0.045, ease: [0.22, 1, 0.36, 1] }}>
                <SpotlightCard className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar label={author} name={author} fallback={author.slice(0, 2).toUpperCase()} size={38} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-[13.5px] font-bold leading-tight">{author}</span>
                        <span className={cn(small, faint)}>{handle}</span>
                        {i.time && <span className={cn(small, faint)}>· {i.time}</span>}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge tone={i.kind === 'Win' ? 'teal' : i.kind === 'Action' ? 'gold' : 'rose'}>
                          {i.kind === 'Win' ? <CheckCircle2 size={11} aria-hidden /> : <Zap size={11} aria-hidden />} {i.kind}
                        </Badge>
                        <span className={i.provenance?.includes('UNVERIFIED') ? chipRose : chipGold}>
                          {i.provenance || 'Sourced · 2026-12-29'}
                        </span>
                        {i.score !== undefined && <span className={chipTeal}>leverage {i.score}/25</span>}
                      </div>
                      <h3 className={cn(h3, 'mt-2')}>
                        <a href={i.href} {...(i.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                          className="underline-offset-4 hover:text-polis-rose hover:underline">{i.title}</a>
                      </h3>
                      <p className={cn(body, muted, 'mt-1')}>{i.body}</p>
                      <p className={cn(small, faint, 'mt-1.5 flex items-center gap-1')}>
                        <MapPin size={12} strokeWidth={1.75} aria-hidden /> {i.meta}
                      </p>
                      {i.score !== undefined && (
                        <div className="mt-2.5 flex items-center gap-2.5">
                          <div className="flex-1"><Progress value={i.score * 4} label={`Leverage ${i.score} of 25`} /></div>
                          <span className={cn(mono, 'text-[10.5px]', faint)}>{i.score}/25</span>
                        </div>
                      )}
                      {i.detail && (
                        <div className="mt-2.5">
                          <Expandable title="Dossier detail" label="Dossier detail" trigger="Dossier detail">
                            <p className={cn(small, muted)}>{i.detail}</p>
                          </Expandable>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-1 border-t border-polis-border pt-2.5">
                    <Tooltip label="Draft a comment on this">
                      <button onClick={() => { setCommenting(commenting === i.id ? null : i.id); setReply(''); }}
                        aria-expanded={commenting === i.id} className={cn(actionBtn, muted)}>
                        <MessageCircle size={15} strokeWidth={1.75} aria-hidden /> Comment
                      </button>
                    </Tooltip>
                    <Tooltip label={isSaved ? 'Remove bookmark' : 'Bookmark — shows under Watching'}>
                      <button onClick={() => toggleBookmark.mutate(i.id)} aria-pressed={isSaved}
                        className={cn(actionBtn, isSaved ? 'text-polis-gold' : muted)}>
                        <Bookmark size={15} strokeWidth={1.75} fill={isSaved ? 'currentColor' : 'none'} aria-hidden />
                        {isSaved ? 'Saved' : 'Save'}
                      </button>
                    </Tooltip>
                    <CopyButton text={shareUrl} value={shareUrl} label="Share"
                      aria-label={`Copy link: ${i.title}`}
                      onCopy={() => setNote('Link copied: ' + i.title)}>
                      Share
                    </CopyButton>
                    <Tooltip label="Log to your local audit trail">
                      <button onClick={() => audit(i)}
                        className={cn(actionBtn, audited.includes(i.id) ? 'text-polis-teal' : muted)}>
                        {audited.includes(i.id)
                          ? <CheckCircle2 size={15} strokeWidth={1.75} aria-hidden />
                          : <ScanSearch size={15} strokeWidth={1.75} aria-hidden />}
                        Audit
                      </button>
                    </Tooltip>
                    <a href={i.href} {...(i.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                      aria-label={i.external ? `Source: ${i.title}` : `Open: ${i.title}`}
                      className={cn(actionBtn, muted)}>
                      {i.external
                        ? <><ExternalLink size={15} strokeWidth={1.75} aria-hidden /> Source</>
                        : <><Video size={15} strokeWidth={1.75} aria-hidden /> Open</>}
                    </a>
                  </div>

                  {commenting === i.id && (
                    <div className="mt-3 flex flex-col gap-2">
                      <Textarea value={reply} rows={3} aria-label={`Comment draft on ${i.title}`}
                        placeholder={`On “${i.title}” — one number, one dated ask…`}
                        onChange={(e: any) => setReply(textOf(e))} />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={cn(small, faint)}>{reply.length} characters · local only, never posted</span>
                        <span className="flex items-center gap-2">
                          <CopyButton text={reply} value={reply} label="Copy comment" aria-label="Copy comment draft"
                            onCopy={async () => {
                              await appendAudit({ at: new Date().toISOString(), kind: 'draft', label: `Feed comment draft: ${i.title}` });
                              setNote('Comment copied + logged locally. Paste it into the official form.');
                            }}>
                            Copy comment
                          </CopyButton>
                          <a href="/playbook" className="text-[12.5px] font-bold text-polis-rose underline-offset-4 hover:underline">
                            Script generator
                          </a>
                        </span>
                      </div>
                    </div>
                  )}
                </SpotlightCard>
              </motion.article>

              {tab === 'for-gwinnett' && idx === 1 && pollOptions.length > 0 && (
                <motion.section
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  aria-label="Leverage poll">
                  <SpotlightCard className="p-4">
                    <p className={eyebrow}><Sparkles size={12} className="mr-1 inline" aria-hidden />Leverage poll</p>
                    <h3 className={cn(h3, 'mt-1')}>Where does the next two minutes of comment buy the most?</h3>
                    <p className={cn(small, muted, 'mb-3 mt-0.5')}>
                      Seed counts are leverage scores (leverage × feasibility, /25), not people. Your vote is stored on this device only.
                    </p>
                    <Poll
                      question="Where does the next two minutes of comment buy the most?"
                      title="Where does the next two minutes of comment buy the most?"
                      options={pollOptions}
                      items={pollOptions}
                      storageKey="polis-poll-leverage"
                      onVote={async (v: unknown) => {
                        const label = typeof v === 'string' ? v : ((v as any)?.label ?? (v as any)?.id ?? 'leverage poll');
                        await appendAudit({ at: new Date().toISOString(), kind: 'poll', label: `Leverage poll vote: ${label}` });
                        setNote('Vote logged locally: ' + label);
                      }}
                    />
                  </SpotlightCard>
                </motion.section>
              )}
            </div>
          );
        })}
        {!shown.length && (
          <SpotlightCard className="p-6 text-center">
            <Trophy size={20} strokeWidth={1.75} className={cn('mx-auto', faint)} aria-hidden />
            <h3 className={cn(h3, 'mt-2')}>Nothing here yet</h3>
            <p className={cn(small, muted, 'mx-auto mt-1 max-w-[36ch]')}>
              {tab === 'watching'
                ? 'Bookmark any card and it lands here, next to live actions.'
                : 'Try another tab — the agora is still assembling.'}
            </p>
            <button onClick={() => pickTab('for-gwinnett')}
              className="mt-3 text-[12.5px] font-bold text-polis-rose underline-offset-4 hover:underline">
              Back to For Gwinnett
            </button>
          </SpotlightCard>
        )}
      </div>
    </div>
  );
}

export default function Feed(props: Props) {
  return (
    <QueryClientProvider client={client}>
      <FeedInner {...props} />
    </QueryClientProvider>
  );
}
