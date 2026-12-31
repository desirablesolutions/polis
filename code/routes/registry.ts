/**
 * POLIS route registry — the single source of truth for every URL (v0.7.0).
 *
 * EDN-style: the route table is nested data literals, not code. Groups contain
 * routes; each route is a plain map of id / pattern / screen / title / group /
 * expansion. Nothing here imports data or components, so the registry can be
 * read by the router, the sitemap, the shell nav, and tests alike.
 *
 *   id         stable kebab-case identifier (link by id via match.hrefFor)
 *   pattern    URL pattern; [param] segments are filled by expansion
 *   screen     single-file component in src/screens/ (no extension, *Screen)
 *   title      document title; {field} placeholders fill from the data row
 *   description optional meta description, same placeholder rule
 *   about      one-line "what is this" for the human sitemap
 *   expansion  { kind: 'static' } — one concrete path, the pattern itself
 *              { kind: 'collection', source } — one path per row of the named
 *              source in generate.ts (which owns all data access)
 *
 * Adding a route = adding one literal here + one screen file. Adding a
 * collection = one literal here + one source function in generate.ts.
 * `src/main/main.ts` boot() validates uniqueness and pattern/expansion
 * agreement at build time; a malformed registry fails the build.
 *
 * Every v0.4.0 URL is preserved by the core/locales/profiles/civic groups.
 * The map/ledger/news/infrastructure/additions groups are the v0.5.0 addenda;
 * the living-cost group is the v0.6.0 Living-Cost Observatory; the enemies
 * group is the v0.7.0 "Enemies of the People" accountability atlas; the
 * handup group is v0.8.0 Hand-Up / Phaneron.
 */

export type ExpansionSource =
  | 'states'
  | 'seededCounties'
  | 'seededCities'
  | 'people'
  | 'issues'
  | 'educationModules'
  | 'officialProfiles'
  | 'entityProfiles'
  | 'userProfiles'
  | 'ledgerEntries'
  | 'infrastructureAssets'
  | 'newsSources'
  | 'enemyCases';

export type Expansion =
  | { kind: 'static' }
  | { kind: 'collection'; source: ExpansionSource };

export interface RouteDef {
  id: string;
  pattern: string;
  screen: string;
  title: string;
  description?: string;
  about: string;
  group: string;
  expansion: Expansion;
}

type RouteLiteral = Omit<RouteDef, 'group'>;
interface RouteGroup {
  group: string;
  label: string;
  routes: RouteLiteral[];
}

const STATIC: Expansion = { kind: 'static' };
const from = (source: ExpansionSource): Expansion => ({ kind: 'collection', source });

