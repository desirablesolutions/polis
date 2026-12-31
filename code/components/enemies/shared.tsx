/**
 * Enemies of the People (POLIS v0.7.0, Lane 2 UI) — shared normalizers,
 * badges, sub-navigation and export helpers.
 *
 * Data contract (parallel lane):
 *   ../../data/enemies      ENEMY_CASES, getEnemyCase(slug),
 *                           IMPEACHMENT_STEPS, LEGAL_ANALYSIS,
 *                           types EvidenceTier / DramaRole / EnemyCase
 *   ../../services/enemies  scoreClaim / weightFor /
 *                           caseFileMarkdown / caseFileJSON
 *
 * Every contract value is normalized defensively: unknown tier/role strings
 * render title-cased rather than crashing, graph coordinates are rescaled
 * from 0–1 / 0–10 / 0–100 / −1…1 into −1…1, and service calls are wrapped
 * so a differing signature falls back to a local, transparent computation.
 * Allegation is never printed as guilt; every claim keeps its tier + status.
 */
import {
  BookOpen, FilePlus2, Gavel, Landmark, Network, Scale, ScrollText,
} from 'lucide-react';
import { ENEMY_CASES, getEnemyCase } from '../../data/enemies';
import type { DramaRole, EnemyCase, EvidenceTier } from '../../data/enemies';
import * as enemiesService from '../../services/enemies';
import { LincolnIcon } from './LincolnIcon';

export type { DramaRole, EnemyCase, EvidenceTier };
export { ENEMY_CASES, getEnemyCase };

/* ---------- tokens (match src/components/tokens.ts + bevel utilities) --- */
export const card =
  'bevel-card min-w-0 rounded-2xl border border-polis-border bg-polis-surface p-4';
export const chip =
  'bevel-chip inline-flex items-center gap-1.5 rounded-full border border-polis-border bg-polis-surface px-2.5 py-1 text-[11.5px] font-semibold leading-[1.4]';
export const btn =
  'bevel-btn inline-flex items-center gap-1.5 rounded-full border border-polis-border bg-polis-surface px-3 py-1.5 text-[12.5px] font-semibold transition hover:border-polis-rose/60 motion-reduce:transition-none';
export const btnPrimary =
  'bevel-btn inline-flex items-center gap-1.5 rounded-full border border-polis-gold px-3.5 py-1.5 text-[12.5px] font-bold text-polis-gold transition hover:brightness-110 motion-reduce:transition-none';
export const eyebrow =
  'text-[10px] font-bold uppercase tracking-[0.18em] text-polis-gold';
export const h2 = 'text-[17px] font-semibold leading-tight tracking-[-0.01em]';
export const h3 = 'text-[14.5px] font-semibold leading-snug';
export const muted = 'text-polis-muted';
export const body = 'text-[13px] leading-[1.55]';
export const small = 'text-[12px] leading-[1.5]';
export const inputCls =
  'bevel-input min-w-0 w-full rounded-xl border border-polis-border bg-polis-surface px-3 py-2 text-[13px] font-medium text-[color:var(--polis-text)]';
export const labelCls =
  'flex flex-col gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-polis-gold';

