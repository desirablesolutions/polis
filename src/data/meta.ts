/**
 * POLIS /meta — the system describing itself (v0.9.0, Lane B).
 * Pure data, no imports: screens render these literals, docs/META_*.md
 * mirror the long-form versions. Pricing checked 2026-12-30; every figure
 * is labeled actual / list / modeled. POLIS does not invent a number —
 * including about itself.
 */

export const META_VERSION = '0.9.0';
export const META_PRICING_AS_OF = '2026-12-30';

export const META_NAV = [
  { href: '/meta', label: 'Meta' },
  { href: '/meta/architecture', label: 'Architecture' },
  { href: '/meta/stack', label: 'Stack' },
  { href: '/meta/versioning', label: 'Versioning' },
  { href: '/meta/issues', label: 'Issues' },
  { href: '/meta/costs', label: 'Costs' },
  { href: '/meta/onboarding', label: 'Onboarding' },
  { href: '/meta/novelty', label: 'Novelty' },
  { href: '/meta/analysis', label: 'Analysis' },
] as const;

export const META_README_SUMMARY = {
  title: "People's Oversight & Local Intelligence System",
  body: [
    'POLIS is a premium branded social-media townhall and citizen auditing instrument, seeded deep for Gwinnett County, Georgia and scaffolded nationally. Familiar feed muscle memory, opposite soul: no ads, no engagement bait, no outrage ranking — sourced, dated, actionable, ranked by leverage × feasibility.',
    'Instruments, not pages: an agora feed, locale drill-down (nation → state → county → city), official/entity/citizen profiles with 5-year records and an ideology complex plane, a public ledger, rated news with named blindspots, infrastructure sector trees, a Living-Cost Observatory that prices whether full-time work covers life, Enemies of the People case files with exact legal-status labels and right of reply, and Hand-Up — consent-first, Housing First response for neighbors without housing.',
    'Honest state: static Astro app on Vercel, seed data in-repo, profiles and cases local to the device, DB/auth scaffolded but not live. The README in the repo still headlines v0.5.0; this page is the v0.9.0 correction, and the drift itself is logged on /meta/issues.',
  ],
};

export const META_CHANGELOG = [
  { version: '0.9.0', status: 'in progress — this rebuild', title: 'Meta / self-description', body: '/meta + architecture, stack, versioning, issues, costs ledger, onboarding, novelty, analysis; mermaid diagram + schema catalog (Lane C); shell/nav refinement (Lane A). Not tagged, not deployed by Lane B.' },
  { version: '0.8.0', status: 'tagged', title: 'Hand-Up / Phaneron', body: 'Consent-first intake, dignity academy, aggregate matching board, case tracker. Alias by default, coarse locale only, nothing sent without the person.' },
  { version: '0.7.0', status: 'tagged', title: 'Enemies of the People', body: 'Evidence-first accountability atlas: case files, relationship graph, influence map, methodology, submit-evidence, theory; five-icon circular spring pills; formal SPEC.' },
  { version: '0.6.0', status: 'tagged', title: 'Living-Cost Observatory', body: 'Sector baskets (minimal vs flourishing), integral graph ∫(C−W)dt, untenability detector, equations, compare, data export. Sourced for GA/Gwinnett, modeled elsewhere and labeled.' },
  { version: '0.5.0', status: 'tagged', title: 'Refounding', body: 'Catch-all routing over an EDN-style route registry, spring pills, globe/map, i18n chrome ×6, ledger, news, infrastructure, 100 additions.' },
  { version: '0.4.0', status: 'tagged', title: 'National expansion', body: 'State/city/county localization, user/entity/business profiles with typology tags, politician photos + 5-year records + complex plane, social onboarding, Education civics micro-course, tabular sitemap, DB/auth scaffold.' },
  { version: '0.3.0', status: 'tagged', title: 'UI revamp', body: 'Tailwind/Radix/Motion, ui primitives + Cult/Tremor adaptations, resizable center pane, floating header, Geist typography.' },
] as const;