export const ROUTE_GROUPS: RouteGroup[] = [
  {
    group: 'core',
    label: 'Core',
    routes: [
      { id: 'agora', pattern: '/', screen: 'AgoraScreen', title: 'POLIS — National Citizen Townhall', about: 'Agora feed — ranked by leverage × feasibility', expansion: STATIC },
      { id: 'nation', pattern: '/nation', screen: 'NationScreen', title: 'Nation — POLIS', description: 'POLIS national index: every state, seeded deep or honest scaffold, with region filters.', about: 'National index: all states, seeded vs scaffold', expansion: STATIC },
      { id: 'directory', pattern: '/directory', screen: 'DirectoryScreen', title: 'Directory — POLIS', description: 'Every node on POLIS: officials with 5-year records, agencies, nonprofits, unions, mutual-aid networks, media, schools, libraries, and citizens — searchable by type, state, and tag.', about: 'Directory of profiles, entities, officials — tag/locale/type filters', expansion: STATIC },
      { id: 'plane', pattern: '/plane', screen: 'PlaneScreen', title: 'Complex Plane — POLIS', description: 'Officials plotted on the POLIS complex plane: party (Republican to Democrat) against ideology (Conservative to Progressive), each position carrying its basis and confidence.', about: 'Ideology complex plane — officials plotted, records attached', expansion: STATIC },
      { id: 'education', pattern: '/education', screen: 'EducationScreen', title: 'Education — civics micro-course · POLIS', description: 'Short civics modules with quizzes and a searchable glossary: budgets, meetings, preemption, and how a county actually decides.', about: 'Civics micro-course index', expansion: STATIC },
      { id: 'education-module', pattern: '/education/[module]', screen: 'EducationModuleScreen', title: '{title} — Education · POLIS', description: '{summary}', about: 'One civics module with lessons and quizzes', expansion: from('educationModules') },
      { id: 'raise', pattern: '/raise', screen: 'RaiseScreen', title: 'Raise an action — POLIS', description: 'Raise a broken stop sign, a dark streetlight, a deadline, or a win. Place it, name it, route it to the desk that can fix it.', about: 'Raise / draft an action or public comment', expansion: STATIC },
      { id: 'welcome', pattern: '/welcome', screen: 'WelcomeScreen', title: 'Welcome — set up your node · POLIS', description: 'Join the POLIS agora: pick a handle, place, typology, and the issues you watch. Pre-auth preview, saved on your device.', about: 'Onboarding — become a node', expansion: STATIC },
      { id: 'sitemap', pattern: '/sitemap', screen: 'SitemapScreen', title: 'Sitemap — POLIS', description: 'Tabular sitemap of POLIS: every route pattern, instance count, and what it is for.', about: 'This tabular sitemap (human), generated from the route registry', expansion: STATIC },
      { id: 'about', pattern: '/about', screen: 'AboutScreen', title: 'About POLIS', about: 'About POLIS + your citizen node', expansion: STATIC },
    ],
  },
  {
    group: 'locales',
    label: 'Locales',
    routes: [
      { id: 'state', pattern: '/state/[code]', screen: 'StateScreen', title: '{name} — POLIS', about: 'Every state + DC + territories, seeded deep or honest scaffold', expansion: from('states') },
      { id: 'county', pattern: '/county/[state]/[slug]', screen: 'CountyScreen', title: '{name}, {stateName} — POLIS', about: 'Seeded counties only', expansion: from('seededCounties') },
      { id: 'city', pattern: '/city/[state]/[slug]', screen: 'CityScreen', title: '{name}, {stateName} — POLIS', about: 'Seeded cities only', expansion: from('seededCities') },
    ],
  },
  {
    group: 'profiles',
    label: 'Profiles',
    routes: [
      { id: 'people', pattern: '/people', screen: 'PeopleScreen', title: 'People & Power — POLIS', about: 'Gwinnett dossiers index, ally-scored', expansion: STATIC },
      { id: 'person', pattern: '/people/[slug]', screen: 'PersonScreen', title: '{name} — POLIS dossier', about: 'Legacy Gwinnett dossier (ally-scored)', expansion: from('people') },
      { id: 'official', pattern: '/official/[slug]', screen: 'OfficialScreen', title: '{name} — POLIS official profile', about: 'Official profile — photo, 5-year record, plane position', expansion: from('officialProfiles') },
      { id: 'entity', pattern: '/entity/[slug]', screen: 'EntityScreen', title: '{name} — POLIS profile', about: 'Entity profile — agency, nonprofit, union, media, business…', expansion: from('entityProfiles') },
      { id: 'user', pattern: '/u/[handle]', screen: 'UserScreen', title: '{name} (@{handle}) — POLIS', about: 'Citizen-node profile with typology tags', expansion: from('userProfiles') },
    ],
  },
  {
    group: 'civic',
    label: 'Civic instruments',
    routes: [
      { id: 'structure', pattern: '/structure', screen: 'StructureScreen', title: 'Structure Atlas — POLIS', about: 'How power is layered: city → county → state → federal', expansion: STATIC },
      { id: 'issues', pattern: '/issues', screen: 'IssuesScreen', title: 'Issues — POLIS', about: 'Scored issues, leverage matrix', expansion: STATIC },
      { id: 'issue', pattern: '/issues/[slug]', screen: 'IssueScreen', title: '{name} — POLIS', description: '{fact}', about: 'One scored issue with its decider and action', expansion: from('issues') },
      { id: 'orgs', pattern: '/orgs', screen: 'OrgsScreen', title: 'Organizations — POLIS', about: 'Org entry paths', expansion: STATIC },
      { id: 'meetings', pattern: '/meetings', screen: 'MeetingsScreen', title: 'Meetings & Proceedings — POLIS', about: 'Meeting proceedings and public-comment routes', expansion: STATIC },
      { id: 'events', pattern: '/events', screen: 'EventsScreen', title: 'January 2027 Events — POLIS', about: 'Deadlines and January calendar', expansion: STATIC },
      { id: 'budget', pattern: '/budget', screen: 'BudgetScreen', title: 'Budget Audit — POLIS', about: 'Budget line items, simulator, audit trail', expansion: STATIC },
      { id: 'playbook', pattern: '/playbook', screen: 'PlaybookScreen', title: 'Political Node Playbook — POLIS', about: '30/60/90 node playbook and comment drafting', expansion: STATIC },
      { id: 'sources', pattern: '/sources', screen: 'SourcesScreen', title: 'Sources — POLIS', about: 'Verification log and county-at-a-glance sources', expansion: STATIC },
    ],
  },
  {
    group: 'map',
    label: 'Map',
    routes: [
      { id: 'map', pattern: '/map', screen: 'MapScreen', title: 'Map — POLIS', description: 'POLIS on the map: locales, officials, infrastructure, and actions in place.', about: 'Geographic view of locales and civic infrastructure', expansion: STATIC },
    ],
  },
  {
    group: 'ledger',
    label: 'Ledger',
    routes: [
      { id: 'ledger', pattern: '/ledger', screen: 'LedgerScreen', title: 'Ledger — POLIS', description: 'The POLIS ledger: money, votes, and promises, entered in public and kept.', about: 'Public ledger index', expansion: STATIC },
      { id: 'ledger-entry', pattern: '/ledger/[slug]', screen: 'LedgerDetailScreen', title: '{name} — Ledger · POLIS', description: '{summary}', about: 'One ledger entry with its receipts', expansion: from('ledgerEntries') },
    ],
  },
  {
    group: 'living-cost',
    label: 'Living-Cost Observatory',
    routes: [
      { id: 'living-cost', pattern: '/living-cost', screen: 'LivingCostScreen', title: 'Living-Cost Observatory — POLIS', description: 'Can people afford to live here? The POLIS Living-Cost Observatory: minimal and flourishing baskets against full-time income, locale by locale, green / yellow / red.', about: 'Living-Cost Observatory — affordability status by locale', expansion: STATIC },
      { id: 'living-cost-methodology', pattern: '/living-cost/methodology', screen: 'LivingCostMethodologyScreen', title: 'Methodology — Living-Cost Observatory · POLIS', description: 'How the Living-Cost Observatory builds its baskets, wages, and green / yellow / red status — sources and assumptions in the open.', about: 'Living-cost methodology and sources', expansion: STATIC },
      { id: 'living-cost-equations', pattern: '/living-cost/equations', screen: 'LivingCostEquationsScreen', title: 'Equations — Living-Cost Observatory · POLIS', description: 'The equations behind the Living-Cost Observatory: gaps, living wages, hours needed, and debt paths, shown as math anyone can check.', about: 'Living-cost equations, shown as checkable math', expansion: STATIC },
      { id: 'living-cost-compare', pattern: '/living-cost/compare', screen: 'LivingCostCompareScreen', title: 'Compare Locales — Living-Cost Observatory · POLIS', description: 'Compare locales side by side in the Living-Cost Observatory: baskets, gaps, and status across places.', about: 'Compare living costs across locales', expansion: STATIC },
      { id: 'living-cost-detector', pattern: '/living-cost/detector', screen: 'LivingCostDetectorScreen', title: 'Detector — Living-Cost Observatory · POLIS', description: 'Run the living-cost detector: pick a locale, household, and wage, and see whether full-time work covers the minimal and flourishing baskets.', about: 'Living-cost detector — locale × household × wage', expansion: STATIC },
      { id: 'living-cost-data', pattern: '/living-cost/data', screen: 'LivingCostDataScreen', title: 'Data — Living-Cost Observatory · POLIS', description: 'The Living-Cost Observatory dataset: locales, baskets, sources, and status, tabular and downloadable in the open.', about: 'Living-cost dataset and sources, tabular', expansion: STATIC },
    ],
  },
  {
    group: 'news',
    label: 'News',
    routes: [
      { id: 'news', pattern: '/news', screen: 'NewsScreen', title: 'News — POLIS', description: 'News through the POLIS lens: sources rated, blindspots named, criteria public.', about: 'News front page — rated sources, no outrage ranking', expansion: STATIC },
      { id: 'news-sources', pattern: '/news/sources', screen: 'NewsSourcesScreen', title: 'News Sources — POLIS', description: 'Every news source POLIS tracks, with its rating and basis.', about: 'Tracked news sources index', expansion: STATIC },
      { id: 'news-source', pattern: '/news/source/[slug]', screen: 'NewsSourceScreen', title: '{name} — News Source · POLIS', description: '{summary}', about: 'One news source: rating, ownership, blindspots', expansion: from('newsSources') },
      { id: 'news-criteria', pattern: '/news/criteria', screen: 'NewsCriteriaScreen', title: 'Rating Criteria — News · POLIS', description: 'The public criteria POLIS uses to rate news sources.', about: 'How sources are rated — criteria in the open', expansion: STATIC },
      { id: 'news-ratings', pattern: '/news/ratings', screen: 'NewsRatingsScreen', title: 'Source Ratings — News · POLIS', description: 'POLIS news-source ratings at a glance.', about: 'Ratings table', expansion: STATIC },
      { id: 'news-vote', pattern: '/news/vote', screen: 'NewsVoteScreen', title: 'Vote on Sources — News · POLIS', description: 'Citizen votes on news-source ratings.', about: 'Vote on source ratings', expansion: STATIC },
      { id: 'news-blindspot', pattern: '/news/blindspot', screen: 'NewsBlindspotScreen', title: 'Blindspots — News · POLIS', description: 'What each side of the feed is not seeing.', about: 'Coverage blindspots by source and topic', expansion: STATIC },
      { id: 'news-compare', pattern: '/news/compare', screen: 'NewsCompareScreen', title: 'Compare Sources — News · POLIS', description: 'Compare news sources side by side on the POLIS criteria.', about: 'Side-by-side source comparison', expansion: STATIC },
    ],
  },
  {
    group: 'enemies',
    label: 'Enemies of the People',
    routes: [
      { id: 'enemies', pattern: '/enemies', screen: 'EnemiesScreen', title: 'Enemies of the People — POLIS', description: 'Enemies of the People: evidence-first case files on public power abused — allegation, charge, and finding kept in exact labels, receipts attached, right of reply open.', about: 'Enemies of the People index — case files, exact labels', expansion: STATIC },
      { id: 'enemy-case', pattern: '/enemies/case/[slug]', screen: 'EnemyCaseScreen', title: '{name} — Enemies of the People · POLIS', description: '{summary}', about: 'One Enemies of the People case file with its evidence', expansion: from('enemyCases') },
      { id: 'enemies-graph', pattern: '/enemies/graph', screen: 'EnemiesGraphScreen', title: 'Relationship Graph — Enemies of the People · POLIS', description: 'Who is connected to whom in the Enemies of the People case files: money, office, family, and institutional ties, each edge sourced.', about: 'Enemies relationship graph — sourced edges only', expansion: STATIC },
      { id: 'enemies-influence', pattern: '/enemies/influence', screen: 'EnemiesInfluenceScreen', title: 'Influence Map — Enemies of the People · POLIS', description: 'How influence flows through the Enemies of the People cases: donors, boards, appointments, and revolving doors, mapped in the open.', about: 'Enemies influence map — donors, boards, revolving doors', expansion: STATIC },
      { id: 'enemies-methodology', pattern: '/enemies/methodology', screen: 'EnemiesMethodologyScreen', title: 'Methodology — Enemies of the People · POLIS', description: 'How Enemies of the People decides who gets a case file: evidence standards, exact legal-status labels, inclusion and removal criteria, and the right of reply.', about: 'Enemies methodology — evidence standards and labels', expansion: STATIC },
      { id: 'enemies-submit-evidence', pattern: '/enemies/submit-evidence', screen: 'EnemiesSubmitScreen', title: 'Submit Evidence — Enemies of the People · POLIS', description: 'Submit evidence for an Enemies of the People case file: documents, recordings, and public records, with source protection explained.', about: 'Submit evidence to a case file', expansion: STATIC },
      { id: 'enemies-theory', pattern: '/enemies/theory', screen: 'EnemiesTheoryScreen', title: 'Theory — Enemies of the People · POLIS', description: 'The theory behind Enemies of the People: why naming abusers of public power, with receipts, is a civic instrument and not a hit list.', about: 'Enemies theory — why this instrument exists', expansion: STATIC },
    ],
  },
  {
    group: 'handup',
    label: 'Hand-Up / Phaneron',
    routes: [
      { id: 'handup', pattern: '/handup', screen: 'HandUpScreen', title: 'Hand-Up — neighbors, housed · POLIS', description: 'Hand-Up: stats, consent-first intake, and case packets for neighbors experiencing homelessness — hand-ups, not handouts, Housing First.', about: 'Hand-Up index — stats, sectors, resources, crisis lines', expansion: STATIC },
      { id: 'handup-intake', pattern: '/handup/intake', screen: 'HandUpIntakeScreen', title: 'Intake — Hand-Up · POLIS', description: 'Consent-first intake: alias by default, needs itemized by sector, case packet for an official — private, local, never sent without you.', about: 'Consent-first intake + case packet generator', expansion: STATIC },
      { id: 'handup-academy', pattern: '/handup/academy', screen: 'HandUpAcademyScreen', title: 'Academy — Hand-Up · POLIS', description: 'Gamified dignity training: approach, consent, listening, resources, follow-through. Points for training, never for extracting data.', about: 'Dignity training academy — modules, scenarios, quests', expansion: STATIC },
      { id: 'handup-phaneron', pattern: '/handup/phaneron', screen: 'HandUpPhaneronScreen', title: 'Phaneron — Hand-Up · POLIS', description: 'The Phaneron: aggregate neighborhood needs (k-anonymity), two-sided hand-up matching, dignity wallet, 7/30/90 runway.', about: 'Phaneron community perception + matching board', expansion: STATIC },
      { id: 'handup-tracker', pattern: '/handup/tracker', screen: 'HandUpTrackerScreen', title: 'Tracker — Hand-Up · POLIS', description: 'Case pipeline tracker: draft to housed/working, follow-ups, outcome log — local and private.', about: 'Hand-Up case pipeline tracker', expansion: STATIC },
      { id: 'homelessness-alias', pattern: '/homelessness', screen: 'HandUpAliasScreen', title: 'Hand-Up — POLIS', description: 'Redirect to Hand-Up, the POLIS route for neighbors experiencing homelessness.', about: 'Alias redirect to /handup', expansion: STATIC },
    ],
  },
  {
    group: 'infrastructure',
    label: 'Infrastructure',
    routes: [
      { id: 'infrastructure', pattern: '/infrastructure', screen: 'InfrastructureScreen', title: 'Infrastructure — POLIS', description: 'The built commons: transit, water, libraries, broadband — who owns it, who fixes it.', about: 'Infrastructure index', expansion: STATIC },
      { id: 'infrastructure-asset', pattern: '/infrastructure/[slug]', screen: 'InfrastructureDetailScreen', title: '{name} — Infrastructure · POLIS', description: '{summary}', about: 'One infrastructure asset or project', expansion: from('infrastructureAssets') },
    ],
  },
  {
    group: 'additions',
    label: 'Additions',
    routes: [
      { id: 'additions', pattern: '/additions', screen: 'AdditionsScreen', title: 'Additions — POLIS', description: 'What is new in POLIS: routes, data, and instruments added each version.', about: 'Changelog of additions to the system', expansion: STATIC },
    ],
  },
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
  {
    group: 'system',
    label: 'System',
    routes: [
      { id: 'offline', pattern: '/offline', screen: 'OfflineScreen', title: 'Offline — POLIS', description: 'POLIS offline: what still works without a connection.', about: 'Offline fallback surface', expansion: STATIC },
      { id: 'error', pattern: '/error', screen: 'ErrorScreen', title: 'Error — POLIS', about: 'Error surface for unknown or failed routes', expansion: STATIC },
      { id: 'not-found', pattern: '/404', screen: 'NotFoundScreen', title: 'Not found — POLIS', about: '404 — outside the agora', expansion: STATIC },
    ],
  },
];

/** Flat route table, registry order preserved. */
export const ROUTES: RouteDef[] = ROUTE_GROUPS.flatMap(({ group, routes }) =>
  routes.map((route) => ({ ...route, group })),
);

export const routeById = (id: string): RouteDef | undefined =>
  ROUTES.find((route) => route.id === id);

/** The fallback every unknown path resolves to (see match.ts). */
export const ERROR_ROUTE: RouteDef = routeById('error')!;
export const NOT_FOUND_ROUTE: RouteDef = routeById('not-found')!;
