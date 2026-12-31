# POLIS Architecture Diagrams, Schema Catalog & Truth Production

Lane C (v0.9.0 meta): the system drawn, catalogued, and held to its own
rules. Canonical sources — this doc mirrors them, it does not replace them:

| Artifact | Path | What it is |
|---|---|---|
| Diagram component + definitions | `src/components/MermaidDiagram.tsx` | `ARCHITECTURE_DIAGRAMS` (7 definitions) + `<MermaidDiagram chart title/>` renderer |
| Schema catalog | `src/data/schema-catalog.ts` | 53 types · 433 fields · 49 relations, typed, pure data, for `/meta/architecture` |
| This doc | `docs/ARCHITECTURE_DIAGRAMS.md` | Approach, rendered-diagram sources, production rules, maintenance recipe |
| Dependency | `mermaid` (`^13.0.0`) | Client-side lazy chunk only; no other route pays for it |

## Rendering approach — fully rendered, never a code block

`MermaidDiagram` renders **SVG in the browser**, lazily:

1. `mermaid` is dynamically `import()`ed inside the island's effect, so Vite
   splits it into its own chunk. Only pages hydrating the island (today:
   `/meta/architecture`) download it. Static HTML carries a loading
   placeholder, not diagram source.
2. Theme-aware: `themeVariables` are read live from the `--polis-*` CSS
   custom properties on `<html>` (card/text/muted/gold/plum/rose/teal), and a
   `MutationObserver` on `data-theme` re-renders when the shell toggles
   dark/light. `rgba()` surface/border tokens fall back to solid tokens —
   mermaid's color parser gets hex it understands.
3. `securityLevel: 'strict'` — labels escaped, click directives inert. Chart
   text is repo-authored data, and is treated as untrusted anyway.
4. Renders are serialized through a promise queue (mermaid config is global;
   theme flips must not race), each render gets a unique id, and wide
   diagrams scroll horizontally (`min-w-[680px]` on the SVG) instead of
   shrinking into illegibility.
5. Error fallback: a parse/render failure shows an honest error card with the
   chart source and error behind `<details>`. The page never blanks, and a
   broken chart is visible as broken — not silently absent.

Usage (agreed contract with the meta architecture screen):

```astro
---
import MermaidDiagram, { ARCHITECTURE_DIAGRAM_LIST } from '../components/MermaidDiagram';
---
{ARCHITECTURE_DIAGRAM_LIST.map((d) => (
  <MermaidDiagram client:load id={d.id} title={d.title}
                  description={d.description} chart={d.chart} />
))}
```

`title` is the accessible name (painted only with `showTitle`, since screens
usually own their heading). Any mermaid source works — the meta screen's
`META_DIAGRAMS` (request flow, layer boundaries, federation) render through
the same component. All 10 charts (7 canonical + 3 meta) were validated
through `mermaid.render()` in Node before shipping; see Maintenance.

Why not pre-rendered SVG at build time? It would need a build script and a
checked-in SVG per theme, and the diagram would stop being data the meta
screen can list, filter, and re-theme. Lazy client rendering keeps one
source of truth (`ARCHITECTURE_DIAGRAMS`) and pays the bundle cost only
where diagrams actually appear.

## The seven diagrams

Structural, not count-based: module/route counts drift every version; the
boundaries are the invariant worth drawing. Sources below are verbatim from
`ARCHITECTURE_DIAGRAMS` — GitHub renders them; POLIS renders them as themed
SVG via the component.

### 1. Module typology map (`module-typology`)

