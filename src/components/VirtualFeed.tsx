import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { Check, MapPin, RefreshCw, X } from 'lucide-react';
import { cn } from '../services/utils';
import type { Post } from '../services/local-store';
import PostCard from './social/PostCard';
import Pagination from './Pagination';
import {
  clearLocaleFilter, describeFilter, filterByLocale, isFilterActive,
  readLocaleFilter, subscribeLocaleFilter, type LocaleFilter,
} from '../services/locale-filter';

/**
 * VirtualFeed — paginatable posts with window virtualization.
 *
 * Two honest navigation modes, no infinite-scroll trap:
 *  - Page controls (top + bottom) jump between fixed pages.
 *  - "Load more" at the bottom manually extends the visible window by one
 *    page; nothing loads on scroll, ever. "Refresh" re-asks the parent
 *    (onRefresh) or resets the view, and says which it did.
 *
 * Rendering: TanStack Virtual's window virtualizer mounts only the cards
 * near the viewport (plus overscan) and devirtualizes the rest, so a
 * 500-post window still keeps ~a dozen cards in the DOM. Cards are
 * dynamically measured, so variable heights are fine.
 *
 * Scoping: by default the feed respects the on-device locale filter
 * (services/locale-filter) and shows a clearable chip when scoped. Pass
 * respectLocaleFilter={false} if the parent already filtered `posts`.
 *
 *   <VirtualFeed posts={posts} pageSize={10} onRefresh={reload} />
 * `posts` uses the Post shape from services/local-store (== posts.json rows).
 */

export interface VirtualFeedProps {
  posts: Post[];
  /** Initial page size. Default 10. */
  pageSize?: number;
  pageSizeOptions?: number[];
  /** Controlled page (1-based). Omit for internal state. */
  page?: number;
  onPageChange?: (page: number) => void;
  /** Re-fetch hook for the Refresh button. May return a promise. */
  onRefresh?: () => void | Promise<void>;
  respectLocaleFilter?: boolean;
  /** Custom card renderer; defaults to social/PostCard. */
  renderPost?: (post: Post) => React.ReactNode;
  emptyMessage?: string;
  ariaLabel?: string;
  className?: string;
}

