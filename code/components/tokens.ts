/** Shared sleek type/card tokens for POLIS pages + features (Builder C).
 * Tailwind v4 utilities over the --polis-* theme colors from global.css:
 * bg/text/border-polis-{bg,surface,card,text,muted,border,accent,plum,rose,blush,gold,teal}. */
export const eyebrow =
  'text-[10px] font-bold uppercase tracking-[0.18em] text-polis-gold';
export const h1 = 'text-[27px] font-semibold leading-[1.06] tracking-[-0.02em]';
/** Instrument Serif italic accent word inside a sans title. */
export const accent = 'font-serif italic font-normal tracking-normal text-polis-rose';
export const h2 = 'text-[17px] font-semibold leading-tight tracking-[-0.01em]';
export const h3 = 'text-[14.5px] font-semibold leading-snug tracking-[-0.005em]';
export const lead = 'text-[13.5px] leading-[1.55] text-polis-muted';
export const body = 'text-[13px] leading-[1.5]';
export const small = 'text-[12px] leading-[1.45]';
export const muted = 'text-polis-muted';
export const faint = 'text-[color:var(--polis-faint)]';
export const mono = 'font-mono tabular-nums';
export const card =
  'rounded-2xl border border-polis-border bg-polis-surface p-4 shadow-[0_10px_30px_rgba(10,2,16,0.16)]';
export const cardHover =
  'transition duration-200 hover:-translate-y-px hover:border-polis-rose/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0';
export const chip =
  'inline-flex items-center gap-1 rounded-full border border-polis-border bg-polis-surface px-2 py-0.5 text-[10.5px] font-semibold leading-[1.5]';
export const chipGold = `${chip} text-polis-gold`;
export const chipTeal = `${chip} text-polis-teal`;
export const chipRose = `${chip} text-polis-rose`;
export const btn =
  'inline-flex items-center gap-1.5 rounded-full border border-polis-border bg-polis-surface px-3 py-1.5 text-[12.5px] font-semibold transition hover:border-polis-rose/60 motion-reduce:transition-none';
export const btnPrimary =
  'inline-flex items-center gap-1.5 rounded-full border border-transparent bg-[linear-gradient(120deg,var(--polis-plum),#c94f83)] px-3.5 py-1.5 text-[12.5px] font-bold text-white shadow-[0_6px_20px_rgba(201,79,131,0.35)] transition hover:brightness-110 motion-reduce:transition-none';
export const stack = 'flex flex-col gap-3';
export const grid2 = 'grid gap-3 sm:grid-cols-2';
export const grid3 = 'grid gap-3 sm:grid-cols-3';
export const hero = 'flex flex-col gap-2 pb-1 pt-1';
export const divider = 'border-t border-polis-border';
export const link =
  'font-semibold text-polis-rose underline-offset-4 hover:underline';
