/**
 * /enemies/submit-evidence — submit evidence (citation URL + justification required,
 * validated) and the claim-level audit-thread demo: comments and reactions
 * require citation + justification to carry weight; an uncited denial is
 * shown at near-zero weight with its scoring breakdown printed. Pre-auth:
 * everything is stored locally in this browser only, and labelled so.
 */
import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, MessageSquare, ThumbsDown, ThumbsUp } from 'lucide-react';
import {
  ALL_CASES, body, btn, btnPrimary, card, chip, h2, h3, inputCls, isHttpUrl,
  labelCls, muted, small, titleCase,
} from './shared';

interface Contribution {
  id: string; author: string; stance: 'support' | 'dispute' | 'context';
  text: string; citationUrl?: string; justification: string;
  reputation: number; seed?: boolean; at: string;
}

const SEED: Contribution[] = [
  {
    id: 'seed-1', author: 'Seed example — auditor', stance: 'support', seed: true,
    text: 'Seed example: the cited filing supports the claim as tiered; page and paragraph are pinpointed in the justification.',
    citationUrl: 'https://www.courtlistener.com/', reputation: 72, at: 'seed',
    justification: 'Seed justification, written the way the form demands: the source is a primary court record, the relevant passage is identified precisely, and it says what the claim says it says — no more, no less. That is what full weight looks like.',
  },
  {
    id: 'seed-2', author: 'Seed example — subject’s office', stance: 'dispute', seed: true,
    text: 'Seed example: a cited rebuttal. The office disputes the claim and links its own published response.',
    citationUrl: 'https://www.govinfo.gov/', reputation: 58, at: 'seed',
    justification: 'Seed justification: the rebuttal is on the record and attributable, so it is weighted seriously and the claim is re-tiered as contested until stronger evidence resolves it. Reply is a right, and cited reply has teeth.',
  },
  {
    id: 'seed-3', author: 'Seed example — uncited denial', stance: 'dispute', seed: true,
    text: 'Seed example: “This is all fake, everyone knows it.” No citation, no justification.',
    reputation: 50, at: 'seed', justification: '',
  },
];

/** The published formula (see /enemies/methodology). */
export function contributionWeight(c: Contribution) {
  const citation = c.citationUrl && isHttpUrl(c.citationUrl) ? 1 : 0.02;
  const justification = Math.min(1, c.justification.trim().length / 240);
  const reputationFactor = 0.5 + c.reputation / 100;
  const tierWeight = 0.65; // audit contributions enter at corroborated tier
  const weight = tierWeight * citation * (0.25 + 0.75 * justification) * reputationFactor;
  return { citation, justification, reputationFactor, tierWeight, weight };
}

const LS_KEY = 'polis-enemies-audit-v1';
const LS_REP = 'polis-enemies-reputation-v1';

