/**
 * EnemyCase — one dossier: claims table (tier + status + source), timeline,
 * right-of-reply status, client-side case-file export, print styles.
 * The Trump case additionally carries the impeachment-paperwork interactive
 * (who is responsible for which step, thresholds) and neutral legal
 * analysis (capital criteria; crimes-against-humanity elements vs gaps).
 * Legal analysis is a framework for reading evidence — never a verdict.
 */
import { useMemo, useState } from 'react';
import { Download, ExternalLink, Gavel, Printer, Scale } from 'lucide-react';
import { IMPEACHMENT_STEPS, LEGAL_ANALYSIS } from '../../data/enemies';
import {
  ALL_CASES, ReplyBadge, RoleBadge, TierBadge, body, btn, btnPrimary, card,
  caseExport, chip, claimScore, claimWeight, downloadText, findCase, h2, h3, inputCls,
  isHttpUrl, labelCls, muted, small, tierMeta, titleCase,
} from './shared';
import { LincolnIcon } from './LincolnIcon';

/* ---------- impeachment steps: contract + constitutional fallback -------- */
interface Step { title: string; actor: string; body?: string; threshold: string; detail: string; sourceUrl?: string }
const FALLBACK_STEPS: Step[] = [
  { title: 'Investigation / inquiry', actor: 'House committees', threshold: 'No constitutional threshold; committee authorization', detail: 'Committees gather documents and testimony. The subject’s counsel may participate as House rules allow.' },
  { title: 'Articles of impeachment drafted', actor: 'House Judiciary Committee', threshold: 'Majority of the committee', detail: 'Each article states a specific charge (“high crimes and misdemeanors” is the constitutional standard; its scope is set by House precedent, not a criminal code).' },
  { title: 'House adopts articles', actor: 'Full House of Representatives', threshold: 'Simple majority of those present and voting (218 if all 435 vote)', detail: 'Adoption impeaches — it is an accusation, analogous to an indictment, not a removal.' },
  { title: 'Articles presented; managers appointed', actor: 'House managers', threshold: 'House resolution', detail: 'Managers act as prosecutors before the Senate and present the case.' },
  { title: 'Senate trial', actor: 'Senate as court of impeachment', threshold: 'Chief Justice presides when the President is tried (Art. I §3)', detail: 'Senators sit as jurors under oath. The subject has counsel, may call witnesses as the Senate permits, and is presumed entitled to a fair hearing.' },
  { title: 'Conviction and removal', actor: 'Senate', threshold: 'Two-thirds of senators present (67 if all 100 vote)', detail: 'Conviction removes the officer automatically. No further vote is needed for removal itself.' },
  { title: 'Disqualification from future office', actor: 'Senate', threshold: 'Simple majority, by Senate precedent (separate vote)', detail: 'Optional second judgment barring the person from future federal office of honour, trust, or profit.' },
  { title: 'Succession', actor: 'Vice President', threshold: '25th Amendment §1 — automatic', detail: 'On removal, the Vice President becomes President. Criminal liability, if any, is a separate question for ordinary courts; the pardon power does not reach impeachment (Art. II §2).' },
];
function normSteps(): Step[] {
  const raw: any = IMPEACHMENT_STEPS as any;
  if (!Array.isArray(raw) || raw.length === 0) return FALLBACK_STEPS;
  return raw.map((s: any, i: number) => ({
    title: String(s?.step ?? s?.title ?? s?.name ?? FALLBACK_STEPS[i]?.title ?? `Step ${i + 1}`),
    actor: String(s?.responsibleRole ?? s?.actor ?? s?.responsible ?? s?.owner ?? FALLBACK_STEPS[i]?.actor ?? '—'),
    body: s?.body ?? undefined,
    threshold: String(s?.threshold ?? s?.vote ?? s?.requirement ?? FALLBACK_STEPS[i]?.threshold ?? '—'),
    detail: String(s?.description ?? s?.detail ?? s?.note ?? FALLBACK_STEPS[i]?.detail ?? ''),
    sourceUrl: isHttpUrl(s?.sourceUrl) ? s.sourceUrl : undefined,
  }));
}

