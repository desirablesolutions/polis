import { useEffect, useMemo, useState } from 'react';
import Pagination from './Pagination';
import { cn } from '../services/utils';

/**
 * PagedList — client island that paginates a serializable item list with
 * the shared Pagination control (v0.5.0 integration). Used from .astro
 * screens (Nation states, State counties/cities, County/City sections)
 * where the list is long enough that rendering every row is noise.
 *
 * Items are plain data (href/title/meta/badge/chips) so .astro screens can
 * pass them as props. `variant="cards"` renders the Nation-style matrix;
 * `variant="rows"` renders compact goal rows. Optional `filterGroups`
 * (e.g. census regions) + `seededOnlyToggle` filter before paging; page
 * resets whenever the filter changes. Nothing auto-loads: page jumps are
 * manual, counts are always shown.
 */

export interface PagedItem {
  href?: string;
  title: string;
  /** Right-aligned mono tag on cards (e.g. state code). */
  code?: string;
  meta?: string;
  badge?: string;
  badgeTone?: 'teal' | 'gold' | 'plain';
  chips?: string[];
  /** Filter group value (e.g. region) when filterGroups is used. */
  group?: string;
  seeded?: boolean;
}

const badgeCls = (tone?: PagedItem['badgeTone']) =>
  tone === 'teal'
    ? 'border-polis-teal/50 text-polis-teal'
    : tone === 'gold'
      ? 'border-polis-gold/50 text-polis-gold'
      : 'border-polis-border text-polis-muted';

const chipCls =
  'inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-semibold';

export default function PagedList({
  items,
  pageSize: initialPageSize = 12,
  variant = 'rows',
  itemLabel = 'items',
  ariaLabel = 'Paged list',
  emptyText = 'Nothing seeded here yet.',
  filterGroups,
  seededOnlyToggle = false,
}: {
  items: PagedItem[];
  pageSize?: number;
  variant?: 'cards' | 'rows';
  itemLabel?: string;
  ariaLabel?: string;
  emptyText?: string;
  /** Filter tab values; 'All' is prepended automatically. */
  filterGroups?: string[];
  seededOnlyToggle?: boolean;
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [group, setGroup] = useState('All');
  const [seededOnly, setSeededOnly] = useState(false);

  const filtered = useMemo(
    () =>
      items.filter(
        (item) =>
          (group === 'All' || item.group === group) &&
          (!seededOnly || item.seeded),
      ),
    [items, group, seededOnly],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);

  // Filter/size changes restart at page 1 — never strand the reader.
  useEffect(() => {
    setPage(1);
  }, [group, seededOnly, pageSize]);

  const pagination = (
    <Pagination
      page={current}
      totalItems={filtered.length}
      pageSize={pageSize}
      itemLabel={itemLabel}
      ariaLabel={`${ariaLabel} pages`}
      onPage={setPage}
      pageSizeOptions={[6, 12, 24, 48]}
      onPageSizeChange={setPageSize}
    />
  );

  return (
    <div className="min-w-0">
      {(filterGroups?.length || seededOnlyToggle) && (
        <div className="tabs mb-3" role="tablist" aria-label={`Filter ${itemLabel}`}>
          {filterGroups &&
            ['All', ...filterGroups].map((g) => (
              <button
                key={g}
                type="button"
                className="tab"
                role="tab"
                aria-selected={group === g ? 'true' : 'false'}
                onClick={() => setGroup(g)}
              >
                {g}
              </button>
            ))}
          {seededOnlyToggle && (
            <button
              type="button"
              className="tab"
              aria-pressed={seededOnly}
              style={seededOnly ? { color: 'var(--polis-gold)' } : undefined}
              onClick={() => setSeededOnly((v) => !v)}
            >
              Seeded only
            </button>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="text-[12.5px] leading-[1.55] text-polis-muted">{emptyText}</p>
      ) : variant === 'cards' ? (
        <div className="matrix">
          {visible.map((item) => {
            const inner = (
              <>
                <span className="row">
                  <strong>{item.title}</strong>
                  {item.code && <span className="mono">{item.code}</span>}
                </span>
                {item.meta && (
                  <span className="mt-1 block text-[12px] leading-[1.5] text-polis-muted">
                    {item.meta}
                  </span>
                )}
                {(item.badge || item.chips?.length) && (
                  <span className="mt-2 flex flex-wrap gap-1">
                    {item.badge && (
                      <span className={cn(chipCls, badgeCls(item.badgeTone))}>{item.badge}</span>
                    )}
                    {item.chips?.map((chip) => (
                      <span key={chip} className={cn(chipCls, badgeCls('plain'))}>
                        {chip}
                      </span>
                    ))}
                  </span>
                )}
              </>
            );
            const cls =
              'block rounded-2xl border border-polis-border bg-polis-surface p-3.5 shadow-[0_10px_30px_rgba(10,2,16,0.16)]';
            return item.href ? (
              <a
                key={`${item.title}-${item.href}`}
                href={item.href}
                className={cn(cls, 'transition duration-200 hover:-translate-y-px hover:border-polis-rose/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0')}
                aria-label={item.badge ? `${item.title} — ${item.badge}` : item.title}
              >
                {inner}
              </a>
            ) : (
              <div key={item.title} className={cls}>
                {inner}
              </div>
            );
          })}
        </div>
      ) : (
        <div>
          {visible.map((item) => (
            <div key={`${item.title}-${item.href ?? ''}`} className="goal">
              <b>{item.href ? <a href={item.href}>{item.title}</a> : item.title}</b>
              <span>
                {[item.meta, item.badge, ...(item.chips ?? [])].filter(Boolean).join(' · ')}
              </span>
            </div>
          ))}
        </div>
      )}

      {filtered.length > 0 && <div className="mt-3">{pagination}</div>}
    </div>
  );
}