Every src/* directory has exactly one job. Arrows point from importer to imported; dependencies flow one way, toward the prelude leaf.

```mermaid
flowchart TB
  subgraph entry["Entry — the only page components"]
    Pages["src/pages<br/>[...path].astro catch-all<br/>sitemap.xml.ts · data/*.json.ts"]
  end
  subgraph boot["Boot + routing as data"]
    Main["src/main<br/>boot / init / secure"]
    Prelude["src/main/prelude.ts<br/>leaf: identity, policy, path safety<br/>imports nothing"]
    Registry["src/routes/registry.ts + match.ts<br/>pure data + pure matching"]
    Generate["src/routes/generate.ts<br/>build-only expansion<br/>owns seed-data access"]
  end
  subgraph view["View"]
    Screens["src/screens<br/>one *Screen.astro per pattern<br/>never renders Layout"]
    Layout["src/layouts/Layout.astro<br/>app shell"]
    Components["src/components<br/>React islands + tokens.ts"]
    UI["src/ui<br/>one-primitive-per-file<br/>Radix + Motion + cva"]
  end
  subgraph logic["Logic + data"]
    Services["src/services<br/>repository · typology · local-store<br/>effect-data · locale-filter"]
    Data["src/data<br/>seed JSON + typed TS datasets"]
    I18n["src/i18n<br/>locale dictionaries"]
    Styles["src/styles/global.css<br/>Tailwind v4 · --polis-* tokens"]
  end
  Pages --> Main
  Pages --> Generate
  Pages --> Screens
  Pages --> Layout
  Main --> Prelude
  Main --> Registry
  Generate --> Registry
  Generate --> Services
  Generate --> Data
  Screens --> Components
  Screens --> Services
  Screens --> Registry
  Layout --> Components
  Layout --> Styles
  Components --> UI
  Components --> Services
  Components --> I18n
  Services --> Data
  Services --> Prelude
  UI -.->|"cn() only"| Services
```

### 2. Component architecture (`component-architecture`)

Screens compose islands; islands compose ui primitives. Hydrated code receives slim serialized props — seed JSON never crosses into the browser bundle.

```mermaid
flowchart LR
  subgraph build["Build time (Astro SSG)"]
    Screen["*Screen.astro<br/>page body, registry title"]
    Shell["Layout.astro shell<br/>header · rails · footer"]
  end
  subgraph islands["Hydrated islands (client:load)"]
    Feature["components/* feature islands<br/>feed · tables · graphs · forms"]
    ShellIslands["components/shell/*<br/>theme · search · account"]
    Diagram["components/MermaidDiagram<br/>lazy mermaid chunk"]
  end
  subgraph primitives["Design system"]
    UI["src/ui/* primitives<br/>button · card · tabs · dialog"]
    Adapted["src/ui/cult + src/ui/tremor<br/>adaptations, not vendor copies"]
    Tokens["components/tokens.ts<br/>type + card class tokens"]
  end
  subgraph clientState["Device-local state (pre-auth)"]
    LocalStore["services/local-store.ts<br/>profile · posts · progress"]
    Storage[("localStorage<br/>on this device only")]
  end
  Screen -->|"slim serialized props"| Feature
  Screen --> Diagram
  Shell --> ShellIslands
  Feature --> UI
  Feature --> Adapted
  Feature --> Tokens
  ShellIslands --> UI
  Feature --> LocalStore
  LocalStore <--> Storage
  Feature -.->|"never imports"| SeedJSON["routes/generate · services/data<br/>services/repository · seed JSON"]
```

### 3. Data flow (`data-flow`)

Sourced seed data is normalized once at build time, expanded into concrete routes, and rendered as static HTML. Device-local writes stay on the device.

```mermaid
flowchart LR
  subgraph sources["Provenance"]
    Public["Public record<br/>court · county · census · agency"]
    Editorial["Editorial research<br/>dossiers · ratings · estimates"]
  end
  subgraph seed["src/data — seed of record (git)"]
    JSON["*.json datasets<br/>locales · officials · ledger<br/>news · infrastructure · posts"]
    TypedTS["typed *.ts datasets<br/>enemies · handup · living-cost"]
  end
  subgraph normalize["Build-time normalization"]
    Repo["services/repository.ts<br/>tolerant loaders, honest scaffold"]
    DataSvc["services/data.ts<br/>Gwinnett corpus access"]
    Effect["services/effect-data.ts<br/>Effect Schema decode<br/>issues + actions"]
    Profile["components/profile/data.ts<br/>UnifiedProfile merge<br/>server-only"]
  end
  Generate["routes/generate.ts<br/>patterns x rows<br/>concrete paths + props"]
  HTML["Static HTML<br/>screen inside Layout"]
  Exports["sitemap.xml<br/>data/living-cost.json"]
  Island["React islands<br/>props only"]
  Local[("localStorage<br/>pre-auth writes")]
  Public --> JSON
  Public --> TypedTS
  Editorial --> JSON
  Editorial --> TypedTS
  JSON --> Repo
  JSON --> DataSvc
  JSON --> Effect
  JSON --> Profile
  TypedTS --> Generate
  Repo --> Generate
  DataSvc --> Generate
  Profile --> Generate
  Generate --> HTML
  Generate --> Exports
  HTML --> Island
  Island <--> Local
```

### 4. Routing and the catch-all (`routing-catch-all`)

One page component serves every URL. The registry is data; static patterns emit one path, collection patterns emit one path per seed row.

```mermaid
flowchart TD
  Registry["routes/registry.ts<br/>RouteDef literals<br/>id · pattern · screen · expansion"]
  Boot{"main.boot(screenNames)<br/>unique ids/patterns?<br/>pattern = expansion?<br/>screen exists?"}
  Fail["BootError<br/>build fails loudly"]
  Expand["routes/generate.ts expandRoutes()<br/>static: pattern itself<br/>collection: one row, one path"]
  Secure{"main.secure(urls)<br/>every path isSafeRoutePath?"}
  StaticPaths["pages/[...path].astro<br/>getStaticPaths()"]
  Load["screens/index.ts loadScreen(name)<br/>lazy glob, ErrorScreen fallback"]
  Render["Layout + Screen<br/>props + route + params"]
  Unknown["Unknown path<br/>dev / future SSR"]
  Match["routes/match.ts matchRoute()<br/>static beats param<br/>unknown resolves to error route"]
  Href["match.ts hrefFor(id, params)<br/>link by id, never by string"]
  Registry --> Boot
  Boot -->|"no"| Fail
  Boot -->|"yes"| Expand
  Expand --> Secure
  Secure -->|"no"| Fail
  Secure -->|"yes"| StaticPaths
  StaticPaths --> Load
  Load --> Render
  Unknown --> Match
  Match --> Load
  Registry --> Href
```

### 5. Schema entity-relationship map (`schema-er`)

Seed entities and how they join. Foreign keys are slugs/handles/state codes in JSON today; db/schema.sql mirrors the core tables for the future Postgres lane (not connected).

```mermaid
erDiagram
  STATE ||--o{ COUNTY : "state code"
  STATE ||--o{ CITY : "state code"
  COUNTY ||--o{ CITY : "county slug"
  STATE ||--o{ OFFICIAL : "state"
  STATE ||--o{ ENTITY : "state"
  STATE ||--o{ CITIZEN : "state"
  OFFICIAL ||--o{ RECORD : "officialSlug"
  OFFICIAL }o--o{ TAG : "tags"
  ENTITY }o--o{ TAG : "tags"
  CITIZEN ||--o{ POST : "authorHandle"
  POST }o--o{ TAG : "tags"
  ISSUE ||--o| DOSSIER_TEXT : "dossier_slug"
  LEDGER_CASE ||--|{ LEDGER_TIMELINE : "timeline"
  ENEMY_CASE ||--|{ ENEMY_CLAIM : "claims"
  NEWS_SOURCE ||--|{ EVIDENCE_LINK : "evidenceLinks"
  INFRA_SECTOR ||--|| INFRA_NODE : "tree root"
  INFRA_NODE ||--o{ INFRA_NODE : "children"
  EDUCATION_MODULE ||--|{ LESSON : "lessons"
  LOCALE_COST }o--|| LIVING_COST_SOURCE : "wageSourceId"
  STATE {
    string code PK
    string name
    boolean seeded
  }
  COUNTY {
    string slug PK
    string state FK
    boolean seeded
  }
  CITY {
    string slug PK
    string state FK
    string county FK
  }
  OFFICIAL {
    string slug PK
    string handle
    string typology
    string party
  }
  RECORD {
    string officialSlug FK
    string date
    string sourceUrl
  }
  ENTITY {
    string slug PK
    string typology
  }
  CITIZEN {
    string handle PK
    string typology
  }
  POST {
    string id PK
    string authorHandle FK
    string category
    string status
  }
  TAG {
    string slug PK
    string label
  }
  ISSUE {
    string slug PK
    string dossier_slug FK
    number score
  }
  DOSSIER_TEXT {
    string slug PK
    string title
  }
  LEDGER_CASE {
    string slug PK
    string legalStatus
    string lastReviewed
  }
  LEDGER_TIMELINE {
    string date
    string legalStatus
    string sourceUrl
  }
  ENEMY_CASE {
    string slug PK
    string role
  }
  ENEMY_CLAIM {
    string id PK
    string tier
    string status
    string sourceUrl
  }
  NEWS_SOURCE {
    string slug PK
    number totalScore
    string classification
  }
  EVIDENCE_LINK {
    string label
    string url
  }
  INFRA_SECTOR {
    string slug PK
    string label
  }
  INFRA_NODE {
    string id PK
    string label
  }
  EDUCATION_MODULE {
    string slug PK
    number minutes
  }
  LESSON {
    string slug PK
    string title
  }
  LOCALE_COST {
    string id PK
    string wageSourceId FK
    string dataQuality
  }
  LIVING_COST_SOURCE {
    string id PK
    number year
    string url
  }
```

### 6. Boot sequence — main and prelude (`boot-sequence`)

Boot is a build-time act. The prelude leaf supplies identity and policy; boot validates, generate expands, secure asserts, then pages exist.

```mermaid
sequenceDiagram
  autonumber
  participant Astro as Astro build
  participant CatchAll as pages/[...path].astro
  participant Main as main/main.ts
  participant Prelude as main/prelude.ts (leaf)
  participant Registry as routes/registry.ts
  participant Screens as screens/index.ts glob
  participant Generate as routes/generate.ts
  participant Layout as layouts/Layout.astro
  Astro->>CatchAll: getStaticPaths()
  CatchAll->>Main: boot(screenNames)
  Main->>Registry: read ROUTES
  Main->>Screens: screen names passed in
  Note over Main: validateRegistry — unique id/pattern,<br/>param pattern needs collection expansion,<br/>every screen file exists
  Main->>Prelude: init() reads version, origin, locale
  Prelude-->>Main: AppContext
  Main-->>CatchAll: AppContext (or BootError, build stops)
  CatchAll->>Generate: expandRoutes()
  Generate->>Registry: patterns + expansion sources
  Generate-->>CatchAll: ConcreteRoute list
  CatchAll->>Main: secure(urls)
  Main->>Prelude: isSafeRoutePath(each url)
  Prelude-->>Main: all safe, or BootError listing offenders
  CatchAll->>Screens: loadScreen(route.screen)
  Screens-->>CatchAll: Screen component
  CatchAll->>Layout: render Screen inside shell
  Layout-->>Astro: static HTML per concrete path
```

### 7. Evidence and truth pipeline (`evidence-truth-pipeline`)

A claim earns its label before it earns its place. Tier, exact status, source, and date travel with the claim; correction and exoneration re-enter at the same prominence.

```mermaid
flowchart TD
  Intake["Claim intake<br/>document · docket · reporting<br/>citizen submission"]
  Capture["Capture provenance<br/>sourceUrl + sourceName + date<br/>no source, no claim"]
  Tier{"Assign evidence tier<br/>conviction 1.0 · official-record 0.9<br/>court-filing 0.75 · reputable-reporting 0.55<br/>allegation-unverified 0"}
  Label["Exact status label<br/>charge is not finding<br/>settlement is not admission<br/>dismissal is not acquittal"]
  Validate{"Validate<br/>schema decode · safe slug<br/>public route only, no doxxing<br/>uncertain said in so many words"}
  Reject["Hold or reject<br/>labeled, never silently<br/>upgraded"]
  Score["Score the paper, not the person<br/>60 x tier + citation + verification<br/>allegation capped, weight zero"]
  Publish["Publish with receipts<br/>tier + status + source + date<br/>reply block attached"]
  Reply["Right of reply<br/>correction · exoneration<br/>acquittal · dismissal · pardon"]
  Assert{"Assert on every build<br/>registry + paths valid<br/>labels match legal posture"}
  Intake --> Capture
  Capture --> Tier
  Tier --> Label
  Label --> Validate
  Validate -->|"fails"| Reject
  Validate -->|"passes"| Score
  Score --> Publish
  Publish --> Reply
  Reply -->|"re-tier, correct in place<br/>dated correction note"| Capture
  Publish --> Assert
  Assert -->|"drift found"| Reject
```
## Schema catalog — `src/data/schema-catalog.ts`

Typed, pure data (no imports), safe in Astro frontmatter or a client island.
Derived by reading the actual sources each entry names: `src/data/*.json`
shapes, `src/data/*.ts` interfaces, the service types that normalize them
(`repository` / `typology` / `local-store` / `effect-data`), route/boot
types, and the `db/schema.sql` scaffold.

**53 types · 433 fields · 49 relations** (snapshot `2026-12-30`):

| Kind | Count | Examples |
|---|---|---|
| `seed-json` | 23 | StateLocale, NationalOfficial, LedgerCase, NewsSource, SeedPost |
| `typed-ts` | 13 | EnemyCase, EnemyClaim, HandupStat, LocaleCost, MetaContent |
| `derived` | 5 | Tag, TypologyMeta, PlanePosition, UnifiedProfile, CaseReputation |
| `local-device` | 6 | LocaleFilter, LocalPost, LocalProfile, EducationProgress, AuditEntry |
| `routing` | 4 | RouteDef, ConcreteRoute, RouteMatch, AppContext |
| `db-scaffold` | 2 | DB locales/users/officials/records; DB social graph (not live) |

Exports for `/meta/architecture`:

```ts
import {
  SCHEMA_CATALOG,        // SchemaType[] — id, name, kind, source, description,
                         // honesty, seededCount?, fields[], relations[], invariants[]
  SCHEMA_DATASETS,       // seed-json + typed-ts subset (36) for the catalog slot
  SCHEMA_CATALOG_SUMMARY, // { asOf, typeCount, fieldCount, relationCount, datasetCount, byKind }
  EVIDENCE_TIERS,        // the five tiers with weights
  PRODUCTION_RULES,      // 15 transform/validate/assert rules with enforcement sites
  VALIDATION_PIPELINE,   // 9 steps, claim-in to correction-back-in
  TRUTH_INVARIANTS,      // the reader-facing invariant list
  schemaTypeById,
} from '../data/schema-catalog';
```

Each `SchemaField` carries `name`, `type`, `required`, and optionally
`constraints`, `relation` (join target), and `provenance` (where the value's
authority comes from). Each type carries `honesty`
(`confirmed | inferred | unverified | modeled | mixed | editorial |
seed-example | local-device | scaffold-not-live`) and, where countable, a
`seededCount` snapshot — labeled a snapshot, never a live query.

### Known drift, documented not hidden

The catalog names shape disagreements instead of papering over them:

- **Plane confidence**: seed JSON stores `plane.confidence: "high"` (string);
  `services/typology` `PlanePosition.confidence` is `number` 0–1. Renderers
  must not assume the numeric form until seed migrates.
- **Lesson body**: seed stores `body: string[]`; `local-store` `Lesson.body`
  is `string`; `normalizeModules` coerces at the boundary.
- **Tags**: `locales.json` stores `string[]`; repository normalizes to
  `Tag[] { slug, label }`. Consumers read the normalized form.
- **Repository post href**: summary view derives `/post/[slug]`, but no such
  route exists in the registry — the href is a summary artifact, not a
  promise. Flagged in the `seed-post` entry.

## Production rules — transform / validate / assert

How truth is produced in POLIS. Full text with enforcement sites and failure
modes: `PRODUCTION_RULES` in the catalog. A rule with no enforcement site is
a wish; every rule names one.

### Transform — reformat, never upgrade

- **Provenance travels with the value.** Source, date, and honesty status are
  fields on the row (`sourceUrl`, `lastReviewed`, `status`, `dataQuality`,
  `UnifiedProfile.source`), preserved through normalization.
- **Never silently upgrade certainty.** Scaffold stays `seeded=false`,
  modeled stays labeled with `uncertaintyPct`, seed examples say EXAMPLE,
  `UNVERIFIED CONFLICTING` stays conflicting, allegation stays allegation.
- **Tolerant loaders, honest fallback.** Shape variance is normalized at one
  boundary (`repository.ts`, `normalizeModules`, `generate.ts`); missing data
  degrades to scaffold/empty/"none seeded yet" — never invented rows.

### Validate — tier, label, consent

- **Exact legal-status labels.** Charge ≠ finding; settlement ≠ admission;
  dismissal ≠ acquittal; civil ≠ criminal; impeachment is a charge;
  pardon/commutation labeled as themselves. Closed `legalStatus` vocabulary
  (`docs/LEDGER_POLICY.md`), exact-posture `statusLabel`.
- **Tier before place.** A case opens only with documented paper at
  conviction / official-record / court-filing / reputable-reporting, sourced
  and dated. Allegation-unverified alone never opens a case and never scores.

  | Tier | Weight | Meaning |
  |---|---|---|
  | `conviction` | 1.00 | Criminal conviction by a court |
  | `official-record` | 0.90 | Government/regulatory/court record or official statement |
  | `court-filing` | 0.75 | Charges, civil claims, settlements, judgments, dismissals as filed/decided |
  | `reputable-reporting` | 0.55 | Named reputable outlet; secondary summaries labeled as such |
  | `allegation-unverified` | 0 | Unauthenticated material — carried, labeled, never scored |

  Claim score = `60 × tierWeight + 20 cited + 15 primary-verified + ≤5
  justification`, allegation capped at 20 and weighted 0 in aggregates
  (`src/services/enemies.ts`). The score measures the paper, not the person;
  graph placement (benefit/harm direction) is reported, never recomputed
  from scores, because direction is judgment a formula must not hide.
- **Public route only, no doxxing.** No home addresses, private contacts, or
  family details in any shape — including `db/schema.sql`, which has no
  private contact columns by design.
- **Schema decode at the boundary.** Issues/actions decode through Effect
  Schema; failure throws `DataError` naming the source file.
- **Reply, correction, exoneration at equal prominence.** Every case carries
  a reply/correction path; verified corrections re-tier in place with a
  dated note; acquittals/reversals/dismissals are first-class entries.
- **Uniform criteria, labeled editorial judgment.** News weights sum to 100
  and apply to friendly outlets too; ally scores, plane positions, and
  propaganda classification are labeled editorial with basis attached;
  citizen votes display beside editorial scores, never overwrite them.
- **Consent-first, coarse place, k-anonymity.** Hand-Up is alias-by-default,
  never sent without the person; Phaneron aggregates display only at k ≥ 5,
  city/zone granularity; profiles carry city/county/state only.

### Assert — build-time gates

- **Boot asserts the registry** (`main.boot()`): unique ids/patterns, `/`
  patterns, `*Screen` files exist, `[param]` ⇔ collection expansion.
  Violation = `BootError`, build stops.
- **Secure asserts every concrete path** (`main.secure()` +
  `isSafeRoutePath`): unsafe seed slugs dropped at expansion; every offender
  listed, not one-at-a-time.
- **PUBLIC_-only env gate** (`prelude.publicEnv`): non-`PUBLIC_` names return
  `undefined`; the prelude is bundle-safe by construction.
- **Import boundaries**: prelude is a leaf; registry/match are pure;
  `generate.ts` is build-only; islands never import seed-bundling modules and
  receive slim props; screens never render `Layout`.
- **Honest stubs**: `DbRepository` throws `NotConfiguredError`; local state
  says "on this device"; unseeded locales say scaffold. POLIS never claims
  accounts, a database, or moderation exist before they do.

### Validation pipeline (9 steps)

`VALIDATION_PIPELINE` in the catalog, end to end: (1) capture provenance at
intake → (2) tier + exact label → (3) public-route/consent/inclusion checks
→ (4) normalize preserving provenance → (5) schema-decode + score →
(6) boot asserts registry → (7) expand + secure paths + sitemap from the
same expansion → (8) static render, islands with slim props, diagrams as
SVG with error fallback → (9) right-of-reply loop re-enters at step 1.

### Truth invariants

The reader-facing list (`TRUTH_INVARIANTS`): charges are not findings;
allegation is labeled and unscored; no source, no claim; scaffold/modeled/
seed-example/UNVERIFIED are labels on the row; public routes only;
correction at equal prominence; editorial judgment labeled with basis;
device-local state says so; boot/secure gate generation; provenance survives
normalization.

## Maintenance recipe

- **Add a diagram**: add one entry to `ARCHITECTURE_DIAGRAMS` (id, title,
  description, chart), render it where needed, and mirror the block here.
  Keep it structural — no counts that drift.
- **Add a dataset/type**: add one `SchemaType` entry with fields, relations,
  invariants, honesty, and source path. Relations must point at catalog ids;
  `appliesTo` in production rules likewise.
- **Re-validate diagrams** (all charts must render, zero warnings):

  ```sh
  node --input-type=module -e "
  import fs from 'node:fs'; import mermaid from 'mermaid';
  mermaid.initialize({startOnLoad:false, securityLevel:'strict', theme:'base'});
  const src = fs.readFileSync('src/components/MermaidDiagram.tsx','utf8');
  const charts = [...src.matchAll(/chart: \`([^\`]+)\`/g)].map(m => m[1]);
  for (let i=0;i<charts.length;i++) {
    const r = await mermaid.render('v'+i, charts[i].trim());
    console.log(i, r.diagramType, r.warnings.length);
  }"
  ```

- **Re-check catalog integrity**: bundle `src/data/schema-catalog.ts` with
  esbuild and assert no duplicate ids and every relation/rule target
  resolves (done at ship: 53 types, 0 duplicates, 0 dangling references).
- **Gates**: `npm run build` and `astro check` (repo-wide; other lanes'
  in-flight screens can fail these independently of this lane).
