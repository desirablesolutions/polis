import { useState } from 'react';
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, CheckCircle2, Landmark, RotateCcw, ScanSearch, Sparkles, Wallet } from 'lucide-react';
import {
  AnimatedCounter, Badge, BarList, Button, Card, CopyButton, Donut, Expandable,
  GradientText, Input, Poll, Progress, PromptComposer, Skeleton, Slider,
  Sparkline, SpotlightCard, Stat, Switch, Timeline, Tooltip, Tracker,
} from '../ui';
import { cn } from '../services/utils';
import { appendAudit, loadAudit, validatedIssues } from '../services/effect-data';
import { body, btn, btnPrimary, chipGold, eyebrow, faint, h2, h3, mono, muted, small } from './tokens';

const POP = 1_018_099;
const textOf = (v: unknown): string =>
  typeof v === 'string' ? v : ((v as any)?.target?.value ?? '');
const qc = new QueryClient();
const rise = (reduce: boolean | null, i = 0) => ({
  initial: reduce ? false : { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.35, delay: Math.min(i, 6) * 0.045, ease: [0.22, 1, 0.36, 1] as const },
});

/* ---------------- Budget simulator: Radix Slider via ui, per-resident math ---------------- */
const ASKS = [
  { id: 'micro', label: 'Duluth microtransit pilot', min: 0, max: 15, step: 0.5, start: 3 },
  { id: 'housing', label: 'Housing <50% AMI + eviction diversion', min: 0, max: 60, step: 1, start: 10 },
  { id: 'library', label: 'Library hours + youth-safe spaces', min: 0, max: 10, step: 0.5, start: 2 },
  { id: 'health', label: 'Healthcare enrollment navigators', min: 0, max: 10, step: 0.5, start: 2 },
] as const;

export function BudgetSimulator() {
  const reduce = useReducedMotion();
  const [vals, setVals] = useState<Record<string, number>>(
    Object.fromEntries(ASKS.map((a) => [a.id, a.start])),
  );
  const [perResidentMode, setPerResidentMode] = useState(true);
  const [note, setNote] = useState('');
  const total = ASKS.reduce((s, a) => s + vals[a.id], 0);
  const perResident = (total * 1e6) / POP;
  const pct = (total / 2650) * 100;
  const summary =
    `POLIS budget audit: four asks at $${total.toFixed(1)}M/yr = $${perResident.toFixed(2)} per resident ` +
    `(${pct.toFixed(2)}% of the $2.65B proposed 2027 budget). ` +
    ASKS.map((a) => `${a.label} $${vals[a.id]}M`).join('; ') +
    `. Context: Sheriff + Police $421.8M; Homelessness Prevention $1.01M. Confirmation 90164 on file.`;

  return (
    <motion.div {...rise(reduce)}>
      <SpotlightCard className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className={eyebrow}><Wallet size={12} className="mr-1 inline" aria-hidden />Interactive · move the money</p>
            <h2 className={cn(h2, 'mt-1')}>Budget simulator</h2>
            <p className={cn(small, muted, 'mt-1 max-w-[58ch]')}>
              What would your four asks cost against a $2.65B budget? Sliders in $M/year.
              Tradeoff math live — this is citizen auditing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn(small, muted)}>Per resident</span>
            <Switch checked={perResidentMode} onChange={setPerResidentMode} label="Show per-resident math" />
            <Tooltip label="Reset to the filed asks">
              <button className={btn} onClick={() => setVals(Object.fromEntries(ASKS.map((a) => [a.id, a.start])))}>
                <RotateCcw size={13} strokeWidth={1.75} aria-hidden /> Reset
              </button>
            </Tooltip>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3.5">
          {ASKS.map((a) => (
            <Slider key={a.id} label={a.label} value={vals[a.id]} min={a.min} max={a.max} step={a.step}
              aria-label={a.label}
              onChange={(v: any) => setVals((s) => ({ ...s, [a.id]: typeof v === 'number' ? v : Number(v?.[0] ?? v) }))}
              format={(v: number) => '$' + v + 'M'} />
          ))}
        </div>

        <div className="mt-5 grid items-center gap-4 sm:grid-cols-[auto_1fr]">
          <Donut value={Math.min(100, pct * 8)} label={'$' + total.toFixed(1) + 'M'} sub={pct.toFixed(2) + '% of budget'} />
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-3">
              <Stat label="Four asks / yr" value={'$' + total.toFixed(1) + 'M'} delta={pct.toFixed(2) + '% of $2.65B'} />
              <div>
                <div className={eyebrow}>Per resident / yr</div>
                <div className="text-[22px] font-bold leading-tight tracking-tight">
                  {perResidentMode
                    ? <>$<AnimatedCounter to={Math.round(perResident * 100)} suffix="¢" /></>
                    : '$' + total.toFixed(1) + 'M'}
                </div>
                <div className={cn(small, muted)}>across {POP.toLocaleString()} residents</div>
              </div>
              <Stat label="Microtransit hours" value={Math.round((vals.micro * 1e6) / 85).toLocaleString()}
                delta="vehicle-hrs @ ~$85/hr est." />
            </div>
            <BarList
              items={[
                ...ASKS.map((a) => ({ name: a.label, value: vals[a.id] })),
                { name: 'Homelessness Prevention (today)', value: 1.01 },
                { name: 'Sheriff + Police (today)', value: 421.8 },
              ]}
              format={(n: number) => '$' + n.toFixed(n < 10 ? 2 : 1) + 'M'} />
            <p className={cn(small, muted)}>
              Context: Sheriff + Police = $421.8M. Homelessness Prevention today = $1.01M (0.04%).
              Your housing slider alone is {(vals.housing / 1.01).toFixed(1)}× that line.
              Microtransit at ${vals.micro}M ≈ {Math.round((vals.micro * 1e6) / 85).toLocaleString()} vehicle-hours
              at ~$85/hr (planning estimate, labeled as such).
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton text={summary} value={summary} label="Copy audit summary" aria-label="Copy audit summary"
                onCopy={async () => {
                  await appendAudit({ at: new Date().toISOString(), kind: 'budget', label: `Budget simulator summary copied ($${total.toFixed(1)}M)` });
                  setNote('Summary copied + logged locally.');
                }}>
                Copy audit summary
              </CopyButton>
              {note && <span role="status" className={cn(small, 'text-polis-teal')}>{note}</span>}
            </div>
          </div>
        </div>
      </SpotlightCard>
    </motion.div>
  );
}