export const META_MODULES = [
  { dir: 'src/main', role: 'boot / init / secure + prelude', rule: 'prelude is a leaf: identity, version, policy constants; imports nothing from the app.' },
  { dir: 'src/routes', role: 'EDN-style route registry (data), matcher, generator', rule: 'registry/match are pure; generate.ts is build-only and owns all seed-data access for expansion.' },
  { dir: 'src/pages', role: 'exactly two files, forever', rule: '[...path].astro catch-all + sitemap.xml.ts. No parameterized route files; arbitrary routing lives in registry patterns.' },
  { dir: 'src/screens', role: 'one single-file .astro body per route pattern', rule: 'Screens never render <Layout>; title/description come from the registry. Lazy glob in screens/index.ts.' },
  { dir: 'src/layouts', role: 'app shell', rule: 'Sidebars, floating header/footer, rail. Lane A territory in v0.9.' },
  { dir: 'src/components', role: 'composed React islands + tokens.ts', rule: 'Feature composables; never contains ui/. Islands get slim serialized props, never seed JSON bundles.' },
  { dir: 'src/ui', role: 'one-primitive-per-file design system', rule: 'Radix + Motion + cva; ui/cult and ui/tremor are adaptations, not verbatim vendor copies.' },
  { dir: 'src/services', role: 'pure logic + repository adapters', rule: 'Local store now, DB adapter stub throws NotConfigured — no fake auth, ever.' },
  { dir: 'src/data', role: 'seed datasets with sources', rule: 'Every figure carries source, date, and CONFIRMED / INFERRED / UNVERIFIED / modeled status.' },
  { dir: 'src/i18n', role: '6 locale dictionaries (en/es/zh/tl/vi/ar)', rule: 'Chrome only, key parity enforced, RTL for Arabic. The public record is not machine-translated.' },
  { dir: 'src/styles', role: 'Tailwind v4 CSS-first theme', rule: '--polis-* tokens are the single palette source.' },
] as const;

/** Diagram sources for Lane C's MermaidDiagram component (see architecture screen). */
export const META_DIAGRAMS = [
  {
    id: 'request-flow',
    title: 'Request flow — registry to screen',
    chart: `flowchart LR
  URL[URL] --> CatchAll["pages/[...path].astro"]
  CatchAll --> Boot["main.boot() validate"]
  Boot --> Registry["routes/registry.ts (data)"]
  Registry --> Generate["routes/generate.ts expand"]
  Generate --> Screen["screens/*Screen.astro (lazy glob)"]
  Screen --> Layout["layouts/Layout.astro"]
  Screen --> Islands["components/* islands"]
  Islands --> Local["localStorage (pre-auth)"]
  Generate --> Seed["data/*.json|ts seed"]`,
  },
  {
    id: 'layer-boundaries',
    title: 'Import boundaries — dependencies point one way',
    chart: `flowchart TD
  Pages --> Main & Routes & Screens & Layouts
  Screens --> Components & Data & Services
  Components --> UI & Services & I18n
  Services --> Data & Prelude["main/prelude (leaf)"]
  Routes --> Prelude
  UI --> Utils["services/utils cn()"]`,
  },
  {
    id: 'federation',
    title: 'Decentralized node federation (projected, not live)',
    chart: `flowchart LR
  NodeA["Locale node A<br/>static app + own DB"] <-->|signed static exports| NodeB["Locale node B"]
  NodeB <-->|ledger / dossier syndication| NodeC["Locale node C"]
  Citizen["Citizen device<br/>keys + local cases"] --> NodeA`,
  },
] as const;

