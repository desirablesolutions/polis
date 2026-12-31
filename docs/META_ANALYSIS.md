# POLIS — Critical Analysis (v0.9.0, Lane B)

Senior-dev report. Scores are judgment, argued; facts are sourced from the
repo (registry, SPEC, package.json 0.8.0, git tags v0.3.0–v0.8.0) as of
2026-12-30. Screen twin: `/meta/analysis`. Data twin: `src/data/meta.ts`
(`META_SCORES`, `META_OVERALL`).

## Verdict

**Concept 8.5/10. Shipped instrument 6.2/10** (mean of 13 dimensions).
The gap is not ideas or code quality — it is live identity, editorial
process, and funded humans. The code is ahead of the institution.

## Author intent vs build

Arepo's intent, as encoded across SPEC/README/instruments: a civic
instrument for **responsible citizenry**, **fact over propaganda**,
**hand-ups not handouts**, **surgical accountability**. The build honors
this in its grammar: epistemic status is a rendered type
(CONFIRMED/INFERRED/UNVERIFIED/modeled), legal status is exact
(allegation ≠ charge ≠ finding, right of reply structural), Hand-Up is
consent-first with alias-by-default and coarse locale, ranking is
leverage × feasibility with no ads. A contributor cannot easily build a
dishonest surface inside this typology system — that is the strongest
property POLIS has, and it is architectural, not rhetorical.

Where intent outruns build: nothing is server-side. Posts, profiles, and
cases are localStorage; DB/auth is an honest stub. The townhall is
currently a rehearsal space with excellent instruments. That is a
legitimate stage — provided every surface keeps confessing it, which it
mostly does.

## User intent

Resident, phone, 11pm: *what is happening, who decides, what can I do
before the deadline, who can help me?* Deadlines/meetings/budget/crisis
lines answer this. The 60+-route control room taxes it. First-run
progressive disclosure (one question → one instrument → one action) is
the highest-leverage UX fix available. UX first-run: **5/10**.

## Scores (fulfills / falls short / fails)

| Dimension | /10 | Verdict | Note |
|---|---:|---|---|
| Civic intent clarity | 9 | fulfills | Legible in every surface name |
| Novelty / differentiation | 8 | fulfills | Composition is the novelty |
| Data honesty | 8 | fulfills | Uncertainty typed and rendered |
| Engineering architecture | 8 | fulfills | Registry-as-data, boot validation, one-way imports |
| Information architecture | 7 | mostly | Surface count outruns guidance |
| Action conversion | 6 | falls short | Last mile is local-only |
| Trust / legal readiness | 6 | falls short | No counsel, correction SLA, editor-of-record |
| Accessibility / i18n depth | 6 | falls short | Chrome ×6; content untranslated; no SR/contrast audit on record |
| Maintainability | 6 | falls short | No tests, manual data refresh, README drift, single operator |
| UX first-run | 5 | falls short | Control room, not front door |
| Scalability / federation | 5 | falls short | Static scales free; identity/moderation/federation unbuilt |
| Sustainability | 4 | fails (so far) | Infra ~$46/mo; human system unfunded |
| Community / moderation | 3 | fails (so far) | Readiness, not performance — there is no live community yet |

## Reverse-engineered metaprogram / generative grammar

POLIS is the output of a small grammar. New surfaces fall out by
instantiation, not invention (this /meta section included).

**Axioms**
- A1 Citizen is a node, not an audience; route every surface to a desk that can act.
- A2 Fact over propaganda: source + date + epistemic status on every claim.
- A3 Surgical accountability: exact labels, sourced edges, right of reply.
- A4 Hand-ups: consent-first, alias default, Housing First; dignity as schema.
- A5 Rank leverage × feasibility, never outrage.
- A6 Locale is the unit of power; seeded deep or honest scaffold.
- A7 No ads, no data sale, no fake anything; stubs throw, empty states confess.

**Typologies (nouns):** Locale · Node (citizen/official/entity, typology
tags) · Instrument · Ledger entry · Case file · Packet · Post/action ·
Source · Sector. Every route = typology instance × locale scope.

**Transforms (verbs)**
- T1 Instrumentize(X) → index + methodology + equations/graph + detector/compare + data.
- T2 Dossier(entity) → profile + 5-year record + tags + plane + provenance.
- T3 Ledgerize(event) → sourced entry, exact status, correction terms.
- T4 Packetize(need) → consent-scoped packet to a named official; person sends.
- T5 Localize(surface) → locale/tag re-scoping; scaffold honestly.
- T6 Receipt(claim) → source + date + status + uncertainty band, rendered adjacent.

**Production rule:** `Surface := Instrumentize(Domain) ∘ Localize ∘ Receipt`,
rendered via registry-as-data. A feature inexpressible in the grammar is
either a grammar extension (argue in SPEC) or it does not belong.

## Adversary model

Brigading, impersonation, defamation-by-submission, node capture,
sponsor capture. Currently opposed by absence (nothing server-side),
not by design. Auth day is adversary day: moderation, legal, and
correction process must precede or accompany identity launch.

## Sequencing recommendation

1. **Humans:** editor/moderator + second operator + correction SLA.
2. **Identity:** Supabase auth/DB behind the existing repository adapter,
   moderation queue in the same release.
3. **Federation:** signed static exports between locale nodes; node
   sponsorship (~$46/mo/node, disclosed, no editorial control).
4. **Tests** for living-cost math, enemies scoring, packet generation —
   the equations are the credibility.
5. README/ARCHITECTURE refresh to v0.9.0; own a domain.

Do those and 6.2 → 8.5 is an operations problem, not a rewrite.
