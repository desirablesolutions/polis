/**
 * /enemies/methodology — evidence tiers, inclusion/removal due process,
 * exoneration, reply/correction, and the transparent audit/reputation
 * scoring formula (with a live calculator so anyone can check the math).
 */
import { useMemo, useState } from 'react';
import {
  TIER_LEGEND, body, card, chip, h2, h3, inputCls, labelCls, muted, small,
} from './shared';

const DUE_PROCESS: [string, string][] = [
  ['Inclusion bar', 'A case opens only when at least one claim reaches corroborated-reporting tier or higher, the subject is a public figure or institution exercising public power, and the conduct alleged bears on the commons. Private individuals are not filed.'],
  ['Notice & reply', 'Before publication where feasible, the subject (or their office/counsel) receives the claims and a reasonable window to reply. The reply, refusal, or silence is printed on the file itself.'],
  ['Claim-level tiering', 'Every claim carries its own tier, status, source, and date. A strong claim never launders a weak one; a dismissed or retracted claim is marked so, in place, not silently deleted.'],
  ['Correction', 'Errors are corrected at the same prominence as the original claim, with a dated correction note. Anyone may trigger review with a citation — see the audit thread.'],
  ['Removal', 'A file is removed when its claims collapse below the inclusion bar, when continued publication would endanger a private person, or by court order. Removal leaves a tombstone note stating the reason, so the record of removal is itself public.'],
  ['Exoneration', 'Acquittal, dismissal, restitution, and demonstrated reform are published as prominently as the original filing — same page, same size, linked from every claim they answer. An exonerated file is a success of this system, not an embarrassment to it.'],
  ['Appeal', 'Subjects and submitters may appeal any tiering, scoring, or inclusion decision. Appeals are decided on cited evidence, answered in writing, and logged on the file.'],
];

