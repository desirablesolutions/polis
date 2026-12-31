import { useState, type ReactNode } from 'react';
import {
  Building2, CalendarClock, CalendarDays, Construction, GraduationCap,
  Hammer, HeartHandshake, Landmark, Library, Lightbulb, Megaphone,
  Newspaper, Octagon, Radio, Scale, School, ScrollText, Store, Trophy,
  User, Vote, X,
} from 'lucide-react';
import { Input } from '../../ui';
import { cn } from '../../services/utils';
import { faint, muted, small } from '../tokens';
import type { LocaleOption } from '../../services/local-store';

/** Icon per typology / category — one map so cards, composer, onboarding agree. */
export const TYPOLOGY_ICONS: Record<string, typeof User> = {
  citizen: User,
  organizer: Megaphone,
  journalist: Newspaper,
  student: GraduationCap,
  official: Landmark,
  candidate: Vote,
  agency: Building2,
  nonprofit: HeartHandshake,
  business: Store,
  media: Radio,
  union: Hammer,
  'mutual-aid': HeartHandshake,
  campaign: Megaphone,
  school: School,
  library: Library,
};

export const CATEGORY_ICONS: Record<string, typeof User> = {
  'broken-stop-sign': Octagon,
  streetlight: Lightbulb,
  infrastructure: Construction,
  accountability: Scale,
  policy: ScrollText,
  meeting: CalendarDays,
  'mutual-aid': HeartHandshake,
  deadline: CalendarClock,
  win: Trophy,
  entity: Building2,
};

export const selectClass =
  'h-11 w-full appearance-none rounded-full border border-polis-border bg-polis-surface px-4 pr-9 text-[13.5px] font-medium text-[color:var(--polis-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--polis-gold)] disabled:opacity-50';

export function FieldShell({
  label,
  error,
  hint,
  children,
  htmlFor,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="block">
      <label htmlFor={htmlFor} className={cn(small, muted, 'mb-1 block font-semibold')}>
        {label}
      </label>
      {children}
      {hint && !error && <span className={cn(small, faint, 'mt-1 block')}>{hint}</span>}
      {error && (
        <span role="alert" className={cn(small, 'mt-1 block font-semibold text-polis-rose')}>
          {error}
        </span>
      )}
    </div>
  );
}

export function LocaleSelect({
  id,
  label,
  value,
  options,
  onChange,
  onBlur,
  placeholder,
  error,
}: {
  id: string;
  label: string;
  value: string;
  options: LocaleOption[];
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder: string;
  error?: string;
}) {
  return (
    <FieldShell label={label} htmlFor={id} error={error}>
      <span className="relative block">
        <select
          id={id}
          value={value}
          onBlur={onBlur}
          onChange={(e) => onChange(e.target.value)}
          className={selectClass}
          aria-invalid={!!error}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
          {value && !options.some((o) => o.value === value) && (
            <option value={value}>{value}</option>
          )}
        </select>
        <span aria-hidden className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-polis-gold">
          ▾
        </span>
      </span>
    </FieldShell>
  );
}

/**
 * Chip tag/mention input: type + Enter/comma to add, tap a suggestion,
 * tap × to remove. Values stored bare (no # / @ prefix).
 */
export function ChipInput({
  id,
  label,
  values,
  onChange,
  suggestions = [],
  prefix = '#',
  placeholder,
  max = 8,
  hint,
}: {
  id: string;
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  suggestions?: string[];
  prefix?: '#' | '@';
  placeholder: string;
  max?: number;
  hint?: string;
}) {
  const [draft, setDraft] = useState('');
  const clean = (s: string) =>
    s.trim().replace(/^[#@]+/, '').replace(/\s+/g, '-').toLowerCase().slice(0, 40);
  const add = (raw: string) => {
    const v = clean(raw);
    if (!v || values.includes(v) || values.length >= max) return;
    onChange([...values, v]);
    setDraft('');
  };
  const unused = suggestions.filter((s) => !values.includes(clean(s))).slice(0, 10);

  return (
    <FieldShell label={label} htmlFor={id} hint={hint ?? `${values.length}/${max} · Enter or comma to add`}>
      {values.length > 0 && (
        <span className="mb-2 flex flex-wrap gap-1.5">
          {values.map((v) => (
            <span
              key={v}
              className="inline-flex items-center gap-1 rounded-full border border-polis-rose/50 bg-polis-surface px-2.5 py-1 text-[11.5px] font-bold text-polis-rose"
            >
              {prefix}
              {v}
              <button
                type="button"
                aria-label={`Remove ${prefix}${v}`}
                onClick={() => onChange(values.filter((x) => x !== v))}
                className="grid size-4 place-items-center rounded-full hover:bg-[color:var(--polis-surface-2)]"
              >
                <X size={11} strokeWidth={2.25} aria-hidden />
              </button>
            </span>
          ))}
        </span>
      )}
      <Input
        id={id}
        value={draft}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(e) => {
          const v = e.target.value;
          if (v.endsWith(',')) add(v.slice(0, -1));
          else setDraft(v);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            add(draft);
          }
          if (e.key === 'Backspace' && !draft && values.length) {
            onChange(values.slice(0, -1));
          }
        }}
        onBlur={() => draft.trim() && add(draft)}
      />
      {unused.length > 0 && (
        <span className="mt-2 flex flex-wrap gap-1.5" aria-label={`${label} suggestions`}>
          {unused.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="rounded-full border border-polis-border bg-polis-surface px-2.5 py-1 text-[11.5px] font-semibold text-polis-muted transition hover:border-polis-gold/60 hover:text-polis-gold motion-reduce:transition-none"
            >
              {prefix}
              {clean(s)}
            </button>
          ))}
        </span>
      )}
    </FieldShell>
  );
}
