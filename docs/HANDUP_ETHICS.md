# HAND-UP — Ethics, Safety & Consent Charter

POLIS v0.8.0 · Data lane: `src/data/handup.ts` · Research cutoff: 2026-12-30

Hand-Up is a formal route for neighbors experiencing homelessness: honest
statistics, consent-first intake, needs organized by sector, a case packet
officials must answer, gamified training for helpers, and the Phaneron
community board. **Hand-ups, not handouts**: the neighbor is a person with
goals and rights; the system is the thing being tested.

This charter is binding on every Hand-Up surface, helper, and future feature.
If a feature cannot satisfy it, the feature does not ship.

---

## 1. First principles

1. **Dignity is not conditional.** Help never requires sobriety, treatment,
   work, faith participation, gratitude performances, or a compelling story.
2. **Housing First.** Housing is the platform, not the prize. Permanent
   housing comes without preconditions; supports wrap around it, offered
   persistently and refused freely. Refusal never costs the home, the bed,
   or future help. (Evidence: Housing First raises retention and reduces
   ER/jail cycling; veteran homelessness fell ~56% from 2009 to 2025 under
   targeted housing investment — HUD AHAR.)
3. **The neighbor owns their information.** Hand-Up is a steward, not an
   owner. Data exists to serve the neighbor's stated goals and, in aggregate
   only, to hold officials accountable.
4. **The system is what's measured.** Full shelters, dead phone numbers,
   missed deadlines, and official silence are recorded as system failures.
   A neighbor missing a step is never recorded as a failure and never
   penalized.
5. **Precision is credibility.** Every statistic carries its year, source,
   scope, and caveat (e.g. one-night PIT count vs annual flow). We do not
   inflate numbers we ask officials to fund against.

## 2. Identity: alias by default

- Every neighbor participates under an **alias they choose**. Legal name is
  never required to receive help, open a case, or appear in aggregate counts.
- **No public profiles.** There is no page, feed, or listing of individual
  neighbors — not with real names, not with aliases, not with photos.
- **No photos** of neighbors are taken or stored by default. A case packet
  never needs a face to be believed. Any exception requires explicit,
  specific, revocable consent, separate from all other consent.
- **No exact locations, ever.** Not sleeping spots, not encampments, not
  vehicle locations, not shelter addresses of survivors. The finest
  geography Hand-Up stores is a **coarse area** (city/zone), and only when
  it is useful for routing help and the neighbor consents.
- Immigration status is **never recorded**. Legal-help routing must be
  status-safe.
- Children are never profiled; family needs are recorded at household level
  under the adult's alias, with school-stability (McKinney-Vento) support.

## 3. Consent: per-field, informed, revocable

Consent in Hand-Up is not a signature on a form. It is a **per-field**
decision, recorded with each field:

| Element | Rule |
|---|---|
| What | Each field (need, sector, coarse area, story, contact route…) consented separately |
| Who | Named audience per field: helper only / navigator / coordinated entry / named official / aggregate board |
| Why | Stated purpose per field; no purpose creep |
| Until when | Expiry or review date per field; expired consent = sealed field |
| Withdrawal | Any field, any time, no explanation owed, **no loss of help**; withdrawal deletes or seals the field and propagates to packets not yet sent |

Hard rules:

- A "no" is accepted the first time. Re-asking to persuade is pressure,
  especially from someone holding resources.
- Consent to one thing (shelter referral) never implies consent to another
  (public story, research, fundraising, media).
- Withheld fields are noted as *"withheld by neighbor's choice"* — visible
  proof to officials that consent here is real.
- Intake completeness is never a goal. Tonight's need outranks the form.
  A neighbor may receive full help with a near-empty record.
- Consent conversations happen in plain language, in the neighbor's
  preferred language where possible, with time to decide. No consent is
  sought while someone is in acute crisis beyond what tonight's safety needs.

## 4. Data minimization & security

- **Collect the minimum** that routes help: alias, sectors of need, coarse
  area (optional), chosen contact route (optional), per-field consent,
  promise log. Everything else must justify itself against this charter.
- **Never collect:** exact location, legal name (unless a specific external
  program requires it, explained in advance, stored separately), SSN,
  immigration status, photos, biometric anything, full medical history.
- Survivor safety: where a survivor is staying is never recorded, in any
  field, marked private or not. "Private" fields leak; unrecorded facts
  cannot.
- Access is role-scoped and logged. Helpers see only their cases;
  aggregate board data is computed, not browsed at row level.
- Retention: case data is reviewed at runway end (90 days) and deleted or
  renewed with fresh consent. Aggregate, de-identified system metrics
  (response times, bed gaps) may be kept to hold officials accountable.
- Breach posture: assume any stored field could one day be read by a hostile
  party (abuser, employer, agency, subpoena). If that reading would endanger
  the neighbor, the field must not exist.

## 5. The Phaneron board: aggregate only, k-anonymity

- The board shows **aggregate needs by coarse area and sector** and
  **community offers**. It never shows individuals.
- **k-anonymity floor: k = 5.** A cell is displayed only when at least 5
  consented neighbors are in it. Smaller cells are suppressed or merged
  into a larger area/sector ("Countywide — merged small cells").
- Counts come only from neighbors who consented to aggregate display.
- Offers are claimed **through a helper or coordinated entry**, never by
  posting direct contact details, unit addresses, or meeting spots.
- Seed data shipped in code is labeled **illustrative** and must never be
  presented as real neighbors. Live cells replace it only from real,
  consented intake.
- Board moderation (quest: "Tend the Phaneron board") includes expiring
  stale offers and re-verifying resources monthly. Dead phone numbers are
  flagged, never replaced with guesses.