/* ---------------- Page-level Tremor widgets (home + budget) ---------------- */
function HomeWidgetsInner() {
  const reduce = useReducedMotion();
  const { data: issues, isLoading } = useQuery({
    queryKey: ['polis-issues'],
    queryFn: async () => validatedIssues(), // Effect Schema-validated data layer
    staleTime: Infinity,
  });
  if (isLoading || !issues) return <Skeleton h={150} />;
  const sorted = [...issues].sort((a, b) => b.score - a.score);
  return (
    <div className="grid gap-3 md:grid-cols-3" aria-label="Audit widgets">
      <motion.div {...rise(reduce, 0)}>
        <SpotlightCard className="h-full p-4">
          <p className={eyebrow}>Leverage leaders</p>
          <h3 className={cn(h3, 'mb-3 mt-1')}>Top issues by score</h3>
          <BarList items={sorted.slice(0, 5).map((i) => ({ name: i.name, value: i.score, href: '/issues/' + i.slug }))}
            format={(n: number) => n + '/25'} />
        </SpotlightCard>
      </motion.div>
      <motion.div {...rise(reduce, 1)}>
        <SpotlightCard className="h-full p-4">
          <p className={eyebrow}>Budget gravity</p>
          <h3 className={cn(h3, 'mb-2 mt-1')}>Sheriff + Police share</h3>
          <Donut value={(421.8 / 2650) * 100} label="$421.8M" sub="15.9% of $2.65B" />
          <p className={cn(small, muted, 'mt-2 text-center')}>
            vs $25.8M local transit, $1.01M homelessness prevention.{' '}
            <a href="/budget" className="font-bold text-polis-rose underline-offset-4 hover:underline">Audit it</a>
          </p>
        </SpotlightCard>
      </motion.div>
      <motion.div {...rise(reduce, 2)}>
        <SpotlightCard className="h-full p-4">
          <p className={eyebrow}>Leverage curve</p>
          <h3 className={cn(h3, 'mb-2 mt-1')}>All {issues.length} issues, scored</h3>
          <Sparkline data={sorted.map((i) => i.score)} label="Issue leverage scores, highest to lowest" />
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Stat label="Median leverage" value={String(sorted[Math.floor(sorted.length / 2)].score) + '/25'} />
            <Stat label="Top score" value={String(sorted[0].score) + '/25'} delta={sorted[0].name} />
          </div>
          <div className="mt-3">
            <Tracker label="Issue leverage health, best to worst"
              cells={sorted.map((i) => (i.score >= 20 ? 'good' : i.score >= 14 ? 'warn' : 'bad')) as any} />
          </div>
        </SpotlightCard>
      </motion.div>
    </div>
  );
}
export function HomeWidgets() {
  return <QueryClientProvider client={qc}><HomeWidgetsInner /></QueryClientProvider>;
}