export default function EnemiesMethodology() {
  const [tierW, setTierW] = useState(0.55);
  const [citation, setCitation] = useState(1);
  const [justChars, setJustChars] = useState(240);
  const [reputation, setReputation] = useState(50);
  const calc = useMemo(() => {
    const justification = Math.min(1, justChars / 240);
    const repFactor = 0.5 + reputation / 100; // 0.5 … 1.5
    const weight = tierW * citation * (0.25 + 0.75 * justification) * repFactor;
    return { justification, repFactor, weight };
  }, [tierW, citation, justChars, reputation]);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section className={card} aria-label="Evidence tiers">
        <h2 className={h2}>Evidence tiers</h2>
        <p className={`${body} ${muted} mt-1`}>
          A claim’s tier is its epistemic rank, and its weight in every graph and score on this
          site. Tiers move both ways as evidence arrives — that movement is the audit trail.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[320px] border-collapse text-left">
            <thead>
              <tr className="border-b border-polis-border text-[10.5px] font-bold uppercase tracking-[0.12em] text-polis-gold">
                <th scope="col" className="py-1.5 pr-3">Tier</th>
                <th scope="col" className="py-1.5 pr-3">Base weight</th>
                <th scope="col" className="py-1.5">Meaning</th>
              </tr>
            </thead>
            <tbody>
              {TIER_LEGEND.map((t) => (
                <tr key={t.key} className="border-b border-polis-border/50 align-top">
                  <td className="py-2 pr-3"><span className={`${chip} ${t.cls}`}>{t.label}</span></td>
                  <td className={`${small} py-2 pr-3 font-mono`}>{t.weight.toFixed(2)}</td>
                  <td className={`${small} ${muted} py-2`}>{t.blurb}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={card} id="due-process" aria-label="Due process">
        <h2 className={h2}>Due process — inclusion, reply, removal, exoneration</h2>
        <dl className="mt-3 flex flex-col gap-3">
          {DUE_PROCESS.map(([term, def]) => (
            <div key={term}>
              <dt className={h3}>{term}</dt>
              <dd className={`${body} ${muted} mt-0.5`}>{def}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={card} aria-label="Audit and reputation scoring formula">
        <h2 className={h2}>Audit &amp; reputation scoring — the whole formula</h2>
        <p className={`${body} ${muted} mt-1`}>
          Two published formulas, no hidden multipliers, no shadow ranking. A stored claim’s
          score (printed on every dossier) measures the quality of its paper; an audit-thread
          contribution’s weight measures the quality of the argument:
        </p>
        <p className="mt-3 overflow-x-auto rounded-xl border border-polis-border bg-polis-surface p-3 font-mono text-[12.5px] leading-relaxed">
          claimScore (0–100) = 60 × tierWeight + 20 if cited + 15 if verified against a
          primary source + min(5, justificationChars / 56)
          <br />&nbsp;&nbsp;— allegation-unverified is capped at 20, however well labelled.
          <br />auditWeight = tierWeight × citation × (0.25 + 0.75 × justification) × reputationFactor
          <br />citation ∈ {'{'}0.02 uncited · 0.5 weak source · 1.0 primary/reputable{'}'}
          <br />justification = min(1, justificationChars / 240)
          <br />reputationFactor = 0.5 + reputation / 100&nbsp;&nbsp;(reputation ∈ 0…100, starts at 50)
        </p>
        <p className={`${body} ${muted} mt-2`}>
          Consequences, by design: an <strong>uncited denial</strong> — however loud, however many
          accounts repeat it — carries about <strong>2% of the weight</strong> of a cited,
          justified contribution, and repetition does not compound it. Reputation itself moves
          only on audited outcomes: +4 when your cited claim is upheld, −6 when it is refuted by
          stronger evidence, +2 for a correction you supply against your own prior claim, clamped
          to 0…100. Disagreement is never penalized; only uncited or refuted assertion is.
        </p>
        <h3 className={`${h3} mt-4`}>Check the math</h3>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <label className={labelCls}>
            Tier weight ({tierW.toFixed(2)})
            <input type="range" min={0} max={1} step={0.05} value={tierW}
              onChange={(e) => setTierW(Number(e.target.value))} className="w-full accent-[var(--polis-gold)]" />
          </label>
          <label className={labelCls}>
            Citation
            <select className={`${inputCls} normal-case tracking-normal`} value={citation}
              onChange={(e) => setCitation(Number(e.target.value))}>
              <option value={1}>Primary / reputable source (1.0)</option>
              <option value={0.5}>Weak source (0.5)</option>
              <option value={0.02}>Uncited (0.02)</option>
            </select>
          </label>
          <label className={labelCls}>
            Justification length ({justChars} chars)
            <input type="range" min={0} max={480} step={10} value={justChars}
              onChange={(e) => setJustChars(Number(e.target.value))} className="w-full accent-[var(--polis-gold)]" />
          </label>
          <label className={labelCls}>
            Contributor reputation ({reputation})
            <input type="range" min={0} max={100} step={1} value={reputation}
              onChange={(e) => setReputation(Number(e.target.value))} className="w-full accent-[var(--polis-gold)]" />
          </label>
        </div>
        <p className={`${body} mt-3`} role="status">
          justification factor <span className="font-mono">{(0.25 + 0.75 * calc.justification).toFixed(3)}</span>
          {' · '}reputation factor <span className="font-mono">{calc.repFactor.toFixed(2)}</span>
          {' · '}<strong>weight <span className="font-mono text-polis-gold">{calc.weight.toFixed(3)}</span></strong>
          {citation < 0.1 && <span className={muted}> — near zero, as designed for uncited assertion.</span>}
          <br />
          <span className={muted}>
            As a stored claim this paper would score{' '}
            <span className="font-mono">{Math.round(Math.min(tierW === 0 ? 20 : 100,
              60 * tierW + (citation > 0.1 ? 20 : 0) + (tierW >= 0.9 ? 15 : 0) +
              Math.min(5, justChars / 56)) * 10) / 10}/100</span>
            {' '}(verified bonus assumed only at conviction / official-record tier).
          </span>
        </p>
        <p className={`${small} ${muted} mt-2`}>
          Try it live in the <a className="font-semibold text-polis-rose underline-offset-4 hover:underline" href="/enemies/submit-evidence#audit-thread">audit thread</a>,
          where every contribution prints its own scoring breakdown.
        </p>
      </section>
    </div>
  );
}
