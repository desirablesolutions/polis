/**
 * POLIS schema catalog — every dataset, type, and truth rule in one typed
 * literal, for /meta/architecture (and any screen that wants to describe the
 * system without inventing a description).
 *
 * Pure data, no imports: safe in Astro frontmatter and in a client island.
 * Derived by reading the actual sources named in each entry's `source` —
 * src/data/*.json shapes, src/data/*.ts interfaces, and the service types
 * that normalize them (repository / typology / local-store / effect-data),
 * plus route/boot types and the db/schema.sql scaffold.
 *
 * Honesty contract: `seededCount` is a snapshot as of SCHEMA_CATALOG_AS_OF,
 * not a live query; `honesty` says how a row may be described in public.
 * Where seed shape and normalized type disagree (plane confidence string vs
 * number, lesson body array vs string, tag strings vs Tag objects), the
 * entry says so in `invariants` instead of papering over the drift.
 */

export const SCHEMA_CATALOG_AS_OF = '2026-12-30';

export type SchemaKind =
  | 'seed-json'
  | 'typed-ts'
  | 'derived'
  | 'local-device'
  | 'routing'
  | 'db-scaffold';

export type HonestyStatus =
  | 'confirmed'
  | 'inferred'
  | 'unverified'
  | 'modeled'
  | 'mixed'
  | 'editorial'
  | 'seed-example'
  | 'local-device'
  | 'scaffold-not-live';

export interface SchemaField {
  name: string;
  /** TypeScript-ish type as stored / as normalized (drift noted inline). */
  type: string;
  required: boolean;
  constraints?: string;
  /** Join target, e.g. "StateLocale.code". */
  relation?: string;
  /** Where the value's authority comes from. */
  provenance?: string;
}

export interface SchemaRelation {
  /** Catalog id of the target type. */
  to: string;
  via: string;
  cardinality: '1:1' | '1:n' | 'n:1' | 'n:n' | 'self';
  note?: string;
}

export interface SchemaType {
  id: string;
  name: string;
  kind: SchemaKind;
  /** Repo path(s) that define the shape. */
  source: string;
  description: string;
  honesty: HonestyStatus;
  /** Snapshot row count as of SCHEMA_CATALOG_AS_OF, when countable. */
  seededCount?: number;
  fields: SchemaField[];
  relations: SchemaRelation[];
  invariants: string[];
}

const f = (
  name: string,
  type: string,
  opts: Partial<Omit<SchemaField, 'name' | 'type'>> = {},
): SchemaField => ({ name, type, required: true, ...opts });

const opt = (
  name: string,
  type: string,
  opts: Partial<Omit<SchemaField, 'name' | 'type'>> = {},
): SchemaField => ({ name, type, required: false, ...opts });

const rel = (
  to: string,
  via: string,
  cardinality: SchemaRelation['cardinality'],
  note?: string,
): SchemaRelation => ({ to, via, cardinality, ...(note ? { note } : {}) });