export function BudgetAnatomy({ rows }: { rows: [string, number][] }) {
  const reduce = useReducedMotion();
  const total = rows.reduce((s, r) => s + r[1], 0);
  return (
    <motion.div {...rise(reduce)}>
      <SpotlightCard className="p-4 sm:p-5">
        <p className={eyebrow}><Landmark size={12} className="mr-1 inline" aria-hidden />Line-item anatomy</p>
        <h2 className={cn(h2, 'mb-3 mt-1')}>Where the $2.65B actually sits</h2>
        <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto]">
          <BarList items={rows.map(([name, value]) => ({ name, value }))}
            format={(n: number) => '$' + n + 'M'} />
          <div className="flex flex-col items-center gap-2">
            <Donut value={(421.8 / 2650) * 100} label="15.9%" sub="Sheriff + Police" />
            <Sparkline data={rows.map((r) => r[1])} label="Budget line items in listed order" />
            <p className={cn(small, faint, 'text-center')}>listed lines total ${total.toFixed(1)}M</p>
          </div>
        </div>
        <p className={cn(small, muted, 'mt-3')}>
          2027 Proposed Budget Resolution Summary, executed Dec 1, 2026.
          Homelessness Prevention is 0.04% of the budget.
        </p>
      </SpotlightCard>
    </motion.div>
  );
}

/* ---------------- Leverage matrix + poll ---------------- */
function LeverageMatrixInner() {
  const reduce = useReducedMotion();
  const { data: issues, isLoading } = useQuery({
    queryKey: ['polis-issues'],
    queryFn: async () => validatedIssues(),
    staleTime: Infinity,
  });
  const [selSlug, setSelSlug] = useState<string | null>(null);
  const [note, setNote] = useState('');
  if (isLoading || !issues) return <Skeleton h={260} />;
  const sorted = [...issues].sort((a, b) => b.score - a.score);
  const sel = issues.find((i) => i.slug === selSlug) ?? sorted[0];

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3" role="list" aria-label="Leverage matrix">
        {sorted.map((i, idx) => (
          <motion.button key={i.slug} {...rise(reduce, idx)} whileHover={reduce ? undefined : { y: -2 }}
            onClick={() => setSelSlug(i.slug)} aria-pressed={sel.slug === i.slug}
            className={cn(
              'rounded-2xl border bg-polis-surface p-3.5 text-left shadow-[0_10px_30px_rgba(10,2,16,0.14)] transition motion-reduce:transition-none',
              sel.slug === i.slug ? 'border-polis-gold/70' : 'border-polis-border hover:border-polis-rose/50',
            )}>
            <span className="flex items-center justify-between gap-2">
              <Badge tone="gold">{i.score}/25</Badge>
              <span className={cn(small, faint)}>{i.level}</span>
            </span>
            <strong className="mt-2 block text-[13.5px] font-semibold leading-snug">{i.name}</strong>
            <span className="mt-2.5 block"><Progress value={i.score * 4} label={`Leverage ${i.score} of 25`} /></span>
          </motion.button>
        ))}
      </div>

      {sel && (
        <SpotlightCard className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className={eyebrow}>{sel.level} · leverage {sel.score}/25</p>
              <h3 className={cn(h2, 'mt-1')}>{sel.name}</h3>
            </div>
            <span className={chipGold}>{sel.score}/25</span>
          </div>
          <p className={cn(body, muted, 'mt-2')}>{sel.fact}</p>
          <div className="mt-3">
            <Expandable title="Objective · decider · constraint · move" label="Objective, decider, constraint, move"
              trigger="Objective · decider · constraint · move" defaultOpen>
              <dl className={cn(small, 'flex flex-col gap-1.5')}>
                <div><dt className="inline font-bold">Objective: </dt><dd className={cn('inline', muted)}>{sel.objective}</dd></div>
                <div><dt className="inline font-bold">Decider: </dt><dd className={cn('inline', muted)}>{sel.decider}</dd></div>
                <div><dt className="inline font-bold">Constraint: </dt><dd className={cn('inline', muted)}>{sel.preempted}</dd></div>
                <div><dt className="inline font-bold">Move: </dt><dd className={cn('inline', muted)}>{sel.action}</dd></div>
              </dl>
            </Expandable>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <p className={cn(eyebrow, 'mb-2')}>All issues, ranked</p>
              <BarList items={sorted.slice(0, 6).map((i) => ({ name: i.name, value: i.score, href: '/issues/' + i.slug }))}
                format={(n: number) => n + '/25'} />
            </div>
            <div>
              <p className={cn(eyebrow, 'mb-1')}><Sparkles size={12} className="mr-1 inline" aria-hidden />Leverage poll</p>
              <p className={cn(small, muted, 'mb-2')}>
                Seed counts are leverage scores, not people. Your vote stays on this device.
              </p>
              <Poll
                question="Which issue gets your next two minutes?"
                title="Which issue gets your next two minutes?"
                options={sorted.slice(0, 4).map((i) => ({ id: i.slug, label: i.name, votes: i.score }))}
                items={sorted.slice(0, 4).map((i) => ({ id: i.slug, label: i.name, votes: i.score }))}
                storageKey="polis-poll-issues"
                onVote={async (v: unknown) => {
                  const label = typeof v === 'string' ? v : ((v as any)?.label ?? (v as any)?.id ?? 'issue poll');
                  await appendAudit({ at: new Date().toISOString(), kind: 'poll', label: `Issue leverage vote: ${label}` });
                  setNote('Vote logged locally: ' + label);
                }}
              />
              {note && <p role="status" className={cn(small, 'mt-2 text-polis-teal')}>{note}</p>}
            </div>
          </div>
          <a href={'/issues/' + sel.slug} className={cn(btnPrimary, 'mt-4')}>
            Open dossier <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden />
          </a>
        </SpotlightCard>
      )}
    </div>
  );
}
export function LeverageMatrix() {
  return <QueryClientProvider client={qc}><LeverageMatrixInner /></QueryClientProvider>;
}

