import { useEffect, useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import { Avatar, SearchInput } from "../../ui";
import { initials, TYPOLOGIES, TYPOLOGY } from "../../services/typology";
import { cn } from "../../services/utils";
import { body, cardHover, faint, h3, mono, muted, small } from "../tokens";
import { PartyBadge, TypologyBadge } from "./TypologyBadge";
import type { DirectoryEntry } from "./data";
import Pagination from "../Pagination";

const selectCls =
  "h-9 rounded-full border border-polis-border bg-polis-surface px-3 text-[12.5px] font-semibold text-polis-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-polis-gold";

/**
 * /directory island: every node on POLIS — officials, entities, citizens —
 * searchable by text and filterable by typology, state, and tag.
 * Deep-linkable: ?type=official&state=GA&tag=housing&q=… (badges link here).
 */
export default function Directory({ entries }: { entries: DirectoryEntry[] }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [state, setState] = useState("all");
  const [tag, setTag] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("q")) setQ(params.get("q")!);
    if (params.get("type")) setType(params.get("type")!);
    if (params.get("state")) setState(params.get("state")!);
    if (params.get("tag")) setTag(params.get("tag")!);
  }, []);

  const presentTypes = useMemo(
    () => TYPOLOGIES.filter((t) => entries.some((e) => e.typology === t)),
    [entries],
  );
  const states = useMemo(
    () => [...new Set(entries.map((e) => e.state).filter(Boolean))].sort() as string[],
    [entries],
  );
  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of entries) for (const t of e.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [entries]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return entries.filter((e) =>
      (type === "all" || e.typology === type) &&
      (state === "all" || e.state === state) &&
      (tag === "all" || e.tags.includes(tag)) &&
      (!needle ||
        `${e.name} @${e.handle} ${e.subtitle} ${e.city ?? ""} ${e.county ?? ""} ${e.state ?? ""} ${e.party ?? ""} ${e.tags.join(" ")}`
          .toLowerCase().includes(needle)));
  }, [entries, q, type, state, tag]);

  // Filter changes restart at page 1 — never strand the reader mid-list.
  useEffect(() => { setPage(1); }, [q, type, state, tag, pageSize]);
  const totalPages = Math.max(1, Math.ceil(shown.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = shown.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const clear = () => { setQ(""); setType("all"); setState("all"); setTag("all"); };
  const filtered = q || type !== "all" || state !== "all" || tag !== "all";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-[200px] flex-1">
          <SearchInput
            placeholder={`Search ${entries.length} nodes — name, place, party, tag…`}
            value={q} onChange={(e: any) => setQ(e.target.value)}
            aria-label="Search the directory"
          />
        </div>
        <label className="sr-only" htmlFor="dir-state">Filter by state</label>
        <select id="dir-state" className={selectCls} value={state} onChange={(e) => setState(e.target.value)}>
          <option value="all">All states</option>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <label className="sr-only" htmlFor="dir-tag">Filter by tag</label>
        <select id="dir-tag" className={selectCls} value={tag} onChange={(e) => setTag(e.target.value)}>
          <option value="all">All tags</option>
          {tags.map(([t, n]) => <option key={t} value={t}>#{t} ({n})</option>)}
        </select>
      </div>

      {/* Typology filter chips — the typology system, visible */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by type">
        <button type="button" onClick={() => setType("all")} aria-pressed={type === "all"}
          className={cn(
            "rounded-full border px-2.5 py-1 text-[11.5px] font-bold transition motion-reduce:transition-none",
            type === "all"
              ? "border-transparent bg-[linear-gradient(120deg,var(--polis-plum),#c94f83)] text-white"
              : "border-polis-border bg-polis-surface text-polis-muted hover:text-polis-text",
          )}>
          All · {entries.length}
        </button>
        {presentTypes.map((t) => {
          const meta = TYPOLOGY[t];
          const Icon = meta.icon;
          const n = entries.filter((e) => e.typology === t).length;
          const active = type === t;
          return (
            <button key={t} type="button" aria-pressed={active}
              onClick={() => setType(active ? "all" : t)}
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11.5px] font-bold transition hover:brightness-125 motion-reduce:transition-none"
              style={{
                color: meta.color,
                borderColor: `color-mix(in srgb, ${meta.color} ${active ? 90 : 45}%, transparent)`,
                background: `color-mix(in srgb, ${meta.color} ${active ? 26 : 10}%, transparent)`,
              }}>
              <Icon size={11} strokeWidth={2} aria-hidden />
              {meta.plural} · {n}
            </button>
          );
        })}
      </div>

      <p className={cn(small, faint)} aria-live="polite">
        <span className={mono}>{shown.length}</span> {shown.length === 1 ? "node" : "nodes"}
        {type !== "all" && <> · {TYPOLOGY[type as keyof typeof TYPOLOGY]?.plural ?? type}</>}
        {state !== "all" && <> · {state}</>}
        {tag !== "all" && <> · #{tag}</>}
        {filtered && (
          <button type="button" onClick={clear}
            className="ml-2 font-bold text-polis-rose underline-offset-4 hover:underline">
            Clear filters
          </button>
        )}
      </p>

      {shown.length ? (
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {paged.map((e) => (
            <li key={e.href}>
              <a
                href={e.href}
                className={cn(
                  "flex h-full gap-3 rounded-2xl border border-polis-border bg-polis-surface p-3.5",
                  cardHover,
                )}
              >
                <Avatar name={e.name} src={e.photo} fallback={initials(e.name)} size={44} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className={cn(h3, "truncate")}>{e.name}</span>
                  </span>
                  <span className={cn(small, faint, "block truncate")}>
                    @{e.handle}{e.subtitle ? ` · ${e.subtitle}` : ""}
                  </span>
                  <span className="mt-1.5 flex flex-wrap gap-1.5">
                    <TypologyBadge typology={e.typology} />
                    <PartyBadge party={e.party} />
                    {e.tags.slice(0, 3).map((t) => (
                      <span key={t} className="inline-flex items-center rounded-full border border-polis-border px-2 py-0.5 text-[10.5px] font-semibold text-polis-muted">
                        #{t}
                      </span>
                    ))}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-polis-border bg-polis-surface p-8 text-center">
          <SearchX size={22} strokeWidth={1.75} className={cn("mx-auto", faint)} aria-hidden />
          <h3 className={cn(h3, "mt-2")}>No nodes match</h3>
          <p className={cn(body, muted, "mx-auto mt-1 max-w-sm")}>
            Try a different type, state, or tag — or clear the search. New nodes
            join as locales come online.
          </p>
          <button type="button" onClick={clear}
            className="mt-3 text-[12.5px] font-bold text-polis-rose underline-offset-4 hover:underline">
            Clear filters
          </button>
        </div>
      )}

      {shown.length > 0 && (
        <Pagination
          page={currentPage}
          totalItems={shown.length}
          pageSize={pageSize}
          itemLabel="nodes"
          ariaLabel="Directory pages"
          onPage={setPage}
          pageSizeOptions={[12, 24, 48]}
          onPageSizeChange={setPageSize}
        />
      )}
    </div>
  );
}
