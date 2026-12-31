# POLIS v0.7.0 — "Enemies of the People": methodology

Data: `src/data/enemies.ts` · Scoring/export: `src/services/enemies.ts`
Research cutoff for this edition: **2026-12-30**.

## 1. Frame

This ledger exists for the **surgical curing of the body politic, in grace
and kindness**. It is a public-record instrument for accountability and
repair — not antagonistic pursuit of any person. The title is inherited
from the civic-drama tradition (the antagonist is a role in a structure,
not a verdict on a soul), and every case file is built so that a reader can
see exactly what paper exists, what it proves, what it does not prove, and
what lawful remedy track applies.

Hard rules, no exceptions:

- **No doxxing.** No home addresses, no private phone/email, no family
  details. Public officials and public figures are recorded only through
  their public acts and public statements.
- **No threats, no violence, no calls for either.** Remedies named here are
  lawful process only: elections, courts, impeachment, regulation,
  restitution, correction, and exoneration.
- **Charges are not findings.** Every claim carries an exact procedural
  status label (see §3).
- **Appearance in the Epstein files is not a crime.** Where an Epstein
  association is recorded, only its exact documented nature is stated
  (meetings, emails, discussed plans), together with the subject's denial
  where one is on record, and an explicit note where no visit, charge, or
  finding is shown.
- **Motives are never asserted as fact.** The ledger records documented
  actions and statements. It does not claim that any person hates any
  group, or acted from any inner state, unless a court finding says so in
  those terms — and then it quotes the finding as a finding.

## 2. Inclusion and removal (due process)

**Inclusion criteria** — a case opens only when all of these hold:

1. The subject holds or held consequential power over the body politic
   (public office, or control of infrastructure/platforms/fortunes whose
   decisions reach large numbers of people, including in Gwinnett County).
2. There is documented paper: at least one claim at tier `conviction`,
   `official-record`, `court-filing`, or `reputable-reporting`, each with a
   source URL and date. An `allegation-unverified` item alone never opens
   a case.
3. The public interest in the record outweighs the reputational cost of
   listing, given the labeling discipline in §3.
4. Protagonist-side actors (whistleblowers, journalists, officials with
   documented public-benefit actions) are included on the same paper
   standard, so the graph records repair as well as harm.

**Removal / closure criteria** — a case is removed or closed, with the
reason published in place of the file, when any of these hold:

1. Every scored claim is withdrawn, reversed, or shown false, and no
   qualifying paper remains.
2. The subject is exonerated on the matters that opened the case (see §4);
   the file then converts to an exoneration record for one edition cycle
   before removal, so the correction is as visible as the claim was.
3. Inclusion was in error (wrong person, fabricated source, tier fraud).
   Error removals are immediate and carry a published correction.
4. The subject no longer meets the power criterion and the record is
   purely historical; the file moves to an archive edition rather than
   being silently deleted.

No case is opened or kept open because of party, ideology, identity, or
editorial dislike. The editorial lens in §7 is labeled as a lens precisely
so it cannot smuggle itself in as a criterion.

## 3. Evidence tiers and status labels

Exact tiers (the only five):

| Tier | Meaning | Weight |
|---|---|---|
| `conviction` | Criminal conviction by a court | 1.00 |
| `official-record` | Government/regulatory/court record, official statement, or published policy on the record | 0.90 |
| `court-filing` | Charges, civil claims, settlements, judgments, dismissals as filed/decided | 0.75 |
| `reputable-reporting` | Named reputable outlet reporting, or a secondary summary explicitly labeled as such | 0.55 |
| `allegation-unverified` | Unauthenticated material (e.g. alleged leaked recordings) | 0 — carried, labeled, never scored |

Status labels state the exact procedural posture, for example:
`finding — impeached by House; acquitted by Senate`,
`charge — dismissed in entirety, no trial finding`,
`settlement — no admission`, `finding — civil liability (not criminal)`,
`documented association — meetings only; no charge or finding`,
`allegation — unverified; excluded from scoring`.
A settlement is not an admission. A dismissal is neither a conviction nor
an acquittal on the merits. A civil finding is not a criminal conviction.
An impeachment is a charge; only two-thirds of senators present convict.

Where a late-2026 status rests on secondary reporting rather than a
primary docket POLIS inspected, the status says `uncertain` in so many
words (e.g. the November 2026 New York appeal posture in the Trump file).

## 4. Right of reply, correction, exoneration

- Every case carries a `reply` block. The invitation is standing: the
  subject or their representative may respond through public channels, and
  the response is published in the case file with equal prominence to the
  claims it answers. Documented public denials are already recorded inside
  the claims themselves, not buried.
- **Corrections:** any reader may submit a correction with a source. A
  verified correction changes the claim, keeps a dated correction note, and
  re-tiers or removes the claim if the paper no longer supports it.
- **Exoneration updates:** acquittals, reversals, vacated penalties,
  dismissals, and internal-review exonerations are first-class entries,
  recorded at the same tier and prominence as the original claim (examples
  in this edition: both Senate acquittals; the WilmerHale review summary
  in the Altman file; the vacated New York fraud penalty; the Georgia and
  federal dismissals). A ledger that records only harm is a weapon; a
  ledger that records exoneration with equal care is an instrument.

