import { useEffect, useId, useRef, useState } from 'react';
import { card, h3, mono, muted, small } from './tokens';

/**
 * POLIS Mermaid diagrams — rendered SVG, never a raw code block.
 *
 * Approach: client-side, lazy. `mermaid` is dynamically imported inside the
 * effect below, so it lands in its own chunk that only pages hydrating this
 * island pay for (today: /meta/architecture). Nothing mermaid-shaped is in
 * the SSR/static HTML except the loading placeholder, and no other route's
 * bundle grows. Rendering is theme-aware: themeVariables are read live from
 * the --polis-* CSS custom properties on <html>, and a MutationObserver on
 * data-theme re-renders when the shell toggles dark/light.
 *
 * Contract (agreed with the /meta/architecture screen):
 *   <MermaidDiagram client:load chart={string} title? id? />
 * `title` is the accessible name; it is only painted when `showTitle` is set
 * (the architecture screen already renders its own <h3> per diagram).
 * On a parse/render failure the island shows an honest error card with the
 * source behind a <details> — a broken chart degrades, it never blanks.
 *
 * securityLevel 'strict': diagram text is repo-authored data, but labels are
 * still escaped and click/interaction directives are inert.
 */

export interface DiagramDefinition {
  id: string;
  title: string;
  description: string;
  chart: string;
}

export type ArchitectureDiagramId =
  | 'module-typology'
  | 'component-architecture'
  | 'data-flow'
  | 'routing-catch-all'
  | 'schema-er'
  | 'boot-sequence'
  | 'evidence-truth-pipeline';

/**
 * The canonical architecture diagram set. Definitions are plain data so the
 * meta screen, docs/ARCHITECTURE_DIAGRAMS.md, and tests all read one source.
 * Structural, not count-based: module/route counts drift every version, the
 * boundaries are the invariant worth drawing.
 */
export const ARCHITECTURE_DIAGRAMS: Record<ArchitectureDiagramId, DiagramDefinition> = {
  'module-typology': {
    id: 'module-typology',
    title: 'Module typology map',
    description:
      'Every src/* directory has exactly one job. Arrows point from importer to imported; dependencies flow one way, toward the prelude leaf.',
    chart: `flowchart TB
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
  UI -.->|"cn() only"| Services`,
  },
  'component-architecture': {
    id: 'component-architecture',
    title: 'Component architecture',
    description:
      'Screens compose islands; islands compose ui primitives. Hydrated code receives slim serialized props — seed JSON never crosses into the browser bundle.',
    chart: `flowchart LR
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
  Feature -.->|"never imports"| SeedJSON["routes/generate · services/data<br/>services/repository · seed JSON"]`,
  },
  'data-flow': {
    id: 'data-flow',
    title: 'Data flow',
    description:
      'Sourced seed data is normalized once at build time, expanded into concrete routes, and rendered as static HTML. Device-local writes stay on the device.',
    chart: `flowchart LR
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
  Island <--> Local`,
  },
  'routing-catch-all': {
    id: 'routing-catch-all',
    title: 'Routing and the catch-all',
    description:
      'One page component serves every URL. The registry is data; static patterns emit one path, collection patterns emit one path per seed row.',
    chart: `flowchart TD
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
  Registry --> Href`,
  },
  'schema-er': {
    id: 'schema-er',
    title: 'Schema entity-relationship map',
    description:
      'Seed entities and how they join. Foreign keys are slugs/handles/state codes in JSON today; db/schema.sql mirrors the core tables for the future Postgres lane (not connected).',
    chart: `erDiagram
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
  }`,
  },
  'boot-sequence': {
    id: 'boot-sequence',
    title: 'Boot sequence — main and prelude',
    description:
      'Boot is a build-time act. The prelude leaf supplies identity and policy; boot validates, generate expands, secure asserts, then pages exist.',
    chart: `sequenceDiagram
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
  Layout-->>Astro: static HTML per concrete path`,
  },
  'evidence-truth-pipeline': {
    id: 'evidence-truth-pipeline',
    title: 'Evidence and truth pipeline',
    description:
      'A claim earns its label before it earns its place. Tier, exact status, source, and date travel with the claim; correction and exoneration re-enter at the same prominence.',
    chart: `flowchart TD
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
  Assert -->|"drift found"| Reject`,
  },
};

export const ARCHITECTURE_DIAGRAM_LIST: DiagramDefinition[] =
  Object.values(ARCHITECTURE_DIAGRAMS);

export interface MermaidDiagramProps {
  /** Mermaid source text (flowchart / erDiagram / sequenceDiagram / …). */
  chart: string;
  /** Accessible name for the rendered figure. */
  title?: string;
  /** Optional caption painted under the diagram. */
  description?: string;
  /** Stable id seed; defaults to the title slug / React useId. */
  id?: string;
  /** Paint the title above the diagram (off when the screen owns the heading). */
  showTitle?: boolean;
  className?: string;
}

/* ------------------------------------------------------------ lazy loader */

type MermaidApi = (typeof import('mermaid'))['default'];

let mermaidPromise: Promise<MermaidApi> | undefined;
const loadMermaid = (): Promise<MermaidApi> => {
  mermaidPromise ??= import('mermaid').then((mod) => mod.default);
  return mermaidPromise;
};