/* ---------------- Script generator: PromptComposer + CopyButton ---------------- */
function ScriptGeneratorInner() {
  const reduce = useReducedMotion();
  const { data: issues, isLoading } = useQuery({
    queryKey: ['polis-issues'],
    queryFn: async () => validatedIssues(),
    staleTime: Infinity,
  });
  const [slug, setSlug] = useState<string | null>(null);
  const [name, setName] = useState('Arepo');
  const [edited, setEdited] = useState<string | null>(null);
  const [note, setNote] = useState('');
  if (isLoading || !issues) return <Skeleton h={240} />;
  const i = issues.find((x) => x.slug === slug) ?? issues[0];
  const generated =
    `Chair Hendrickson and Commissioners — my name is ${name}, Duluth, District 1. ` +
    `On ${i.name.toLowerCase()}: ${i.fact} My ask: ${i.action} ` +
    `Please direct staff to report back with cost, owner, and date — and publish it on a quarterly dashboard. ` +
    `I will be auditing the follow-through. Thank you.`;
  const script = edited ?? generated;
  const seconds = Math.round(script.split(/\s+/).filter(Boolean).length / 2.4);

  return (
    <motion.div {...rise(reduce)}>
      <SpotlightCard className="p-4 sm:p-5">
        <p className={eyebrow}>Comment-script generator</p>
        <h2 className={cn(h2, 'mt-1')}>Two minutes, <GradientText>ready.</GradientText></h2>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Issue">
          {issues.map((x) => (
            <button key={x.slug} aria-pressed={i.slug === x.slug}
              onClick={() => { setSlug(x.slug); setEdited(null); }}
              className={cn(
                'rounded-full border px-2.5 py-1 text-[11.5px] font-semibold transition motion-reduce:transition-none',
                i.slug === x.slug
                  ? 'border-transparent bg-[linear-gradient(120deg,var(--polis-plum),#c94f83)] text-white'
                  : 'border-polis-border bg-polis-surface text-polis-muted hover:border-polis-rose/60 hover:text-polis-text',
              )}>
              {x.name} <span className={mono}>{x.score}</span>
            </button>
          ))}
        </div>
        <label className={cn(small, muted, 'mt-3 block')}>
          Your name
          <Input type="text" aria-label="Your name" value={name}
            onChange={(e: any) => { setName(textOf(e)); setEdited(null); }} className="mt-1" />
        </label>
        <div className="mt-3 border-l-2 border-polis-gold pl-3.5">
          <PromptComposer
            value={script}
            onChange={(v: unknown) => setEdited(textOf(v))}
            onSubmit={async (v: unknown) => {
              const text = textOf(v) || script;
              try {
                await navigator.clipboard.writeText(text);
                await appendAudit({ at: new Date().toISOString(), kind: 'script', label: 'Generated comment script: ' + i.name });
                setNote('Copied + logged locally.');
              } catch { setNote('Copy blocked by the browser — select the script and copy manually.'); }
            }}
            placeholder="Your two-minute comment…"
            label="Edit your comment script"
            submitLabel="Copy script"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className={cn(small, faint)}>
            ~{seconds} seconds spoken · {script.length} characters · generated from sourced issue data; edit in your voice before filing.
          </p>
          <span className="flex items-center gap-2">
            {edited !== null && (
              <button className={btn} onClick={() => setEdited(null)}>
                <RotateCcw size={13} strokeWidth={1.75} aria-hidden /> Regenerate
              </button>
            )}
            <CopyButton text={script} value={script} label="Copy script" aria-label="Copy script"
              onCopy={async () => {
                await appendAudit({ at: new Date().toISOString(), kind: 'script', label: 'Generated comment script: ' + i.name });
                setNote('Copied + logged locally.');
              }}>
              Copy script
            </CopyButton>
          </span>
        </div>
        {note && <p role="status" className={cn(small, 'mt-2 text-polis-teal')}>{note}</p>}
      </SpotlightCard>
    </motion.div>
  );
}
export function ScriptGenerator() {
  return <QueryClientProvider client={qc}><ScriptGeneratorInner /></QueryClientProvider>;
}

