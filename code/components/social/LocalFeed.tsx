import { useEffect, useMemo, useState } from 'react';
import { PartyPopper, PenLine, Sparkles, X } from 'lucide-react';
import { EmptyState, Tabs } from '../../ui';
import { cn } from '../../services/utils';
import { btnPrimary, chip, faint, h3, muted, small } from '../tokens';
import {
  POST_CATEGORIES, PRE_AUTH_NOTE, categoryLabel, consumeWelcome,
  isDeadlinePost, isWinPost, loadBookmarks, loadLikes, loadLocalPosts,
  loadProfile, onLocalChange, type Post, type Profile,
} from '../../services/local-store';
import PostCard from './PostCard';
import VirtualFeed from '../VirtualFeed';
import { CATEGORY_ICONS } from './fields';

const TABS = [
  { id: 'for-gwinnett', label: 'For Gwinnett' },
  { id: 'watching', label: 'Watching' },
  { id: 'deadlines', label: 'Deadlines' },
  { id: 'wins', label: 'Wins' },
] as const;
type TabId = (typeof TABS)[number]['id'];

/**
 * Social feed island: Lane A seed posts merged with posts composed on this
 * device (pre-auth). Tabs mirror the home Feed; category chips filter within
 * a tab. Watching = bookmarked, liked, your own, or matching your interests.
 *
 * `virtual` renders the tab/category-filtered, local-merged list through
 * VirtualFeed (paginatable, manual load-more, window-virtualized) instead
 * of mounting every card — used by the Agora home feed and Raise. Locale
 * scoping stays with the tabs here, so VirtualFeed's own locale filter is
 * disabled to avoid double-filtering.
 */
