-- POLIS v0.4.0 — Postgres schema (Supabase-first; plain Postgres, Neon-portable)
-- NOT applied anywhere yet. See docs/DB_AUTH.md for the plan, RLS model, and
-- migration steps. Editorial seed data (locales/officials/entities/tags) is
-- mirrored from src/data/*.json; git remains the source of truth for it.
-- Public officials/meetings/issues only: no private contact columns anywhere.

create extension if not exists pgcrypto;

-- ---------- locales ----------
create table if not exists locales (
  id          uuid primary key default gen_random_uuid(),
  level       text not null check (level in ('nation','state','county','city')),
  slug        text not null,
  state_code  text,                       -- 'GA'; null for nation
  parent_id   uuid references locales(id) on delete set null,
  name        text not null,
  capital     text,
  seat        text,                       -- county seat
  region      text,
  population  bigint check (population is null or population >= 0),
  seeded      boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (level, state_code, slug)
);
create index if not exists locales_state_idx on locales (state_code, level);

-- ---------- users / profiles ----------
-- id mirrors the auth provider's user id (Supabase auth.users.id).
create table if not exists users (
  id           uuid primary key,
  handle       text not null unique check (handle ~ '^[a-z0-9_]{2,32}$'),
  display_name text not null,
  bio          text,
  typology     text,                      -- citizen-node type tag
  locale_id    uuid references locales(id) on delete set null, -- self-declared, coarse only
  is_moderator boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------- entities (orgs, agencies, businesses, venues) ----------
create table if not exists entities (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  type        text,                       -- typology tag
  summary     text,
  locale_id   uuid references locales(id) on delete set null,
  claimed_by  uuid references users(id) on delete set null,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------- officials + 5-year records ----------
create table if not exists officials (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  role        text,
  level       text check (level in ('federal','state','county','city','school','judicial')),
  party       text,
  locale_id   uuid references locales(id) on delete set null,
  photo_url   text,                       -- public/official portraits only
  public_route text,                      -- public office contact route only
  plane_x     double precision,           -- ideology complex-plane coords
  plane_y     double precision,
  summary     text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists records (
  id          uuid primary key default gen_random_uuid(),
  official_id uuid not null references officials(id) on delete cascade,
  year        int not null check (year between 1900 and 2100),
  kind        text not null,              -- vote | budget | statement | appointment | ...
  title       text not null,
  detail      text,
  source_url  text,
  verified    boolean not null default false, -- UNVERIFIED stays visible until true
  created_at  timestamptz not null default now()
);
create index if not exists records_official_year_idx on records (official_id, year desc);

-- ---------- tags ----------
create table if not exists tags (
  id    uuid primary key default gen_random_uuid(),
  slug  text not null unique,
  label text not null,
  kind  text                              -- issue | typology | locale | ...
);

-- ---------- posts / Raise-Action ----------
create table if not exists posts (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  author_id  uuid references users(id) on delete cascade,
  kind       text not null default 'post' check (kind in ('post','raise','issue','win','deadline')),
  title      text not null,
  body       text,
  locale_id  uuid references locales(id) on delete set null,
  status     text not null default 'published' check (status in ('draft','published','hidden','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_locale_created_idx on posts (locale_id, created_at desc);
create index if not exists posts_author_idx on posts (author_id, created_at desc);

create table if not exists post_tags (
  post_id uuid not null references posts(id) on delete cascade,
  tag_id  uuid not null references tags(id) on delete cascade,
  primary key (post_id, tag_id)
);
create table if not exists entity_tags (
  entity_id uuid not null references entities(id) on delete cascade,
  tag_id    uuid not null references tags(id) on delete cascade,
  primary key (entity_id, tag_id)
);
create table if not exists official_tags (
  official_id uuid not null references officials(id) on delete cascade,
  tag_id      uuid not null references tags(id) on delete cascade,
  primary key (official_id, tag_id)
);
create table if not exists user_tags (
  user_id uuid not null references users(id) on delete cascade,
  tag_id  uuid not null references tags(id) on delete cascade,
  primary key (user_id, tag_id)
);

-- mentions: a post naming a user / entity / official
create table if not exists mentions (
  id          uuid primary key default gen_random_uuid(),
  post_id     uuid not null references posts(id) on delete cascade,
  user_id     uuid references users(id) on delete cascade,
  entity_id   uuid references entities(id) on delete cascade,
  official_id uuid references officials(id) on delete cascade,
  created_at  timestamptz not null default now(),
  check (num_nonnulls(user_id, entity_id, official_id) = 1)
);
create index if not exists mentions_post_idx on mentions (post_id);

-- ---------- social graph ----------
create table if not exists follows (
  follower_id uuid not null references users(id) on delete cascade,
  -- follow exactly one of: user, entity, official, locale
  user_id     uuid references users(id) on delete cascade,
  entity_id   uuid references entities(id) on delete cascade,
  official_id uuid references officials(id) on delete cascade,
  locale_id   uuid references locales(id) on delete cascade,
  created_at  timestamptz not null default now(),
  check (num_nonnulls(user_id, entity_id, official_id, locale_id) = 1),
  check (user_id is null or user_id <> follower_id)
);
create unique index if not exists follows_unique_idx on follows
  (follower_id, coalesce(user_id, entity_id, official_id, locale_id));

create table if not exists likes (
  user_id    uuid not null references users(id) on delete cascade,
  post_id    uuid not null references posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table if not exists bookmarks (
  user_id    uuid not null references users(id) on delete cascade,
  post_id    uuid references posts(id) on delete cascade,
  official_id uuid references officials(id) on delete cascade,
  entity_id  uuid references entities(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (num_nonnulls(post_id, official_id, entity_id) = 1)
);
create unique index if not exists bookmarks_unique_idx on bookmarks
  (user_id, coalesce(post_id, official_id, entity_id));

-- ---------- education ----------
create table if not exists education_progress (
  user_id      uuid not null references users(id) on delete cascade,
  lesson_slug  text not null,
  status       text not null default 'started' check (status in ('started','completed')),
  score        int check (score is null or score between 0 and 100),
  completed_at timestamptz,
  updated_at   timestamptz not null default now(),
  primary key (user_id, lesson_slug)
);

-- ---------- moderation ----------
create table if not exists reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid references users(id) on delete set null,
  post_id     uuid references posts(id) on delete cascade,
  reason      text not null,
  status      text not null default 'open' check (status in ('open','actioned','dismissed')),
  created_at  timestamptz not null default now()
);

-- ---------- RLS (Supabase path; default-deny, then open what's public) ----------
-- Enable on every table, then add policies. Starter set below; expand with
-- moderator policies before public posting opens. auth.uid() is Supabase;
-- on Neon, replace with a session-setting equivalent or enforce in app code.
--
-- alter table locales enable row level security;   -- + all tables
-- create policy "public read" on locales  for select using (true);
-- create policy "public read" on officials for select using (true);
-- create policy "public read" on records  for select using (true);
-- create policy "public read" on tags     for select using (true);
-- create policy "public read published" on entities for select using (published);
-- create policy "public read published" on posts for select using (status = 'published');
-- create policy "own profile" on users for all using (auth.uid() = id) with check (auth.uid() = id);
-- create policy "author writes" on posts for insert with check (auth.uid() = author_id);
-- create policy "author edits" on posts for update using (auth.uid() = author_id);
-- create policy "own likes" on likes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- create policy "own bookmarks" on bookmarks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- create policy "own follows" on follows for all using (auth.uid() = follower_id) with check (auth.uid() = follower_id);
-- create policy "own progress" on education_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