export const SCHEMA_CATALOG: SchemaType[] = [
  /* ---------------------------------------------------------- locales */
  {
    id: 'state-locale',
    name: 'StateLocale',
    kind: 'seed-json',
    source: 'src/data/locales.json states[] · src/services/repository.ts',
    description: 'State / DC / territory row. Unseeded states render as an honest scaffold, never as deep data.',
    honesty: 'mixed',
    seededCount: 56,
    fields: [
      f('code', 'string', { constraints: '2-letter uppercase, primary key; URL param is lowercase' }),
      f('name', 'string'),
      f('capital', 'string'),
      opt('population', 'number | null', { provenance: 'U.S. Census 2020 / 2024 estimates, rounded (locales.json sourceNote); scaffold rows carry null, never an invented number' }),
      f('region', 'string', { constraints: 'Census region label' }),
      f('seeded', 'boolean', { constraints: 'true only where POLIS has deep data (16 of 56 at snapshot)' }),
    ],
    relations: [rel('county-locale', 'CountyLocale.state', '1:n'), rel('city-locale', 'CityLocale.state', '1:n')],
    invariants: [
      'Every state gets a route (/state/[code]); seeded=false must be labeled scaffold in UI.',
      'Repository merges seed rows over a 50-state scaffold; Georgia is seeded by the Gwinnett corpus.',
    ],
  },
  {
    id: 'county-locale',
    name: 'CountyLocale',
    kind: 'seed-json',
    source: 'src/data/locales.json counties[] · src/services/repository.ts',
    description: 'Seeded county row; only seeded counties expand to /county/[state]/[slug] routes.',
    honesty: 'mixed',
    seededCount: 23,
    fields: [
      f('slug', 'string', { constraints: 'kebab-case, state-suffixed (gwinnett-ga); safe segment' }),
      f('state', 'string', { relation: 'StateLocale.code' }),
      f('name', 'string'),
      opt('population', 'number | null', { provenance: 'Census estimates, rounded' }),
      opt('seat', 'string'),
      f('seeded', 'boolean'),
    ],
    relations: [rel('state-locale', 'state', 'n:1'), rel('city-locale', 'CityLocale.county', '1:n')],
    invariants: ['Route expansion uses seededCounties only — an unseeded county has no page to 404 from.'],
  },
  {
    id: 'city-locale',
    name: 'CityLocale',
    kind: 'seed-json',
    source: 'src/data/locales.json cities[] · src/services/repository.ts',
    description: 'Seeded city row; expands to /city/[state]/[slug].',
    honesty: 'mixed',
    seededCount: 24,
    fields: [
      f('slug', 'string', { constraints: 'kebab-case, state-suffixed (duluth-ga)' }),
      f('state', 'string', { relation: 'StateLocale.code' }),
      opt('county', 'string', { relation: 'CountyLocale.slug' }),
      f('name', 'string'),
      opt('population', 'number | null', { provenance: 'Census estimates, rounded' }),
      f('seeded', 'boolean'),
    ],
    relations: [rel('state-locale', 'state', 'n:1'), rel('county-locale', 'county', 'n:1')],
    invariants: ['City slug and county slug are locale keys everywhere (posts, profiles, filters) — coarse place only, never a street address.'],
  },
  {
    id: 'tag',
    name: 'Tag',
    kind: 'derived',
    source: 'src/data/locales.json tags[] (string[]) → src/services/repository.ts Tag',
    description: 'Issue/topic tag. Seed stores bare strings; the repository normalizes each to { slug, label }.',
    honesty: 'editorial',
    seededCount: 30,
    fields: [
      f('slug', 'string', { constraints: 'slugify(label); join key on profiles/posts' }),
      f('label', 'string'),
      opt('kind', 'string', { constraints: 'issue | typology | locale | … (db/schema.sql tags.kind)' }),
    ],
    relations: [rel('unified-profile', 'UnifiedProfile.tags[]', 'n:n'), rel('seed-post', 'SeedPost.tags[]', 'n:n')],
    invariants: ['Shape drift is documented, not hidden: JSON string[] in, Tag[] out. Consumers read the normalized form.'],
  },
  {
    id: 'locale-filter',
    name: 'LocaleFilter',
    kind: 'local-device',
    source: 'src/services/locale-filter.ts',
    description: 'The reader’s chosen place (nation → state → county → city), persisted on-device and broadcast to islands.',
    honesty: 'local-device',
    fields: [
      opt('state', 'string', { constraints: '2-letter uppercase; absent = whole nation', relation: 'StateLocale.code' }),
      opt('county', 'string', { relation: 'CountyLocale.slug' }),
      opt('city', 'string', { relation: 'CityLocale.slug' }),
      opt('label', 'string', { constraints: 'display only, never a join key' }),
    ],
    relations: [rel('state-locale', 'state', 'n:1')],
    invariants: ['Filtering is by slug/code equality (LocaleTagged rows); a label never decides membership.'],
  },

  /* --------------------------------------------------------- profiles */
  {
    id: 'national-official',
    name: 'NationalOfficial (seed row)',
    kind: 'seed-json',
    source: 'src/data/officials-national.json officials[]',
    description: 'Federal/state official seed row with photo provenance and complex-plane estimate. Transition snapshot, dated in-file (asOf).',
    honesty: 'mixed',
    seededCount: 28,
    fields: [
      f('slug', 'string', { constraints: 'primary key; /official/[slug]' }),
      f('name', 'string'),
      f('handle', 'string', { constraints: 'no leading @' }),
      f('typology', 'string', { constraints: 'Typology union; officials are "official"/"candidate"' }),
      f('level', 'string', { constraints: 'federal | state | county | city | school' }),
      f('office', 'string'),
      f('party', 'string'),
      f('state', 'string', { relation: 'StateLocale.code' }),
      f('county', 'string | null', { relation: 'CountyLocale.slug' }),
      f('city', 'string | null', { relation: 'CityLocale.slug' }),
      f('district', 'string'),
      f('photo', 'string | null', { provenance: 'public/official portrait only; null renders monogram, never a stock face' }),
      f('photoCredit', 'string | null'),
      f('photoSource', 'string | null', { provenance: 'source page URL for the portrait' }),
      f('plane', '{ x: number; y: number; confidence: string; basis: string }', {
        constraints: 'x −1 Republican…+1 Democrat, y −1 Conservative…+1 Progressive; editorial estimate, basis required',
        provenance: 'Voteview ordering + public record; "not an official rating" travels in basis',
      }),
      f('tags', 'string[]', { relation: 'Tag.slug' }),
      f('bio', 'string'),
      f('termStart', 'string', { constraints: 'ISO date' }),
      f('termEnd', 'string', { constraints: 'ISO date' }),
      f('nextElection', 'string | null', { constraints: 'ISO date' }),
      f('links', '{ official: string; wikipedia: string }'),
    ],
    relations: [rel('record-entry', 'RecordEntry.officialSlug', '1:n'), rel('unified-profile', 'normalized into', '1:1')],
    invariants: [
      'DRIFT: plane.confidence is a string ("high") in seed JSON but number 0–1 in services/typology PlanePosition. Renderers must not assume the numeric form until seed is migrated.',
      'Public officials only: no private contact columns anywhere in this shape.',
    ],
  },
  {
    id: 'gwinnett-official',
    name: 'GwinnettOfficial (legacy row)',
    kind: 'seed-json',
    source: 'src/data/officials.json',
    description: 'Legacy Gwinnett roster row (mayors, commissioners, school board) with public contact route.',
    honesty: 'mixed',
    seededCount: 35,
    fields: [
      f('name', 'string'),
      f('role', 'string'),
      f('level', 'string', { constraints: 'city | county | school | state' }),
      f('district', 'string'),
      f('term_ends', 'string', { constraints: 'human date label, not ISO' }),
      f('next_election', 'string', { constraints: 'human date label' }),
      f('public_route', 'string', { provenance: 'public office email/route only — never private contact data' }),
      f('stance_signals', 'string', { constraints: 'may be empty; empty means unknown, not neutral' }),
    ],
    relations: [rel('dossier-person', 'name/slug merge in profile layer', '1:1'), rel('unified-profile', 'normalized into', '1:1')],
    invariants: ['Snake_case legacy shape; normalization happens in components/profile/data.ts, screens never read it raw.'],
  },
  {
    id: 'dossier-person',
    name: 'DossierPerson',
    kind: 'seed-json',
    source: 'src/data/dossiers.json people[]',
    description: 'Gwinnett dossier entry: ally-scored person with long-form researched text.',
    honesty: 'editorial',
    seededCount: 47,
    fields: [
      f('name', 'string'),
      f('role', 'string'),
      f('district', 'string'),
      f('next_election', 'string'),
      f('public_route', 'string', { provenance: 'public route only' }),
      f('stance_signals', 'string'),
      f('ally_score_1_5', 'number', { constraints: '1–5 editorial score; label travels with it (ally_label)' }),
      f('ally_label', 'string'),
      f('slug', 'string', { constraints: '/people/[slug]' }),
      f('dossier_text', 'string', { provenance: 'researched prose; verification + changelog live beside it in dossiers.json' }),
    ],
    relations: [rel('unified-profile', 'normalized into', '1:1')],
    invariants: ['Ally score is an editorial judgment with a label, never presented as a measurement.'],
  },
  {
    id: 'dossier-text',
    name: 'DossierText (issue/org)',
    kind: 'seed-json',
    source: 'src/data/dossiers.json issues[] + orgs[]',
    description: 'Long-form researched text block for an issue or organization.',
    honesty: 'editorial',
    seededCount: 25,
    fields: [
      f('slug', 'string', { constraints: 'join target of Issue.dossier_slug' }),
      f('title', 'string'),
      f('text', 'string', { provenance: 'markdown-ish prose; services/data clean()/paras() normalize for render' }),
    ],
    relations: [rel('issue', 'Issue.dossier_slug', '1:n')],
    invariants: ['dossiers.json also carries budget_draft / changelog / verification / gcps_conflict prose — drafts and conflicts are labeled as such, never merged into fact.'],
  },
  {
    id: 'entity-seed',
    name: 'EntitySeed',
    kind: 'seed-json',
    source: 'src/data/entities.json entities[]',
    description: 'Agency / nonprofit / business / media / union / school / library profile seed.',
    honesty: 'mixed',
    seededCount: 19,
    fields: [
      f('slug', 'string', { constraints: '/entity/[slug]' }),
      f('name', 'string'),
      f('handle', 'string'),
      f('typology', 'string', { constraints: 'Typology union, entity-routed subset' }),
      f('state', 'string', { relation: 'StateLocale.code' }),
      f('city', 'string', { relation: 'CityLocale.slug' }),
      f('tags', 'string[]', { relation: 'Tag.slug' }),
      f('bio', 'string'),
      f('links', '{ official: string }'),
    ],
    relations: [rel('unified-profile', 'normalized into', '1:1')],
    invariants: ['Typology decides the route family (u / official / entity) via TypologyMeta.route — one registry, no per-screen guessing.'],
  },
  {
    id: 'user-seed',
    name: 'UserSeed (citizen node)',
    kind: 'seed-json',
    source: 'src/data/users.json users[]',
    description: 'Seed/example citizen profile. Explicitly not a real private individual.',
    honesty: 'seed-example',
    seededCount: 8,
    fields: [
      f('handle', 'string', { constraints: '/u/[handle], no leading @' }),
      f('name', 'string', { constraints: 'seed rows say "(example)" in the name itself' }),
      f('typology', 'string'),
      f('state', 'string', { relation: 'StateLocale.code' }),
      f('city', 'string', { relation: 'CityLocale.slug' }),
      f('county', 'string', { relation: 'CountyLocale.slug' }),
      f('tags', 'string[]', { relation: 'Tag.slug' }),
      f('bio', 'string'),
      f('joined', 'string', { constraints: 'ISO date' }),
    ],
    relations: [rel('seed-post', 'SeedPost.authorHandle', '1:n'), rel('unified-profile', 'normalized into', '1:1')],
    invariants: ['users.json note is part of the contract: "Seed/example citizens only — no real private individuals."'],
  },
  {
    id: 'typology-meta',
    name: 'TypologyMeta',
    kind: 'derived',
    source: 'src/services/typology.ts TYPOLOGIES / TYPOLOGY',
    description: 'The 15-kind node typology registry: citizen, organizer, journalist, student, official, candidate, agency, nonprofit, business, media, union, mutual-aid, campaign, school, library.',
    honesty: 'editorial',
    seededCount: 15,
    fields: [
      f('id', 'Typology', { constraints: 'closed union; normalizeTypology maps aliases (org→nonprofit, press→media…)' }),
      f('label', 'string'),
      f('plural', 'string'),
      f('color', 'string', { constraints: 'mid-tone hue legible on dark plum and light blush; border+text, never filled behind body text' }),
      f('icon', 'LucideIcon'),
      f('blurb', 'string', { constraints: 'one-line definition shown in directory legend' }),
      f('route', '"u" | "official" | "entity"'),
    ],
    relations: [rel('unified-profile', 'UnifiedProfile.typology', '1:n')],
    invariants: ['local-store TypologyId mirrors these ids exactly so a locally-picked profile badges identically in the directory.'],
  },
  {
    id: 'plane-position',
    name: 'PlanePosition',
    kind: 'derived',
    source: 'src/services/typology.ts',
    description: 'Ideology complex-plane coordinate with uncertainty. An estimate with a basis, never a verdict.',
    honesty: 'editorial',
    fields: [
      f('x', 'number', { constraints: '−1 Republican … +1 Democrat' }),
      f('y', 'number', { constraints: '−1 Conservative … +1 Progressive' }),
      opt('confidence', 'number', { constraints: '0–1; low confidence renders a wider uncertainty halo. Seed JSON currently stores a string — see national-official drift note' }),
      opt('basis', 'string', { provenance: 'what the estimate rests on; required in seed rows' }),
    ],
    relations: [rel('national-official', 'plane', '1:1')],
    invariants: ['No basis, no point: an unexplained coordinate does not render.'],
  },
  {
    id: 'record-entry',
    name: 'RecordEntry',
    kind: 'seed-json',
    source: 'src/data/records.json records[] · src/services/typology.ts',
    description: 'One sourced public-record row in an official’s 5-year record.',
    honesty: 'confirmed',
    seededCount: 94,
    fields: [
      f('officialSlug', 'string', { relation: 'NationalOfficial.slug' }),
      f('date', 'string', { constraints: 'ISO date, 2021–2026 window' }),
      f('body', 'string', { constraints: 'deciding body, e.g. U.S. Senate' }),
      f('action', 'string'),
      f('position', 'string'),
      f('outcome', 'string', { provenance: 'chamber totals; detail at sourceUrl' }),
      f('topic', 'string', { relation: 'Tag.slug (loose)' }),
      opt('sourceUrl', 'string', { provenance: 'bill/record detail; present on seed rows' }),
    ],
    relations: [rel('national-official', 'officialSlug', 'n:1')],
    invariants: ['records.json note travels with the data: vote outcomes are chamber totals, not individual roll-call claims.'],
  },
  {
    id: 'unified-profile',
    name: 'UnifiedProfile',
    kind: 'derived',
    source: 'src/services/typology.ts · built by src/components/profile/data.ts (server-only)',
    description: 'The one profile shape screens render, merged from national officials, Gwinnett dossiers/roster, entities, and users.',
    honesty: 'mixed',
    fields: [
      f('kind', '"user" | "official" | "entity"'),
      f('slug', 'string'),
      f('handle', 'string'),
      f('name', 'string'),
      f('typology', 'Typology'),
      f('subtitle', 'string'),
      opt('photo', 'string'),
      opt('photoCredit', 'string'),
      opt('party', 'string'),
      opt('level', 'string'),
      opt('office', 'string'),
      opt('state', 'string', { relation: 'StateLocale.code' }),
      opt('county', 'string', { relation: 'CountyLocale.slug' }),
      opt('city', 'string', { relation: 'CityLocale.slug' }),
      opt('district', 'string'),
      f('tags', 'string[]', { relation: 'Tag.slug' }),
      f('bio', 'string'),
      f('bioParas', 'string[]'),
      f('links', 'ProfileLink[]', { constraints: '{ label, url }[]' }),
      opt('plane', 'PlanePosition'),
      opt('termStart', 'string'),
      opt('termEnd', 'string'),
      opt('nextElection', 'string'),
      opt('joined', 'string'),
      f('facts', 'Array<[string, string]>', { constraints: 'label/value pairs for About tab (ally score, public route…)' }),
      f('href', 'string', { constraints: 'canonical profile route' }),
      f('source', '"national" | "gwinnett-dossier" | "gwinnett-officials" | "entity" | "user"', {
        provenance: 'which seed family produced this profile — provenance is a field, not a guess',
      }),
    ],
    relations: [rel('typology-meta', 'typology', 'n:1'), rel('record-entry', 'officialSlug = slug', '1:n')],
    invariants: [
      'Build/server only: profile/data.ts bundles seed JSON, so client islands receive slim props, never this module.',
      'source must survive normalization so UI can label scaffold vs dossier vs national rows.',
    ],
  },

  /* ------------------------------------------------------------ civic */
  {
    id: 'issue',
    name: 'Issue',
    kind: 'seed-json',
    source: 'src/data/issues.json · Effect Schema in src/services/effect-data.ts',
    description: 'Scored civic issue: decider, preemption, objective, fact, action. Leverage × feasibility, not outrage.',
    honesty: 'mixed',
    seededCount: 12,
    fields: [
      f('name', 'string'),
      f('slug', 'string', { constraints: '/issues/[slug]' }),
      f('level', 'string', { constraints: 'county | state | school' }),
      f('decider', 'string', { constraints: 'who can actually grant the ask' }),
      f('score', 'number', { constraints: 'leverage score; ranking input, labeled as such' }),
      f('preempted', 'string', { provenance: 'statute/constraint that blocks local action, cited inline' }),
      f('objective', 'string'),
      f('fact', 'string', { provenance: 'dated, sourced figure in the string itself (e.g. ACS 2024)' }),
      f('action', 'string'),
      f('dossier_slug', 'string', { relation: 'DossierText.slug' }),
    ],
    relations: [rel('dossier-text', 'dossier_slug', 'n:1')],
    invariants: [
      'Effect Schema decode (IssueSchema) is the runtime gate: a malformed row throws DataError, it does not render half-true.',
      'UNVERIFIED facts say so in the fact string (e.g. data-center counts) — uncertainty is content, not a footnote.',
    ],
  },
  {
    id: 'action',
    name: 'Action',
    kind: 'seed-json',
    source: 'src/data/actions.json · Effect Schema in src/services/effect-data.ts',
    description: 'Ranked civic action or recorded win with a public route to act.',
    honesty: 'mixed',
    seededCount: 8,
    fields: [
      f('title', 'string'),
      f('when', 'string', { constraints: 'human date/deadline label' }),
      f('level', 'string', { constraints: 'city | county | state' }),
      f('virtual', 'boolean', { constraints: 'remote-accessible — transport is a first-class field' }),
      f('score', 'number'),
      f('who', 'string', { constraints: 'decision-maker / body addressed' }),
      f('link', 'string', { provenance: 'public action URL' }),
      opt('kind', 'string', { constraints: 'action | win; wins are receipts, e.g. budget comment confirmation 90164' }),
    ],
    relations: [],
    invariants: ['A win carries its receipt (confirmation number) in the title — claimed impact without a receipt does not enter.'],
  },
  {
    id: 'event',
    name: 'CivicEvent',
    kind: 'seed-json',
    source: 'src/data/events.json',
    description: 'Meeting / deadline calendar row with verification status and transport reality.',
    honesty: 'mixed',
    seededCount: 24,
    fields: [
      f('date', 'string', { constraints: 'ISO date' }),
      f('weekday', 'string'),
      f('time', 'string'),
      f('title', 'string'),
      f('org', 'string'),
      f('location', 'string'),
      f('virtual', 'string', { constraints: 'Livestream | Stream | Yes | No | Hybrid…' }),
      f('cost', 'string', { constraints: 'Free | TBA | …; "Free assumed" is labeled assumed' }),
      f('transport', 'string', { constraints: 'Stream | Ride needed | Carpool | In Duluth…' }),
      f('why', 'string'),
      f('link', 'string', { provenance: 'official meeting/agenda URL' }),
      f('status', 'string', {
        constraints: 'CONFIRMED | CONFIRMED date, time UNVERIFIED | UNVERIFIED CONFLICTING | RECURRING-PATTERN-INFERRED | TBA…',
        provenance: 'verification posture is a required field, not editorial memory',
      }),
    ],
    relations: [],
    invariants: ['Conflicting sources stay UNVERIFIED CONFLICTING until resolved — the calendar never silently picks one.'],
  },
  {
    id: 'source-snapshot',
    name: 'SourceSnapshot',
    kind: 'seed-json',
    source: 'src/data/sources.json',
    description: 'County-at-a-glance figures with an accessed date, shown on /sources.',
    honesty: 'confirmed',
    fields: [
      f('accessed', 'string', { constraints: 'ISO date the figures were checked' }),
      f('population', 'string', { provenance: 'display string with estimate year inline' }),
      f('foreignBorn', 'string'),
      f('medianRent', 'string'),
      f('countyBudget', 'string'),
      f('gcpsBudget', 'string'),
      f('salesTax', 'string', { constraints: 'rate decomposition inline (4+1 SPLOST+1 E-SPLOST)' }),
    ],
    relations: [],
    invariants: ['Display strings carry their year/basis inline so a screenshot cannot detach the number from its provenance.'],
  },
  {
    id: 'audit-entry',
    name: 'AuditEntry',
    kind: 'local-device',
    source: 'src/services/effect-data.ts',
    description: 'Citizen audit-trail entry; seeded with the Dec 29 budget-comment receipt, appended on-device via an Effect program with retry.',
    honesty: 'local-device',
    fields: [
      f('at', 'string', { constraints: 'ISO timestamp with offset' }),
      f('kind', 'string'),
      f('label', 'string'),
      opt('ref', 'string', { provenance: 'receipt reference, e.g. confirmation 90164' }),
    ],
    relations: [],
    invariants: ['Append-only on device; a failed write surfaces as DataError after Schedule retry, never as silent success.'],
  },

  /* --------------------------------------------------- social + local */
  {
    id: 'seed-post',
    name: 'SeedPost',
    kind: 'seed-json',
    source: 'src/data/posts.json posts[]',
    description: 'Seed agora post. Infrastructure examples are labeled EXAMPLE TEMPLATE in title and body.',
    honesty: 'seed-example',
    seededCount: 14,
    fields: [
      f('id', 'string', { constraints: 'post-seed-* prefix marks seed provenance' }),
      f('authorHandle', 'string', { relation: 'UserSeed.handle' }),
      f('authorType', 'string', { constraints: 'Typology id' }),
      f('title', 'string'),
      f('body', 'string'),
      f('category', 'string', { constraints: 'PostCategoryId: broken-stop-sign | streetlight | infrastructure | accountability | policy | meeting | mutual-aid | deadline | win' }),
      f('state', 'string', { relation: 'StateLocale.code' }),
      f('county', 'string', { relation: 'CountyLocale.slug' }),
      f('city', 'string', { relation: 'CityLocale.slug' }),
      f('tags', 'string[]', { relation: 'Tag.slug' }),
      f('mentions', 'string[]', { constraints: 'handles without @' }),
      f('createdAt', 'string', { constraints: 'ISO timestamp' }),
      f('likes', 'number', { constraints: 'seed count; no engagement ranking reads it' }),
      f('comments', 'number'),
      f('status', 'string', { constraints: 'open | watching | resolved | win | deadline…' }),
    ],
    relations: [rel('user-seed', 'authorHandle', 'n:1')],
    invariants: [
      'Seed posts never impersonate verified reports: EXAMPLE TEMPLATE labeling is in the content itself.',
      'Repository summary view (services/repository Post) derives slug/href from id; there is no /post/[slug] route — href is a summary artifact, not a promise.',
    ],
  },
  {
    id: 'local-post',
    name: 'LocalPost (device)',
    kind: 'local-device',
    source: 'src/services/local-store.ts Post',
    description: 'Post composed on this device pre-auth. Nothing is sent anywhere; UI must say so (PRE_AUTH_NOTE).',
    honesty: 'local-device',
    fields: [
      f('id', 'string', { constraints: 'local-* prefix for device-composed' }),
      f('authorHandle', 'string'),
      opt('authorName', 'string'),
      f('authorType', 'TypologyId | string'),
      f('title', 'string'),
      f('body', 'string'),
      f('category', 'PostCategoryId | string'),
      f('state', 'string'),
      f('county', 'string'),
      f('city', 'string'),
      f('tags', 'string[]'),
      f('mentions', 'string[]'),
      f('createdAt', 'string'),
      f('likes', 'number'),
      f('comments', 'number'),
      f('status', 'string'),
      opt('sourceUrl', 'string'),
      opt('local', 'boolean', { constraints: 'true = composed on this device' }),
    ],
    relations: [rel('local-profile', 'authorHandle', 'n:1')],
    invariants: ['Pre-auth contract: local shapes are the ingestion contract for future auth/DB, labeled on-device until then.'],
  },
  {
    id: 'local-profile',
    name: 'LocalProfile (device node)',
    kind: 'local-device',
    source: 'src/services/local-store.ts Profile',
    description: 'The reader’s own citizen node, stored only in localStorage.',
    honesty: 'local-device',
    fields: [
      f('handle', 'string', { constraints: 'without leading @, lowercased on save' }),
      f('name', 'string'),
      f('state', 'string'),
      f('county', 'string'),
      f('city', 'string'),
      f('typology', 'TypologyId | string'),
      f('interests', 'string[]', { relation: 'Tag.slug (loose)' }),
      f('createdAt', 'string'),
      f('updatedAt', 'string'),
    ],
    relations: [],
    invariants: ['Coarse locale only (city/county/state). No home address field exists in this shape, by design.'],
  },
  {
    id: 'local-report',
    name: 'LocalReport',
    kind: 'local-device',
    source: 'src/services/local-store.ts',
    description: 'Moderation report scaffold, recorded locally until a real queue exists.',
    honesty: 'local-device',
    fields: [
      f('postId', 'string', { relation: 'LocalPost.id / SeedPost.id' }),
      f('reason', 'string'),
      f('at', 'string', { constraints: 'ISO timestamp' }),
    ],
    relations: [rel('local-post', 'postId', 'n:1')],
    invariants: ['Scaffold honesty: UI must not claim a moderator received what only localStorage holds.'],
  },
  {
    id: 'education-module',
    name: 'EducationModule',
    kind: 'seed-json',
    source: 'src/data/education.json modules[] · src/services/local-store.ts normalizeModules',
    description: 'Civics micro-course module with lessons, glossary terms, and quizzes.',
    honesty: 'editorial',
    seededCount: 6,
    fields: [
      f('slug', 'string', { constraints: '/education/[module]' }),
      f('title', 'string'),
      f('summary', 'string'),
      f('minutes', 'number'),
      f('lessons', 'Lesson[]'),
    ],
    relations: [rel('lesson', 'lessons[]', '1:n')],
    invariants: ['normalizeModules tolerates shape variance (strings vs objects) so seed edits degrade gracefully instead of crashing a page.'],
  },
  {
    id: 'lesson',
    name: 'Lesson',
    kind: 'seed-json',
    source: 'src/data/education.json modules[].lessons[] · src/services/local-store.ts Lesson',
    description: 'One lesson: body, key terms, optional quiz.',
    honesty: 'editorial',
    seededCount: 18,
    fields: [
      f('slug', 'string', { constraints: 'unique within module; progress key is moduleSlug/lessonSlug' }),
      f('title', 'string'),
      f('body', 'string[] in seed → string normalized', {
        constraints: 'DRIFT: seed stores paragraph array; local-store Lesson.body is string; normalizeModules joins/coerces',
      }),
      f('keyTerms', 'KeyTerm[]', { constraints: '{ term, definition? }[]' }),
      opt('quiz', 'Quiz', { constraints: '{ q, options[], answerIndex, explain }' }),
    ],
    relations: [rel('education-module', 'parent module', 'n:1')],
    invariants: ['Quiz explain text is required in seed rows — an answer without a reason teaches nothing.'],
  },
  {
    id: 'education-progress',
    name: 'EducationProgress',
    kind: 'local-device',
    source: 'src/services/local-store.ts',
    description: 'On-device course progress: completed lessons and last quiz attempt per lesson.',
    honesty: 'local-device',
    fields: [
      f('completedLessons', 'Record<string, string[]>', { constraints: 'moduleSlug → completed lesson slugs' }),
      f('quiz', 'Record<string, { picked: number; correct: boolean; at: string }>', { constraints: 'key `${moduleSlug}/${lessonSlug}`' }),
    ],
    relations: [rel('lesson', 'module/lesson slugs', 'n:n')],
    invariants: ['Progress percent counts only slugs that still exist in the module — deleted lessons cannot inflate completion.'],
  },

  /* ---------------------------------------------------------- addenda */
  {
    id: 'addition',
    name: 'Addition (mini-tool)',
    kind: 'seed-json',
    source: 'src/data/additions.json additions[]',
    description: 'One of the 100 working mini-tools on /additions (calculator/checklist/quiz/tracker/timer/poll/journal/counter/lookup).',
    honesty: 'mixed',
    seededCount: 100,
    fields: [
      f('id', 'number', { constraints: '1–100, matches file count field' }),
      f('slug', 'string'),
      f('name', 'string'),
      f('category', 'string', { constraints: 'one of categories[] (10 at snapshot)' }),
      f('widget', 'string', { constraints: 'journal | tracker | checklist | lookup | calculator | counter | timer | quiz | poll' }),
      f('blurb', 'string'),
      f('config', 'Record<string, unknown>', { constraints: 'widget-shaped: unit | prompt | items | formula+aLabel+bLabel | minutes | questions | options | {}' }),
      f('link', 'string', { constraints: 'POLIS route the tool belongs to' }),
      f('surface', 'string', { constraints: 'where it renders; state persists in localStorage' }),
    ],
    relations: [],
    invariants: ['File header (version/updated/count/note) must agree with rows: count=100 is asserted by reading, not trusted blindly.'],
  },
  {
    id: 'ledger-case',
    name: 'LedgerCase',
    kind: 'seed-json',
    source: 'src/data/ledger.json cases[] · docs/LEDGER_POLICY.md',
    description: 'Public-record accountability dossier with exact legal-status label, timeline, removal routes, and successor criteria.',
    honesty: 'confirmed',
    seededCount: 12,
    fields: [
      f('slug', 'string', { constraints: '/ledger/[slug]' }),
      f('name', 'string'),
      f('office', 'string'),
      f('party', 'string', { provenance: 'recorded for every officeholder so the ledger can be audited for balance' }),
      f('jurisdiction', 'string'),
      f('legalStatus', 'string', { constraints: 'closed vocabulary: allegation | charge | indictment | pleaded-guilty | conviction | pardoned | commuted | dismissed | expelled/impeached' }),
      f('statusLabel', 'string', { constraints: 'human label stating exact posture, e.g. CONVICTED — serving sentence' }),
      f('summary', 'string'),
      f('charges', 'string[]'),
      f('evidence', 'string[]'),
      f('timeline', 'LedgerTimelineEntry[]', { constraints: '{ date, label, detail, legalStatus, sourceUrl }[] — every timeline claim carries a source URL' }),
      f('removal', '{ officeType: string; mechanisms: string[]; successor: string }'),
      f('successorCriteria', 'Array<{ criterion: string; why: string; weight: number }>'),
      f('sources', 'Array<{ label: string; url: string }>'),
      f('lastReviewed', 'string', { constraints: 'ISO date' }),
      f('correctionNote', 'string', { provenance: 'how corrections/status changes are recorded, per policy' }),
    ],
    relations: [],
    invariants: [
      'Charges are not findings; pardons/commutations/dismissals are labeled as themselves, never as innocence or guilt.',
      'Only well-documented cases enter: court records, DOJ/court releases, or multiple reputable reports.',
      'Appearance in Epstein-related files is not evidence of a crime (policy rule, applies ledger-wide).',
    ],
  },
  {
    id: 'infrastructure-sector',
    name: 'InfrastructureSector',
    kind: 'seed-json',
    source: 'src/data/infrastructure.json sectors[]',
    description: 'One of 15 built-commons sectors with a recursive entity tree any municipality can instantiate.',
    honesty: 'mixed',
    seededCount: 15,
    fields: [
      f('slug', 'string', { constraints: '/infrastructure/[slug]' }),
      f('label', 'string'),
      f('icon', 'string', { constraints: 'lucide icon name' }),
      f('blurb', 'string'),
      f('tree', 'InfrastructureNode', { constraints: 'recursive root node' }),
      f('gwinnettEntities', 'string[]'),
      f('duluthNote', 'string'),
      f('metrics', 'string[]'),
      f('risks', 'string[]'),
      f('citizenActions', 'string[]'),
      f('sources', 'Array<{ label: string; url: string }>', { provenance: 'sector-level receipts' }),
    ],
    relations: [rel('infrastructure-node', 'tree', '1:1')],
    invariants: ['File schema block defines node/municipality fields in-data; municipalities[] rows instantiate the same 15 slugs.'],
  },
  {
    id: 'infrastructure-node',
    name: 'InfrastructureNode',
    kind: 'seed-json',
    source: 'src/data/infrastructure.json sectors[].tree (recursive)',
    description: 'Tree node from sector down to a named office a resident can call. Recursion is unbounded by design.',
    honesty: 'mixed',
    seededCount: 203,
    fields: [
      f('id', 'string'),
      f('label', 'string'),
      f('icon', 'string', { constraints: 'lucide icon name' }),
      f('description', 'string'),
      f('children', 'InfrastructureNode[]'),
      f('entities', 'string[]', { constraints: 'named entities at this node; empty means unmapped, not nonexistent' }),
    ],
    relations: [rel('infrastructure-node', 'children[]', 'self')],
    invariants: ['Stop recursing at a callable office: the tree is a routing instrument, not an org-chart ornament.'],
  },
  {
    id: 'news-source',
    name: 'NewsSource',
    kind: 'seed-json',
    source: 'src/data/news.json sources[] · docs/NEWS_CRITERIA.md',
    description: 'Rated news outlet: five weighted criteria, bias direction with rater disagreement, evidence links, classification.',
    honesty: 'editorial',
    seededCount: 24,
    fields: [
      f('slug', 'string', { constraints: '/news/source/[slug]' }),
      f('name', 'string'),
      f('type', 'string'),
      f('owner', 'string', { provenance: 'ownership/transparency is scored, so owner is data' }),
      f('bias', 'number', { constraints: '−3…+3 direction; scored as distance from center, not direction' }),
      f('biasLabel', 'string', { provenance: 'AllSides/Ad Fontes summaries; disagreement shown in label' }),
      f('scores', '{ factuality: number; bias: number; ownership: number; corrections: number; sourcing: number }', { constraints: '0–5 per criterion' }),
      f('totalScore', 'number', { constraints: 'weighted to 100 by the published criteria; same formula for every source' }),
      f('evidenceNote', 'string'),
      f('evidenceLinks', 'Array<{ label: string; url: string }>', { provenance: 'basis receipts for the rating' }),
      f('classification', 'string', { constraints: 'standard | red-black-listed-propaganda (POLIS editorial classification, labeled as such)' }),
      opt('classificationLabel', 'string'),
      opt('classificationBasis', 'string[]'),
      f('lastReviewed', 'string', { constraints: 'ISO date' }),
    ],
    relations: [rel('news-criterion', 'scores keys = criterion ids', 'n:n')],
    invariants: [
      'Criteria apply uniformly, including to left-leaning outlets; the propaganda label is removable if the factuality record changes.',
      'Citizen votes never overwrite editorial scores — both are displayed.',
    ],
  },
  {
    id: 'news-criterion',
    name: 'NewsCriterion',
    kind: 'seed-json',
    source: 'src/data/news.json criteria[]',
    description: 'Published rating criterion with weight. Weights sum to 100.',
    honesty: 'editorial',
    seededCount: 5,
    fields: [
      f('id', 'string', { constraints: 'factuality | bias | ownership | corrections | sourcing' }),
      f('label', 'string'),
      f('weight', 'number', { constraints: '30/20/15/15/20 at snapshot; sum asserted = 100' }),
      f('description', 'string'),
    ],
    relations: [rel('news-source', 'scores[id]', '1:n')],
    invariants: ['Method string in news.json states the formula in public; blindspotTopics[] name what each feed misses, with coveredBy slugs.'],
  },

  /* ----------------------------------------------------------- enemies */
  {
    id: 'enemy-case',
    name: 'EnemyCase',
    kind: 'typed-ts',
    source: 'src/data/enemies.ts EnemyCase · docs/ENEMIES.md',
    description: 'Evidence-first case file on public power: claims, timeline, right-of-reply block, graph placement. Surgical curing, not pursuit.',
    honesty: 'mixed',
    seededCount: 9,
    fields: [
      f('slug', 'string', { constraints: '/enemies/case/[slug]; safe segment, deduped at expansion' }),
      f('name', 'string'),
      f('kind', '"official" | "tech" | "entity"'),
      f('tier', '"primary" | "lesser"', { constraints: 'case prominence, not evidence quality' }),
      f('role', 'DramaRole', { constraints: 'antagonist | protagonist | deuteragonist | tritagonist | chorus | messenger | foil — role in a structure, not a verdict on a soul' }),
      f('summary', 'string'),
      f('claims', 'EnemyClaim[]'),
      f('timeline', 'Array<{ date: string; event: string; sourceUrl: string }>'),
      f('reply', '{ status: string; note: string }', { constraints: 'every case carries a reply block; exoneration recorded at equal prominence' }),
      f('graph', '{ power: number; benefit: number; uncertainty: number }', { constraints: 'power −100…100, benefit −100 harm…100 benefit (documented actions only), uncertainty 0…100' }),
      opt('influenceByMunicipality', 'Array<{ place: string; reach: number; dependence: number; note: string }>', { constraints: 'reach/dependence 0…100' }),
    ],
    relations: [rel('enemy-claim', 'claims[]', '1:n')],
    invariants: [
      'Inclusion requires documented paper at tier conviction/official-record/court-filing/reputable-reporting; allegation-unverified alone never opens a case.',
      'No doxxing, no threats, lawful remedies only. Motives are never asserted as fact.',
      'Research cutoff is stated in-file; secondary-reporting statuses say "uncertain" in so many words.',
    ],
  },
  {
    id: 'enemy-claim',
    name: 'EnemyClaim',
    kind: 'typed-ts',
    source: 'src/data/enemies.ts EnemyClaim',
    description: 'One claim with evidence tier, exact procedural status, source, and date. The atom of the truth pipeline.',
    honesty: 'mixed',
    fields: [
      f('id', 'string'),
      f('text', 'string', { constraints: 'documented action/statement only' }),
      f('tier', 'EvidenceTier', { constraints: 'conviction | court-filing | official-record | reputable-reporting | allegation-unverified' }),
      f('status', 'string', { constraints: 'exact procedural label: charge vs finding vs settlement vs allegation' }),
      f('sourceUrl', 'string', { provenance: 'receipt; uncited claims score lower and allegation tier is capped' }),
      f('sourceName', 'string'),
      f('date', 'string', { constraints: 'ISO date of event or cited source, as the text states' }),
    ],
    relations: [rel('enemy-case', 'parent case', 'n:1')],
    invariants: ['Settlement is not admission; dismissal is neither conviction nor acquittal; civil finding is not criminal conviction; impeachment is a charge.'],
  },
  {
    id: 'case-reputation',
    name: 'CaseReputation',
    kind: 'derived',
    source: 'src/services/enemies.ts',
    description: 'Paper-strength aggregate: quality of the evidence, never worth of a person.',
    honesty: 'mixed',
    fields: [
      f('slug', 'string'),
      f('paperStrength', 'number', { constraints: 'mean claim score across scored (non-allegation) claims, 0…100' }),
      f('claimCount', 'number'),
      f('scoredClaimCount', 'number'),
      f('allegationCount', 'number'),
      f('byTier', 'Record<EvidenceTier, number>'),
      f('graph', "EnemyCase['graph']", { constraints: 'placement reported, not recomputed from scores — direction is judgment' }),
    ],
    relations: [rel('enemy-case', 'slug', '1:1')],
    invariants: ['scoreClaim = 60×tierWeight + 20 cited + 15 primary-verified + ≤5 justification; allegation-unverified capped at 20, weight 0 in aggregates.'],
  },

  /* ------------------------------------------------------------ handup */
  {
    id: 'handup-stat',
    name: 'HandupStat',
    kind: 'typed-ts',
    source: 'src/data/handup.ts HandupStat · docs/HANDUP_ETHICS.md',
    description: 'Homelessness statistic with scope, source, and a plain-language caveat shown next to the number, always.',
    honesty: 'confirmed',
    seededCount: 21,
    fields: [
      f('id', 'string'),
      f('label', 'string'),
      f('value', 'string', { constraints: 'display value, e.g. "745,652"' }),
      opt('numeric', 'number', { constraints: 'for charts, where one exists' }),
      f('year', 'number'),
      f('source', 'string'),
      f('sourceUrl', 'string'),
      f('scope', 'HandupScope', { constraints: 'national | georgia | gwinnett | gwinnett-coc' }),
      f('note', 'string', { provenance: 'caveat is a required field, not a tooltip' }),
    ],
    relations: [],
    invariants: ['No naked numbers: scope + year + source + caveat travel with every stat.'],
  },
  {
    id: 'handup-sector',
    name: 'HandupSector',
    kind: 'typed-ts',
    source: 'src/data/handup.ts HandupSector',
    description: 'Need sector (shelter, food, documents…) stated in the neighbor’s terms, with system-side base requirements.',
    honesty: 'editorial',
    seededCount: 13,
    fields: [
      f('id', 'string'),
      f('label', 'string'),
      f('icon', 'string', { constraints: 'lucide-style icon name' }),
      f('plainNeed', 'string', { constraints: 'what the neighbor is actually asking for' }),
      f('baseRequirements', 'string[]', { constraints: 'requirements on the SYSTEM before it may call the sector served — never preconditions on the neighbor' }),
      f('firstStep', 'string', { constraints: 'first concrete step a helper can take today' }),
    ],
    relations: [rel('phaneron-need-cell', 'sectorId', '1:n')],
    invariants: ['Housing First, consent-first: requirements bind the system, not the person.'],
  },
  {
    id: 'handup-resource',
    name: 'HandupResource',
    kind: 'typed-ts',
    source: 'src/data/handup.ts HandupResource',
    description: 'Verified help resource. Phone seeded only when verified in research; absent means use the finder route.',
    honesty: 'confirmed',
    seededCount: 14,
    fields: [
      f('id', 'string'),
      f('name', 'string'),
      f('scope', 'HandupScope'),
      opt('phone', 'string', { provenance: 'only when verified; never guessed' }),
      f('url', 'string'),
      f('description', 'string'),
      f('tags', 'string[]'),
      f('verified', 'string', { provenance: 'how/when contact was verified, shown so helpers can re-check' }),
    ],
    relations: [],
    invariants: ['An unverified phone number is worse than none: absence routes to the finder, presence carries its verification note.'],
  },
  {
    id: 'handup-training-module',
    name: 'HandupTrainingModule',
    kind: 'typed-ts',
    source: 'src/data/handup.ts HandupTrainingModule / HandupTrainingChoice / HandupQuest',
    description: 'Dignity-training module with scenario choices; points reward the helper’s learning, never data extraction.',
    honesty: 'editorial',
    seededCount: 6,
    fields: [
      f('id', 'string'),
      f('title', 'string'),
      f('audience', '"helper" | "neighbor" | "official" | "all"'),
      f('lessons', 'string[]'),
      f('scenario', '{ prompt: string; choices: HandupTrainingChoice[] }', { constraints: 'choice = { text, feedback, points }' }),
      f('badge', 'string'),
    ],
    relations: [],
    invariants: ['Quests (HandupQuest: id/title/description/points/cadence/completion) complete on kept promises or learned skills only.'],
  },
  {
    id: 'handup-official',
    name: 'HandupOfficial',
    kind: 'typed-ts',
    source: 'src/data/handup.ts HandupOfficial',
    description: 'Office that can move a Hand-Up ask, via public route only.',
    honesty: 'confirmed',
    seededCount: 5,
    fields: [
      f('id', 'string'),
      f('name', 'string'),
      f('role', 'string'),
      f('level', '"county" | "federal" | "state" | "finder"'),
      f('publicRoute', 'string', { provenance: 'public route only; no private contact details, ever' }),
      f('url', 'string'),
      f('askFor', 'string', { constraints: 'what this office can actually move' }),
    ],
    relations: [],
    invariants: ['Ask is routed to the desk with authority — same decider discipline as Issue.decider.'],
  },
  {
    id: 'phaneron-need-cell',
    name: 'PhaneronNeedCell / PhaneronOffer',
    kind: 'typed-ts',
    source: 'src/data/handup.ts PhaneronNeedCell · PhaneronOffer · PHANERON_K_ANONYMITY',
    description: 'Aggregate neighborhood need (k-anonymity) and two-sided hand-up offers. Coarse area only.',
    honesty: 'seed-example',
    fields: [
      f('area', 'string', { constraints: 'city/zone only — never a street, camp, or exact place' }),
      f('sectorId', 'string', { relation: 'HandupSector.id' }),
      f('count', 'number', { constraints: 'neighbors who consented to aggregate display; cells below k=5 do not display' }),
      f('window', 'string'),
      f('offer', 'string', { constraints: 'PhaneronOffer: id, offer, area, sectorId, claimRoute, expires' }),
      f('claimRoute', 'string', { constraints: 'always via a helper/coordinated entry' }),
      f('expires', 'string'),
    ],
    relations: [rel('handup-sector', 'sectorId', 'n:1')],
    invariants: ['PHANERON_K_ANONYMITY = 5: aggregate perception must never re-identify a neighbor.'],
  },
  {
    id: 'handup-runway',
    name: 'HandupRunway',
    kind: 'typed-ts',
    source: 'src/data/handup.ts HandupRunway / HandupRunwayStep',
    description: '7/30/90-day runway: neighbor goal paired with the system task and its owner at each step.',
    honesty: 'editorial',
    seededCount: 3,
    fields: [
      f('id', '"runway-7" | "runway-30" | "runway-90"'),
      f('title', 'string'),
      f('horizonDays', '7 | 30 | 90'),
      f('purpose', 'string'),
      f('steps', 'HandupRunwayStep[]', { constraints: '{ day, neighborGoal, systemTask, owner: neighbor|helper|navigator|official }[]' }),
    ],
    relations: [],
    invariants: ['Every neighbor goal is paired with a system task — the burden is shared in the schema, not just the prose.'],
  },

  /* ------------------------------------------------------- living cost */
  {
    id: 'locale-cost',
    name: 'LocaleCost',
    kind: 'typed-ts',
    source: 'src/data/living-cost.ts LocaleCost · docs/LIVING_COST.md',
    description: 'Affordability basket per locale × household: 10 sector costs, flourishing basket, wage series, uncertainty.',
    honesty: 'mixed',
    seededCount: 64,
    fields: [
      f('id', 'string', { constraints: 'locale id, e.g. ga-gwinnett shapes / duluth-ga' }),
      f('name', 'string'),
      f('level', '"nation" | "state" | "county" | "city"'),
      opt('stateCode', 'string', { relation: 'StateLocale.code' }),
      f('path', 'string', { constraints: 'canonical POLIS locale route' }),
      f('minWage', 'number', { provenance: 'wageSourceId names the authority' }),
      opt('tippedWage', 'number'),
      opt('lowestDecileWage', 'number'),
      f('wageSourceId', 'string', { relation: 'LivingCostSource.id' }),
      f('dataQuality', '"sourced" | "modeled"', { constraints: 'sourced GA/Gwinnett templates; modeled elsewhere and labeled' }),
      f('uncertaintyPct', 'number', { constraints: 'displayed with the status, not buried' }),
      f('households', 'Record<HouseholdKey, { sectors: Record<SectorKey, number>; flourishingMonthly: number }>', {
        constraints: 'HouseholdKey: single | singleChild | twoAdults | twoAdultsTwoChildren; SectorKey: housing, food, transportation, healthcare, utilities, childcare, taxes, communications, clothingPersonal, education; flourishing = minimal × 1.25',
      }),
      f('series', 'Array<{ year: number; costMonthly: number; wageMonthly: number }>', { constraints: '2015–2026; CPI-U + wage history inputs are sourced constants in-file' }),
    ],
    relations: [rel('living-cost-source', 'wageSourceId', 'n:1')],
    invariants: [
      'Modeled is a label on the row (dataQuality + uncertaintyPct), never a silent estimate.',
      'Split rules from MIT templates are total-preserving and documented in-file (housing 88% / utilities 12%, etc.).',
      'Exported verbatim at /data/living-cost.json from the same module the UI reads — export cannot drift from display.',
    ],
  },
  {
    id: 'living-cost-source',
    name: 'LivingCostSource',
    kind: 'typed-ts',
    source: 'src/data/living-cost.ts LIVING_COST_SOURCES',
    description: 'Source registry for wages, baskets, and legal flags (incl. Georgia preemption §34-4-3.1).',
    honesty: 'confirmed',
    seededCount: 15,
    fields: [
      f('id', 'string'),
      f('name', 'string'),
      f('year', 'number'),
      f('url', 'string'),
      f('note', 'string', { provenance: 'what the source does and does not establish' }),
    ],
    relations: [rel('locale-cost', 'LocaleCost.wageSourceId', '1:n')],
    invariants: ['A wage without a source id does not enter a basket.'],
  },

  {
    id: 'meta-content',
    name: 'MetaContent (self-description)',
    kind: 'typed-ts',
    source: 'src/data/meta.ts META_* literals',
    description: 'POLIS describing itself for /meta: nav, changelog, modules, diagram sources, stack, issues, costs, funding, scores. Pure data, no imports.',
    honesty: 'mixed',
    fields: [
      f('META_VERSION / META_PRICING_AS_OF', 'string', { constraints: 'version + pricing snapshot date; figures labeled actual / list / modeled' }),
      f('META_NAV', 'Array<{ href: string; label: string }>', { constraints: '/meta/* section links' }),
      f('META_CHANGELOG / META_MODULES', 'Array<Record<string, string>>', { constraints: 'version history with honest status (in progress vs tagged); module dir/role/rule' }),
      f('META_DIAGRAMS', 'Array<{ id: string; title: string; chart: string }>', { constraints: 'mermaid sources rendered by MermaidDiagram; canonical architecture set lives in that component' }),
      f('META_STACK / META_ISSUES', 'Array<Record<string, string>>', { constraints: 'dependency versions/roles; known issues logged, not hidden' }),
      f('META_COST_* / META_FUNDING / META_SCORES', 'literals', { provenance: 'cost assumptions/scenarios/lines with as-of date; scores are labeled judgment with an overall note' }),
    ],
    relations: [rel('route-def', 'META_NAV hrefs must exist as registry routes', 'n:n')],
    invariants: ['POLIS does not invent a number — including about itself: every figure carries actual/list/modeled labeling.'],
  },
  {
    id: 'enemies-source',
    name: 'EnemiesSource / legal analysis constants',
    kind: 'typed-ts',
    source: 'src/data/enemies.ts ENEMIES_SOURCES · IMPEACHMENT_STEPS · LEGAL_ANALYSIS',
    description: 'Source registry and constitutional-mechanics constants behind the enemies methodology pages.',
    honesty: 'confirmed',
    seededCount: 29,
    fields: [
      f('id', 'string'),
      f('name', 'string'),
      f('url', 'string', { provenance: 'primary/official source page' }),
      f('date', 'string', { constraints: 'ISO date' }),
      f('note', 'string', { provenance: 'what the source establishes' }),
    ],
    relations: [rel('enemy-claim', 'claim sourceUrl/sourceName cite this registry loosely', '1:n')],
    invariants: ['Impeachment steps and legal analysis are sourced mechanics, not editorial invention; thresholds cite CRS/Constitution Annotated.'],
  },

  /* ------------------------------------------------- routing and boot */
  {
    id: 'route-def',
    name: 'RouteDef',
    kind: 'routing',
    source: 'src/routes/registry.ts',
    description: 'One URL pattern as data: id, pattern, screen, title, group, expansion. The registry imports nothing.',
    honesty: 'confirmed',
    fields: [
      f('id', 'string', { constraints: 'stable kebab-case; link by id via hrefFor, unique (boot-asserted)' }),
      f('pattern', 'string', { constraints: 'starts with /; [param] segments filled by expansion; unique (boot-asserted)' }),
      f('screen', 'string', { constraints: '*Screen component name in src/screens/, existence boot-asserted' }),
      f('title', 'string', { constraints: '{field} placeholders fill from the data row' }),
      opt('description', 'string', { constraints: 'meta description, same placeholder rule' }),
      f('about', 'string', { constraints: 'one-line purpose for the human sitemap' }),
      f('group', 'string', { constraints: 'core | locales | profiles | civic | map | ledger | living-cost | news | enemies | handup | infrastructure | additions | system | …' }),
      f('expansion', 'Expansion', { constraints: '{ kind: "static" } | { kind: "collection", source: ExpansionSource }; param pattern ⇔ collection (boot-asserted)' }),
    ],
    relations: [rel('concrete-route', 'expanded by generate.ts', '1:n')],
    invariants: [
      'Adding a route = one literal here + one screen file. No per-route page files, ever.',
      'ExpansionSource is a closed union (states, seededCounties, people, issues, enemyCases, …); a new collection adds one source function in generate.ts.',
    ],
  },
  {
    id: 'concrete-route',
    name: 'ConcreteRoute',
    kind: 'routing',
    source: 'src/routes/generate.ts',
    description: 'One generated path: pattern × seed row, with props for its screen. Build/server only.',
    honesty: 'confirmed',
    fields: [
      f('id', 'string', { relation: 'RouteDef.id' }),
      f('pattern', 'string'),
      f('url', 'string', { constraints: 'concrete URL, no trailing slash; secure()-asserted safe' }),
      f('pathParam', 'string | undefined', { constraints: '[...path] catch-all param; undefined for root' }),
      f('screen', 'string'),
      f('title', 'string', { constraints: 'placeholders already filled' }),
      opt('description', 'string'),
      f('group', 'string'),
      f('about', 'string'),
      f('label', 'string', { constraints: 'human label for sitemap examples' }),
      f('params', 'Record<string, string>'),
      f('props', 'Record<string, unknown>', { constraints: 'screen props: data row as entry + named alias for detail screens' }),
    ],
    relations: [rel('route-def', 'id', 'n:1')],
    invariants: [
      'Unsafe slugs are dropped at expansion (isSafeSegment), never emitted as malformed URLs.',
      'Missing dataset → zero concrete paths; pattern, match, and sitemap row still exist and say "none seeded yet".',
      'Client islands must never import generate.ts — it bundles seed JSON.',
    ],
  },
  {
    id: 'route-match',
    name: 'RouteMatch',
    kind: 'routing',
    source: 'src/routes/match.ts',
    description: 'Pure pathname → route resolution. Unknown paths resolve to the error route; the router never returns undefined.',
    honesty: 'confirmed',
    fields: [
      f('route', 'RouteDef'),
      f('params', 'Record<string, string>'),
      f('fallback', 'boolean', { constraints: 'true when nothing matched and route is the error fallback' }),
    ],
    relations: [rel('route-def', 'route', 'n:1')],
    invariants: ['Static segments outrank params at the same position; fillPattern throws on a missing param rather than emitting "[slug]".'],
  },
  {
    id: 'app-context',
    name: 'AppContext',
    kind: 'routing',
    source: 'src/main/main.ts · src/main/prelude.ts',
    description: 'Boot-derived identity/policy context. Prelude is a leaf: version, origin, locales, secure headers, path safety, PUBLIC_-only env gate.',
    honesty: 'confirmed',
    fields: [
      f('name', 'string', { constraints: 'POLIS' }),
      f('longName', 'string', { constraints: "People's Oversight & Local Intelligence System" }),
      f('version', 'string', { provenance: 'POLIS_VERSION in prelude is the single version source; repository re-exports it' }),
      f('origin', 'string', { constraints: 'PUBLIC_SITE_URL or canonical origin, no trailing slash' }),
      f('locale', 'string', { constraints: 'default locale; SUPPORTED_LOCALES in prelude' }),
      f('routePatterns', 'number', { constraints: 'ROUTES.length at boot' }),
      f('secureHeaders', 'Readonly<Record<string, string>>', { constraints: 'policy data for host/Layout lane; static build applies none itself' }),
    ],
    relations: [],
    invariants: [
      'publicEnv() returns undefined for any non-PUBLIC_ name — a server secret cannot leak into a bundle by asking.',
      'isSafeRoutePath: leading slash, no traversal/backslash/empty segment/whitespace; dynamic segments come from seed data, so this gate is load-bearing.',
    ],
  },

  /* ------------------------------------------------------- db scaffold */
  {
    id: 'db-locale-user',
    name: 'DB locales + users (scaffold)',
    kind: 'db-scaffold',
    source: 'db/schema.sql · docs/DB_AUTH.md',
    description: 'Postgres mirror plan (Supabase-first, Neon-portable). NOT applied anywhere; DbRepository throws NotConfiguredError rather than faking a database.',
    honesty: 'scaffold-not-live',
    fields: [
      f('locales', 'table', { constraints: 'id uuid PK, level check (nation|state|county|city), slug, state_code, parent_id FK, name, capital, seat, region, population ≥ 0, seeded, unique(level, state_code, slug)' }),
      f('users', 'table', { constraints: 'id uuid PK (mirrors auth provider), handle unique check ^[a-z0-9_]{2,32}$, display_name, bio, typology, locale_id FK (coarse, self-declared), is_moderator, timestamps' }),
      f('entities', 'table', { constraints: 'slug unique, name, type (typology), summary, locale_id FK, claimed_by FK users, published' }),
      f('officials', 'table', { constraints: 'slug unique, role, level check, party, locale_id FK, photo_url (public portraits only), public_route (public office contact only), plane_x/plane_y, summary' }),
      f('records', 'table', { constraints: 'official_id FK cascade, year 1900–2100, kind, title, detail, source_url, verified default false — UNVERIFIED stays visible until true' }),
    ],
    relations: [rel('state-locale', 'seed mirror source (git stays editorial truth)', '1:1')],
    invariants: [
      'No private contact columns on officials — the editorial rule is a schema rule.',
      'Editorial seed data is mirrored from src/data/*.json; git remains source of truth until an admin UI exists.',
    ],
  },
  {
    id: 'db-social',
    name: 'DB social graph (scaffold)',
    kind: 'db-scaffold',
    source: 'db/schema.sql',
    description: 'Posts, tags, mentions, follows, likes, bookmarks, education progress, reports — with RLS default-deny sketched.',
    honesty: 'scaffold-not-live',
    fields: [
      f('tags + join tables', 'tables', { constraints: 'tags(slug unique, label, kind); post_tags / entity_tags / official_tags / user_tags composite PKs' }),
      f('posts', 'table', { constraints: 'slug unique, author_id FK cascade, kind check (post|raise|issue|win|deadline), title, body, locale_id FK, status check (draft|published|hidden|removed)' }),
      f('mentions', 'table', { constraints: 'exactly one of user/entity/official (num_nonnulls = 1 check)' }),
      f('follows', 'table', { constraints: 'exactly one target kind; no self-follow; unique per follower+target' }),
      f('likes / bookmarks', 'tables', { constraints: 'composite PKs; bookmarks exactly one of post/official/entity' }),
      f('education_progress', 'table', { constraints: 'PK (user_id, lesson_slug), status started|completed, score 0–100' }),
      f('reports', 'table', { constraints: 'reporter FK, post FK, reason, status open|actioned|dismissed' }),
    ],
    relations: [rel('local-post', 'future ingestion shape', '1:1'), rel('education-progress', 'future sync shape', '1:1')],
    invariants: [
      'RLS enabled on every table, default deny; public read only for locales/officials/records/published entities+posts/tags.',
      'User delete cascades to their content; officials/records are editorial and never user-deletable.',
      'Nothing in the UI claims accounts or a database exist until this lane is approved and connected.',
    ],
  },
];