export const META_STACK = [
  { name: 'Astro', version: '^5.16.0', role: 'Static generation, catch-all routing, islands', note: 'SSG is the cost strategy: pages are files, not server work.' },
  { name: 'React / React DOM', version: '^19.2.0', role: 'Interactive islands only', note: 'Hydrate the instrument, not the document.' },
  { name: '@astrojs/react', version: '^4.4.2', role: 'Astro↔React integration', note: '' },
  { name: 'TypeScript', version: '^5.9.3', role: 'Types across registry, data, services', note: 'astro check is a PR gate (0 errors).' },
  { name: 'Tailwind CSS + @tailwindcss/vite', version: '^4.3.5', role: 'CSS-first theme, --polis-* tokens', note: 'No tailwind.config archaeology.' },
  { name: 'Radix UI primitives', version: 'avatar ^1.3.7 · dialog ^1.3.8 · popover ^1.5.1 · scroll-area ^1.4.7 · separator ^1.2.6 · slider ^1.7.3 · slot ^1.5.6 · switch ^1.4.8 · tabs ^1.2.8 · tooltip ^1.5.3', role: 'Accessible primitive behavior under POLIS styling', note: 'Behavior borrowed, look owned.' },
  { name: 'Motion', version: '^15.0.3', role: 'Spring pills, micro-interactions', note: 'Must honor prefers-reduced-motion.' },
  { name: 'TanStack Query / Table / Virtual / Form', version: '^5.109.0 / ^9.3.8 / ^3.15.5 / ^1.33.6', role: 'Directory cache, sortable official tables, virtualized feeds, validated drafting', note: 'TanStack Router deliberately rejected — fights Astro SSG.' },
  { name: 'Effect', version: '^4.2.2', role: 'Schema validation, typed data service, audit programs', note: 'Validation at the data boundary, not full-runtime UI.' },
  { name: 'Lucide React', version: '^1.96.0', role: 'Icon set', note: 'Icons are UI; emoji are not.' },
  { name: 'class-variance-authority / clsx / tailwind-merge', version: '^0.7.1 / ^2.1.1 / ^3.7.3', role: 'Variant + class composition (cn)', note: '' },
  { name: 'Fonts: Geist Variable / Instrument Serif / JetBrains Mono', version: '^6.0.1 / ^6.0.0 / ^6.0.1', role: 'Sans UI, serif italic accent, tabular mono figures', note: 'Self-hosted via Fontsource — no Google Fonts request.' },
  { name: 'Prettier (dev) / @astrojs/check (dev)', version: '^3.10.3 / ^0.9.6', role: 'Formatting (ui + utils scope), type check', note: 'No test runner in package.json yet — logged on /meta/issues.' },
] as const;

