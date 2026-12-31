# POLIS — Database & Auth plan (v0.4.0 scaffolding)

Status: **not connected**. v0.4.0 ships the static site plus this plan,
`db/schema.sql`, `.env.example`, and `src/lib/repository.ts`
(`LocalRepository` live, `DbRepository` an honest stub that throws
`NotConfiguredError`). Nothing in the UI claims accounts or a database exist.

## What needs a database, and what doesn't

Static seed data (locales, officials, entities, education content, legacy
Gwinnett corpus) is read-mostly, sourced, and versioned in git — it should
stay static/seeded even after a DB arrives. The DB is for **user-generated,
per-user, and frequently-written** state:

- accounts + profiles (`users`), entity claims/ownership
- posts / Raise-Action items, mentions, tags
- follows, likes, bookmarks
- education progress
- moderation queue, reports, audit log

Officials/records can live in the DB as a *seeded mirror* of the JSON so
posts can foreign-key to them, but git JSON remains the editorial source of
truth until an admin UI exists.

## Database options

| Option | Fit | Notes |
| --- | --- | --- |
| **Supabase (Postgres)** | ★ Recommended | Postgres + Auth + Row Level Security + storage in one; generous free tier; RLS maps directly onto "public officials public, user data private". |
| Neon (Postgres) | Strong | Serverless Postgres, branching per PR; bring your own auth (Clerk/Auth.js). Great if we outgrow Supabase or want DB-only. |
| PlanetScale (MySQL/Vitess) | Weak here | No foreign keys in the classic model, MySQL dialect vs our Postgres schema, branching workflow is nice but RLS-equivalent must be hand-built in app code. Skip. |
| Turso/SQLite | Later maybe | Cheap reads, but multi-writer social writes + RLS story are weaker. |

**Recommendation: Supabase Postgres.** One vendor for DB + auth + RLS while
the team is one person; schema is plain Postgres, so migrating to Neon later
is a `pg_dump` away. Avoid PlanetScale: our schema leans on FKs, enums,
`jsonb`, and RLS policies.

## Auth options

| Option | Fit | Notes |
| --- | --- | --- |
| **Supabase Auth** | ★ Recommended with Supabase DB | Email magic link + OAuth, JWTs carry `auth.uid()` straight into RLS policies. Least glue. |
| Clerk | Strong alternative | Best-in-class hosted UI/orgs; extra vendor + cost at scale; RLS needs JWT template plumbing. Pick if auth UX becomes the bottleneck. |
| Auth.js (NextAuth) | Weak here | Built for Next.js; POLIS is Astro. `@auth/astro` exists but is thinner; we'd own session storage + email flows. |

**Recommendation: Supabase Auth** (magic link first, OAuth later), because
RLS policies can key off `auth.uid()` with zero token translation.

## Privacy & RLS model

- **Public read**: locales, officials, records, entities (published), posts
  (published), tags. Public officials/meetings/issues only — the existing
  editorial rule becomes a schema rule: no private contact columns on
  `officials`.
- **Owner-only**: drafts, bookmarks, education progress, likes (write),
  profile private fields, locale preference.
- **Author-or-moderator write**: posts, entity edits (claimants), reports.
- Every table gets RLS enabled; default deny; policies in `db/schema.sql`
  are sketched as comments + starter policies for the Supabase path.
- No home addresses, ever, in profiles or postal fields. Location is
  locale-granular (city/county/state), self-declared, optional.
- Deletion: user delete cascades to their posts/likes/follows/bookmarks;
  officials/records are editorial data and are never user-deletable.

## Migration plan (when approved — needs Arepo's go + account)

1. Create Supabase project; put keys in Vercel env (see `.env.example`),
   never in git. Service-role key is server-only.
2. Apply `db/schema.sql`; enable RLS; seed locales/officials/entities/tags
   from `src/data/*.json` with an idempotent seed script (upsert by slug).
3. Implement `DbRepository` against Supabase/Postgres behind the existing
   `PolisRepository` interface; keep `LocalRepository` as build-time
   fallback for static pages. Read paths first, writes behind auth.
4. Auth UI: magic-link sign-in, profile claim (`/u/[handle]`), then
   bookmarks/likes/follows (smallest writes), then posting/Raise.
5. Moderation before public posting opens: reports table + a queue view;
   rate limits on post/mention creation.
6. Backups: Supabase PITR on paid tier, or nightly `pg_dump` to Drive
   LOGOS/state until then. Test a restore before launch.

## Cost guardrail

Free tiers cover the seed + early users. The first paid step (Supabase Pro,
~$25/mo) needs explicit approval — same rule as every other spend.
