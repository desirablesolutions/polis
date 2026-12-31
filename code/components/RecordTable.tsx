import { useMemo, useState } from "react";
import {
  createFilteredRowModel,
  createSortedRowModel,
  FlexRender,
  stockFeatures,
  useTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, ExternalLink, SearchX } from "lucide-react";
import { EmptyState, SearchInput } from "../ui";
import { formatDate, type RecordEntry } from "../services/typology";
import { cn } from "../services/utils";
import { faint, mono, muted, small } from "./tokens";

/**
 * 5-year record table (TanStack Table v9, same wiring as PeopleTable):
 * sortable columns, filter by topic / position / year + free text.
 * Every row keeps its source link — no unsourced votes on POLIS.
 */

const positionTone = (position: string): string => {
  const p = position.toLowerCase();
  if (/(^|\b)(yes|aye|support|for|favor|sponsor|co-sponsor|introduced)/.test(p)) return "#7fe3c3";
  if (/(^|\b)(no|nay|oppose|against|veto|block)/.test(p)) return "#ff8fa3";
  if (/abstain|present|recus/.test(p)) return "#e8c476";
  return "#cdb8cc";
};

const selectCls =
  "h-9 rounded-full border border-polis-border bg-polis-surface px-3 text-[12.5px] font-semibold text-polis-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-polis-gold";

