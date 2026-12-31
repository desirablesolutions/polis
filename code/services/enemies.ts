/**
 * POLIS v0.7.0 — "Enemies of the People": reputation scoring + case-file
 * export service. See docs/ENEMIES.md for the full methodology.
 *
 * The score measures the *quality of the paper* behind a claim, never the
 * worth of a person. It exists so a reader can see, in the open, why a
 * conviction outweighs a court filing, which outweighs reporting, which
 * outweighs an unverified allegation (weight zero: carried, labeled, never
 * scored).
 */
import type { EnemyCase, EnemyClaim, EvidenceTier } from '../data/enemies';

/** Base evidentiary weight per tier. Allegation-unverified is always 0. */
export const TIER_WEIGHTS: Record<EvidenceTier, number> = {
  conviction: 1.0,
  'official-record': 0.9,
  'court-filing': 0.75,
  'reputable-reporting': 0.55,
  'allegation-unverified': 0,
};

export function weightFor(tier: EvidenceTier): number {
  return TIER_WEIGHTS[tier];
}

export interface ClaimScoreInput {
  /** A source URL is attached to the claim. */
  hasCitation: boolean;
  /** Evidence tier of the claim. */
  sourceTier: EvidenceTier;
  /** Independently verified against a primary document/docket. */
  verified: boolean;
  /** Length (chars) of the written justification/status label. */
  justificationLength: number;
}

/**
 * Transparent claim score, 0..100:
 *   60 * tier weight
 * + 20 if cited
 * + 15 if verified against a primary source
 * + up to 5 for a substantive justification (>= 280 chars earns all 5,
 *   scaled linearly below that)
 * An allegation-unverified claim is capped at 20 no matter what: labeling
 * an unverified item well does not make it evidence.
 */
export function scoreClaim(input: ClaimScoreInput): number {
  const tierPart = 60 * weightFor(input.sourceTier);
  const citationPart = input.hasCitation ? 20 : 0;
  const verifiedPart = input.verified ? 15 : 0;
  const justificationPart = Math.min(5, Math.max(0, input.justificationLength) / 56);
  const raw = tierPart + citationPart + verifiedPart + justificationPart;
  const capped = input.sourceTier === 'allegation-unverified' ? Math.min(raw, 20) : raw;
  return Math.round(Math.min(100, Math.max(0, capped)) * 10) / 10;
}

/** Score a stored claim: cited iff it has a URL; verified iff tier is
 *  conviction/official-record (primary paper) — reporting and filings are
 *  honest paper, but not primary-source verification of the underlying act. */
export function scoreStoredClaim(claim: EnemyClaim): number {
  return scoreClaim({
    hasCitation: Boolean(claim.sourceUrl),
    sourceTier: claim.tier,
    verified: claim.tier === 'conviction' || claim.tier === 'official-record',
    justificationLength: claim.text.length + claim.status.length,
  });
}

export interface CaseReputation {
  slug: string;
  /** Mean claim score across scored (non-allegation) claims, 0..100. */
  paperStrength: number;
  claimCount: number;
  scoredClaimCount: number;
  allegationCount: number;
  byTier: Record<EvidenceTier, number>;
  graph: EnemyCase['graph'];
}

/** Aggregate reputation-of-the-record for one case. Graph placement stays
 *  editorial-but-documented (docs/ENEMIES.md §6); this function reports the
 *  paper strength behind it rather than recomputing benefit from claims,
 *  because benefit/harm direction is a judgment a formula must not hide. */
export function caseReputation(c: EnemyCase): CaseReputation {
  const byTier: Record<EvidenceTier, number> = {
    conviction: 0,
    'court-filing': 0,
    'official-record': 0,
    'reputable-reporting': 0,
    'allegation-unverified': 0,
  };
  let total = 0;
  let scored = 0;
  for (const claim of c.claims) {
    byTier[claim.tier] += 1;
    if (claim.tier !== 'allegation-unverified') {
      total += scoreStoredClaim(claim);
      scored += 1;
    }
  }
  return {
    slug: c.slug,
    paperStrength: scored ? Math.round((total / scored) * 10) / 10 : 0,
    claimCount: c.claims.length,
    scoredClaimCount: scored,
    allegationCount: byTier['allegation-unverified'],
    byTier,
    graph: c.graph,
  };
}

const FRAME_NOTE =
  'Frame: surgical curing of the body politic, in grace and kindness — a public-record ledger for accountability and repair, not antagonistic pursuit. No doxxing, no threats, no violence. Charges are not findings; appearance in the Epstein files is not a crime. Right of reply and correction are open; exonerations, acquittals, reversals, and dismissals are recorded with equal prominence.';

export function caseFileMarkdown(c: EnemyCase): string {
  const rep = caseReputation(c);
  const lines: string[] = [
    `# Case file: ${c.name}`,
    '',
    `_${FRAME_NOTE}_`,
    '',
    `- Slug: \`${c.slug}\``,
    `- Kind: ${c.kind} · Tier: ${c.tier} · Drama role: ${c.role}`,
    `- Graph: power ${c.graph.power} (−100..100 influence), benefit ${c.graph.benefit} (−100 harm .. 100 benefit, evidence-based), uncertainty ${c.graph.uncertainty} (0..100)`,
    `- Paper strength: ${rep.paperStrength}/100 across ${rep.scoredClaimCount} scored claims (${rep.allegationCount} allegation-unverified, carried unscored)`,
    '',
    '## Summary',
    '',
    c.summary,
    '',
    '## Claims (exact status labels)',
    '',
  ];
  for (const claim of c.claims) {
    lines.push(
      `### ${claim.id} — ${claim.tier} (score ${scoreStoredClaim(claim)}/100)`,
      '',
      claim.text,
      '',
      `- Status: **${claim.status}**`,
      `- Source: [${claim.sourceName}](${claim.sourceUrl}) · ${claim.date}`,
      '',
    );
  }
  lines.push('## Timeline', '');
  for (const t of c.timeline) {
    lines.push(`- **${t.date}** — ${t.event} ([source](${t.sourceUrl}))`);
  }
  if (c.influenceByMunicipality?.length) {
    lines.push('', '## Influence by municipality', '');
    for (const m of c.influenceByMunicipality) {
      lines.push(`- **${m.place}** — reach ${m.reach}/100, dependence ${m.dependence}/100. ${m.note}`);
    }
  }
  lines.push(
    '',
    '## Right of reply',
    '',
    `- Status: ${c.reply.status}`,
    `- ${c.reply.note}`,
    '',
  );
  return lines.join('\n');
}

export function caseFileJSON(c: EnemyCase): string {
  return JSON.stringify(
    {
      frame: FRAME_NOTE,
      reputation: caseReputation(c),
      case: c,
      claimScores: c.claims.map((claim) => ({ id: claim.id, tier: claim.tier, score: scoreStoredClaim(claim) })),
    },
    null,
    2,
  );
}