export const META_ISSUES = [
  { severity: 'high', title: 'No live accounts, DB, or sync', body: 'Profiles, posts, Hand-Up cases live in localStorage on one device. DB/auth is scaffolded (docs/DB_AUTH.md, db/schema.sql, repository stub that throws NotConfigured) — honest, but it means no cross-device identity, no real submissions, no moderation queue. Every social surface is a pre-auth preview and must keep saying so.' },
  { severity: 'high', title: 'Data depth is Gwinnett-deep, nation-shallow', body: 'Seeded counties/cities and 47 dossiers are real; most states are honest scaffolds. The national frame can over-promise: a scaffold route that looks finished is a small lie. Seeded-vs-scaffold labeling must stay visible at every drill-down level.' },
  { severity: 'high', title: 'Enemies/Ledger legal exposure', body: 'Case files name public power with exact legal-status labels and right of reply — the right design — but there is no counsel review, no correction SLA, no takedown workflow, and no insurance. One mislabeled allegation costs more than the entire infra budget. Needs a named editor and a pre-publication checklist before scale.' },
  { severity: 'high', title: 'No moderation, abuse, or safety system', body: 'Raise/feed/vote surfaces have no spam, brigading, harassment, or impersonation defenses because nothing is server-side yet. The day auth ships, this becomes the product. Budget human moderation before features (see /meta/costs: infra is the cheap part).' },
  { severity: 'medium', title: 'Version/documentation drift', body: 'README headlines v0.5.0 while package.json is 0.8.0 and this rebuild is 0.9.0; ARCHITECTURE.md is a v0.5.0 document. A system about receipts must keep its own. /meta is the correction; README/ARCHITECTURE refresh is a coordinator task.' },
  { severity: 'medium', title: 'No automated tests', body: 'package.json has build/check/format only. Registry validation at boot catches route malformation, but living-cost math, enemies scoring, and intake packet generation have no unit tests. The equations are the credibility — test them first.' },
  { severity: 'medium', title: 'i18n is chrome-deep', body: 'Six locales cover shell/nav/headings; dossiers, posts, and lessons stay in their source language by design. Right call over machine-translating the record, but a Spanish-speaking resident still cannot read the budget instrument. Human translation of top instruments is the unlock, not more keys.' },
  { severity: 'medium', title: 'Accessibility & visual QA debt', body: 'Radix primitives help, but there is no recorded screen-reader pass, contrast audit, or screenshot QA in-repo; spring-pill gestures need keyboard equivalents everywhere ([ ] exists — verify focus order). Claims of polish should be screenshot-backed.' },
  { severity: 'medium', title: 'Data freshness is manual', body: 'Seed JSON is regenerated from research by hand (gen_data.py). Officials, meetings, budgets, and living-cost inputs go stale silently. Every dataset needs an as-of date in UI (partially done) and a refresh cadence owner.' },
  { severity: 'medium', title: 'Single-operator bus factor', body: 'Author, editor, deployer, and funder are substantially one person; GitHub home is still gated (repo creation + app access), deploys are source-file uploads. The bundle is the transport. Federation/onboarding (/meta/onboarding) is the mitigation, not a nicety.' },
  { severity: 'low', title: 'Public-by-link surfaces', body: 'The deployment URL is public to anyone with the link and contains prospect-adjacent civic data. Fine for public officials/meetings/issues; never put private case data in seed files. Hand-Up data stays on-device — keep it that way in any sync design.' },
  { severity: 'low', title: 'Modeled numbers can be misread as measured', body: 'Living-cost locales outside GA are BEA-parity models with uncertainty bands. Bands are printed; screenshots will crop them out. Watermark modeled figures in exports.' },
] as const;

/**
 * Costs ledger. Assumptions (modeled, stated so they can be argued with):
 * per monthly active user — 25 pageviews, ~150 CDN requests, 8.75 MB
 * transfer, 40 API reads (~0.8 MB DB egress), 2 transactional emails,
 * 1.5 map loads, 0.5 MB cumulative stored files. Recommended-production
 * column: Vercel Pro + Supabase Pro from day one (no pause, backups,
 * commercial-safe). Lean column in docs/META_COSTS.md.
 */
export const META_COST_ASSUMPTIONS = [
  '25 pageviews / MAU / month · ~150 CDN requests · 8.75 MB transfer (cached static assets)',
  '40 API reads / MAU (~0.8 MB DB egress) · 2 transactional emails / MAU (digest discipline, no engagement bait)',
  '1.5 map loads / MAU on self-hosted PMTiles tiles (open stack), not per-load Mapbox billing',
  '0.5 MB cumulative stored files / MAU (text-first; photos moderated and compressed)',
  'Human costs excluded from infra totals and named separately — moderation, verification, legal, support are the real bill.',
] as const;

export const META_COST_SCENARIOS = [
  { users: 1000, label: '1k MAU', vercel: 20, supabase: 25, email: 0, mapsStorage: 2, domain: 1, misc: 0, total: 46, note: 'Lean actual today: ~$0 (Hobby + vercel.app subdomain + no DB). $46 is the honest production floor.' },
  { users: 10000, label: '10k MAU', vercel: 40, supabase: 30, email: 20, mapsStorage: 2, domain: 1, misc: 0, total: 93, note: 'Vercel Flat Rate CDN tier 1 (+$20) once CDN requests pass 1M; Supabase Small compute.' },
  { users: 100000, label: '100k MAU', vercel: 120, supabase: 75, email: 160, mapsStorage: 5, domain: 1, misc: 20, total: 381, note: 'Supabase 100k MAU included; email (200k/mo) becomes a top-2 line. Digest or die.' },
  { users: 1000000, label: '1M MAU', vercel: 320, supabase: 3195, email: 1085, mapsStorage: 20, domain: 1, misc: 100, total: 4721, note: 'Supabase MAU overage (900k × $0.00325 = $2,925) dominates. At this scale: self-host auth/Postgres or federate nodes — see below.' },
] as const;