export default function RecordTable({
  records,
  officialName,
}: {
  records: RecordEntry[];
  officialName: string;
}) {
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("all");
  const [position, setPosition] = useState("all");
  const [year, setYear] = useState("all");
  const [sorting, setSorting] = useState<any[]>([{ id: "date", desc: true }]);

  const topics = useMemo(() => [...new Set(records.map((r) => r.topic).filter(Boolean))].sort(), [records]);
  const positions = useMemo(() => [...new Set(records.map((r) => r.position).filter(Boolean))].sort(), [records]);
  const years = useMemo(
    () => [...new Set(records.map((r) => r.date.slice(0, 4)).filter((y) => /^\d{4}$/.test(y)))].sort().reverse(),
    [records],
  );

  const rows = useMemo(
    () => records.filter((r) =>
      (topic === "all" || r.topic === topic) &&
      (position === "all" || r.position === position) &&
      (year === "all" || r.date.startsWith(year))),
    [records, topic, position, year],
  );

  const columns = useMemo(() => [
    {
      accessorKey: "date", header: "Date",
      cell: (c: any) => <span className={cn(mono, "whitespace-nowrap")}>{formatDate(c.getValue())}</span>,
    },
    {
      accessorKey: "action", header: "Action",
      cell: (c: any) => (
        <span className="block min-w-[180px]">
          <span className="font-semibold text-polis-text">{c.getValue()}</span>
          {c.row.original.body && (
            <span className={cn(small, faint, "block")}>{c.row.original.body}</span>
          )}
        </span>
      ),
    },
    {
      accessorKey: "topic", header: "Topic",
      cell: (c: any) => (
        <button
          type="button"
          onClick={() => setTopic(c.getValue())}
          className="whitespace-nowrap rounded-full border border-polis-border bg-polis-surface px-2 py-0.5 text-[11px] font-semibold text-polis-muted transition hover:border-polis-rose/60 hover:text-polis-text motion-reduce:transition-none"
          aria-label={`Filter record to topic ${c.getValue()}`}
        >
          {c.getValue()}
        </button>
      ),
    },
    {
      accessorKey: "position", header: "Position",
      cell: (c: any) => {
        const color = positionTone(String(c.getValue() ?? ""));
        return (
          <span
            className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-bold"
            style={{
              color,
              borderColor: `color-mix(in srgb, ${color} 55%, transparent)`,
              background: `color-mix(in srgb, ${color} 12%, transparent)`,
            }}
          >
            <span aria-hidden className="size-1.5 rounded-full" style={{ background: color }} />
            {c.getValue() || "—"}
          </span>
        );
      },
    },
    { accessorKey: "outcome", header: "Outcome" },
    {
      accessorKey: "sourceUrl", header: "Source", enableSorting: false,
      cell: (c: any) => c.getValue() ? (
        <a
          href={c.getValue()} target="_blank" rel="noreferrer noopener"
          className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-polis-rose underline-offset-4 hover:underline"
          aria-label={`Source for ${c.row.original.action}`}
        >
          Source <ExternalLink size={11} strokeWidth={2} aria-hidden />
        </a>
      ) : <span className={faint}>—</span>,
    },
  ], []);

  const table = useTable({
    features: stockFeatures, data: rows, columns,
    state: { sorting, globalFilter: q },
    onSortingChange: setSorting, onGlobalFilterChange: setQ,
    getSortedRowModel: createSortedRowModel(),
    getFilteredRowModel: createFilteredRowModel(),
  } as any);
  const model = table.getRowModel().rows;

  if (!records.length) {
    return (
      <EmptyState
        title="No record entries yet"
        body={`POLIS has no sourced votes or actions on file for ${officialName} yet. Entries land here with a date, body, position, outcome, and source link — never unsourced.`}
      />
    );
  }

  const clear = () => { setQ(""); setTopic("all"); setPosition("all"); setYear("all"); };
  const filtered = q || topic !== "all" || position !== "all" || year !== "all";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-[180px] flex-1">
          <SearchInput
            placeholder={`Search ${records.length} record entries…`}
            value={q}
            onChange={(e: any) => setQ(e.target.value)}
            aria-label={`Search ${officialName}'s record`}
          />
        </div>
        <label className="sr-only" htmlFor="record-topic">Filter by topic</label>
        <select id="record-topic" className={selectCls} value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="all">All topics</option>
          {topics.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <label className="sr-only" htmlFor="record-position">Filter by position</label>
        <select id="record-position" className={selectCls} value={position} onChange={(e) => setPosition(e.target.value)}>
          <option value="all">All positions</option>
          {positions.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <label className="sr-only" htmlFor="record-year">Filter by year</label>
        <select id="record-year" className={selectCls} value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="all">All years</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      <p className={cn(small, faint)} aria-live="polite">
        <span className={mono}>{model.length}</span> of {records.length} entries
        {years.length > 1 ? <> · {years[years.length - 1]}–{years[0]}</> : null}
        {" "}· click a header to sort
        {filtered && (
          <button type="button" onClick={clear}
            className="ml-2 font-bold text-polis-rose underline-offset-4 hover:underline">
            Clear filters
          </button>
        )}
      </p>

      <div className="overflow-x-auto rounded-2xl border border-polis-border bg-polis-surface">
        <table className="w-full min-w-[640px] border-collapse text-[13px]">
          <caption className="sr-only">
            Voting and action record for {officialName}, sortable and filterable
          </caption>
          <thead className="bg-polis-card/95">
            {table.getHeaderGroups().map((hg: any) => (
              <tr key={hg.id} className="border-b border-polis-border text-left">
                {hg.headers.map((h: any) => {
                  const sorted = h.column.getIsSorted();
                  const sortable = h.column.getCanSort();
                  return (
                    <th key={h.id} scope="col"
                      aria-sort={sorted ? (sorted === "desc" ? "descending" : "ascending") : undefined}
                      className="px-3 py-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-polis-muted">
                      {sortable ? (
                        <button type="button" onClick={h.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 transition hover:text-polis-text motion-reduce:transition-none">
                          {FlexRender({ header: h })}
                          {sorted === "desc"
                            ? <ArrowDown size={12} strokeWidth={2} aria-hidden />
                            : sorted === "asc"
                              ? <ArrowUp size={12} strokeWidth={2} aria-hidden />
                              : <ArrowUpDown size={12} strokeWidth={1.75} className="opacity-50" aria-hidden />}
                        </button>
                      ) : FlexRender({ header: h })}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {model.map((row: any) => (
              <tr key={row.id} className="border-b border-polis-border/60 align-top transition hover:bg-[color:var(--polis-surface-2)] motion-reduce:transition-none">
                {row.getVisibleCells().map((cell: any) => (
                  <td key={cell.id} className={cn("px-3 py-2.5", muted)}>
                    {FlexRender({ cell })}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!model.length && (
          <div className="p-6 text-center">
            <SearchX size={20} strokeWidth={1.75} className={cn("mx-auto", faint)} aria-hidden />
            <p className={cn(small, muted, "mt-2")}>No entries match those filters.</p>
            <button type="button" onClick={clear}
              className="mt-2 text-[12.5px] font-bold text-polis-rose underline-offset-4 hover:underline">
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