/** Alias matching the lowercase naming used by meta screens. */
export const schemaCatalog = SCHEMA_CATALOG;

export const schemaTypeById = (id: string): SchemaType | undefined =>
  SCHEMA_CATALOG.find((entry) => entry.id === id);

/** Dataset rows for the /meta/architecture catalog slot. */
export const SCHEMA_DATASETS: SchemaType[] = SCHEMA_CATALOG.filter(
  (entry) => entry.kind === 'seed-json' || entry.kind === 'typed-ts',
);

export const SCHEMA_CATALOG_SUMMARY = {
  asOf: SCHEMA_CATALOG_AS_OF,
  typeCount: SCHEMA_CATALOG.length,
  fieldCount: SCHEMA_CATALOG.reduce((n, entry) => n + entry.fields.length, 0),
  relationCount: SCHEMA_CATALOG.reduce((n, entry) => n + entry.relations.length, 0),
  datasetCount: SCHEMA_DATASETS.length,
  byKind: SCHEMA_CATALOG.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.kind] = (acc[entry.kind] ?? 0) + 1;
    return acc;
  }, {}),
} as const;

/* ------------------------------------------------------ evidence tiers */

export interface EvidenceTierInfo {
  tier: string;
  weight: number;
  meaning: string;
  scoring: string;
}