## 6. Gamification rules

Gamification exists to make **helpers and the system** better, and to make
training stick. It must never become a extraction or compliance machine.

**Points and badges MAY reward:**

- Completing training modules and scenarios (helper/official learning).
- Follow-through: warm handoffs confirmed, rides solved, documents
  unlocked, packets crafted and sent, replies/silence logged, resources
  re-verified, board tended.
- System promises kept on time — including delivering hard news on time
  with alternatives in hand.

**Points and badges must NEVER reward:**

- Collecting more fields, longer stories, photos, or any data from a
  neighbor. Intake volume is not a score.
- A neighbor's compliance: attending treatment, working, staying sober,
  keeping appointments, or "progressing" on a runway.
- Speed of closing cases, or any metric that incentivizes rushing,
  cherry-picking easy cases, or avoiding high-need neighbors.
- Public leaderboards that rank neighbors, or helper rankings that create
  competition over people. (Helper badges are personal records, not a
  public contest.)

**Neighbor-facing progress** (runways, milestones) belongs to the neighbor:
private by default, shared only by their per-field consent, and never a
condition of help. Missing a runway step triggers a system review ("what
did we fail to provide?"), not a neighbor penalty.

## 7. Case packets & officials

- A packet contains: consented needs by sector, aggregate context with
  sourced statistics (year/source/scope/caveat), a **specific ask**, the
  routed official who can act, and a **reply deadline**.
- Routing: county chair/commissioners for county budget and systems
  (Hendrickson, Carden); GA-04 (Hank Johnson) and the congressional finder
  for federal housing funds; Georgia DCA Balance of State CoC for CoC
  policy. Public routes only — no private contact details of officials
  or neighbors.
- The neighbor sees the packet before it is sent and can strike any field.
  They hear the reply (or silence) **before** any public/aggregate posting.
- Silence past deadline escalates politely and is logged in aggregate
  (response-time accountability), never by exposing the neighbor.
- Packets tell the truth about money: e.g. the ~$1.01M figure is the
  county's 2026 Latin American Association coordinated-entry contract
  ($1,012,300, ≈0.04% of the $2.58B combined county budget) — one contract,
  not total homelessness spending, which also includes federal ESG
  ($511,174 FFY2026 plan) and the $21M Affordable Housing Development Fund.
  We ask for more with clean numbers.

## 8. Safety routing

Every surface carries, without requiring intake:

- **911** — immediate danger.
- **211** — shelter tonight, food, rent/utility help (24/7).
- **988** — call/text crisis line; veterans press 1.
- **National DV Hotline 1-800-799-7233** (text START to 88788);
  Georgia statewide DV line 1-800-334-2836; PADV 24-hour crisis line
  404-873-1766 (confidential Gwinnett/Fulton shelter).
- **VA homeless veterans line 1-877-424-3838** (24/7).
- **HomeFirst Gwinnett coordinated entry 770-847-6765** — Gwinnett's front
  door (Gwinnett has no CoC of its own; it is in Georgia's Balance of
  State CoC, GA-501).
- **Georgia Crisis & Access Line 1-800-715-4225** (24/7).

Crisis routes must not default to police. No police report is required for
shelter or housing help. Helpers offer routes and follow the neighbor's
lead, intervening without consent only for immediate danger to life.

Digital safety: alias accounts, quick-exit on every page, no location
metadata, no notifications that reveal participation on a shared device.

## 9. Language

Use: *neighbor experiencing homelessness*, *person without a home of their
own*, *hand-up*, *alias*, *coarse area*, *withheld by choice*.

Never: *the homeless* (as a noun for people), *vagrant/transient/bum*,
*addict/junkie*, *handout/charity case*, *camp location*, *success story*
(without explicit revocable consent), or any label that reduces a person
to their housing status, diagnosis, or history.

## 10. Honest gaps (as of research cutoff 2026-12-30)

- Latest national data: HUD 2025 AHAR Part 1 (Jan 2025 PIT: 745,652 people;
  266,320 unsheltered; families 230,366; chronic 155,750; veterans 32,495;
  unaccompanied youth 35,159), released May 2026. A preliminary Jan 2026
  national figure (~698,425) was reported Nov 2026 without published
  breakdowns; it is noted, not seeded as a headline.
- Georgia: 12,284 people on one night (Jan 2025 PIT); Balance of State CoC
  6,643 (unsheltered split carried forward from 2024). PIT excludes
  doubled-up households, so all counts are floors.
- Gwinnett: no verified primary published county PIT report for 2024/2025
  was found; ~356 (2024, via state PIT data in secondary reporting) and
  930 (Jan 2019, county CAPER) bracket a methodology-sensitive range,
  while HomeFirst served 14,000+ people since 2018 and the county chair
  cited an 8,000–10,000 annual-flow estimate in 2021. Hand-Up presents all
  of these with labels rather than picking the most dramatic.
- Resource contacts are seeded only where verified in research; unverified
  organizations appear as name + finder route (211 / Georgia DCA). Programs,
  hours, and beds change — call before referring, re-verify monthly.

## 11. Accountability

- People with lived experience of homelessness are **paid and seated** where
  Hand-Up decisions are made, including review of this charter.
- A grievance route exists for neighbors and helpers, answered in writing
  on a stated deadline. Grievances about consent or safety pause the
  implicated feature until reviewed.
- This charter is versioned with the app. Changes that weaken consent,
  anonymity, Housing First, or gamification limits require explicit,
  recorded approval — they are never made silently in a data update.

*Hand-ups, not handouts. Consent before data. Housing before everything.*