export const META_COST_LINES = [
  { item: 'Hosting / CDN — Vercel', current: '$0 actual (Hobby, free tier)', list: 'Hobby $0: 100 GB transfer, 1M CDN requests, hard caps, non-commercial. Pro $20/mo platform fee incl. 1 deploying seat + $20 usage credit + Flat Rate CDN base (1M requests / 1 TB); CDN tiers +$20 (10M req / 50 TB), +$100 (50M), +$300 (150M); on-demand transfer from $0.15/GB.', source: 'vercel.com/pricing + plan docs, checked 2026-12-27…30' },
  { item: 'Database / Auth — Supabase (projected)', current: '$0 actual (not live; scaffold only)', list: 'Free $0: 500 MB DB, 50k MAU, 5 GB egress, 1 GB storage, pauses after 1 week idle. Pro from $25/mo: 100k MAU then $0.00325/MAU, 8 GB disk then $0.125/GB, 250 GB egress then $0.09/GB (cached $0.03), 100 GB storage then $0.0213/GB, $10 compute credit (Micro), daily backups.', source: 'supabase.com/pricing, checked 2026-12-30' },
  { item: 'Domain', current: '$0 actual (gwinnett-townhall.vercel.app)', list: '.org at Cloudflare Registrar (at-cost): $8.50 first year, $11.20/yr renewal ≈ $0.93/mo amortized. A civic instrument should own its name.', source: 'Cloudflare Registrar at-cost list, checked 2026-12-30' },
  { item: 'Email — Resend (projected)', current: '$0 actual (no sending yet)', list: 'Free $0: 3,000/mo, 100/day cap. Pro $20/mo: 50,000/mo, overage $0.90/1k. Scale: $160/mo 200k, $650/mo 1M ($0.65/1k), $825/mo 1.5M.', source: 'resend.com/pricing, checked 2026-12-30' },
  { item: 'Maps — open stack (PMTiles on R2)', current: '$0 actual (canvas globe, no tile vendor)', list: 'MapLibre + Protomaps PMTiles on Cloudflare R2: storage $0.0185/GB-mo from 2027-01-01 (10 GB free), Class B reads $0.36/M (10M free), egress $0. A regional archive is single-digit dollars. Contrast Mapbox GL JS: 50k loads free, then $5/1k — at 1.5M loads that is thousands/mo for the same pixels.', source: 'developers.cloudflare.com/r2/pricing (updated 2026-12-30); mapbox.com/pricing tiers checked 2026-12-12' },
  { item: 'Storage / bandwidth', current: '$0 actual', list: 'Covered inside Vercel/Supabase/R2 lines above. Bandwidth is a rounding error for a text-first static app; per-MAU auth and email are the meters that bite.', source: 'Derived from lines above' },
  { item: 'Observability / backups / misc', current: '$0 actual', list: 'Budgeted $0 → $20 → $100/mo across scenarios (log drains, backup retention, uptime, error tracking). Free tiers suffice until 100k MAU.', source: 'Modeled allowance, labeled as such' },
] as const;