/** The only five tiers (docs/ENEMIES.md §3, services/enemies TIER_WEIGHTS). */
export const EVIDENCE_TIERS: EvidenceTierInfo[] = [
  { tier: 'conviction', weight: 1.0, meaning: 'Criminal conviction by a court', scoring: 'Full weight; primary-verified in scoreStoredClaim' },
  { tier: 'official-record', weight: 0.9, meaning: 'Government/regulatory/court record, official statement, or published policy on the record', scoring: 'Primary-verified' },
  { tier: 'court-filing', weight: 0.75, meaning: 'Charges, civil claims, settlements, judgments, dismissals as filed/decided', scoring: 'Honest paper, not primary verification of the underlying act' },
  { tier: 'reputable-reporting', weight: 0.55, meaning: 'Named reputable outlet reporting, or a secondary summary explicitly labeled as such', scoring: 'Secondary; uncertainty said in so many words' },
  { tier: 'allegation-unverified', weight: 0, meaning: 'Unauthenticated material (e.g. alleged leaked recordings)', scoring: 'Carried, labeled, never scored; claim score capped at 20, weight 0 in aggregates' },
];

/* ---------------------------------------------------- production rules */

export type ProductionStage = 'transform' | 'validate' | 'assert';

export interface ProductionRule {
  id: string;
  stage: ProductionStage;
  title: string;
  rule: string;
  appliesTo: string[];
  /** Where the rule is actually enforced today (file/function/policy). */
  enforcedBy: string;
  failureMode: string;
}