## 5. Reputation scoring (transparent formula)

`src/services/enemies.ts` scores the **quality of the paper**, never the
worth of a person:

```
scoreClaim = 60 × tierWeight
           + 20 if cited (source URL attached)
           + 15 if verified against a primary source
           + up to 5 for justification length (full at ≥280 chars)
allegation-unverified is capped at 20 and weighted 0 in case aggregates.
```

`caseReputation` reports mean paper strength across scored claims, counts
by tier, and the graph placement. It deliberately does **not** derive
benefit/harm from claim scores: direction is a judgment, and a formula
must not hide a judgment. `caseFileMarkdown(c)` / `caseFileJSON(c)` export
a complete, self-labeling case file (frame note included) for sharing,
archiving, or handing to the subject for reply.

## 6. Graph axes methodology

Each case plots on three documented axes:

- **power** (−100..100): reach of the subject's decisions over the body
  politic — office held, platform/infrastructure control, capital deployed.
  A sitting president is 100 by construction; a whistleblower with one
  disclosure is low-power even when high-benefit.
- **benefit** (−100 harm .. 100 benefit): net direction of *documented*
  actions in the file, evidence-based. Convictions, regulatory findings,
  and court findings pull negative; documented public-benefit actions
  (disclosure, reporting, refusal to falsify a count, large health
  commitments) pull positive. Settlements pull less than findings;
  allegations pull not at all. Mixed ledgers (Gates, Amodei) land near or
  across zero on purpose.
- **uncertainty** (0..100): how much of the placement rests on unresolved
  matters — pending appeals, undecided fair-use questions, secondary-only
  status reporting. High uncertainty is drawn, not hidden, so a reader
  knows which placements the next court term could move.

`influenceByMunicipality` localizes the graph: `reach` (how directly
decisions land on residents) and `dependence` (how much residents/services
depend on the actor) for Gwinnett County / Duluth / national, each with a
plain-language note. These are editorial estimates from the documented
record, labeled as such, and revisable on better local data.

Drama roles (`antagonist`, `protagonist`, `deuteragonist`, `tritagonist`,
`chorus`, `messenger`, `foil`) describe structural position in the civic
drama, not moral essence. A `foil` is a mixed ledger held up for contrast;
the `chorus` and `messenger` roles are reserved for collective/institutional
and bearer-of-record actors in later editions.

## 7. Theory frame note (editorial lens, labeled)

Arepo's editorial lens for POLIS — **deconstruction integrated with a
Marxist analysis of power** — informs which structures this ledger watches:
who holds concentrated power, whose labor and attention it extracts, which
institutions shield it, and where the documented cracks and repairs are.
That lens is stated here, in the open, as a lens. It does not alter tiers,
status labels, scores, or inclusion criteria, and a reader who rejects the
lens can still use the ledger, because every claim stands on its cited
paper. Deconstruction, applied honestly, also cuts at this document: the
category "enemy of the people" is itself interrogated in §1–§2, narrowed
to documented paper and lawful remedy, and balanced with protagonist-side
cases — the term is retained as a title and refused as a weapon.

## 8. Legal analysis sections

`LEGAL_ANALYSIS` in the data file tests grave legal frameworks against the
record and labels the gaps: federal capital-punishment criteria
(18 U.S.C. §§ 3591–3592: capital conviction, intent, statutory aggravator,
weighing against mitigation, unanimous jury, Attorney General
authorization) and ICC Rome Statute Article 7 crimes-against-humanity
elements (enumerated act; widespread/systematic attack on a civilian
population; state/organizational policy; knowledge; jurisdiction and
complementarity, with the United States not a State Party). In this
edition, neither framework's elements are established for any listed
person, and the sections say so element by element. They exist so that
grave terms are never used as rhetoric where their elements are unproven,
and so readers can see the actual distance between the documented record
and those thresholds. This is neutral legal-process information, not legal
advice and not a recommendation against any person.

`IMPEACHMENT_STEPS` is the verified paperwork ledger for the constitutional
remedy: committee inquiry (Judiciary usual), Speaker scheduling, articles
drafting, House simple-majority vote per article, Senate trial with the
Chief Justice presiding for a president, two-thirds of senators present to
convict and remove, and disqualification by separate simple-majority vote
(Senate precedent). Judgment extends no further than removal and
disqualification; criminal liability belongs to the ordinary courts.

## 9. Known limitations of this edition

- Late-2026 statuses for the New York conviction appeal and the Carroll
  further-review posture rest on secondary reporting and are labeled
  `uncertain` where a primary docket was not inspected.
- The Musk–Epstein and Trump–Epstein association records rest on secondary
  summaries of released files/reporting and are therefore tiered
  `reputable-reporting` at exact-nature strength only.
- One alleged leaked-audio item (Meta) is carried as
  `allegation-unverified`, unscored, to demonstrate the tier; it should be
  removed or re-tiered when a primary recording is authenticated or the
  report is withdrawn.
- Graph placements are documented editorial judgments (§6), not
  measurements; uncertainty values mark where they are softest.
