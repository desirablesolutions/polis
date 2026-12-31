/**
 * POLIS v0.4.0 — pre-auth local store (Lane C: social + education).
 *
 * Everything here lives in localStorage on this device only. There is no
 * account, no posting backend, and nothing is sent anywhere yet — every UI
 * surface that touches this store must say so (see PRE_AUTH_NOTE). When real
 * auth/DB lands, these typed shapes are the contract it should ingest.
 *
 * Also home to the shared Lane A data contract (posts / education / locales /
 * users) plus tolerant normalizers, so seed JSON that varies slightly in
 * shape (strings vs {name} objects, keyTerms as strings vs {term,definition})
 * still renders instead of crashing a page.
 */

export const PRE_AUTH_NOTE =
  'Pre-auth preview — saved on this device only. Nothing is posted, sent, or shared until POLIS accounts launch.';
export const LOCAL_BADGE = 'on this device';

/* ------------------------------------------------------------------ types */

export type TypologyId =
  | 'citizen'
  | 'organizer'
  | 'journalist'
  | 'student'
  | 'official'
  | 'candidate'
  | 'agency'
  | 'nonprofit'
  | 'business'
  | 'media'
  | 'union'
  | 'mutual-aid'
  | 'campaign'
  | 'school'
  | 'library';

/** Ids match Lane B's typology registry (src/services/typology.ts) exactly, so a
 * profile picked here badges identically in the directory. Onboarding offers
 * the self-selectable subset; agency/media/school/library arrive via seed. */
export const TYPOLOGIES: Array<{ id: TypologyId; label: string; blurb: string }> = [
  { id: 'citizen', label: 'Citizen', blurb: 'I live here and I am watching my street, city, and county.' },
  { id: 'organizer', label: 'Organizer', blurb: 'I build campaigns, turnout, and durable local organization.' },
  { id: 'official', label: 'Public official', blurb: 'Elected or appointed — accountable in public, on the record.' },
  { id: 'candidate', label: 'Candidate', blurb: 'Running for office and answering for it in the open.' },
  { id: 'nonprofit', label: 'Nonprofit', blurb: 'Mission-driven org serving the neighborhood.' },
  { id: 'business', label: 'Business', blurb: 'Shop, studio, or service rooted in the neighborhood.' },
  { id: 'union', label: 'Union', blurb: 'Workers organized — labor is a civic power.' },
  { id: 'mutual-aid', label: 'Mutual aid', blurb: 'Neighbors helping neighbors, no permission needed.' },
  { id: 'journalist', label: 'Journalist', blurb: 'Reporting, documenting, and asking for the receipts.' },
  { id: 'student', label: 'Student', blurb: 'Learning the system while living inside it.' },
];