/**
 * How truth is produced in POLIS: transform seed into renderable shape
 * without upgrading it, validate at the boundary, assert invariants at
 * build. A rule with no enforcement site is a wish; every entry names one.
 */
export const PRODUCTION_RULES: ProductionRule[] = [
  {
    id: 'provenance-travels',
    stage: 'transform',
    title: 'Provenance travels with the value',
    rule: 'Source, date, and honesty status are fields on the row (sourceUrl, lastReviewed, status, dataQuality, source), not prose around it. Normalization must preserve them; UnifiedProfile.source and LocaleCost.dataQuality exist for exactly this.',
    appliesTo: ['record-entry', 'ledger-case', 'news-source', 'locale-cost', 'unified-profile', 'event'],
    enforcedBy: 'Schema shapes in src/data/*; profile merge in src/components/profile/data.ts',
    failureMode: 'A number detaches from its basis and screenshots as fact. Blocked by keeping basis inline (SourceSnapshot, plane.basis).',
  },
  {
    id: 'no-silent-upgrade',
    stage: 'transform',
    title: 'Never silently upgrade certainty',
    rule: 'Scaffold stays scaffold (seeded=false), modeled stays modeled (dataQuality + uncertaintyPct), seed examples say EXAMPLE, UNVERIFIED CONFLICTING stays conflicting, allegation stays allegation. Transforms may reformat; they may not re-tier.',
    appliesTo: ['state-locale', 'locale-cost', 'seed-post', 'event', 'enemy-claim'],
    enforcedBy: 'repository.ts scaffold merge; living-cost dataQuality; events status vocabulary; ENEMIES.md §3',
    failureMode: 'False confidence. The transform layer is where it would happen, so the rule lives there.',
  },
  {
    id: 'tolerant-loaders-honest-fallback',
    stage: 'transform',
    title: 'Tolerant loaders, honest fallback',
    rule: 'Seed shape variance (string tags vs Tag objects, lesson body array vs string, missing addenda file) is normalized at one boundary with a labeled fallback: empty collection, scaffold row, or "none seeded yet" — never invented rows.',
    appliesTo: ['tag', 'lesson', 'concrete-route', 'state-locale'],
    enforcedBy: 'services/repository.ts asArray/str/tagsOf; local-store normalizeModules; generate.ts rowsFrom/enemyCaseRows',
    failureMode: 'Crash or fabrication. Tolerant loading chooses a third option: degrade visibly.',
  },
  {
    id: 'exact-status-labels',
    stage: 'validate',
    title: 'Exact legal-status labels',
    rule: 'Charge ≠ finding, indictment is still an allegation in law, settlement ≠ admission, dismissal ≠ acquittal, civil ≠ criminal, impeachment is a charge, pardon/commutation labeled as themselves. Closed vocabulary for legalStatus; free-text statusLabel must state exact posture.',
    appliesTo: ['ledger-case', 'enemy-claim'],
    enforcedBy: 'docs/LEDGER_POLICY.md vocabulary; docs/ENEMIES.md §3; ledger.json policy block',
    failureMode: 'Defamation by adjective. The label is the legal fact; everything else is commentary.',
  },
  {
    id: 'tier-before-place',
    stage: 'validate',
    title: 'Tier before place',
    rule: 'A case opens only with documented paper at conviction/official-record/court-filing/reputable-reporting, each claim sourced and dated. Allegation-unverified alone never opens a case and never scores.',
    appliesTo: ['enemy-case', 'enemy-claim', 'case-reputation'],
    enforcedBy: 'docs/ENEMIES.md §2 inclusion criteria; services/enemies.ts TIER_WEIGHTS + scoreClaim cap',
    failureMode: 'A hit list with footnotes. Tier gating is what makes it a ledger.',
  },
  {
    id: 'public-route-only',
    stage: 'validate',
    title: 'Public route only, no doxxing',
    rule: 'Officials/entities are reachable through public office routes only. No home addresses, private phone/email, or family details in any shape — including db/schema.sql, which has no private contact columns by design.',
    appliesTo: ['national-official', 'gwinnett-official', 'handup-official', 'db-locale-user', 'local-profile'],
    enforcedBy: 'Seed shapes (public_route/publicRoute); db/schema.sql column set; ENEMIES.md §1; HANDUP_ETHICS',
    failureMode: 'Harm to a person. This is a schema constraint, not a moderation promise.',
  },
  {
    id: 'schema-decode-gate',
    stage: 'validate',
    title: 'Schema decode at the boundary',
    rule: 'Issues and actions decode through Effect Schema; failure throws a typed DataError naming the source file. Malformed seed fails loudly at read time instead of rendering half-true.',
    appliesTo: ['issue', 'action', 'audit-entry'],
    enforcedBy: 'src/services/effect-data.ts IssueSchema/ActionSchema/PolisDataLive',
    failureMode: 'Silent shape drift. Decode turns drift into a build/runtime error with a filename.',
  },
  {
    id: 'reply-correction-exoneration',
    stage: 'validate',
    title: 'Reply, correction, exoneration at equal prominence',
    rule: 'Every enemy/ledger case carries a reply/correction path. Verified corrections change the claim in place with a dated note and re-tier or remove it; acquittals, reversals, vacated penalties, and dismissals are first-class entries at the same tier and prominence as the claim they answer.',
    appliesTo: ['enemy-case', 'ledger-case'],
    enforcedBy: 'EnemyCase.reply block; ledger correctionNote + LEDGER_POLICY correctionPolicy; ENEMIES.md §4',
    failureMode: 'A ledger that records only harm is a weapon. Equal-prominence repair is the difference.',
  },
  {
    id: 'uniform-criteria',
    stage: 'validate',
    title: 'Uniform criteria, labeled editorial judgment',
    rule: 'News criteria (weights summing to 100) apply to every source including friendly ones; ally scores, plane positions, and propaganda classification are labeled editorial with basis attached. Citizen votes display beside editorial scores, never overwrite them.',
    appliesTo: ['news-source', 'news-criterion', 'dossier-person', 'plane-position'],
    enforcedBy: 'docs/NEWS_CRITERIA.md; news.json method string; typology plane basis requirement',
    failureMode: 'A lens smuggled in as a criterion. Labeling the lens keeps it honest.',
  },
  {
    id: 'consent-and-coarse-place',
    stage: 'validate',
    title: 'Consent-first, coarse place, k-anonymity',
    rule: 'Hand-Up intake is alias-by-default and never sent without the person; Phaneron aggregates display only at k≥5 with city/zone granularity; profiles carry city/county/state only.',
    appliesTo: ['phaneron-need-cell', 'local-profile', 'handup-sector'],
    enforcedBy: 'src/data/handup.ts PHANERON_K_ANONYMITY=5; docs/HANDUP_ETHICS.md; LocalProfile shape',
    failureMode: 'Re-identification of a neighbor. Privacy is enforced by aggregation math and absent fields.',
  },
  {
    id: 'boot-asserts-registry',
    stage: 'assert',
    title: 'Boot asserts the registry',
    rule: 'Before any page generates: route ids and patterns unique, patterns start with /, screens end in Screen and exist in the glob, [param] patterns declare collection expansion and static patterns do not. Violation = BootError, build stops.',
    appliesTo: ['route-def', 'app-context'],
    enforcedBy: 'src/main/main.ts validateRegistry via boot(screenNames) in pages/[...path].astro getStaticPaths',
    failureMode: 'Half-routed site shipped. Boot makes malformed routing unshippable.',
  },
  {
    id: 'secure-asserts-paths',
    stage: 'assert',
    title: 'Secure asserts every concrete path',
    rule: 'Every expanded URL must pass isSafeRoutePath (clean absolute path, no traversal/backslash/empty segment/whitespace). Unsafe seed slugs are dropped at expansion; secure() lists every offender rather than failing one at a time.',
    appliesTo: ['concrete-route', 'app-context'],
    enforcedBy: 'src/main/main.ts secure(); src/main/prelude.ts isSafeRoutePath/isSafeSegment; generate.ts slug filtering',
    failureMode: 'Malformed or escaping URLs from seed data becoming public routes.',
  },
  {
    id: 'env-allowlist',
    stage: 'assert',
    title: 'PUBLIC_-only env gate',
    rule: 'publicEnv() returns undefined for any name without the PUBLIC_ prefix. The prelude is bundle-safe by construction; no secret is ever read there.',
    appliesTo: ['app-context'],
    enforcedBy: 'src/main/prelude.ts publicEnv',
    failureMode: 'Server secret in a client bundle. The gate makes the leak unrepresentable.',
  },
  {
    id: 'import-boundaries',
    stage: 'assert',
    title: 'Import boundaries keep seed out of islands',
    rule: 'Dependencies point one way (prelude leaf; registry/match pure; generate build-only). Hydrated islands never import generate/repository/data/profile-data; they receive slim serialized props. Screens never render Layout.',
    appliesTo: ['concrete-route', 'unified-profile', 'route-def'],
    enforcedBy: 'ARCHITECTURE.md import-boundary table; module structure (generate.ts is the only routes module touching data)',
    failureMode: 'Seed JSON in every browser bundle and cycles that make boot order unknowable.',
  },
  {
    id: 'honest-stubs',
    stage: 'assert',
    title: 'Honest stubs over fake systems',
    rule: 'DbRepository throws NotConfiguredError; local reports/profiles are labeled on-device; unseeded locales are labeled scaffold. POLIS never claims accounts, a database, or moderation exist before they do.',
    appliesTo: ['db-locale-user', 'db-social', 'local-report', 'local-post'],
    enforcedBy: 'src/services/repository.ts DbRepository; local-store PRE_AUTH_NOTE/LOCAL_BADGE; docs/DB_AUTH.md status line',
    failureMode: 'Trust spent on a fiction. The stub is the truthful interface.',
  },
];