export default function VirtualFeed({
  posts,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [5, 10, 20, 50],
  page: controlledPage,
  onPageChange,
  onRefresh,
  respectLocaleFilter = true,
  renderPost,
  emptyMessage = 'No posts in this scope yet. Raise the first action, or widen the locale.',
  ariaLabel = 'Posts feed',
  className,
}: VirtualFeedProps) {
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [internalPage, setInternalPage] = useState(1);
  const page = controlledPage ?? internalPage;
  // Visible window [start, end) into the scoped list. Page jumps set both;
  // Load more only grows `end`. Kept as indices so position stays truthful.
  const [windowEnd, setWindowEnd] = useState(initialPageSize);
  const [filter, setFilter] = useState<LocaleFilter | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [status, setStatus] = useState('');
  const [scrollMargin, setScrollMargin] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (!respectLocaleFilter) return;
    setFilter(readLocaleFilter());
    return subscribeLocaleFilter(setFilter);
  }, [respectLocaleFilter]);

  const scoped = useMemo(
    () => (respectLocaleFilter ? filterByLocale(posts, filter) : posts),
    [posts, filter, respectLocaleFilter],
  );
  const total = scoped.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * pageSize;
  const end = Math.min(total, Math.max(start + pageSize, Math.min(windowEnd, total)));
  const visible = useMemo(() => scoped.slice(start, end), [scoped, start, end]);
  const hasMore = end < total;

  const setPage = useCallback(
    (next: number, scroll = true) => {
      const clamped = Math.min(Math.max(1, next), totalPages);
      if (controlledPage === undefined) setInternalPage(clamped);
      onPageChange?.(clamped);
      setWindowEnd(clamped * pageSize);
      if (scroll && listRef.current) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const top = listRef.current.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
      }
    },
    [controlledPage, onPageChange, pageSize, totalPages],
  );

  // Scope/size changes restart at page 1 — never strand the reader mid-list.
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    if (controlledPage === undefined) setInternalPage(1);
    setWindowEnd(pageSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, pageSize, posts]);

  // Window virtualizer needs the list's offset from the document top.
  useEffect(() => {
    const measure = () => {
      if (listRef.current) {
        setScrollMargin(listRef.current.getBoundingClientRect().top + window.scrollY);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (listRef.current) ro.observe(listRef.current);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [visible.length]);

  const virtualizer = useWindowVirtualizer({
    count: visible.length,
    estimateSize: () => 230,
    overscan: 4,
    scrollMargin,
    getItemKey: (index) => visible[index]?.id ?? index,
  });
  const virtualItems = virtualizer.getVirtualItems();
  const renderedFrom = virtualItems.length ? start + virtualItems[0].index + 1 : 0;
  const renderedTo = virtualItems.length ? start + virtualItems[virtualItems.length - 1].index + 1 : 0;

  const loadMore = () => {
    setWindowEnd((prev) => Math.min(total, Math.max(prev, end) + pageSize));
    setStatus(`Showing up to post ${Math.min(total, end + pageSize)} of ${total}.`);
  };

  const refresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      if (onRefresh) {
        await onRefresh();
        setStatus(`Refreshed at ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}.`);
      } else {
        setStatus('View reset to the first page — no live source is connected to this feed yet.');
      }
      setPage(1, false);
    } catch {
      setStatus('Refresh failed — showing the posts already loaded.');
    } finally {
      setRefreshing(false);
    }
  };

  const pagination = (position: 'top' | 'bottom') => (
    <Pagination
      page={currentPage}
      totalItems={total}
      pageSize={pageSize}
      itemLabel="posts"
      ariaLabel={`Posts pages (${position})`}
      onPage={(p) => setPage(p)}
      pageSizeOptions={position === 'top' ? pageSizeOptions : undefined}
      onPageSizeChange={position === 'top' ? setPageSize : undefined}
      hideCounts={position === 'bottom'}
    />
  );

  return (
    <section aria-label={ariaLabel} className={cn('min-w-0', className)}>
      {respectLocaleFilter && isFilterActive(filter) && (
        <p className="mb-2 flex flex-wrap items-center gap-2 text-[12.5px] font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-polis-border bg-polis-surface px-3 py-1.5">
            <MapPin size={13} strokeWidth={1.75} aria-hidden className="text-polis-rose" />
            Scoped to {describeFilter(filter)}
            <span className="font-mono tabular-nums text-polis-muted">
              {total} of {posts.length} posts
            </span>
          </span>
          <button
            type="button"
            onClick={() => clearLocaleFilter()}
            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-polis-border bg-polis-surface px-3 py-1.5 text-[12.5px] font-semibold transition hover:border-polis-rose/60 motion-reduce:transition-none"
          >
            <X size={13} strokeWidth={2} aria-hidden /> Show whole nation
          </button>
        </p>
      )}

      {pagination('top')}

      <p aria-live="polite" className="mt-2 text-[12px] leading-[1.45] text-polis-muted">
        {total === 0 ? (
          emptyMessage
        ) : (
          <>
            Position: posts{' '}
            <strong className="font-mono tabular-nums text-[color:var(--polis-text)]">
              {start + 1}–{end}
            </strong>{' '}
            of <strong className="font-mono tabular-nums text-[color:var(--polis-text)]">{total}</strong>
            {' '}· page {currentPage} of {totalPages}
            {renderedFrom > 0 && (
              <span className="text-[color:var(--polis-faint)]">
                {' '}· rendering {renderedFrom}–{renderedTo} in the DOM (virtualized)
              </span>
            )}
          </>
        )}
      </p>

      {total > 0 && (
        <div ref={listRef} className="relative mt-3" style={{ height: virtualizer.getTotalSize() }}>
          {virtualItems.map((item) => {
            const post = visible[item.index];
            if (!post) return null;
            return (
              <div
                key={item.key}
                data-index={item.index}
                ref={virtualizer.measureElement}
                className="absolute left-0 top-0 w-full pb-3"
                style={{ transform: `translateY(${item.start - scrollMargin}px)` }}
              >
                {renderPost ? renderPost(post) : <PostCard post={post} />}
              </div>
            );
          })}
        </div>
      )}

      {/* Manual continuation — the anti-infinite-scroll contract. */}
      <div className="mt-4 flex flex-col items-center gap-3 border-t border-polis-border pt-4">
        {hasMore ? (
          <button
            type="button"
            onClick={loadMore}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-transparent bg-[linear-gradient(120deg,var(--polis-plum),#c94f83)] px-5 py-2.5 text-[13px] font-bold text-white shadow-[0_6px_20px_rgba(201,79,131,0.35)] transition hover:brightness-110 motion-reduce:transition-none"
          >
            Load {Math.min(pageSize, total - end)} more posts
            <span className="font-mono text-[11.5px] tabular-nums text-white/85">
              {end} / {total} shown
            </span>
          </button>
        ) : total > 0 ? (
          <p className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-polis-teal">
            <Check size={14} strokeWidth={2} aria-hidden />
            End of this scope — all {total} posts shown. Nothing auto-loads here.
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-center gap-2">
          {pagination('bottom')}
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-polis-border bg-polis-surface px-3 py-1.5 text-[12.5px] font-semibold transition hover:border-polis-rose/60 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
          >
            <RefreshCw
              size={14}
              strokeWidth={2}
              aria-hidden
              className={cn(refreshing && 'animate-spin motion-reduce:animate-none')}
            />
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
        {status && (
          <p role="status" className="text-[12px] text-polis-muted">{status}</p>
        )}
      </div>
    </section>
  );
}