const ROLES = [
  { key: 'speaker', label: 'Speaker of the House', hint: 'Schedules floor action' },
  { key: 'judiciary', label: 'Judiciary Committee chair', hint: 'Drafts articles' },
  { key: 'managers', label: 'Lead House manager', hint: 'Presents the case' },
  { key: 'chiefJustice', label: 'Chief Justice', hint: 'Presides at trial' },
  { key: 'senateLeader', label: 'Senate majority leader', hint: 'Sets trial procedure' },
  { key: 'vp', label: 'Vice President', hint: 'Succeeds on removal' },
  { key: 'subjectCounsel', label: 'Subject’s counsel', hint: 'Defence / reply' },
] as const;

function ImpeachmentTool() {
  const steps = useMemo(normSteps, []);
  const [people, setPeople] = useState<Record<string, string>>({});
  const [assigned, setAssigned] = useState<Record<number, string>>({});
  const names = ALL_CASES.map((c) => c.name);
  const who = (i: number, actor: string) => {
    if (assigned[i]) return assigned[i];
    const a = actor.toLowerCase();
    if (/speaker/.test(a)) return people.speaker || actor;
    if (/judiciar/.test(a)) return people.judiciary || actor;
    if (/manager/.test(a)) return people.managers || actor;
    if (/chief justice/.test(a)) return people.chiefJustice || actor;
    if (/vice president|succession/.test(a)) return people.vp || actor;
    if (/senate|senator/.test(a)) return people.senateLeader || actor;
    if (/house|member/.test(a)) return people.speaker || actor;
    return actor;
  };
  return (
    <section className={`${card} print:break-inside-avoid`} aria-label="Impeachment paperwork interactive">
      <h2 className={h2}><Gavel size={16} aria-hidden className="mr-1.5 inline text-polis-gold" />Impeachment paperwork — who does what</h2>
      <p className={`${body} ${muted} mt-1`}>
        Name the officeholders (type, or pick from case files) and the responsibility ledger
        below fills in. This is civics, not a prediction: thresholds are constitutional,
        outcomes belong to the members who vote.
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {ROLES.map((r) => (
          <label key={r.key} className={labelCls}>
            {r.label}
            <input className={`${inputCls} normal-case tracking-normal`} list="enemies-people"
              placeholder={r.hint} value={people[r.key] ?? ''}
              onChange={(e) => setPeople((p) => ({ ...p, [r.key]: e.target.value }))} />
          </label>
        ))}
        <datalist id="enemies-people">{names.map((n) => <option key={n} value={n} />)}</datalist>
      </div>
      <ol className="mt-4 flex flex-col gap-0">
        {steps.map((s, i) => (
          <li key={i} className="relative border-l-2 border-polis-border pb-4 pl-5 last:pb-0">
            <span aria-hidden className="absolute -left-[9px] top-0 flex h-4 w-4 items-center justify-center rounded-full border border-polis-gold bg-polis-surface font-mono text-[9px] font-bold text-polis-gold">{i + 1}</span>
            <h3 className={h3}>{s.title}</h3>
            <p className={`${small} ${muted}`}>
              <strong className="text-[color:var(--polis-text)]">Responsible:</strong> {who(i, s.actor)}
              {' · '}<strong className="text-[color:var(--polis-text)]">Threshold:</strong> {s.threshold}
            </p>
            {s.body && <p className={`${small} ${muted}`}>Body: {s.body}</p>}
            {s.detail && <p className={`${small} ${muted} mt-0.5`}>{s.detail}</p>}
            {s.sourceUrl && (
              <p className={`${small} mt-0.5`}>
                <a className="font-semibold text-polis-rose underline-offset-4 hover:underline"
                  href={s.sourceUrl} target="_blank" rel="noreferrer">Source for this step</a>
              </p>
            )}
            <label className={`${small} ${muted} mt-1 flex max-w-xs flex-col gap-0.5 print:hidden`}>
              Override responsible person
              <input className={`${inputCls} py-1`} list="enemies-people" placeholder={s.actor}
                value={assigned[i] ?? ''}
                onChange={(e) => setAssigned((a) => ({ ...a, [i]: e.target.value }))} />
            </label>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- legal analysis: contract sections + neutral fallback -------- */
interface LegalSection { title: string; intro?: string; rows: { a: string; b: string }[]; sourceUrl?: string; sourceName?: string }
const FALLBACK_LEGAL: LegalSection[] = [
  {
    title: 'Capital criteria — the neutral framework',
    intro: 'Listed so readers can measure claims against the law as it is, not as anyone wishes it to be. No application to any person is made here.',
    rows: [
      { a: 'Statutory basis', b: 'Death may be imposed only where a legislature has authorized it for the offence and at least one statutory aggravating factor is found (federal: 18 U.S.C. §§ 3591–3598).' },
      { a: 'Jury findings', b: 'Aggravating factors that make a defendant death-eligible must be found by a jury beyond a reasonable doubt (Ring v. Arizona).' },
      { a: 'Individualized sentencing', b: 'Mandatory death sentences are unconstitutional; mitigation must be considered (Woodson v. North Carolina; Lockett v. Ohio).' },
      { a: 'Categorical bars', b: 'No execution for offences committed under 18 (Roper v. Simmons) or of persons with intellectual disability (Atkins v. Virginia).' },
      { a: 'Proportionality', b: 'The Eighth Amendment bars death for offences against individuals where the victim did not die (Kennedy v. Louisiana), treason/espionage expressly left open.' },
      { a: 'Impeachment ≠ criminal case', b: 'Removal requires no criminal conviction, and conviction in impeachment bars no later criminal trial (Art. I §3). The pardon power cannot reach impeachment (Art. II §2).' },
    ],
  },
  {
    title: 'Crimes against humanity — elements vs gaps',
    intro: 'The Rome Statute (Art. 7) definition, element by element, with what a prosecutor would still have to prove. The United States is not a party to the ICC and has no general federal crimes-against-humanity statute — both are structural gaps, printed plainly.',
    rows: [
      { a: 'Element: enumerated act', b: 'Murder, extermination, deportation, imprisonment, torture, persecution, enforced disappearance, apartheid, or other inhumane acts. Gap: each act must be proved individually, with intent.' },
      { a: 'Element: widespread or systematic attack', b: 'A course of conduct involving multiple acts against a civilian population. Gap: scale/pattern evidence, not isolated incidents.' },
      { a: 'Element: state or organizational policy', b: 'The attack must be pursuant to or in furtherance of a policy. Gap: documentary or inferential proof of policy, the element most often contested.' },
      { a: 'Element: knowledge', b: 'The accused must know the conduct is part of the attack. Gap: contemporaneous records, briefings, warnings received.' },
      { a: 'Jurisdiction gap', b: 'ICC jurisdiction generally needs territory/nationality of a party state or a Security Council referral. US domestic courts lack a general CAH charge; related conduct is charged as specific offences instead.' },
      { a: 'What would close the gaps', b: 'Primary documents, chain-of-command records, victim/witness testimony tested in court, and a forum with jurisdiction. Until then this section is an analytical frame, not a charge.' },
    ],
  },
];
function normLegal(): LegalSection[] {
  const raw: any = LEGAL_ANALYSIS as any;
  const toRows = (v: any): { a: string; b: string }[] => {
    if (Array.isArray(v)) return v.map((r: any) =>
      typeof r === 'string' ? { a: '—', b: r }
        : { a: String(r?.a ?? r?.element ?? r?.criterion ?? r?.title ?? r?.label ?? '—'),
            b: [r?.assessment, r?.gap ? `Gap: ${r.gap}` : null, r?.b ?? r?.detail ?? r?.text ?? r?.description]
              .filter(Boolean).join(' ') });
    if (v && typeof v === 'object')
      return Object.entries(v).filter(([, x]) => typeof x === 'string' || Array.isArray(x))
        .map(([a, b]) => ({ a: titleCase(a), b: Array.isArray(b) ? b.join(' ') : String(b) }));
    return [];
  };
  let sections: LegalSection[] = [];
  if (Array.isArray(raw)) {
    sections = raw.map((s: any) => ({
      title: String(s?.title ?? s?.heading ?? 'Legal analysis'),
      intro: s?.body ?? s?.intro ?? s?.summary ?? undefined,
      rows: toRows(s?.elements ?? s?.rows ?? s?.criteria ?? s?.items ?? []),
      sourceUrl: isHttpUrl(s?.sourceUrl) ? s.sourceUrl : undefined,
      sourceName: s?.sourceName ?? undefined,
    })).filter((s) => s.rows.length || s.intro);
  } else if (raw && typeof raw === 'object') {
    sections = Object.entries(raw).map(([k, v]: [string, any]) => ({
      title: String(v?.title ?? titleCase(k)),
      intro: v?.intro ?? v?.summary ?? undefined,
      rows: toRows(v?.rows ?? v?.elements ?? v?.criteria ?? v?.items ?? v),
    })).filter((s) => s.rows.length);
  }
  return sections.length ? sections : FALLBACK_LEGAL;
}

function LegalAnalysis() {
  const sections = useMemo(normLegal, []);
  return (
    <section className={card} aria-label="Legal analysis">
      <h2 className={h2}><Scale size={16} aria-hidden className="mr-1.5 inline text-polis-gold" />Legal analysis — criteria, elements, gaps</h2>
      <p className={`${body} ${muted} mt-1`}>
        Neutral framework only. Nothing here finds any person guilty of anything;
        guilt is for courts, on evidence tested in the open.
      </p>
      {sections.map((s) => (
        <div key={s.title} className="mt-4">
          <h3 className={h3}>{s.title}</h3>
          {s.intro && <p className={`${small} ${muted} mt-0.5`}>{s.intro}</p>}
          {s.sourceUrl && (
            <p className={`${small} mt-1`}>
              <a className="font-semibold text-polis-rose underline-offset-4 hover:underline"
                href={s.sourceUrl} target="_blank" rel="noreferrer">{s.sourceName ?? 'Source'}</a>
            </p>
          )}
          {s.rows.length > 0 && (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[280px] border-collapse text-left">
              <thead>
                <tr className="border-b border-polis-border text-[10.5px] font-bold uppercase tracking-[0.12em] text-polis-gold">
                  <th scope="col" className="py-1.5 pr-3">Criterion / element</th>
                  <th scope="col" className="py-1.5">Rule, and what remains to be shown</th>
                </tr>
              </thead>
              <tbody>
                {s.rows.map((r, i) => (
                  <tr key={i} className="border-b border-polis-border/50 align-top">
                    <th scope="row" className={`${small} py-2 pr-3 font-semibold`}>{r.a}</th>
                    <td className={`${small} ${muted} py-2`}>{r.b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>
      ))}
    </section>
  );
}

/* ---------- the dossier --------------------------------------------------- */
export default function EnemyCase({ slug }: { slug?: string }) {
  const c = findCase(slug);
  if (!c) {
    return (
      <section className={card}>
        <h2 className={h2}>Case file not found</h2>
        <p className={`${body} ${muted} mt-1`}>
          {slug ? <>No dossier is registered under <span className="font-mono">{slug}</span>. </> : ''}
          It may have been removed under due process, or never met the inclusion bar — either
          outcome is the system working. Browse the ledger instead.
        </p>
        <a className={`${btn} mt-3`} href="/enemies">← All case files</a>
      </section>
    );
  }
  const isTrump = /trump/i.test(c.slug) || /trump/i.test(c.name);
  const exportAs = (format: 'md' | 'json') => {
    const { text, mime, ext } = caseExport(c, format);
    downloadText(`polis-case-${c.slug}.${ext}`, text, mime);
  };
  return (
    <article className="flex min-w-0 flex-col gap-3">
      <section className={`${card} relative overflow-hidden`}>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,var(--polis-navy),var(--polis-red),var(--polis-gold))]" />
        <p className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-polis-muted">
          <LincolnIcon size={16} /> Case file · {titleCase(c.kind)} · {c.slug}
        </p>
        <h2 className="mt-1 text-[24px] font-semibold leading-tight tracking-[-0.02em]">{c.name}</h2>
        {c.summary && <p className={`${body} ${muted} mt-1.5`}>{c.summary}</p>}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className={chip}>{titleCase(c.tier)} case</span>
          <TierBadge tier={c.strongestTier} />
          <RoleBadge role={c.role} />
          <ReplyBadge status={c.reply.status} />
          <span className="bevel-chip inline-flex items-center rounded-full border border-polis-border bg-polis-surface px-2.5 py-1 font-mono text-[11.5px] font-semibold">
            power {c.graph.power.toFixed(2)} · benefit {c.graph.benefit.toFixed(2)} · ±{c.graph.uncertainty.toFixed(2)}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 print:hidden">
          <button type="button" className={btnPrimary} onClick={() => exportAs('md')}>
            <Download size={14} aria-hidden /> Case file (.md)
          </button>
          <button type="button" className={btn} onClick={() => exportAs('json')}>
            <Download size={14} aria-hidden /> Case file (.json)
          </button>
          <button type="button" className={btn} onClick={() => window.print()}>
            <Printer size={14} aria-hidden /> Print dossier
          </button>
          <a className={btn} href="/enemies/submit-evidence">Submit evidence / reply</a>
        </div>
      </section>

      <section className={card} aria-label="Right of reply">
        <h2 className={h2}>Right of reply</h2>
        <p className={`${body} ${muted} mt-1`}>
          Status: <strong className="text-[color:var(--polis-text)]">{titleCase(c.reply.status)}</strong>.
          {c.reply.note ? <> {c.reply.note}</> : ' The subject (or their office) is invited to respond; any reply is published here verbatim, at this prominence, and claims it rebuts are re-tiered in the open.'}
        </p>
      </section>

      <section className={card} aria-label="Claims">
        <h2 className={h2}>Claims — tier, status, source</h2>
        {c.claims.length === 0 ? (
          <p className={`${body} ${muted} mt-1`}>No claims are currently published on this file.</p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[320px] border-collapse text-left">
              <thead>
                <tr className="border-b border-polis-border text-[10.5px] font-bold uppercase tracking-[0.12em] text-polis-gold">
                  <th scope="col" className="py-1.5 pr-3">Claim</th>
                  <th scope="col" className="py-1.5 pr-3">Tier</th>
                  <th scope="col" className="py-1.5 pr-3">Status</th>
                  <th scope="col" className="py-1.5">Source</th>
                </tr>
              </thead>
              <tbody>
                {c.claims.map((cl) => (
                  <tr key={cl.id} className="border-b border-polis-border/50 align-top">
                    <td className={`${small} py-2 pr-3`}>
                      {cl.text}
                      <span className={`${muted} mt-0.5 block font-mono text-[10.5px]`}>
                        weight {claimWeight(cl).toFixed(2)}
                        {claimScore(cl) != null ? ` · score ${claimScore(cl)}/100` : ''}
                        {cl.date ? ` · ${cl.date}` : ''}
                      </span>
                    </td>
                    <td className="py-2 pr-3"><TierBadge tier={cl.tier} /></td>
                    <td className={`${small} py-2 pr-3 font-semibold`}>{titleCase(cl.status)}</td>
                    <td className={`${small} py-2`}>
                      {cl.sourceUrl && isHttpUrl(cl.sourceUrl) ? (
                        <a className="font-semibold text-polis-rose underline-offset-4 hover:underline"
                          href={cl.sourceUrl} target="_blank" rel="noreferrer">
                          {cl.sourceName ?? 'Source'} <ExternalLink size={11} aria-hidden className="inline" />
                        </a>
                      ) : (
                        <span className={muted}>{cl.sourceName ?? 'No source URL — weight discounted'}</span>
                      )}
                      <span className={`${muted} block text-[10.5px]`}>{tierMeta(cl.tier).label}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={card} aria-label="Timeline">
        <h2 className={h2}>Timeline</h2>
        {c.timeline.length === 0 ? (
          <p className={`${body} ${muted} mt-1`}>No dated events are published yet.</p>
        ) : (
          <ol className="mt-3">
            {c.timeline.map((t, i) => (
              <li key={i} className="relative border-l-2 border-polis-border pb-3.5 pl-5 last:pb-0">
                <span aria-hidden className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-polis-gold" />
                <p className="font-mono text-[11px] font-bold uppercase tracking-wide text-polis-gold">{t.date || 'Undated'}</p>
                <p className={`${small} mt-0.5`}>
                  {t.event}{' '}
                  {t.sourceUrl && (
                    <a className="font-semibold text-polis-rose underline-offset-4 hover:underline"
                      href={t.sourceUrl} target="_blank" rel="noreferrer">source</a>
                  )}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>

      {isTrump && <ImpeachmentTool />}
      {isTrump && <LegalAnalysis />}

      <p className={`${small} ${muted}`}>
        Dispute a claim? The audit thread requires a citation and a justification — an uncited
        denial carries near-zero weight by design.{' '}
        <a className="font-semibold text-polis-rose underline-offset-4 hover:underline" href="/enemies/submit-evidence#audit-thread">
          Open the audit thread
        </a>{' '}· <a className="font-semibold text-polis-rose underline-offset-4 hover:underline" href="/enemies">← All case files</a>
      </p>
    </article>
  );
}
export { EnemyCase };