export const productionRules = PRODUCTION_RULES;

/* ------------------------------------------------- validation pipeline */

export interface ValidationStep {
  step: number;
  stage: ProductionStage;
  what: string;
  tool: string;
  failure: string;
}

/** End-to-end: claim/row in, published page out, correction back in. */
export const VALIDATION_PIPELINE: ValidationStep[] = [
  { step: 1, stage: 'transform', what: 'Capture provenance at intake: sourceUrl + sourceName + date + scope. No source, no claim.', tool: 'Seed shapes (EnemyClaim, LedgerCase timeline, HandupStat)', failure: 'Row does not enter the dataset' },
  { step: 2, stage: 'validate', what: 'Assign evidence tier and exact status label; say "uncertain" when status rests on secondary reporting.', tool: 'EVIDENCE_TIERS; LEDGER_POLICY vocabulary; ENEMIES.md §3', failure: 'Held as allegation-unverified (weight 0) or rejected' },
  { step: 3, stage: 'validate', what: 'Check public-route-only, consent/coarse-place, and inclusion criteria (documented paper, public interest).', tool: 'ENEMIES.md §§1–2; HANDUP_ETHICS; schema column sets', failure: 'Case/resource does not open' },
  { step: 4, stage: 'transform', what: 'Normalize shape variance at one boundary; preserve provenance and honesty fields; honest fallback instead of invention.', tool: 'repository.ts loaders; local-store normalizers; profile/data.ts merge', failure: 'Scaffold/empty state, labeled' },
  { step: 5, stage: 'validate', what: 'Decode typed datasets; score paper quality with allegation cap; apply uniform criteria with labeled editorial judgment.', tool: 'effect-data.ts Effect Schema; enemies.ts scoreClaim; NEWS_CRITERIA weights', failure: 'DataError naming the source file' },
  { step: 6, stage: 'assert', what: 'Boot: validate registry uniqueness, pattern/expansion agreement, screen existence.', tool: 'main.boot() in [...path].astro getStaticPaths', failure: 'BootError — build stops, nothing ships half-routed' },
  { step: 7, stage: 'assert', what: 'Expand patterns × rows, drop unsafe slugs, secure() every concrete URL, generate sitemap from the same expansion.', tool: 'routes/generate.ts; main.secure(); sitemap.xml.ts', failure: 'BootError listing every unsafe path' },
  { step: 8, stage: 'assert', what: 'Render static HTML; islands hydrate with slim props only; diagrams render as SVG with error fallback.', tool: 'Astro SSG; MermaidDiagram lazy chunk', failure: 'Honest error card, page unaffected' },
  { step: 9, stage: 'validate', what: 'Right of reply loop: correction/exoneration re-enters at step 1, re-tiers the claim, dated note, equal prominence.', tool: 'EnemyCase.reply; ledger correctionNote', failure: 'Stale label — the failure this step exists to prevent' },
];

/** The invariants a reader can hold POLIS to, in one list. */
export const TRUTH_INVARIANTS: string[] = [
  'Charges are not findings; every claim carries its exact procedural label.',
  'Allegation-unverified is carried and labeled, never scored, and alone never opens a case.',
  'No source, no claim: sourceUrl + sourceName + date are required fields where claims live.',
  'Scaffold, modeled, seed-example, and UNVERIFIED are labels on the row, not fine print.',
  'Public officials and public routes only — no private contact data in any shape, including the DB scaffold.',
  'Correction and exoneration publish at the same prominence as the claim they answer.',
  'Editorial judgment (ally score, plane position, news classification) is labeled editorial with its basis attached.',
  'Device-local state says so; stubs throw instead of faking accounts, databases, or moderation.',
  'Boot and secure assert routing before generation: a malformed registry or unsafe path fails the build.',
  'Provenance survives normalization: source, date, and honesty status are fields, not vibes.',
];