/* ---------- generic helpers --------------------------------------------- */
export const titleCase = (k: unknown): string =>
  String(k ?? '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim() || '—';

export const isHttpUrl = (v: unknown): v is string => {
  try {
    const u = new URL(String(v));
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

/** Rescale a graph coordinate of unknown range into −1…1. */
export function normCoord(v: unknown, signed = true): number {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return 0;
  let x = n;
  if (Math.abs(x) > 10) x = x / 100; // 0–100 or −100…100
  else if (Math.abs(x) > 1) x = x / 10; // 0–10 or −10…10
  if (!signed && x >= 0 && x <= 1 && n > 1) x = x; // already scaled
  return Math.max(-1, Math.min(1, x));
}
/** 0…1 reach/dependence, whatever the source scale. */
export function norm01(v: unknown): number {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return 0;
  let x = n;
  if (x > 10) x = x / 100;
  else if (x > 1) x = x / 10;
  return Math.max(0, Math.min(1, x));
}

export interface NormClaim {
  id: string; text: string; tier: string; status: string;
  sourceUrl?: string; sourceName?: string; date?: string;
}
export interface NormCase {
  slug: string; name: string; kind: string;
  /** Case prominence in the data lane: 'primary' | 'lesser' (not evidence). */
  tier: string;
  /** Strongest evidence tier among the case's claims. */
  strongestTier: string;
  role: string;
  summary: string; claims: NormClaim[];
  timeline: { date: string; event: string; sourceUrl?: string }[];
  reply: { status: string; note: string };
  graph: { power: number; benefit: number; uncertainty: number };
  influence: { municipality: string; reach: number; dependence: number; note?: string }[];
  raw: any;
}


const TIER_RANK: Record<string, number> = {
  conviction: 5, 'official-record': 4, 'court-filing': 3, 'reputable-reporting': 2,
};
function strongestTierOf(claims: NormClaim[]): string {
  return [...claims].sort((a, b) => (TIER_RANK[b.tier] ?? 1) - (TIER_RANK[a.tier] ?? 1))[0]?.tier
    ?? 'allegation-unverified';
}

export function normalizeCase(c: any, i = 0): NormCase {
  const claims: NormClaim[] = (Array.isArray(c?.claims) ? c.claims : []).map(
    (cl: any, j: number) => ({
      id: String(cl?.id ?? `${c?.slug ?? 'case'}-claim-${j + 1}`),
      text: String(cl?.text ?? cl?.claim ?? cl?.title ?? ''),
      tier: String(cl?.tier ?? 'allegation-unverified'),
      status: String(cl?.status ?? 'open'),
      sourceUrl: isHttpUrl(cl?.sourceUrl ?? cl?.url) ? (cl.sourceUrl ?? cl.url) : undefined,
      sourceName: cl?.sourceName ?? cl?.source ?? undefined,
      date: cl?.date ?? undefined,
    }),
  );
  const inf = c?.influenceByMunicipality;
  const influence: NormCase['influence'] = Array.isArray(inf)
    ? inf.map((r: any) => ({
        municipality: String(r?.place ?? r?.municipality ?? r?.name ?? r?.locale ?? 'Unknown'),
        reach: norm01(r?.reach),
        dependence: norm01(r?.dependence),
        note: r?.note ?? undefined,
      }))
    : inf && typeof inf === 'object'
      ? Object.entries(inf).map(([municipality, r]: [string, any]) => ({
          municipality,
          reach: norm01(r?.reach),
          dependence: norm01(r?.dependence),
          note: r?.note ?? undefined,
        }))
      : [];
  return {
    slug: String(c?.slug ?? `case-${i + 1}`),
    name: String(c?.name ?? 'Unnamed case'),
    kind: String(c?.kind ?? 'person'),
    tier: String(c?.tier ?? 'lesser'),
    strongestTier: strongestTierOf(claims),
    role: String(c?.role ?? 'antagonist'),
    summary: String(c?.summary ?? ''),
    claims,
    timeline: (Array.isArray(c?.timeline) ? c.timeline : []).map((t: any) => ({
      date: String(t?.date ?? ''),
      event: String(t?.event ?? t?.text ?? ''),
      sourceUrl: isHttpUrl(t?.sourceUrl ?? t?.url) ? (t.sourceUrl ?? t.url) : undefined,
    })),
    reply: {
      status: String(c?.reply?.status ?? 'invited'),
      note: String(c?.reply?.note ?? ''),
    },
    graph: {
      power: normCoord(c?.graph?.power ?? c?.graph?.influence ?? 0),
      benefit: normCoord(c?.graph?.benefit ?? c?.graph?.publicBenefit ?? 0),
      uncertainty: (() => { const u = Number(c?.graph?.uncertainty ?? 35); return Number.isFinite(u) ? Math.max(0, Math.min(1, u > 1 ? u / 100 : u)) : 0.35; })(),
    },
    influence,
    raw: c,
  };
}

export const ALL_CASES: NormCase[] = (Array.isArray(ENEMY_CASES) ? ENEMY_CASES : []).map(
  (c: any, i: number) => normalizeCase(c, i),
);

export function findCase(slug?: string | null): NormCase | undefined {
  if (!slug) return undefined;
  try {
    const hit = (getEnemyCase as any)?.(slug);
    if (hit) return normalizeCase(hit);
  } catch { /* fall through to local scan */ }
  return ALL_CASES.find((c) => c.slug === slug);
}

/* ---------- evidence tiers ---------------------------------------------- */
export interface TierMeta { key: string; label: string; blurb: string; weight: number; cls: string }
const TIER_DEFS: [RegExp, Omit<TierMeta, 'key'>][] = [
  [/^conviction$/i, {
    label: 'Conviction', weight: 1,
    blurb: 'A court convicted (or an equivalent adjudicated finding). Appeal status is printed in the claim status.',
    cls: 'border-polis-teal text-polis-teal',
  }],
  [/^official-record$/i, {
    label: 'Official record', weight: 0.9,
    blurb: 'Primary paper: court and Senate records, audits, transcripts, the subject’s own published words.',
    cls: 'border-polis-gold text-polis-gold',
  }],
  [/^court-filing$/i, {
    label: 'Court filing', weight: 0.75,
    blurb: 'A charge, complaint, or filing before a court. A filing is an allegation with a docket number — not a finding.',
    cls: 'border-polis-rose text-polis-rose',
  }],
  [/^reputable-reporting$/i, {
    label: 'Reputable reporting', weight: 0.55,
    blurb: 'Reporting by reputable outlets, attributed and dated. Weaker than primary paper; stronger than assertion.',
    cls: 'border-polis-border text-[color:var(--polis-text)]',
  }],
  [/^allegation-unverified$/i, {
    label: 'Allegation — unverified', weight: 0,
    blurb: 'Carried only to be labelled. Weight zero: never scored, never a headline, excluded from placement.',
    cls: 'border-dashed border-polis-border text-polis-muted',
  }],
  [/adjudicat|verdict|judgment/i, {
    label: 'Adjudicated', weight: 1, blurb: 'Decided by a court or tribunal; appeal status cited.',
    cls: 'border-polis-teal text-polis-teal',
  }],
  [/contest|disput/i, {
    label: 'Contested', weight: 0.3, blurb: 'Actively disputed; both sides printed side by side.',
    cls: 'border-polis-border text-polis-muted',
  }],
];
export function tierMeta(tier: unknown): TierMeta {
  const key = String(tier ?? 'unverified');
  const hit = TIER_DEFS.find(([re]) => re.test(key));
  return hit
    ? { key, ...hit[1] }
    : { key, label: titleCase(key), weight: 0.25, blurb: 'Tier as recorded in the case file; see methodology.', cls: 'border-polis-border text-polis-muted' };
}
export const TIER_LEGEND: TierMeta[] = TIER_DEFS.slice(0, 5).map(([, d], i) => ({ key: `tier-${i}`, ...d }));

/* ---------- drama roles (modern sociological typology) ------------------- */
export interface RoleMeta { key: string; label: string; definition: string; color: string }
export const ROLE_META: Record<string, RoleMeta> = {
  antagonist: {
    key: 'antagonist', label: 'Antagonist', color: '#ff7a7a',
    definition: 'An actor whose exercised power systematically blocks collective flourishing — the obstacle the community’s story must overcome, defined by conduct and effect, not by identity.',
  },
  protagonist: {
    key: 'protagonist', label: 'Protagonist', color: '#7fe3c3',
    definition: 'An actor advancing the commons: building, defending, or repairing the conditions under which ordinary people can live well.',
  },
  deuteragonist: {
    key: 'deuteragonist', label: 'Deuteragonist', color: '#ffb37f',
    definition: 'The second force: enabler, financier, platform, or lieutenant whose support makes the antagonist’s (or protagonist’s) action possible at scale.',
  },
  tritagonist: {
    key: 'tritagonist', label: 'Tritagonist', color: '#e8c476',
    definition: 'The third force: legitimizer and normalizer — institutions, commentators, or procedures that make a harmful arrangement look ordinary, legal, or inevitable.',
  },
  chorus: {
    key: 'chorus', label: 'Chorus', color: '#8fb8ff',
    definition: 'The collective voice: publics, media ecosystems, and professional classes whose repeated narration sets what a society treats as normal.',
  },
  messenger: {
    key: 'messenger', label: 'Messenger', color: '#c9a7ff',
    definition: 'The intermediary who carries decisions, money, data, or orders between centers of power and the people who bear their effects.',
  },
  foil: {
    key: 'foil', label: 'Foil', color: '#ffd9de',
    definition: 'A contrast case: an actor whose different choices under similar pressures reveal that the antagonist’s path was a choice, not a necessity.',
  },
};
export const roleMeta = (role: unknown): RoleMeta =>
  ROLE_META[String(role ?? '').toLowerCase()] ?? {
    key: String(role ?? 'unclassified'), label: titleCase(role),
    definition: 'Role as recorded in the case file; see the graph page for the typology.',
    color: '#9aa7cc',
  };

/* ---------- badges -------------------------------------------------------- */
export function TierBadge({ tier }: { tier: unknown }) {
  const m = tierMeta(tier);
  return (
    <span className={`${chip} ${m.cls}`} title={`${m.label} — evidence weight ${m.weight.toFixed(2)}. ${m.blurb}`}>
      {m.label}
    </span>
  );
}
export function RoleBadge({ role }: { role: unknown }) {
  const m = roleMeta(role);
  return (
    <span className={chip} title={m.definition}>
      <span aria-hidden className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: m.color }} />
      {m.label}
    </span>
  );
}
export function ReplyBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  const label = /received|published|responded/.test(s)
    ? 'Reply published'
    : /declin|refus|no.response|none/.test(s)
      ? 'Reply declined / none'
      : /pending|await|invited|requested/.test(s)
        ? 'Reply invited — pending'
        : titleCase(status);
  return <span className={`${chip} text-polis-gold`}>Right of reply: {label}</span>;
}