export default function LocalFeed({
  seedPosts = [],
  virtual = false,
  pageSize = 5,
}: {
  seedPosts?: Post[];
  virtual?: boolean;
  pageSize?: number;
}) {
  const [tab, setTab] = useState<TabId>('for-gwinnett');
  const [category, setCategory] = useState<string>('all');
  const [localPosts, setLocalPosts] = useState<Post[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [likes, setLikes] = useState<string[]>([]);
  const [welcome, setWelcome] = useState(false);

  useEffect(() => {
    const sync = () => {
      setLocalPosts(loadLocalPosts());
      setProfile(loadProfile());
      setBookmarks(loadBookmarks());
      setLikes(loadLikes());
    };
    sync();
    // Onboarding redirects home with ?welcome=1 (and a local flag as backup).
    const flagged = new URLSearchParams(window.location.search).get('welcome') === '1';
    if (flagged || consumeWelcome()) setWelcome(true);
    const t = new URLSearchParams(window.location.search).get('tab');
    const hit = TABS.find((x) => x.id === t);
    if (hit) setTab(hit.id);
    return onLocalChange(sync);
  }, []);

  const all = useMemo(() => {
    const byId = new Map<string, Post>();
    for (const p of seedPosts) byId.set(p.id, p);
    for (const p of localPosts) byId.set(p.id, p); // local copy wins
    return [...byId.values()].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [seedPosts, localPosts]);

  const inTab = (p: Post, t: TabId): boolean => {
    switch (t) {
      case 'for-gwinnett':
        return (
          !profile?.county ||
          p.county.toLowerCase() === profile.county.toLowerCase() ||
          p.county.toLowerCase().includes('gwinnett') ||
          !!p.local
        );
      case 'watching':
        return (
          !!p.local ||
          bookmarks.includes(p.id) ||
          likes.includes(p.id) ||
          p.tags.some((tag) => profile?.interests.includes(tag)) ||
          (!!profile && p.mentions.includes(profile.handle))
        );
      case 'deadlines':
        return isDeadlinePost(p);
      case 'wins':
        return isWinPost(p);
    }
  };

  const counts = useMemo(
    () => Object.fromEntries(TABS.map((t) => [t.id, all.filter((p) => inTab(p, t.id)).length])),
    [all, profile, bookmarks, likes], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const shown = all.filter(
    (p) => inTab(p, tab) && (category === 'all' || p.category === category),
  );
  const presentCategories = POST_CATEGORIES.filter((c) =>
    all.some((p) => p.category === c.id),
  );

  return (
    <section aria-label="Raised actions feed" className="flex flex-col gap-3">
      {welcome && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-polis-gold/50 bg-polis-surface p-4"
        >
          <PartyPopper size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-polis-gold" aria-hidden />
          <div className="min-w-0 flex-1">
            <h3 className={h3}>
              Welcome to the agora{profile ? `, ${profile.name || '@' + profile.handle}` : ''}.
            </h3>
            <p className={cn(small, muted, 'mt-0.5')}>
              {profile
                ? `Your node is set for ${[profile.city, profile.county && `${profile.county} County`, profile.state].filter(Boolean).join(' · ')}. `
                : ''}
              Raise your first action — a broken stop sign counts. {PRE_AUTH_NOTE}
            </p>
            <a href="/raise" className={cn(btnPrimary, 'mt-2.5')}>
              <PenLine size={14} strokeWidth={1.75} aria-hidden /> Raise an action
            </a>
          </div>
          <button
            type="button"
            aria-label="Dismiss welcome"
            onClick={() => setWelcome(false)}
            className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-[color:var(--polis-surface-2)]"
          >
            <X size={15} strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      )}

      <Tabs
        tabs={TABS.map((t) => t.id)}
        labels={Object.fromEntries(TABS.map((t) => [t.id, t.label]))}
        value={tab}
        onChange={(v) => setTab(v as TabId)}
        label="Feed views"
      />

      <div
        className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-label="Filter by category"
      >
        <button
          type="button"
          aria-pressed={category === 'all'}
          onClick={() => setCategory('all')}
          className={cn(
            chip,
            'min-h-8 shrink-0 px-3 text-[11.5px] transition motion-reduce:transition-none',
            category === 'all'
              ? 'border-polis-gold/70 text-polis-gold'
              : 'text-polis-muted hover:border-polis-rose/50',
          )}
        >
          <Sparkles size={12} aria-hidden /> All
        </button>
        {presentCategories.map((c) => {
          const Icon = CATEGORY_ICONS[c.id];
          const active = category === c.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(active ? 'all' : c.id)}
              className={cn(
                chip,
                'min-h-8 shrink-0 px-3 text-[11.5px] transition motion-reduce:transition-none',
                active
                  ? 'border-polis-gold/70 text-polis-gold'
                  : 'text-polis-muted hover:border-polis-rose/50',
              )}
            >
              {Icon && <Icon size={12} aria-hidden />} {c.label}
            </button>
          );
        })}
      </div>

      <p className={cn(small, faint)} aria-live="polite">
        {shown.length} of {counts[tab] ?? 0} {shown.length === 1 ? 'action' : 'actions'}
        {category !== 'all' && ` · ${categoryLabel(category)}`}
        {localPosts.length > 0 && ` · ${localPosts.length} from this device`}
        {' · '}{PRE_AUTH_NOTE}
      </p>

      {shown.length ? (
        virtual ? (
          <VirtualFeed
            posts={shown}
            pageSize={pageSize}
            respectLocaleFilter={false}
            ariaLabel="Citizen issues feed"
          />
        ) : (
          shown.map((p) => <PostCard key={p.id} post={p} />)
        )
      ) : (
        <EmptyState
          title={
            tab === 'watching'
              ? 'Nothing on your watchlist yet'
              : tab === 'wins'
                ? 'No wins logged yet'
                : tab === 'deadlines'
                  ? 'No deadlines in this view'
                  : 'The agora is quiet here'
          }
          body={
            tab === 'watching'
              ? 'Bookmark or like any action and it lands here, next to your own posts and interest tags.'
              : 'Raise the first one — name the place, the problem, and who can fix it.'
          }
          action={
            <a href="/raise" className={btnPrimary}>
              <PenLine size={14} strokeWidth={1.75} aria-hidden /> Raise an action
            </a>
          }
        />
      )}
    </section>
  );
}
