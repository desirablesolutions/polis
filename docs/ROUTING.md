# POLIS Routing — v0.5.0

Routing is data. There are no per-route page files and no parameterized
route files (`[slug].astro` and friends are gone). One catch-all renders
every URL from a declarative registry.

## The pieces

| File | Role |
|---|---|
| `src/routes/registry.ts` | EDN-style nested literals: groups → routes, each `{ id, pattern, screen, title, description?, about, expansion }`. Pure data. |
| `src/routes/match.ts` | `matchRoute(pathname)` → `{ route, params, fallback }`; unknown paths resolve to the error route. `hrefFor(id, params)` links by id. Pure, browser-safe. |
| `src/routes/generate.ts` | `expandRoutes()` — patterns × seed data → concrete paths with props, filled titles/descriptions, labels. Build/server only. |
| `src/pages/[...path].astro` | The only page component. `getStaticPaths()` = boot + secure + expansion; lazy-loads the screen via `src/screens/index.ts` glob; wraps it in `Layout`. |
| `src/pages/sitemap.xml.ts` | Machine sitemap from the same expansion, system surfaces excluded. |
| `src/screens/*Screen.astro` | Single-file page bodies. Never render `<Layout>`; title/description come from the registry. |
| `src/main/` | `boot()` validates the registry + screens at build time; `secure()` gates concrete paths; `prelude.ts` holds version/policy. |

## Route patterns (44)

Core: `/` (agora) · `/nation` · `/directory` · `/plane` · `/education` ·
`/education/[module]` · `/raise` · `/welcome` · `/sitemap` · `/about`

Locales: `/state/[code]` · `/county/[state]/[slug]` · `/city/[state]/[slug]`

Profiles: `/people` · `/people/[slug]` · `/official/[slug]` ·
`/entity/[slug]` · `/u/[handle]`

Civic: `/structure` · `/issues` · `/issues/[slug]` · `/orgs` · `/meetings` ·
`/events` · `/budget` · `/playbook` · `/sources`

Map: `/map`

Ledger: `/ledger` · `/ledger/[slug]`

News: `/news` · `/news/sources` · `/news/source/[slug]` · `/news/criteria` ·
`/news/ratings` · `/news/vote` · `/news/blindspot` · `/news/compare`

Infrastructure: `/infrastructure` · `/infrastructure/[slug]`

Additions: `/additions`

System: `/offline` · `/error` · `/404`

All v0.4.0 URLs are preserved by the core/locales/profiles/civic groups.
Note: v0.4.0's sitemap.xml listed `/post/[slug]` URLs that had no page;
v0.5.0's sitemap is generated from the same expansion as the router, so it
lists exactly the URLs that exist.

## Expansion sources

Static routes expand to themselves. Collection routes name a source in the
registry; `generate.ts` owns the data access:

| Source | Data | Screen props |
|---|---|---|
| `states` | `services/repository` states | `{ s }` |
| `seededCounties` / `seededCities` | repository seeded locales | `{ c }` |
| `people` / `issues` | `services/data` dossiers/issues | `{ p }` / `{ issue }` |
| `educationModules` | `data/education.json` via `normalizeModules` | `{ mod, nextModule }` |
| `officialProfiles` | `components/profile/data` officials (merged) | `{ profile, records }` |
| `entityProfiles` / `userProfiles` | profile data entities/users | `{ profile }` |
| `ledgerEntries` | `data/ledger.json` `{ cases: [{ slug, name, summary }] }` | `{ entry, ledgerCase }` |
| `infrastructureAssets` | `data/infrastructure.json` `{ sectors: [{ slug, label, blurb }] }` | `{ entry, sector }` |
| `newsSources` | `data/news.json` `{ sources: [{ slug, name }] }` (or `news-sources.json`) | `{ entry, source }` |

Every screen also receives `route` (its ConcreteRoute) and `params`.
Addenda datasets are loaded tolerantly: a missing file/array yields zero
concrete paths — the pattern still matches, and the human sitemap row says
"none seeded yet". Rows with unsafe slugs are skipped; duplicate concrete
URLs or unsafe paths fail the build in `expandRoutes()` / `main.secure()`.

Titles/descriptions are registry templates with `{field}` placeholders
filled from the data row (e.g. `{name} — POLIS dossier`); a source may
override either per row (entity/official/user/state/city/county do, to
preserve exact v0.4.0 wording).

## Add a route

1. Add one literal to the right group in `src/routes/registry.ts`
   (id, pattern, screen, title, about, expansion).
2. Add `src/screens/FooScreen.astro` (body only, no `<Layout>`).
3. For a new collection, add a source function to `generate.ts` and name
   it in the registry literal's expansion.

That's all — sitemap (human + XML), boot validation, and matching pick it
up. Link to it with `hrefFor('foo', { slug })`, never a hand-built string
where an id exists.

## Unknown paths, /404, /error, /offline

`matchRoute()` resolves unknown paths to the `error` route
(`fallback: true`), and the catch-all renders `ErrorScreen` for unmatched
paths in dev or under a future SSR adapter. In the static build only
generated paths exist on the host, so `/error`, `/404`, and `/offline` are
generated as concrete routes. Host-level note: without a `404.astro` page
file (deliberately removed in the refound), a static host serves its own
404 for truly unknown URLs unless configured to rewrite to `/404/` or
`/error/` — set that rewrite in the host config (e.g. Vercel) if branded
unknown-URL handling is wanted in production. The generated `/404/` page
itself is the branded NotFoundScreen.

## Boundaries

Client islands import `registry`/`match` only — never `generate`
(it bundles seed JSON). Screens import components/ui/services; they never
import `pages/` or render `Layout`. See `ARCHITECTURE.md` for the full
import-boundary table.