/* ---------- service wrappers (contract, with transparent fallbacks) ----- */
export function claimWeight(claim: NormClaim): number {
  const svc: any = enemiesService as any;
  try {
    const v = svc.weightFor?.(claim.tier);
    if (typeof v === 'number' && Number.isFinite(v)) return v; // 0 is a real answer
  } catch { /* fall through */ }
  return tierMeta(claim.tier).weight;
}

/** 0–100 claim score from the service lane (scoreStoredClaim), if present. */
export function claimScore(claim: NormClaim): number | undefined {
  const svc: any = enemiesService as any;
  try {
    const v = svc.scoreStoredClaim?.(claim);
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    const s = svc.scoreClaim?.({
      hasCitation: Boolean(claim.sourceUrl),
      sourceTier: claim.tier,
      verified: claim.tier === 'conviction' || claim.tier === 'official-record',
      justificationLength: claim.text.length + claim.status.length,
    });
    if (typeof s === 'number' && Number.isFinite(s)) return s;
  } catch { /* score is decorative; weight carries the meaning */ }
  return undefined;
}

export function localCaseMarkdown(c: NormCase): string {
  const lines = [
    `# Case file: ${c.name}`, '',
    `- Slug: ${c.slug}`, `- Kind: ${titleCase(c.kind)}`,
    `- Case prominence: ${titleCase(c.tier)}`, `- Strongest evidence tier: ${tierMeta(c.strongestTier).label}`, `- Role: ${roleMeta(c.role).label}`,
    `- Right of reply: ${titleCase(c.reply.status)}${c.reply.note ? ` — ${c.reply.note}` : ''}`,
    '', '## Summary', c.summary || '—', '', '## Claims',
    ...c.claims.map((cl) =>
      `- [${tierMeta(cl.tier).label} · ${titleCase(cl.status)} · weight ${claimWeight(cl).toFixed(2)}] ${cl.text}` +
      `${cl.sourceName ? ` (${cl.sourceName})` : ''}${cl.sourceUrl ? ` ${cl.sourceUrl}` : ''}${cl.date ? ` — ${cl.date}` : ''}`),
    '', '## Timeline',
    ...c.timeline.map((t) => `- ${t.date} — ${t.event}${t.sourceUrl ? ` ${t.sourceUrl}` : ''}`),
    '', 'Allegation is never printed as guilt. Exported from POLIS — Enemies of the People.',
  ];
  return lines.join('\n');
}

