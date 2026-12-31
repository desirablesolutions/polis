# POLIS v0.5.0 — Map · Ledger · News · Infrastructure · Additions — Gwinnett Townhall
**People's Oversight & Local Intelligence System.** Premium branded social-media townhall + citizen auditing instrument for Gwinnett County. Astro + TypeScript + React + Tailwind CSS v4 + Radix + Motion + TanStack (Query/Table/Virtual/Form) + Effect + Lucide icons. v0.3.0 UI revamp: resizable center pane (drag both edges), floating glass navigation header (theme switcher first), Geist typography, 33 ui/ primitives + vendored Cult UI / Tremor Raw sets visibly used in feed and right rail. Live: https://gwinnett-townhall.vercel.app (public/shareable; public officials, meetings, issues only).

## Routes
`/` Agora feed · `/nation` · `/state/[code]` · `/county/[state]/[slug]` · `/city/[state]/[slug]` · `/map` · `/directory` · `/official/[slug]` · `/entity/[slug]` · `/u/[handle]` · `/news` + `/news/source/[slug]` · `/ledger` + `/ledger/[slug]` · `/infrastructure` + `/infrastructure/[slug]` · `/additions` (100) · `/education` + modules · `/raise` · `/structure` · `/issues` + `/issues/[slug]` (12) · `/meetings` · `/events` · `/people` + `/people/[slug]` (47 dossiers) · `/orgs` · `/playbook` · `/budget` (comment submitted, confirmation 90164) · `/plane` · `/sitemap` + `/sitemap.xml` · `/sources` · `/about` · `/welcome` · `/offline` · `/error` · 404. Single source of truth: `src/routes/registry.ts` (359 pages).

## Run / verify / deploy
```sh
npm install
npm run build   # 359 pages
npm run check   # astro check, 0 errors
npm run dev     # local refinement
```
Deploy `dist/` to the existing Vercel project (Desirable Solutions team) — URL unchanged. Design tokens/components: see `DESIGN.md`.

## Data
Single source `src/data/*.json` (officials, events, issues with canonical slugs + dossier join, actions, sources, dossiers), generated from `~/workspace/research/gwinnett-politics/` via `gen_data.py`. Update research → regenerate → rebuild → redeploy. Date status CONFIRMED/INFERRED/UNVERIFIED shown in UI. Researched 2026-12-29.

## GitHub (gated on Arepo)
Code download: `polis.zip` + `polis.bundle` (research folder, your_files, Drive). To put on GitHub: create repo `polis` under arepodesir, add it to the Muse GitHub App selection, grant Vercel access — then Friday pushes and wires auto-deploy. Until then local git history travels in the bundle.


## v0.4.0 National Expansion
Nation/state/county/city localization, profiles/entities/directory, complex plane, citizen issue feed + onboarding, Education micro-course, tabular sitemap + sitemap.xml, icon-only mobile tabs. DB/auth scaffolding: docs/DB_AUTH.md, db/schema.sql, src/services/repository.ts, .env.example.

## v0.5.0 Map / Ledger / News / Infrastructure / Additions
Routing refounded on a registry (`src/routes/registry.ts` + catch-all `src/pages/[...path].astro`, one screen file per route in `src/screens/`). Spring-pill floating header + footer (infinite action sets, exact active-route tracking, i18n chrome en/es/zh/tl/vi/ar, account menu, beveled 3D American style) replace the legacy mobile dock. New surfaces: `/map` (globe + auto-locate + locale scoping), `/ledger` (public money/votes/promises), `/news` (rated sources, blindspots, criteria, vote, compare), `/infrastructure` (15 sectors), `/additions` (100 additions). Breadcrumbs (Nation › State › County › City) and Pagination wired across Nation/State/County/City/profile/Directory screens; Agora + Raise feeds run through VirtualFeed (paginatable, manual load-more, local posts merged). Version identity lives in `src/main/prelude.ts` (`POLIS_VERSION`); data/services under `src/services/` (formerly `src/lib/`).
