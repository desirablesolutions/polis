# POLIS /meta — Integration snippet (v0.9.0, Lane B → coordinator)

Lane B authored: `src/data/meta.ts`, `src/screens/Meta*Screen.astro` (9),
`docs/META_ANALYSIS.md`, `docs/META_COSTS.md`, this file.
Coordinator/Lane A applies the two edits below (registry + i18n are
shared files; Lane B did not touch nav/pill/layout/styles).
Sitemap (human + XML) regenerates from the registry automatically —
no sitemap edit needed.

## 1 · Route registry — add group before `system` in `src/routes/registry.ts`

```ts
  {
    group: 'meta',
    label: 'Meta',
    routes: [
      { id: 'meta', pattern: '/meta', screen: 'MetaScreen', title: 'Meta — POLIS in the open · POLIS', description: 'POLIS describing itself: architecture, stack, versioning, known issues, costs ledger, onboarding, novelty, and critical analysis. Current version 0.9.0.', about: 'Meta index — version, README summary, changelog', expansion: STATIC },
      { id: 'meta-architecture', pattern: '/meta/architecture', screen: 'MetaArchitectureScreen', title: 'Architecture — Meta · POLIS', description: 'POLIS architecture: EDN-style route registry, catch-all routing, lazy screens, module typology and import boundaries, with diagrams and schema catalog.', about: 'Architecture — registry-as-data, modules, diagrams, schema slot', expansion: STATIC },
      { id: 'meta-stack', pattern: '/meta/stack', screen: 'MetaStackScreen', title: 'Stack — Meta · POLIS', description: 'The POLIS stack with versions from package.json: Astro, React, TypeScript, Tailwind, Radix, Motion, TanStack, Effect.', about: 'Stack — dependencies, versions, rationale', expansion: STATIC },
      { id: 'meta-versioning', pattern: '/meta/versioning', screen: 'MetaVersioningScreen', title: 'Versioning — Meta · POLIS', description: 'POLIS release history v0.3.0 to v0.9.0 from git tags and log, and the release discipline that governs it.', about: 'Versioning — v0.3.0→v0.9.0 history and discipline', expansion: STATIC },
      { id: 'meta-issues', pattern: '/meta/issues', screen: 'MetaIssuesScreen', title: 'Known Issues — Meta · POLIS', description: 'Honest known issues in POLIS, severity-ranked: no live auth/DB, data depth, legal exposure, moderation, tests, freshness.', about: 'Known issues, stated plainly', expansion: STATIC },
      { id: 'meta-costs', pattern: '/meta/costs', screen: 'MetaCostsScreen', title: 'Costs Ledger — Meta · POLIS', description: 'What POLIS costs to run: ~$0 actual on free tier, $46/mo honest production, modeled scenarios to 1M users, no-ads funding model, pricing sources and dates.', about: 'Costs ledger — actual, scenarios 1k–1M, unit economics, funding', expansion: STATIC },
      { id: 'meta-onboarding', pattern: '/meta/onboarding', screen: 'MetaOnboardingScreen', title: 'Onboarding — Meta · POLIS', description: 'Programmer onboarding for POLIS: module boundaries, add-a-route recipe, PR gates, and data-honesty rules.', about: 'Onboarding — programmer path and constitution', expansion: STATIC },
      { id: 'meta-novelty', pattern: '/meta/novelty', screen: 'MetaNoveltyScreen', title: 'Novelty — Meta · POLIS', description: 'What is novel about POLIS versus civic-tech and social incumbents, expansion domains, risks and limits.', about: 'Novelty — positioning, domains, risks', expansion: STATIC },
      { id: 'meta-analysis', pattern: '/meta/analysis', screen: 'MetaAnalysisScreen', title: 'Analysis — Meta · POLIS', description: 'Critical senior-dev analysis of POLIS: fulfills / falls short / fails with scores per dimension and the reverse-engineered generative grammar.', about: 'Analysis — scored critique + metaprogram grammar', expansion: STATIC },
    ],
  },
```

Optional, matching prior lanes' contract lists in `src/screens/index.ts`:

```ts
/** Meta screens (v0.9.0, Lane B): index + 8 subroutes under /meta. */
export const metaScreens = ['MetaScreen','MetaArchitectureScreen','MetaStackScreen','MetaVersioningScreen','MetaIssuesScreen','MetaCostsScreen','MetaOnboardingScreen','MetaNoveltyScreen','MetaAnalysisScreen'] as const;
```

## 2 · i18n — add `nav.meta` to all 6 locales (key parity)

| File | Line |
|---|---|
| `src/i18n/en.ts` | `'nav.meta': 'Meta',` |
| `src/i18n/es.ts` | `'nav.meta': 'Meta',` |
| `src/i18n/zh.ts` | `'nav.meta': '元信息',` |
| `src/i18n/tl.ts` | `'nav.meta': 'Meta',` |
| `src/i18n/vi.ts` | `'nav.meta': 'Meta',` |
| `src/i18n/ar.ts` | `'nav.meta': 'ميتا',` |

Place after `'nav.handup'` in each file. Lane A wires the pill/nav entry.

## 3 · Lane C contract (architecture screen)

`MetaArchitectureScreen.astro` imports the agreed path
`src/components/MermaidDiagram.tsx` (default export) with props
`{ chart: string; title?: string; id?: string }`, `client:load`, one per
entry in `META_DIAGRAMS` (`src/data/meta.ts`). Mermaid source is also
rendered in a `<details>` fallback. Schema-catalog slot is marked in the
screen for Lane C's component/data. **Build will fail until
MermaidDiagram.tsx exists** — merge Lane C first or stub it.

## 4 · Coordinator checklist

- [ ] Apply registry group + i18n keys above; Lane A adds nav/pill entry.
- [ ] Confirm Lane C `MermaidDiagram.tsx` prop contract; adapt the one
      import line in `MetaArchitectureScreen.astro` if props differ.
- [ ] `npm run check` (0 errors) + `npm run build`; verify /meta* in sitemap.
- [ ] Bump version to 0.9.0 (`package.json` + `POLIS_VERSION`), refresh
      README headline (still v0.5.0), tag, deploy. Lane B did none of these.
