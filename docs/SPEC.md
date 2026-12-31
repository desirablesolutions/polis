# POLIS — Formal Git & Feature Specification (v0.8.0 — Hand-Up / Phaneron)

POLIS = **People's Oversight & Local Intelligence System**. Astro + TypeScript +
React, Tailwind v4, Radix, Motion, TanStack (Query/Table/Virtual/Form), Effect.
Live: https://gwinnett-townhall.vercel.app · Repo home (pending): GitHub
`arepodesir/polis` (create repo, add to Muse GitHub App selection, grant
Vercel access; until then the git bundle is the transport).

## Git specification
- History: linear, one commit per release; tags `v0.3.0` (resizable center,
  floating header), `v0.4.0` (national), `v0.5.0` (refounding), `v0.6.0`
  (living-cost), `v0.7.0` (enemies + pill polish). Final scaffolding edition.
- Clone from bundle: `git clone polis.bundle polis && cd polis && npm i &&
  npm run build && npm run check`. Bundle is clone-tested + `git fsck` clean.
- Branching for fine-tuning: `main` = production; feature branches
  `feat/<area>-<slug>`, fix branches `fix/<area>-<slug>`; PRs must pass
  `npm run check` (0 errors) + `npm run build`; squash-merge, tag releases
  `vMAJOR.MINOR.PATCH`, update this spec + CHANGELOG entry per release.
- Deploy: Vercel project `gwinnett-townhall`, production target; source-file
  deployment (upload changed files by SHA1, create deployment referencing all
  files by sha+size; `package-lock.json` excluded from upload args).
- Version source of truth: `package.json` + `POLIS_VERSION` in
  `src/main/prelude.ts` (drives meta + footer).

## Architecture (module typology, no nesting of typologies)
`src/{main,routes,pages,screens,layouts,components,ui,services,data,i18n,styles}`
- `main/{index,main,prelude}.ts` — boot/init/secure sequence.
- `routes/` — EDN-style route registry (data) + matcher/generator; pages are
  a catch-all (`src/pages/[...path].astro`) + `sitemap.xml.ts` +
  `data/living-cost.json.ts` prerendered export. No Astro parameterized
  route files; arbitrary routing via registry patterns/collections.
- `screens/` — one screen per route surface, composed only at page generation.
- `ui/` — one-file primitives (Radix-based, beveled tokens); `components/` —
  feature composables (never contains `ui/`).
- `services/` — pure logic (repository adapters, living-cost math, enemies
  scoring); `data/` — seeded datasets w/ sources; `i18n/` — 6 locales
  (EN/ES/ZH/TL/VI/AR, RTL), key parity enforced.
- DB/auth scaffold: `docs/DB_AUTH.md`, `db/schema.sql`, repository adapter
  (local now, DB stub throws NotConfigured — no fake auth).

## Feature specification (per feature: routes · data · fine-tune knobs)
1. **Shell/pills** — floating header+footer spring pill bars, exactly five
   icons per set, circular (50%) active highlight, infinite state cycling,
   route-true highlighting, iPhone momentum touch drag + spring settle,
   resizable center pane (drag both edges, persisted), theme switcher first,
   account + language + locale menus (collision-safe dropdowns).
   Knobs: `src/components/shell/*`, `--pill-action-size` in `styles/global.css`.
2. **Nation/locales** — `/nation`, `/state/[code]`, `/county/[state]/[slug]`,
   `/city/[state]/[slug]`, breadcrumbs+pagination drill-down, locale switcher,
   Cmd-K search by tag/locale/type. 56 states/territories, seeded counties/
   cities deep for GA/Gwinnett/Duluth.
3. **Profiles/entities** — `/u/[handle]`, `/official/[slug]` (photos, 5-year
   record tables), `/entity/[slug]`, `/directory`; 15-type typology badges.
4. **Complex plane** — `/plane`: X Republican↔Democrat, Y Conservative↔
   Progressive, photo dots, uncertainty, methodology.
5. **Social** — `/welcome` onboarding, `/raise` issue/Raise-Action composer,
   paginatable virtualized feed, local pre-auth state.
6. **Education** — `/education`: 6 modules × 3 lessons, quizzes, glossary.
7. **Map/globe** — `/map`: canvas 3D orthographic globe, zoom nation→city,
   auto-location locale filtering (coords never stored), status coloring.
8. **Ledger** — `/ledger`: sourced offense dossiers, exact legal-status
   labels, removal requirements, successor scorer (`docs/LEDGER_POLICY.md`).
9. **News** — `/news` + sources/criteria/ratings/vote/blindspot/compare;
   published criteria, editorial red/black list labeled, user voting.
10. **Infrastructure** — `/infrastructure`: 15 recursive sector trees,
    icon emblems + tooltips, municipality mapping.
11. **Additions** — `/additions`: 100 implemented civic micro-tools
    (`docs/ADDITIONS_100.md`).
12. **Living-Cost Observatory (v0.6.0)** — `/living-cost` +
    methodology/equations/compare/detector/data; 64 locales, 10 sectors ×
    4 households, minimal vs flourishing (×1.25) baskets, green/yellow/red
    status, multi-linear integral graph ∫(C−W)dt, differential system
    D′=max(G,0)+rD, conditional untenability theorem, sensitivity lab,
    CSV/JSON export (`docs/LIVING_COST.md`). Sourced MIT GA/Gwinnett;
    modeled elsewhere (BEA RPP) w/ uncertainty labels.
13. **Enemies of the People (v0.7.0)** — `/enemies` + case/[slug]/graph/
    influence/methodology/submit-evidence/theory; Lincoln nav icon;
    evidence tiers (conviction→allegation-unverified), right-of-reply,
    citation-required audit threads + transparent reputation scoring,
    drama-role complex plane, impeachment paperwork interactive, neutral
    legal analysis (`docs/ENEMIES.md`). Grace/due-process frame; no
    doxxing/threats.
14. **Hand-Up / Phaneron (v0.8.0)** — `/handup` (+`/homelessness` alias)
    intake/academy/phaneron/tracker; sourced HUD/GA/Gwinnett stats,
    consent-first alias-default intake, sector needs, case packet to named
    official (never auto-sent), pipeline tracker, gamified dignity academy
    (points for training/follow-through, NEVER data extraction), Phaneron
    aggregate board k-anonymity ≥5, two-sided matching, dignity wallet,
    7/30/90 runway (`docs/HANDUP_ETHICS.md` binding).
15. **Sitemap** — `/sitemap` tabular registry-driven + `/sitemap.xml`.

## Data honesty rules (binding for fine-tuning)
Sourced or labeled-modeled, source+year per dataset, exact legal-status
labels, allegation ≠ finding, appearance ≠ crime, editorial classifications
labeled, uncertainty shown. Screenshot QA pending Playwright approval —
visuals build/DOM-verified, not pixel-verified.

## Next (post-scaffolding)
DB+auth build on scaffold (Supabase recommended), GitHub home + auto-deploy,
seed replacement for example users/posts, screenshot QA, data deepening
per-locale.


## v0.9.0 Meta + Nav Refinement
- /meta + architecture/stack/versioning/issues/costs/onboarding/novelty/analysis; rendered Mermaid (7 architecture + 3 meta diagrams); schema catalog 53 types/433 fields; ops cost ledger; critical analysis + novelty.
- Pill bars: five equal flex cells full-width, circular disc highlight, swipe/spring/arrows; 32 nav refinements (docs/NAV_REFINEMENTS_25.md).
