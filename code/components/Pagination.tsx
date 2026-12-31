import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { cn } from '../services/utils';

/**
 * POLIS pagination — prev/next, numbered pages with ellipsis, total counts.
 *
 * Controlled: the parent owns `page` (1-based) and `pageSize`.
 *   <Pagination page={page} totalItems={posts.length} pageSize={10}
 *     onPage={setPage} onPageSizeChange={setPageSize} />
 *
 * Link mode: pass `hrefForPage` to render real <a> elements (SEO / no-JS /
 * server-rendered lists). If `onPage` is also given, clicks are intercepted
 * and handled in-page; without it, links navigate. Buttons/links carry
 * `data-page` so a static page can wire behavior with a small script.
 *
 * No hooks: safe to server-render from .astro without a client directive.
 */

export type PageToken = number | 'ellipsis-start' | 'ellipsis-end';

/** Page numbers to show: 1 … 4 5 [6] 7 8 … 20. Exported for reuse/tests. */
export function pageRange(page: number, totalPages: number, siblings = 1): PageToken[] {
  if (totalPages <= 1) return totalPages === 1 ? [1] : [];
  const current = Math.min(Math.max(1, page), totalPages);
  const windowSize = siblings * 2 + 5; // first, last, current±siblings, 2 ellipses
  if (totalPages <= windowSize) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const left = Math.max(2, current - siblings);
  const right = Math.min(totalPages - 1, current + siblings);
  const tokens: PageToken[] = [1];
  if (left > 2) tokens.push('ellipsis-start');
  for (let p = left; p <= right; p++) tokens.push(p);
  if (right < totalPages - 1) tokens.push('ellipsis-end');
  tokens.push(totalPages);
  return tokens;
}

export interface PaginationProps {
  /** Current page, 1-based. */
  page: number;
  totalItems: number;
  pageSize: number;
  onPage?: (page: number) => void;
  /** Render anchors instead of buttons (see header note). */
  hrefForPage?: (page: number) => string;
  /** Show a page-size <select> when options + handler are provided. */
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  /** Noun for counts, e.g. 'posts', 'locales'. Default 'items'. */
  itemLabel?: string;
  ariaLabel?: string;
  className?: string;
  /** Hide the "Showing X–Y of Z" line (counts move to aria only). */
  hideCounts?: boolean;
}

const btnBase =
  'inline-flex min-h-9 min-w-9 items-center justify-center gap-1 rounded-full border border-polis-border bg-polis-surface px-2.5 py-1.5 text-[12.5px] font-semibold transition hover:border-polis-rose/60 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none';

export default function Pagination({
  page,
  totalItems,
  pageSize,
  onPage,
  hrefForPage,
  pageSizeOptions,
  onPageSizeChange,
  itemLabel = 'items',
  ariaLabel = 'Pagination',
  className,
  hideCounts = false,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, pageSize)));
  const current = Math.min(Math.max(1, page), totalPages);
  const from = totalItems === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(totalItems, current * pageSize);
  const tokens = pageRange(current, totalPages);

  const go = (target: number) => (e: React.MouseEvent) => {
    const next = Math.min(Math.max(1, target), totalPages);
    if (onPage) {
      e.preventDefault();
      if (next !== current) onPage(next);
    }
  };

  const control = (
    target: number,
    label: React.ReactNode,
    aria: string,
    opts: { disabled?: boolean; currentPage?: boolean } = {},
  ) => {
    const classes = cn(
      btnBase,
      opts.currentPage &&
        'border-transparent bg-[linear-gradient(120deg,var(--polis-plum),#c94f83)] font-bold text-white shadow-[0_6px_20px_rgba(201,79,131,0.35)] hover:border-transparent',
    );
    if (hrefForPage && !opts.disabled) {
      return (
        <a
          key={aria}
          href={hrefForPage(target)}
          data-page={target}
          aria-label={aria}
          aria-current={opts.currentPage ? 'page' : undefined}
          onClick={go(target)}
          className={classes}
        >
          {label}
        </a>
      );
    }
    return (
      <button
        key={aria}
        type="button"
        data-page={target}
        aria-label={aria}
        aria-current={opts.currentPage ? 'page' : undefined}
        disabled={opts.disabled}
        onClick={go(target)}
        className={classes}
      >
        {label}
      </button>
    );
  };

  return (
    <nav aria-label={ariaLabel} className={cn('flex flex-wrap items-center gap-x-3 gap-y-2', className)}>
      {!hideCounts && (
        <p className="text-[12px] leading-[1.45] text-polis-muted" aria-live="polite">
          {totalItems === 0 ? (
            <>No {itemLabel}</>
          ) : (
            <>
              Showing{' '}
              <strong className="font-mono tabular-nums text-[color:var(--polis-text)]">
                {from}–{to}
              </strong>{' '}
              of{' '}
              <strong className="font-mono tabular-nums text-[color:var(--polis-text)]">
                {totalItems.toLocaleString('en-US')}
              </strong>{' '}
              {itemLabel} · page {current} of {totalPages}
            </>
          )}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {control(1, <ChevronsLeft size={15} strokeWidth={2} aria-hidden />, 'First page', {
          disabled: current <= 1,
        })}
        {control(
          current - 1,
          <>
            <ChevronLeft size={15} strokeWidth={2} aria-hidden />
            <span className="hidden sm:inline">Prev</span>
          </>,
          'Previous page',
          { disabled: current <= 1 },
        )}
        {tokens.map((token) =>
          typeof token === 'number' ? (
            control(token, <span className="font-mono tabular-nums">{token}</span>, `Page ${token}`, {
              currentPage: token === current,
            })
          ) : (
            <span key={token} aria-hidden className="px-0.5 text-polis-muted">
              …
            </span>
          ),
        )}
        {control(
          current + 1,
          <>
            <span className="hidden sm:inline">Next</span>
            <ChevronRight size={15} strokeWidth={2} aria-hidden />
          </>,
          'Next page',
          { disabled: current >= totalPages },
        )}
        {control(totalPages, <ChevronsRight size={15} strokeWidth={2} aria-hidden />, 'Last page', {
          disabled: current >= totalPages,
        })}
      </div>

      {pageSizeOptions && onPageSizeChange && (
        <label className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-polis-muted">
          Per page
          <select
            aria-label={`${itemLabel} per page`}
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="min-h-9 rounded-full border border-polis-border bg-polis-surface px-2.5 py-1.5 text-[12.5px] font-semibold text-[color:var(--polis-text)]"
          >
            {pageSizeOptions.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      )}
    </nav>
  );
}