export default function EnemiesSubmit() {
  /* ---- submit-evidence form ---- */
  const [caseSlug, setCaseSlug] = useState('');
  const [claimText, setClaimText] = useState('');
  const [citationUrl, setCitationUrl] = useState('');
  const [justification, setJustification] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  /* ---- audit thread ---- */
  const [thread, setThread] = useState<Contribution[]>(SEED);
  const [reputation, setReputation] = useState(50);
  const [stance, setStance] = useState<Contribution['stance']>('context');
  const [text, setText] = useState('');
  const [cUrl, setCUrl] = useState('');
  const [cJust, setCJust] = useState('');
  const [threadError, setThreadError] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_KEY) ?? '[]');
      if (Array.isArray(saved) && saved.length) setThread([...SEED, ...saved]);
      const rep = Number(localStorage.getItem(LS_REP));
      if (Number.isFinite(rep) && rep > 0) setReputation(Math.min(100, rep));
    } catch { /* local demo state is best-effort */ }
  }, []);

  const totals = useMemo(() => {
    const t = { support: 0, dispute: 0, context: 0 };
    for (const c of thread) t[c.stance] += contributionWeight(c).weight;
    return t;
  }, [thread]);

  const submitEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: string[] = [];
    if (claimText.trim().length < 20) errs.push('State the claim in at least 20 characters — one claim, precisely worded.');
    if (!isHttpUrl(citationUrl)) errs.push('A citation URL (http/https) is required. Uncited evidence cannot enter a case file.');
    if (justification.trim().length < 80)
      errs.push(`Justification needs at least 80 characters (currently ${justification.trim().length}): what the source shows, where in it, and why it matters.`);
    setErrors(errs);
    setSubmitted(errs.length === 0);
    if (errs.length === 0) {
      try {
        const key = 'polis-enemies-submissions-v1';
        const prev = JSON.parse(localStorage.getItem(key) ?? '[]');
        localStorage.setItem(key, JSON.stringify([...prev, {
          caseSlug: caseSlug || 'new-case', claimText, citationUrl, justification,
          at: new Date().toISOString(),
        }]));
      } catch { /* ignore */ }
    }
  };

  const addContribution = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 10) { setThreadError('Write at least 10 characters.'); return; }
    if (cUrl && !isHttpUrl(cUrl)) { setThreadError('That citation is not a valid http/https URL.'); return; }
    setThreadError('');
    const c: Contribution = {
      id: `local-${Date.now()}`, author: 'You (local, pre-auth)', stance,
      text: text.trim(), citationUrl: cUrl || undefined,
      justification: cJust.trim(), reputation, at: new Date().toISOString(),
    };
    const next = [...thread, c];
    setThread(next);
    // Audited-outcome reputation demo: cited+justified work earns standing.
    const earned = c.citationUrl && c.justification.length >= 80 ? 2 : 0;
    if (earned) {
      const rep = Math.min(100, reputation + earned);
      setReputation(rep);
      try { localStorage.setItem(LS_REP, String(rep)); } catch { /* ignore */ }
    }
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(next.filter((x) => !x.seed)));
    } catch { /* ignore */ }
    setText(''); setCUrl(''); setCJust('');
  };

  const react = (kind: Contribution['stance']) => {
    setStance(kind);
    document.getElementById('audit-text')?.focus();
  };

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section className={card} aria-label="Submit evidence">
        <h2 className={h2}>Submit evidence</h2>
        <p className={`${body} ${muted} mt-1`}>
          One claim at a time, with a citation and a justification. Submissions enter audit —
          they are <strong>not</strong> published on a case file until tiered under the{' '}
          <a className="font-semibold text-polis-rose underline-offset-4 hover:underline" href="/enemies/methodology">methodology</a>,
          and the subject’s right of reply attaches before publication.
        </p>
        <p className={`${small} ${muted} mt-1`}>
          <AlertTriangle size={13} aria-hidden className="mr-1 inline text-polis-gold" />
          Pre-auth demo: this form stores your submission in this browser only. Nothing is sent
          anywhere yet.
        </p>
        <form className="mt-3 flex flex-col gap-3" onSubmit={submitEvidence} noValidate>
          <label className={labelCls}>
            Case file
            <select className={`${inputCls} normal-case tracking-normal`} value={caseSlug}
              onChange={(e) => setCaseSlug(e.target.value)}>
              <option value="">Propose a new case</option>
              {ALL_CASES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
          <label className={labelCls}>
            Claim (one, precisely worded)
            <textarea className={`${inputCls} normal-case tracking-normal`} rows={3} value={claimText}
              onChange={(e) => setClaimText(e.target.value)}
              placeholder="e.g. On [date], [actor] did [specific act], affecting [whom]." />
          </label>
          <label className={labelCls}>
            Citation URL (required)
            <input className={`${inputCls} normal-case tracking-normal`} type="url" inputMode="url"
              value={citationUrl} onChange={(e) => setCitationUrl(e.target.value)}
              placeholder="https://… primary document or reputable reporting" />
          </label>
          <label className={labelCls}>
            Justification (required, ≥80 characters — {justification.trim().length} so far)
            <textarea className={`${inputCls} normal-case tracking-normal`} rows={4} value={justification}
              onChange={(e) => setJustification(e.target.value)}
              placeholder="What does the source show? Where in it (page/paragraph/timestamp)? Why does it bear on the commons? What would change your mind?" />
          </label>
          {errors.length > 0 && (
            <ul className="rounded-xl border border-polis-rose/60 bg-polis-surface p-3" role="alert">
              {errors.map((err) => <li key={err} className={`${small} text-polis-rose`}>{err}</li>)}
            </ul>
          )}
          {submitted && (
            <p className={`${body} text-polis-teal`} role="status">
              <CheckCircle2 size={15} aria-hidden className="mr-1 inline" />
              Recorded locally for audit. When accounts open, this queue becomes the public audit
              thread — cited, justified, and weighted by the published formula.
            </p>
          )}
          <div><button type="submit" className={btnPrimary}>Submit for audit</button></div>
        </form>
      </section>

      <section className={card} id="audit-thread" aria-label="Claim audit thread">
        <h2 className={h2}><MessageSquare size={16} aria-hidden className="mr-1.5 inline text-polis-gold" />Claim audit thread</h2>
        <p className={`${body} ${muted} mt-1`}>
          Demo thread on a seed claim. Comments and reactions require a citation and a
          justification to carry weight; without them they are still shown — at near-zero weight,
          with the arithmetic printed. Your local reputation: <strong className="font-mono">{reputation}</strong>/100
          (starts at 50; cited, justified contributions earn standing; see methodology).
        </p>
        <p className={`${small} ${muted} mt-2 font-mono`} role="status">
          weighted totals — support {totals.support.toFixed(3)} · dispute {totals.dispute.toFixed(3)} · context {totals.context.toFixed(3)}
        </p>

        <ul className="mt-3 flex flex-col gap-3">
          {thread.map((c) => {
            const w = contributionWeight(c);
            const uncited = !c.citationUrl;
            return (
              <li key={c.id} className={`min-w-0 rounded-xl border p-3 ${uncited ? 'border-dashed border-polis-border opacity-80' : 'border-polis-border'} bg-polis-surface`}>
                <p className="flex flex-wrap items-center gap-1.5">
                  <strong className="text-[13px]">{c.author}</strong>
                  <span className={chip}>{titleCase(c.stance)}</span>
                  {c.seed && <span className={`${chip} text-polis-gold`}>Seed example</span>}
                  {uncited && <span className={`${chip} text-polis-rose`}>Uncited — near-zero weight</span>}
                  <span className={`${small} ${muted} font-mono`}>rep {c.reputation}</span>
                </p>
                <p className={`${body} mt-1.5`}>{c.text}</p>
                {c.citationUrl && (
                  <p className={`${small} mt-1`}>
                    Citation:{' '}
                    <a className="break-all font-semibold text-polis-rose underline-offset-4 hover:underline"
                      href={c.citationUrl} target="_blank" rel="noreferrer">{c.citationUrl}</a>
                  </p>
                )}
                {c.justification && <p className={`${small} ${muted} mt-1`}>{c.justification}</p>}
                <p className={`${small} ${muted} mt-2 border-t border-polis-border/60 pt-1.5 font-mono`}>
                  weight {w.weight.toFixed(3)} = tier {w.tierWeight.toFixed(2)} × citation {w.citation.toFixed(2)}
                  {' '}× justification {(0.25 + 0.75 * w.justification).toFixed(3)}
                  {' '}× reputation {w.reputationFactor.toFixed(2)}
                </p>
              </li>
            );
          })}
        </ul>

        <form className="mt-4 flex flex-col gap-3 border-t border-polis-border pt-4" onSubmit={addContribution} noValidate>
          <h3 className={h3}>Add to the audit</h3>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Reaction stance">
            <button type="button" className={stance === 'support' ? btnPrimary : btn} onClick={() => react('support')} aria-pressed={stance === 'support'}>
              <ThumbsUp size={14} aria-hidden /> Support claim
            </button>
            <button type="button" className={stance === 'dispute' ? btnPrimary : btn} onClick={() => react('dispute')} aria-pressed={stance === 'dispute'}>
              <ThumbsDown size={14} aria-hidden /> Dispute claim
            </button>
            <button type="button" className={stance === 'context' ? btnPrimary : btn} onClick={() => react('context')} aria-pressed={stance === 'context'}>
              Add context
            </button>
          </div>
          <label className={labelCls}>
            Comment
            <textarea id="audit-text" className={`${inputCls} normal-case tracking-normal`} rows={3}
              value={text} onChange={(e) => setText(e.target.value)}
              placeholder="What should the record show?" />
          </label>
          <label className={labelCls}>
            Citation URL (required for weight)
            <input className={`${inputCls} normal-case tracking-normal`} type="url" inputMode="url"
              value={cUrl} onChange={(e) => setCUrl(e.target.value)} placeholder="https://…" />
          </label>
          <label className={labelCls}>
            Justification (required for weight — {cJust.trim().length}/240 chars for full factor)
            <textarea className={`${inputCls} normal-case tracking-normal`} rows={3}
              value={cJust} onChange={(e) => setCJust(e.target.value)}
              placeholder="Where in the source, and why it settles (or unsettles) the claim." />
          </label>
          {threadError && <p className={`${small} text-polis-rose`} role="alert">{threadError}</p>}
          <p className={`${small} ${muted}`}>
            Post without a citation if you must — it will appear, labelled uncited, at ~2% weight.
            Appeal: any weighting can be appealed with stronger cited evidence; appeals are answered
            in writing and logged on the file (see methodology).
          </p>
          <div><button type="submit" className={btnPrimary}>Post to audit thread</button></div>
        </form>
      </section>
    </div>
  );
}
