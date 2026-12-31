import { CheckCircle2, CircleAlert, TriangleAlert } from 'lucide-react';
import { TONE_META, type StatusInfo, type Tone } from './shared';

const ICONS: Record<Tone, typeof CheckCircle2> = {
  green: CheckCircle2,
  yellow: TriangleAlert,
  red: CircleAlert,
};

/**
 * Status chip — icon + label + colour, never colour alone (AA / colour-blind safe).
 * Pass a full StatusInfo, or just a tone + label.
 */
export default function StatusChip({
  info, tone, label, size = 'md',
}: {
  info?: StatusInfo;
  tone?: Tone;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const t: Tone = info?.tone ?? tone ?? 'yellow';
  const text = label ?? info?.label ?? TONE_META[t].label;
  const Icon = ICONS[t];
  const meta = TONE_META[t];
  const sizing =
    size === 'lg'
      ? 'gap-2 px-4 py-2 text-[15px]'
      : size === 'sm'
        ? 'gap-1 px-2 py-0.5 text-[10.5px]'
        : 'gap-1.5 px-3 py-1 text-[12px]';
  const iconSize = size === 'lg' ? 19 : size === 'sm' ? 12 : 14;
  return (
    <span
      role="status"
      aria-label={`Status: ${text}`}
      title={info?.description ?? meta.blurb}
      className={`bevel-chip inline-flex max-w-full items-center rounded-full border font-bold leading-[1.35] ${sizing}`}
      style={{ borderColor: meta.color, background: meta.bg, color: 'var(--polis-text)' }}
    >
      <Icon size={iconSize} aria-hidden style={{ color: meta.color }} className="flex-none" />
      <span className="min-w-0">{text}</span>
    </span>
  );
}
export { StatusChip };
