import { cn } from "../services/utils";

/** Cult UI / React Bits marquee pattern: duplicated track, pauses on hover, reduced-motion safe. */
export function Marquee({
  items,
  className,
  speedSeconds = 36,
}: {
  items: string[];
  className?: string;
  speedSeconds?: number;
}) {
  return (
    <div
      className={cn(
        "marquee group overflow-hidden border-y border-[var(--polis-border,var(--line))] py-2.5 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]",
        className,
      )}
      aria-label={items.join(". ")}
    >
      <div
        aria-hidden
        className="marquee-track flex w-max gap-7 whitespace-nowrap text-[0.82rem] font-bold tracking-wide text-[var(--polis-muted,var(--muted))] motion-safe:animate-[polis-marquee_linear_infinite] group-hover:[animation-play-state:paused]"
        style={{ animationDuration: `${speedSeconds}s` }}
      >
        {[...items, ...items].map((item, i) => (
          <span key={i} className="flex items-center gap-7">
            {item}
            <b className="text-[var(--polis-accent,var(--gold))]">✦</b>
          </span>
        ))}
      </div>
      <style>{`@keyframes polis-marquee{to{transform:translateX(-50%)}}@keyframes polis-gradient{to{background-position:200% center}}`}</style>
    </div>
  );
}
