/**
 * LincolnIcon — original, respectful Abraham Lincoln silhouette (top hat,
 * profile, beard), drawn as a single hand-authored path for POLIS v0.7.0
 * "Enemies of the People". Not traced from any photograph or existing icon.
 *
 * Nav-lane usage:
 *   import { LincolnIcon } from '../components/enemies/LincolnIcon';
 *   <LincolnIcon size={18} />                       // decorative (aria-hidden)
 *   <LincolnIcon size={18} title="Enemies of the People" />  // labelled
 * Color comes from `currentColor`; size in px (width = height).
 */
export interface LincolnIconProps {
  size?: number;
  className?: string;
  /** When set, the icon is exposed to AT as an image with this label. */
  title?: string;
  strokeWidth?: number;
  'aria-hidden'?: boolean | 'true' | 'false';
}

export function LincolnIcon({ size = 24, className, title, 'aria-hidden': ariaHidden }: LincolnIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : (ariaHidden ?? true)}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      {/* Top hat, brim, profile (forehead → nose → beard), shoulders. */}
      <path d="M8.2 1.6h6.8l.4 6 3.2.3q.8.1.7.9-.1.7-.9.7h-3.2q.4 1.2.3 2.2l1.4 1.5q.3.4-.2.7l-.8.3q.4.6 0 1.1.5 1.6-.3 3-.6 1.2-1.8 1.4l.1 1.4q3.6.6 5.7 1.4H4.4q1.8-1 5.2-1.5l-.2-3.9q-.8-3.5-.6-7.6H5.2q-.8 0-.8-.8t.8-.8L8 7.6Z" />
    </svg>
  );
}

export default LincolnIcon;
