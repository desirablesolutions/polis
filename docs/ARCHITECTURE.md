# POLIS Architecture — v0.5.0 typology refound

POLIS (People's Oversight & Local Intelligence System) is a static Astro 5 +
React 19 + Tailwind 4 app. v0.5.0 refounded the module typology: routing is
data, page bodies are screens, and there is exactly one page component.
Every v0.4.0 URL is preserved; v0.5.0 adds map / ledger / news /
infrastructure / additions / offline / error surfaces. Routing details and
the add-a-route recipe live in `docs/ROUTING.md`.

## Module map

```
src/
  main/        boot / init / secure + prelude (identity, policy, leaf constants)
    prelude.ts   POLIS_VERSION, origin, locales, secure headers, path safety,
                 PUBLIC_-only env gate. Imports nothing from the app.
    main.ts      boot() validates registry+screens, init() derives app
                 context, secure() asserts concrete paths are safe.
    index.ts     the only public entry: import { boot, init, secure } from '../main'
  routes/      the route table as data (EDN-style nested literals)
    registry.ts  ROUTE_GROUPS / ROUTES: id, pattern, screen, title,
                 description, about, group, expansion. Pure data, no imports
                 from the app — safe anywhere, including the browser.
    match.ts     matchRoute() (unknown -> error route), hrefFor(id, params),
                 fillPattern(), normalizePath(). Pure.
    generate.ts  expandRoutes(): patterns x seed data -> concrete paths with
                 props/title/description. BUILD/SERVER ONLY (bundles JSON).
    index.ts     barrel for registry+match (generate imported directly).
  pages/       exactly two files, forever:
    [...path].astro  catch-all router: boot + secure + getStaticPaths from
                     the registry, lazy screen import, Layout wrap,
                     unknown -> ErrorScreen.
    sitemap.xml.ts   machine sitemap from the same expansion (system
                     surfaces excluded).
  screens/     single-file .astro page bodies, one per route pattern
               (AgoraScreen, PersonScreen, NewsSourceScreen, ...).
               Screens never render <Layout>; title/description come from
               the registry. index.ts holds the lazy screen glob.
  layouts/     Layout.astro — app shell (sidebars, header, dock, rail).
  components/  composed React islands + shell/feed/profile/social, and the
               former src/features/ instruments (Gasp, Composer, Onboarding,
               EducationProgress, ComplexPlane, PeopleTable, RecordTable,
               CommentForm) plus tokens.ts (shared type/card class tokens).
  ui/          one-primitive-per-file design system (Radix + Motion + cva),
               ui/cult/ and ui/tremor/ adaptations. See vendor table below.
  services/    former src/lib/: repository.ts (locale/profile seed access +
               DB stub), data.ts (Gwinnett JSON access), typology.ts,
               local-store.ts (pre-auth device store + normalizers),
               effect-data.ts (Effect schema/service), utils.ts (cn()).
  data/        seed JSON (locales, officials, entities, users, posts,
               education, ledger, infrastructure, news, additions, ...).
  i18n/        locale dictionaries.
  styles/      global.css — Tailwind v4 CSS-first theme (--polis-* tokens).
```

`src/features/` and `src/lib/` no longer exist. Import `cn` from
`../services/utils` (or `@/services/utils` via the Vite alias in
astro.config.mjs).

## Import boundaries

Dependencies point one way; a lower layer never imports a higher one.

| Layer | May import | Must never import |
|---|---|---|
| `main/prelude` | nothing (leaf) | anything in the app |
| `routes/registry`, `routes/match` | registry only | data, services, screens, components |
| `main/main` | `main/prelude`, `routes/registry` | screens, components, data |
| `services/*` | `main/prelude`, `data/*` | routes, screens, components, ui |
| `routes/generate` | registry, match, prelude, services, data, `components/profile/data` (server-only profile layer, historical location) | screens, ui, client islands |
| `ui/*` | `services/utils` (cn), other ui | routes, screens, data, services beyond utils |
| `components/*` | ui, services, i18n, tokens | routes/generate, screens, pages |
| `screens/*` | components, ui, services, data, routes/registry+match, main/prelude | pages, layouts (no `<Layout>` in a screen), routes/generate except SitemapScreen |
| `layouts/*` | components, services, styles | screens, routes/generate |
| `pages/[...path]` | main, routes/*, screens, layouts | data directly (go through generate) |

Client islands (anything hydrated with `client:*`) must never import
`routes/generate`, `services/repository`, `services/data`, or
`components/profile/data` — those bundle seed JSON. Islands receive slim
serialized props from screens instead. Registry + match are pure and safe
to import in the browser (link by `hrefFor('person', { slug })`).

## Boot sequence

Static build, so boot is a build-time act: `pages/[...path].astro`
`getStaticPaths()` calls `main.boot(screenNames)` — duplicate ids/patterns,
pattern/expansion mismatches, and missing screen files fail the build —
then `expandRoutes()` and `main.secure(urls)` (path-safety gate) before
generating. Version identity lives in `main/prelude.ts` (`POLIS_VERSION`);
`services/repository.ts` re-exports it for existing importers.

## Screens and props

A screen receives the same props its v0.4.0 page received (`{ c }`, `{ s }`,
`{ p }`, `{ issue }`, `{ mod, nextModule }`, `{ profile, records }`, ...)
plus `route` (the ConcreteRoute) and `params`. Addenda detail screens
receive the data row as `entry` plus a named alias (`ledgerCase`, `sector`,
`source`). See `docs/ROUTING.md` for the full contract.

## Layout basis (Arepo screenshot, logical mapping only)
Familiar X-desktop muscle memory, opposite soul: logo top-left; large icon+label nav (Agora, Explore/Structure, Deadlines w/ badge, Watchlist/People, Orgs, Meetings, Audit/Budget, Issues, Saved/Playbook, Your Node, More/Sources); big pill CTA "Raise / Draft comment"; citizen-node profile card; center hairline column, sticky tabs For Gwinnett / Watching / Deadlines / Wins (gold indicator); feed cards avatar/name/provenance/action bar; right rail pill Cmd-K search, "Happening in Gwinnett", budget anatomy, who-to-watch, Show more. Ethos inverted: no ads, no engagement bait, no outrage ranking; sourced/dated/actionable, ranked leverage × feasibility. No X branding/assets copied.

## Vendor decisions
| Source | License | Decision | What POLIS took | Rejected / why |
|---|---|---|---|---|
| Tremor Raw (tremorlabs/tremor) | Apache-2.0 | **Adapted in src/ui/tremor/** | TremorBarList/DonutChart/SparkChart/Tracker/ProgressBar/CategoryBar with Tremor-shaped props, SVG rendering; core BarList/Donut/Sparkline/Tracker/Stat share code | Recharts dep; verbatim file copy (security check on cloned tree) |
| TanStack Query | MIT | **Adopt pkg** v5 | People directory cache layer | Static pages don't need it |
| TanStack Table | MIT | **Adopt pkg** v9 | Sortable/filterable 47-official table, aria-sort | — |
| TanStack Virtual | MIT | **Adopt pkg** | Virtualized directory rows | Dossier prose (find-in-page/print) |
| TanStack Form | MIT | **Adopt pkg** v1 | Validated comment drafting | Simple search (native) |
| TanStack Router | MIT | Reject | Copied search-param-state idea only | Fights Astro file routing/SSG |
| TanStack Store/Pacer | MIT, pre-1.0/beta | Defer | localStorage + module state suffices now | API churn; revisit cross-island |
| Effect (effect.website) | MIT | **Adopt pkg** | Schema validation of issues/actions, Context.Service + Layer data service, typed DataError, audit append program w/ Schedule retry | Full runtime for UI state |
| Dashral | MIT free / Pro paid | Vendor-pattern (primary quarry) | App-shell/sidebar logic, metric cards, SVG charts, timeline, command, empty/skeleton, scroll-shadow | Pro, Motion editions, AI blocks, Next-isms, wholesale dep (young upstream) |
| beUI starc007 | MIT / Pro paid | Vendor-pattern | Command palette, animated tabs, micro-interactions (bookmark/copy), number animation | Casino, sounds, shaders, agent chat, Motion dep for one button |
| React Bits | MIT + Commons Clause | Inspire only, original code | AnimatedCounter, GradientText, Marquee, Spotlight patterns re-implemented | Vendoring source into downloadable zip = redistribution risk; WebGL/cursor/scramble a11y+perf |
| Cult UI (nolly-studio/cult-ui) | MIT | **Adapted in src/ui/cult/ + core** | HaloBadge/HaloButton/BorderBeamCard/DirectionAwareTabs/CollabAvatar/FeatureVoting/GradientHeading/RollingNumber/ExpandableCard/MorphSurface; core Poll/Dock/Expandable/PromptComposer/CopyButton/SpotlightCard | Verbatim file copy (security check); WebGL/mockup families (below) |

## Gasp features
Budget simulator (sliders → per-resident + tradeoff math), leverage matrix explorer (Effect-validated issues), comment-script generator, citizen audit trail (seed: confirmation 90164), Cmd-K everything, TanStack people table, deadline bell/countdown ring, power-flow widget.

## Quality gates
`npm run build`; `astro check`; `npm run format` (Prettier over src/ui + utils + astro.config). Bundle: largest islands PeopleTable ~190kB raw, Gasp ~96kB, client runtime ~207kB (gzip roughly 1/3) — paid only on pages hydrating them. A11y: landmarks, aria-sort/selected/pressed, focus rings, reduced-motion, print CSS. Mobile: glass topbar + floating bottom nav.

## Cult UI full-catalog coverage (cult-ui.com/llms.txt, checked 2026-12-29)
Catalog 134 documented components (MIT, shadcn registry, Tailwind v4 + Motion). v3 installs Tailwind v4 + Motion + Radix for real, so Cult patterns now run on their native stack. Adapted set lives in `src/ui/cult/` (10 components) plus core Poll/Dock/Expandable/PromptComposer/CopyButton/SpotlightCard/Marquee/GradientText/AnimatedCounter; remainder mapped to explicit skip reasons below — every catalog family accounted for.

| Cult UI family (examples) | POLIS primitive | Where used |
|---|---|---|
| Halo Badge/Button/Card/Input/Search/Tabs/Switch/Progress/Segmented/Toggle | Badge, Button, Card, SearchInput, Tabs, Switch, Progress | feed, Cmd-K, people filters, budget |
| Border Beam / Cosmic / Metal / Halo buttons | Button primary + SpotlightCard rim | Raise CTA, simulator |
| Dock | floating glass bottom nav | mobile |
| Direction Aware / Halo Tabs | Tabs (gold indicator) | feed, people |
| Choice/Feature Poll, Poll Widget, Feature Voting | leverage matrix + BarList result bars | /issues |
| Analytics Chart, Illustration Graph | Sparkline, BarList, Donut | budget, widgets |
| Collab Avatar, Avatar patterns | Avatar monograms | feed, people |
| Copy Button | copy-link/draft actions | feed, composer, script gen |
| Expandable, Side Panel, Floating Panel, Popover/Form | Dialog/Sheet, deadline bell popover | shell |
| Gradient Heading, Text Animate, Rolling Number | GradientText, AnimatedCounter | hero, playbook, audit |
| Edge Blur, Distorted/Fluted Glass, Texture Overlay | glass chrome + aurora blooms (CSS) | shell, sidebars |
| Family Button/Drawer, Morph Surface | composer card, mobile nav | feed |
| Kanban, Sortable List | action queue ordering pattern (static ranked feed) | feed |
| Prompt Composer/Library, AI Instructions | composer + script generator (civic, not AI chat) | feed, playbook |
| Onboarding, Intro Disclosure | playbook 30/60/90 ladder | /playbook |
| Timeline-adjacent / Feature Sticky | Timeline | audit trail |

**Explicitly not used, with reason:** Apple device mockups (iPhone/Watch/Keyboard/Display), Mac Screen, Browser Window — no civic use, brand mockups. Hero WebGL shaders (Color Panels/Dithering/Heatmap/Liquid Metal), Globe COBE, Shader Lens, Grid Beam, Canvas Fractal, AI Blob Warp, Lightboard, 3D Carousel, Hover Video — WebGL/canvas cost + vestibular/a11y risk on low-end devices. Circuit/Gateway/Fluid illustrations, Illustration * set, SVG Bands/Shapes, Squiggle, Merging Bubbles, Security Checkpoint — decorative illustration, no data value. Pixel Heading/Paragraph, Text GIF, Terminal Animation — typography gimmicks vs civic legibility. Neumorph/Texture/Organic/Shadow/Shift/Cutout/Folded/Minimal cards + buttons — duplicate Card/Button variants; one card system wins. Color Picker, Halo Dropzone/Select/Toast/Notification/Field — no current form need (TanStack Form + native select cover it); Toast deferred. Logo/Loading/Feature carousels, Marketing sections — landing-page patterns, POLIS is an instrument not a landing page. Dynamic Island — phone-chrome mimicry. Code Block/File Icons — dev-docs only (README covers it).