export const META_FUNDING = [
  { title: 'No ads, no data sale, no engagement ranking — ever', body: 'The funding model is a governance statement: the moment POLIS sells attention, its rankings stop being leverage × feasibility. This is a constraint to design around, not a gap to apologize for.' },
  { title: 'Supporter math is embarrassingly small', body: 'At 10k MAU the full infra bill is $93/mo. If 1% of users give $5/mo, that is $500/mo — 5× infra. At 1M MAU, 0.1% giving $10/mo is $10,000/mo against $4,721 infra. Infra sustainability is not the hard problem; paying humans is.' },
  { title: 'Locale-node sponsorship', body: 'A county node costs ~$46/mo to run properly. A library system, union local, congregation, newsroom, or mutual-aid network can sponsor a node the way they sponsor a Little Free Library — named, capped, no editorial control, disclosed on the node page.' },
  { title: 'Grants + fiscal host', body: 'Civic-tech and journalism grants fit the verification/editorial work (the expensive human part). A fiscal host avoids incorporating before there is something to govern. Grant money funds people and audits, never ranking influence.' },
  { title: 'Decentralization as cost architecture', body: 'Federated locale nodes each sit on free/Pro tiers and syndicate signed static exports (ledger entries, dossiers, living-cost tables). No central 1M-MAU auth tax, no single takedown point, data portability by construction. Centralization is a billing and censorship vulnerability; the node model is the answer to both.' },
  { title: 'What money must never buy', body: 'Ranking position, case-file removal, rating changes, or silence. Right of reply is free. Correction is free. The ledger records sponsors too.' },
] as const;

export const META_SCORES = [
  { dimension: 'Civic intent clarity', score: 9, verdict: 'fulfills', note: 'Responsible citizenry, fact over propaganda, hand-ups, surgical accountability — legible in every surface name.' },
  { dimension: 'Novelty / differentiation', score: 8, verdict: 'fulfills', note: 'No incumbent combines ledger + living-cost math + enemies case files + hand-up intake in one townhall grammar.' },
  { dimension: 'Data honesty', score: 8, verdict: 'fulfills', note: 'CONFIRMED/INFERRED/UNVERIFIED, modeled bands, seeded-vs-scaffold, NotConfigured stubs. Rare and load-bearing.' },
  { dimension: 'Engineering architecture', score: 8, verdict: 'fulfills', note: 'Registry-as-data, one catch-all, lazy screens, one-way import boundaries, boot validation. Genuinely elegant.' },
  { dimension: 'Information architecture', score: 7, verdict: 'mostly', note: 'Instruments are coherent; sheer surface count (60+ routes) outruns first-run guidance.' },
  { dimension: 'Action conversion', score: 6, verdict: 'falls short', note: 'Raise/comment drafting exists; nothing is actually submitted server-side yet. The last mile is local.' },
  { dimension: 'Trust / legal readiness', score: 6, verdict: 'falls short', note: 'Labels and right-of-reply are right; counsel, correction SLA, and editor-of-record are absent.' },
  { dimension: 'Accessibility / i18n depth', score: 6, verdict: 'falls short', note: 'Radix + 6-locale chrome + RTL; no recorded SR/contrast audit, content untranslated.' },
  { dimension: 'Maintainability', score: 6, verdict: 'falls short', note: 'Clean boundaries, but no tests, manual data refresh, README drift, single operator.' },
  { dimension: 'UX first-run', score: 5, verdict: 'falls short', note: 'A new resident meets a control room. Welcome/onboarding exists; progressive disclosure does not yet.' },
  { dimension: 'Scalability / federation', score: 5, verdict: 'falls short', note: 'Static scaling is free; identity, moderation, and federation are designed, not built.' },
  { dimension: 'Sustainability', score: 4, verdict: 'fails (so far)', note: 'Infra is ~$46/mo; the human system around it is unfunded and single-person.' },
  { dimension: 'Community / moderation', score: 3, verdict: 'fails (so far)', note: 'No live community yet, therefore no moderation — the score is about readiness, and readiness is low.' },
] as const;

export const META_OVERALL = { concept: 8.5, instrument: 6.2, note: 'Concept 8.5/10, shipped instrument 6.2/10 (mean of dimensions). The gap is not ideas or code quality — it is live identity, editorial process, and funded humans.' };