export function caseExport(c: NormCase, format: 'md' | 'json'): { text: string; mime: string; ext: string } {
  const svc: any = enemiesService as any;
  try {
    if (format === 'md') {
      const v = svc.caseFileMarkdown?.(c.raw ?? c);
      if (typeof v === 'string' && v.trim()) return { text: v, mime: 'text/markdown', ext: 'md' };
    } else {
      const v = svc.caseFileJSON?.(c.raw ?? c);
      if (v != null) {
        const text = typeof v === 'string' ? v : JSON.stringify(v, null, 2);
        if (text.trim()) return { text, mime: 'application/json', ext: 'json' };
      }
    }
  } catch { /* fall back below */ }
  return format === 'md'
    ? { text: localCaseMarkdown(c), mime: 'text/markdown', ext: 'md' }
    : { text: JSON.stringify(c.raw ?? c, null, 2), mime: 'application/json', ext: 'json' };
}

export function downloadText(filename: string, text: string, mime: string) {
  const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }));
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- sub-navigation ------------------------------------------------ */
const LINKS = [
  { href: '/enemies', label: 'Case files', Icon: null },
  { href: '/enemies/graph', label: 'Complex plane', Icon: Network },
  { href: '/enemies/influence', label: 'Influence', Icon: Landmark },
  { href: '/enemies/methodology', label: 'Methodology', Icon: Scale },
  { href: '/enemies/submit-evidence', label: 'Submit evidence', Icon: FilePlus2 },
  { href: '/enemies/theory', label: 'Theory', Icon: BookOpen },
  { href: '/enemies/methodology#due-process', label: 'Due process', Icon: Gavel },
  { href: '/enemies/submit-evidence#audit-thread', label: 'Audit thread', Icon: ScrollText },
];

/** Sub-navigation for Enemies of the People. Icon + label, wraps at 320px. */
export function EnemiesNav({ current }: { current: string }) {
  return (
    <nav aria-label="Enemies of the People sections" className="mt-3 flex flex-wrap gap-1.5 print:hidden">
      {LINKS.map(({ href, label, Icon }) => {
        const active = href === current;
        return (
          <a
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`bevel-btn inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold transition motion-reduce:transition-none ${
              active
                ? 'border-polis-gold text-polis-gold'
                : 'border-polis-border bg-polis-surface text-polis-muted hover:border-polis-rose/60 hover:text-[color:var(--polis-text)]'
            }`}
          >
            {Icon ? <Icon size={14} aria-hidden /> : <LincolnIcon size={14} />}
            {label}
          </a>
        );
      })}
    </nav>
  );
}
