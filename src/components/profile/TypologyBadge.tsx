import { partyColor, partyShort, typologyMeta, type Typology } from "../../services/typology";
import { cn } from "../../services/utils";

/**
 * Typology badge: icon + label in the type's hue over a translucent wash.
 * Optionally links into the directory pre-filtered to that type.
 */
export function TypologyBadge({
  typology,
  linked = false,
  className,
}: {
  typology: Typology | string;
  linked?: boolean;
  className?: string;
}) {
  const meta = typologyMeta(typology);
  const Icon = meta.icon;
  const style = {
    color: meta.color,
    borderColor: `color-mix(in srgb, ${meta.color} 55%, transparent)`,
    background: `color-mix(in srgb, ${meta.color} 13%, transparent)`,
  } as const;
  const cls = cn(
    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.07em] leading-[1.5]",
    linked && "transition hover:brightness-125 motion-reduce:transition-none",
    className,
  );
  const inner = (
    <>
      <Icon size={11} strokeWidth={2} aria-hidden />
      {meta.label}
    </>
  );
  return linked ? (
    <a href={`/directory?type=${meta.id}`} className={cls} style={style}
      aria-label={`Browse all ${meta.plural.toLowerCase()} in the directory`}>
      {inner}
    </a>
  ) : (
    <span className={cls} style={style}>{inner}</span>
  );
}

export function PartyBadge({ party, className }: { party?: string; className?: string }) {
  if (!party) return null;
  const color = partyColor(party);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.07em] leading-[1.5]",
        className,
      )}
      style={{
        color,
        borderColor: `color-mix(in srgb, ${color} 55%, transparent)`,
        background: `color-mix(in srgb, ${color} 12%, transparent)`,
      }}
    >
      <span aria-hidden className="size-1.5 rounded-full" style={{ background: color }} />
      {party}{partyShort(party) && partyShort(party) !== party.toUpperCase() ? ` (${partyShort(party)})` : ""}
    </span>
  );
}

export function TagChip({ tag, linked = true }: { tag: string; linked?: boolean }) {
  const cls =
    "inline-flex items-center rounded-full border border-polis-border bg-polis-surface px-2 py-0.5 text-[11px] font-semibold text-polis-muted leading-[1.5] transition hover:border-polis-rose/60 hover:text-polis-text motion-reduce:transition-none";
  return linked ? (
    <a href={`/directory?tag=${encodeURIComponent(tag)}`} className={cls}>#{tag}</a>
  ) : (
    <span className={cls}>#{tag}</span>
  );
}