/** Serialize renders: mermaid config is global, theme flips must not race. */
let renderQueue: Promise<unknown> = Promise.resolve();
const enqueue = <T,>(job: () => Promise<T>): Promise<T> => {
  const run = renderQueue.then(job, job);
  renderQueue = run.catch(() => undefined);
  return run;
};

const cssVar = (name: string, fallback: string): string => {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  // Mermaid's color parser wants hex/rgb it understands; rgba() tokens
  // (surfaces, borders) fall back to the solid token supplied by the caller.
  return value && !value.startsWith('rgba') ? value : fallback;
};

function themeVariables(): Record<string, string> {
  const bg = cssVar('--polis-bg', '#0a1128');
  const cardBg = cssVar('--polis-card', '#131c3f');
  const text = cssVar('--polis-text', '#fff6e5');
  const mutedText = cssVar('--polis-muted', '#c7cdea');
  const gold = cssVar('--polis-gold', '#e8c476');
  const plum = cssVar('--polis-plum', '#1d3a75');
  const rose = cssVar('--polis-rose', '#ff9db0');
  const teal = cssVar('--polis-teal', '#7fe3c3');
  return {
    background: bg,
    primaryColor: cardBg,
    primaryTextColor: text,
    primaryBorderColor: gold,
    secondaryColor: plum,
    secondaryTextColor: text,
    secondaryBorderColor: rose,
    tertiaryColor: bg,
    tertiaryTextColor: mutedText,
    tertiaryBorderColor: mutedText,
    lineColor: mutedText,
    textColor: text,
    mainBkg: cardBg,
    nodeBorder: gold,
    clusterBkg: bg,
    clusterBorder: mutedText,
    titleColor: text,
    edgeLabelBackground: cardBg,
    actorBkg: cardBg,
    actorBorder: gold,
    actorTextColor: text,
    actorLineColor: mutedText,
    signalColor: text,
    signalTextColor: text,
    labelBoxBkgColor: plum,
    labelBoxBorderColor: gold,
    labelTextColor: text,
    loopTextColor: text,
    noteBkgColor: plum,
    noteTextColor: text,
    noteBorderColor: teal,
    fontFamily:
      "'Geist Variable', Geist, ui-sans-serif, system-ui, sans-serif",
    fontSize: '13px',
  };
}

let renderCounter = 0;

/* --------------------------------------------------------------- component */

export function MermaidDiagram({
  chart,
  title,
  description,
  id,
  showTitle = false,
  className,
}: MermaidDiagramProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [svg, setSvg] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const [themeTick, setThemeTick] = useState(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Re-render when the shell flips data-theme; themeVariables are read live.
  useEffect(() => {
    const observer = new MutationObserver(() => setThemeTick((n) => n + 1));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    setError(undefined);
    enqueue(async () => {
      const mermaid = await loadMermaid();
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'base',
        themeVariables: themeVariables(),
        flowchart: { curve: 'basis' }, // v13 core draws SVG text labels only
        er: { useMaxWidth: true },
        sequence: { useMaxWidth: true, wrap: true },
      });
      const renderId = `polis-mermaid-${(id ?? reactId).replace(/[^a-zA-Z0-9_-]/g, '-')}-${++renderCounter}`;
      const result = await mermaid.render(renderId, chart.trim());
      return result.svg;
    })
      .then((rendered) => {
        if (!cancelled && mounted.current) setSvg(rendered);
      })
      .catch((err: unknown) => {
        if (!cancelled && mounted.current) {
          setSvg(undefined);
          setError(err instanceof Error ? err.message : String(err));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [chart, id, reactId, themeTick]);

  const label = title ?? 'POLIS architecture diagram';

  return (
    <figure className={className} aria-label={label}>
      {showTitle && title ? <figcaption className={h3}>{title}</figcaption> : null}
      {error ? (
        <div
          role="alert"
          className={`${card} border-polis-rose/60`}
          data-mermaid-error={id ?? reactId}
        >
          <p className={`${small} font-semibold text-polis-rose`}>
            Diagram failed to render{title ? `: ${title}` : ''}.
          </p>
          <p className={`${small} ${muted} mt-1`}>
            The chart source is preserved below; the page itself is unaffected.
          </p>
          <details className="mt-2">
            <summary className={`${small} cursor-pointer font-semibold`}>
              Chart source and error
            </summary>
            <pre className={`${mono} ${small} ${muted} mt-1 overflow-x-auto whitespace-pre`}>
              {chart}
              {'\n\n'}
              {error}
            </pre>
          </details>
        </div>
      ) : svg ? (
        <div
          role="img"
          aria-label={label}
          className="overflow-x-auto [&_svg]:h-auto [&_svg]:min-w-[680px] [&_svg]:max-w-full"
          // Mermaid output under securityLevel 'strict': labels escaped,
          // interactions inert. Chart text is repo-authored data.
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div
          aria-busy="true"
          aria-label={`Rendering ${label}`}
          className={`${card} flex min-h-40 items-center justify-center`}
        >
          <p className={`${small} ${muted}`}>Rendering diagram…</p>
        </div>
      )}
      {description ? (
        <figcaption className={`${small} ${muted} mt-2`}>{description}</figcaption>
      ) : null}
    </figure>
  );
}

export default MermaidDiagram;
