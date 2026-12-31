import { useMemo, useRef, useState } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { useTable, stockFeatures, createSortedRowModel, createFilteredRowModel, FlexRender } from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ArrowDown, ArrowUp, ArrowUpDown, SearchX } from 'lucide-react';
import { Avatar, Badge, Input, Progress, Skeleton, SpotlightCard, Tabs } from '../ui';
import { cn } from '../services/utils';
import { faint, h3, mono, muted, small } from './tokens';

const client = new QueryClient();
const ROW = 48;

function Inner({ people }: { people: any[] }) {
  const [q, setQ] = useState('');
  const [f, setF] = useState('all');
  const [sorting, setSorting] = useState<any[]>([{ id: 'ally_score_1_5', desc: true }]);
  const { data, isLoading } = useQuery({
    queryKey: ['people', people.length],
    queryFn: async () => people,
    staleTime: Infinity,
  });
  const rows = useMemo(
    () => (data || []).filter((p: any) => f === 'all' || p.ally_label.includes(f)),
    [data, f],
  );
  const columns = useMemo(() => [
    {
      accessorKey: 'name', header: 'Official',
      cell: (c: any) => (
        <span className="flex items-center gap-2.5">
          <Avatar label={c.getValue()} name={c.getValue()}
            fallback={String(c.getValue()).split(' ').slice(0, 2).map((w: string) => w[0]).join('')} size={30} />
          <a href={'/people/' + c.row.original.slug}
            className="font-semibold underline-offset-4 hover:text-polis-rose hover:underline">
            {c.getValue()}
          </a>
        </span>
      ),
    },
    { accessorKey: 'role', header: 'Role' },
    { accessorKey: 'district', header: 'District' },
    {
      accessorKey: 'ally_score_1_5', header: 'Ally',
      cell: (c: any) => (
        <span className="flex items-center gap-2">
          <Badge tone={c.getValue() >= 4 ? 'teal' : c.getValue() <= 2 ? 'rose' : 'gold'}>{c.getValue()}/5</Badge>
          <span className="hidden w-14 xl:block">
            <Progress value={c.getValue() * 20} label={`Ally score ${c.getValue()} of 5`} />
          </span>
        </span>
      ),
    },
    { accessorKey: 'next_election', header: 'Next election' },
  ], []);
  const table = useTable({
    features: stockFeatures, data: rows, columns,
    state: { sorting, globalFilter: q },
    onSortingChange: setSorting, onGlobalFilterChange: setQ,
    getSortedRowModel: createSortedRowModel(), getFilteredRowModel: createFilteredRowModel(),
  } as any);
  const model = table.getRowModel().rows;
  const parentRef = useRef<HTMLDivElement>(null);
  const virt = useVirtualizer({
    count: model.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW,
    overscan: 8,
  });

  if (isLoading) return <Skeleton h={220} />;
  return (
    <div className="flex flex-col gap-3">
      <Input type="search" placeholder={`Filter ${people.length} officials…`} value={q}
        onChange={(e: any) => setQ(typeof e === 'string' ? e : e.target.value)}
        aria-label="Filter officials" />
      <Tabs tabs={['all', 'ally', 'swing', 'blocker']} value={f} onChange={setF} label="Ally filter" />
      <p className={cn(small, faint)} aria-live="polite">
        <span className={mono}>{model.length}</span> officials · click a header to sort · virtualized rows
      </p>
      <div ref={parentRef}
        className="overflow-y-auto rounded-2xl border border-polis-border bg-polis-surface [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ height: 520 }}>
        <table className="w-full border-collapse text-[13px]">
          <thead className="sticky top-0 z-10 bg-polis-card/95 backdrop-blur-md">
            {table.getHeaderGroups().map((hg: any) => (
              <tr key={hg.id} className="border-b border-polis-border text-left">
                {hg.headers.map((h: any) => {
                  const sorted = h.column.getIsSorted();
                  return (
                    <th key={h.id} scope="col"
                      aria-sort={sorted ? (sorted === 'desc' ? 'descending' : 'ascending') : undefined}
                      className="px-3 py-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-polis-muted">
                      <button onClick={h.column.getToggleSortingHandler()}
                        className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 transition hover:text-polis-text motion-reduce:transition-none">
                        {FlexRender({ header: h })}
                        {sorted === 'desc'
                          ? <ArrowDown size={12} strokeWidth={2} aria-hidden />
                          : sorted === 'asc'
                            ? <ArrowUp size={12} strokeWidth={2} aria-hidden />
                            : <ArrowUpDown size={12} strokeWidth={1.75} className="opacity-50" aria-hidden />}
                      </button>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {virt.getVirtualItems().map((vi) => {
              const row = model[vi.index];
              return (
                <tr key={row.id} style={{ height: ROW }}
                  className="border-b border-polis-border/60 transition hover:bg-[color:var(--polis-surface-2)] motion-reduce:transition-none">
                  {row.getVisibleCells().map((cell: any) => (
                    <td key={cell.id} className={cn('px-3 py-1.5 align-middle', muted)}>
                      {FlexRender({ cell })}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        {!model.length && (
          <SpotlightCard className="m-4 p-6 text-center">
            <SearchX size={20} strokeWidth={1.75} className={cn('mx-auto', faint)} aria-hidden />
            <h3 className={cn(h3, 'mt-2')}>No officials match</h3>
            <p className={cn(small, muted, 'mt-1')}>Clear the filter or try a district name.</p>
            <button onClick={() => { setQ(''); setF('all'); }}
              className="mt-3 text-[12.5px] font-bold text-polis-rose underline-offset-4 hover:underline">
              Clear filter
            </button>
          </SpotlightCard>
        )}
      </div>
    </div>
  );
}

export default function PeopleTable({ people }: { people: any[] }) {
  return <QueryClientProvider client={client}><Inner people={people} /></QueryClientProvider>;
}