export const typologyLabel = (id?: string): string =>
  TYPOLOGIES.find((t) => t.id === id)?.label ??
  (id ? id.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Citizen');

export type PostCategoryId =
  | 'broken-stop-sign'
  | 'streetlight'
  | 'infrastructure'
  | 'accountability'
  | 'policy'
  | 'meeting'
  | 'mutual-aid'
  | 'deadline'
  | 'win';

export const POST_CATEGORIES: Array<{ id: PostCategoryId; label: string; hint: string }> = [
  { id: 'broken-stop-sign', label: 'Broken stop sign', hint: 'Down, faded, blocked, or missing signage' },
  { id: 'streetlight', label: 'Streetlight', hint: 'Dark street, dead lamp, unsafe crossing' },
  { id: 'infrastructure', label: 'Infrastructure', hint: 'Roads, sidewalks, transit, water, broadband' },
  { id: 'accountability', label: 'Accountability', hint: 'A decision, a dollar, a promise — audited' },
  { id: 'policy', label: 'Policy', hint: 'Ordinance, budget line, or rule change' },
  { id: 'meeting', label: 'Meeting', hint: 'Hearing, townhall, board, or public comment' },
  { id: 'mutual-aid', label: 'Mutual aid', hint: 'Offer help or ask for it, neighbor to neighbor' },
  { id: 'deadline', label: 'Deadline', hint: 'Comment window, filing date, or vote closing soon' },
  { id: 'win', label: 'Win', hint: 'Something moved — log it so others can copy it' },
];

export const categoryLabel = (id?: string): string =>
  POST_CATEGORIES.find((c) => c.id === id)?.label ??
  (id ? id.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Post');

export interface Profile {
  handle: string; // without leading @
  name: string;
  state: string;
  county: string;
  city: string;
  typology: TypologyId | string;
  interests: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  id: string;
  authorHandle: string; // without leading @
  authorName?: string;
  authorType: TypologyId | string;
  title: string;
  body: string;
  category: PostCategoryId | string;
  state: string;
  county: string;
  city: string;
  tags: string[];
  mentions: string[]; // handles without @
  createdAt: string;
  likes: number;
  comments: number;
  status: string; // open | watching | resolved | win | deadline | …
  sourceUrl?: string;
  /** True for posts composed on this device (pre-auth), false/absent for seed. */
  local?: boolean;
}

export interface LocaleOption {
  value: string;
  label: string;
  state?: string;
  county?: string;
}

export interface Locales {
  states: LocaleOption[];
  counties: LocaleOption[];
  cities: LocaleOption[];
  tags: string[];
}

export interface KeyTerm {
  term: string;
  definition?: string;
}

export interface Quiz {
  q: string;
  options: string[];
  answerIndex: number;
  explain: string;
}

export interface Lesson {
  slug: string;
  title: string;
  body: string;
  keyTerms: KeyTerm[];
  quiz?: Quiz;
}

export interface EducationModule {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  lessons: Lesson[];
}

export interface EducationProgress {
  /** moduleSlug -> completed lesson slugs */
  completedLessons: Record<string, string[]>;
  /** `${moduleSlug}/${lessonSlug}` -> last quiz attempt */
  quiz: Record<string, { picked: number; correct: boolean; at: string }>;
}

export interface LocalReport {
  postId: string;
  reason: string;
  at: string;
}

/* ------------------------------------------------------- storage plumbing */

const KEYS = {
  profile: 'polis-v04-profile',
  posts: 'polis-v04-posts',
  likes: 'polis-v04-likes',
  bookmarks: 'polis-v04-bookmarks',
  reports: 'polis-v04-reports',
  progress: 'polis-v04-education-progress',
  welcome: 'polis-v04-welcome',
} as const;

export const LOCAL_CHANGE_EVENT = 'polis-local-change';

const hasStorage = (): boolean => {
  try {
    return typeof window !== 'undefined' && !!window.localStorage;
  } catch {
    return false;
  }
};

function read<T>(key: string, fallback: T): T {
  if (!hasStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  if (!hasStorage()) return;
  try {
    if (value === null || value === undefined) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(LOCAL_CHANGE_EVENT, { detail: { key } }));
  } catch {
    /* storage full / private mode — UI stays honest via PRE_AUTH_NOTE */
  }
}

/** Subscribe to any local-store write (same tab). Returns an unsubscribe fn. */
export function onLocalChange(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => cb();
  window.addEventListener(LOCAL_CHANGE_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(LOCAL_CHANGE_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

/* ---------------------------------------------------------------- profile */

export function loadProfile(): Profile | null {
  const p = read<Profile | null>(KEYS.profile, null);
  return p && typeof p.handle === 'string' && p.handle ? p : null;
}

export function saveProfile(profile: Profile): Profile {
  const now = new Date().toISOString();
  const saved: Profile = {
    ...profile,
    handle: profile.handle.replace(/^@+/, '').trim().toLowerCase(),
    createdAt: profile.createdAt || now,
    updatedAt: now,
  };
  write(KEYS.profile, saved);
  // Keep the existing shell NodeCard (Chrome.tsx) in sync — it reads these
  // legacy keys, so onboarding visibly updates the left rail immediately.
  try {
    window.localStorage.setItem('polis-node-name', saved.name || '@' + saved.handle);
    window.localStorage.setItem(
      'polis-node-place',
      [saved.city, saved.county && `${saved.county} County`].filter(Boolean).join(' · ') || saved.state,
    );
  } catch {
    /* ignore */
  }
  return saved;
}

export function clearProfile(): void {
  write(KEYS.profile, null);
  write(KEYS.welcome, null);
}

export function markWelcomePending(): void {
  write(KEYS.welcome, { at: new Date().toISOString() });
}

export function consumeWelcome(): boolean {
  const pending = read<{ at: string } | null>(KEYS.welcome, null);
  if (pending) write(KEYS.welcome, null);
  return !!pending;
}

/* ------------------------------------------------------------------ posts */

export function loadLocalPosts(): Post[] {
  const posts = read<Post[]>(KEYS.posts, []);
  return Array.isArray(posts) ? posts.filter((p) => p && p.id && p.title) : [];
}

export function addLocalPost(post: Post): Post {
  const local: Post = { ...post, local: true };
  write(KEYS.posts, [local, ...loadLocalPosts().filter((p) => p.id !== local.id)]);
  return local;
}

export function removeLocalPost(id: string): void {
  write(KEYS.posts, loadLocalPosts().filter((p) => p.id !== id));
}

export const newPostId = (): string =>
  'local-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);

/* ------------------------------------------------------ likes / bookmarks */

const loadIdSet = (key: string): string[] => {
  const v = read<string[]>(key, []);
  return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
};

const toggleId = (key: string, id: string): string[] => {
  const cur = loadIdSet(key);
  const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
  write(key, next);
  return next;
};

export const loadLikes = (): string[] => loadIdSet(KEYS.likes);
export const toggleLike = (id: string): string[] => toggleId(KEYS.likes, id);
export const loadBookmarks = (): string[] => loadIdSet(KEYS.bookmarks);
export const toggleBookmark = (id: string): string[] => toggleId(KEYS.bookmarks, id);

/* ---------------------------------------------------------------- reports */

export function loadReports(): LocalReport[] {
  const v = read<LocalReport[]>(KEYS.reports, []);
  return Array.isArray(v) ? v : [];
}

/** Scaffold only: recorded locally until a moderation queue exists. */
export function addReport(postId: string, reason: string): LocalReport[] {
  const next = [
    ...loadReports().filter((r) => r.postId !== postId),
    { postId, reason, at: new Date().toISOString() },
  ];
  write(KEYS.reports, next);
  return next;
}

/* ------------------------------------------------------------- education */

export function loadProgress(): EducationProgress {
  const p = read<EducationProgress>(KEYS.progress, { completedLessons: {}, quiz: {} });
  return {
    completedLessons: p?.completedLessons ?? {},
    quiz: p?.quiz ?? {},
  };
}

export function setLessonComplete(
  moduleSlug: string,
  lessonSlug: string,
  complete: boolean,
): EducationProgress {
  const progress = loadProgress();
  const cur = new Set(progress.completedLessons[moduleSlug] ?? []);
  if (complete) cur.add(lessonSlug);
  else cur.delete(lessonSlug);
  progress.completedLessons[moduleSlug] = [...cur];
  write(KEYS.progress, progress);
  return progress;
}

export function recordQuiz(
  moduleSlug: string,
  lessonSlug: string,
  picked: number,
  correct: boolean,
): EducationProgress {
  const progress = loadProgress();
  progress.quiz[`${moduleSlug}/${lessonSlug}`] = {
    picked,
    correct,
    at: new Date().toISOString(),
  };
  write(KEYS.progress, progress);
  return progress;
}

export const moduleProgressPct = (
  mod: EducationModule,
  progress: EducationProgress,
): number => {
  if (!mod.lessons.length) return 0;
  const done = (progress.completedLessons[mod.slug] ?? []).filter((slug) =>
    mod.lessons.some((l) => l.slug === slug),
  ).length;
  return Math.round((done / mod.lessons.length) * 100);
};

/* ------------------------------------------- Lane A seed-data normalizers */

const asArray = (v: unknown): any[] => (Array.isArray(v) ? v : []);
const str = (v: unknown, fallback = ''): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : fallback;
const strList = (v: unknown): string[] =>
  asArray(v)
    .map((x) => (typeof x === 'string' ? x : str(x?.name ?? x?.label ?? x?.slug ?? x?.term)))
    .map((s) => s.trim())
    .filter(Boolean);

const slugify = (s: string): string =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';

function localeOptions(v: unknown): LocaleOption[] {
  const seen = new Set<string>();
  const out: LocaleOption[] = [];
  for (const item of asArray(v)) {
    const label =
      typeof item === 'string'
        ? item
        : str(item?.label ?? item?.name ?? item?.value ?? item?.slug ?? item?.code);
    if (!label || seen.has(label.toLowerCase())) continue;
    seen.add(label.toLowerCase());
    out.push({
      value: label,
      label,
      state: typeof item === 'object' && item ? str(item.state) || undefined : undefined,
      county: typeof item === 'object' && item ? str(item.county) || undefined : undefined,
    });
  }
  return out;
}

export const DEFAULT_TAGS = [
  'budget', 'transit', 'housing', 'libraries', 'schools', 'queer-rights',
  'mutual-aid', 'public-comment', 'zoning', 'safety', 'healthcare', 'voting',
];

export function normalizeLocales(raw: any): Locales {
  const root = raw?.locales ?? raw ?? {};
  const states = localeOptions(root.states);
  const counties = localeOptions(root.counties);
  const cities = localeOptions(root.cities);
  const tags = strList(root.tags);
  return {
    states: states.length ? states : [{ value: 'Georgia', label: 'Georgia' }],
    counties: counties.length ? counties : [{ value: 'Gwinnett', label: 'Gwinnett', state: 'Georgia' }],
    cities: cities.length ? cities : [{ value: 'Duluth', label: 'Duluth', county: 'Gwinnett', state: 'Georgia' }],
    tags: tags.length ? tags : DEFAULT_TAGS,
  };
}

/** Counties for a state / cities for a county, when parent links exist. */
export function filterLocales(
  options: LocaleOption[],
  parent: { state?: string; county?: string },
): LocaleOption[] {
  const linked = options.filter(
    (o) =>
      (!parent.state || !o.state || o.state === parent.state) &&
      (!parent.county || !o.county || o.county === parent.county),
  );
  const exact = options.filter(
    (o) =>
      (!parent.state || o.state === parent.state) &&
      (!parent.county || o.county === parent.county),
  );
  return exact.length ? exact : linked.length ? linked : options;
}

export function normalizePosts(raw: any): Post[] {
  const list = asArray(raw?.posts ?? raw);
  return list
    .filter((p) => p && (p.title || p.body))
    .map((p, i) => ({
      id: str(p.id, `seed-${i}`),
      authorHandle: str(p.authorHandle ?? p.handle ?? p.author, 'polis').replace(/^@+/, ''),
      authorName: str(p.authorName ?? p.name) || undefined,
      authorType: str(p.authorType ?? p.typology ?? p.type, 'citizen'),
      title: str(p.title, 'Untitled action'),
      body: str(p.body ?? p.text),
      category: str(p.category, 'policy'),
      state: str(p.state, 'Georgia'),
      county: str(p.county, 'Gwinnett'),
      city: str(p.city),
      tags: strList(p.tags).map((t) => t.replace(/^#+/, '')),
      mentions: strList(p.mentions).map((m) => m.replace(/^@+/, '')),
      createdAt: str(p.createdAt ?? p.date, new Date().toISOString()),
      likes: typeof p.likes === 'number' ? p.likes : asArray(p.likes).length,
      comments: typeof p.comments === 'number' ? p.comments : asArray(p.comments).length,
      status: str(p.status, 'open'),
      sourceUrl: str(p.sourceUrl ?? p.url ?? p.href) || undefined,
      local: false,
    }));
}

function normalizeKeyTerms(v: unknown): KeyTerm[] {
  return asArray(v)
    .map((k) =>
      typeof k === 'string'
        ? { term: k }
        : {
            term: str(k?.term ?? k?.name ?? k?.label),
            definition: str(k?.definition ?? k?.def ?? k?.meaning) || undefined,
          },
    )
    .filter((k) => k.term);
}

export function normalizeModules(raw: any): EducationModule[] {
  const list = asArray(raw?.modules ?? raw);
  return list
    .filter((m) => m && (m.title || m.slug))
    .map((m) => ({
      slug: str(m.slug, slugify(str(m.title, 'module'))),
      title: str(m.title, 'Untitled module'),
      summary: str(m.summary ?? m.description),
      minutes: typeof m.minutes === 'number' ? m.minutes : 5,
      lessons: asArray(m.lessons).map((l, i) => ({
        slug: str(l?.slug, slugify(str(l?.title, `lesson-${i + 1}`))),
        title: str(l?.title, `Lesson ${i + 1}`),
        body: str(l?.body ?? l?.text),
        keyTerms: normalizeKeyTerms(l?.keyTerms ?? l?.terms),
        quiz:
          l?.quiz && str(l.quiz.q ?? l.quiz.question)
            ? {
                q: str(l.quiz.q ?? l.quiz.question),
                options: strList(l.quiz.options ?? l.quiz.choices),
                answerIndex:
                  typeof l.quiz.answerIndex === 'number'
                    ? l.quiz.answerIndex
                    : typeof l.quiz.answer === 'number'
                      ? l.quiz.answer
                      : 0,
                explain: str(l.quiz.explain ?? l.quiz.explanation),
              }
            : undefined,
      })),
    }));
}

/** Handles already claimed by seed users (for onboarding collision hints). */
export function normalizeUserHandles(raw: any): string[] {
  const list = asArray(raw?.users ?? raw);
  return list
    .map((u) => str(u?.handle ?? u?.username ?? u?.authorHandle).replace(/^@+/, '').toLowerCase())
    .filter(Boolean);
}

/* ---------------------------------------------------------------- helpers */

export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const mins = Math.round((Date.now() - then) / 60_000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export const isDeadlinePost = (p: Post): boolean =>
  p.category === 'deadline' ||
  p.category === 'meeting' ||
  p.status === 'deadline' ||
  p.tags.some((t) => /deadline|comment-window|vote/i.test(t));

export const isWinPost = (p: Post): boolean =>
  p.category === 'win' || p.status === 'win' || p.status === 'resolved';