/* ---------------- Audit trail: Timeline + Query + Effect append ---------------- */
function AuditTrailInner() {
  const reduce = useReducedMotion();
  const queryClient = useQueryClient();
  const { data: items, isLoading } = useQuery({
    queryKey: ['polis-audit'],
    queryFn: async () => loadAudit(),
    initialData: undefined,
    staleTime: 0,
  });
  const logCheck = useMutation({
    mutationFn: () => appendAudit({ at: new Date().toISOString(), kind: 'check', label: 'Checked POLIS audit desk' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['polis-audit'] }),
  });
  const entries = items ?? [];
  const kindCell = (k: string) =>
    (k === 'comment' ? 'good' : k === 'check' ? 'idle' : k === 'poll' ? 'warn' : 'good') as 'good' | 'warn' | 'bad' | 'idle';

  return (
    <motion.div {...rise(reduce)}>
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className={eyebrow}><ScanSearch size={12} className="mr-1 inline" aria-hidden />Citizen audit trail · local</p>
            <h2 className={cn(h2, 'mt-1')}>Receipts</h2>
            <p className={cn(small, muted, 'mt-1')}>
              Stored only on this device (Effect program with retry).{' '}
              <span className={mono}><AnimatedCounter to={90164} /></span> was the first confirmation —
              budget comment submitted Dec 29, 2026, adoption Jan 5, 2027.
            </p>
          </div>
          <Badge tone="teal"><CheckCircle2 size={11} aria-hidden /> confirmation 90164</Badge>
        </div>
        <div className="mt-3">
          <Tracker label="Audit trail entry kinds, oldest to newest" cells={entries.map((a) => kindCell(a.kind))} />
        </div>
        <div className="mt-3">
          {isLoading
            ? <Skeleton h={120} />
            : <Timeline items={entries.map((a) => ({
                when: new Date(a.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
                title: a.label,
                body: (a.ref ? a.ref + ' · ' : '') + a.kind,
              }))} />}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={() => logCheck.mutate()} disabled={logCheck.isPending}>
            {logCheck.isPending ? 'Logging…' : 'Log a check-in'}
          </Button>
          <CopyButton
            text={entries.map((a) => `${a.at} · ${a.kind} · ${a.label}${a.ref ? ' · ' + a.ref : ''}`).join('\n')}
            value={entries.map((a) => `${a.at} · ${a.kind} · ${a.label}${a.ref ? ' · ' + a.ref : ''}`).join('\n')}
            label="Copy trail" aria-label="Copy audit trail">
            Copy trail
          </CopyButton>
          <span className={cn(small, faint)}>{entries.length} entries · never leaves this device</span>
        </div>
      </Card>
    </motion.div>
  );
}
export function AuditTrail() {
  return <QueryClientProvider client={qc}><AuditTrailInner /></QueryClientProvider>;
}
