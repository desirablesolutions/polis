import { useEffect, useState } from 'react';
import {
  BadgeCheck, Bookmark, CheckCircle2, ExternalLink, Flag, Heart,
  MapPin, MessageCircle, Trash2,
} from 'lucide-react';
import { Avatar, Badge, CopyButton, SpotlightCard } from '../../ui';
import { cn } from '../../services/utils';
import { body, chip, chipGold, chipTeal, faint, h3, mono, muted, small } from '../tokens';
import {
  LOCAL_BADGE, addReport, categoryLabel, loadBookmarks, loadLikes,
  loadReports, onLocalChange, relativeTime, removeLocalPost,
  toggleBookmark, toggleLike, typologyLabel, type Post,
} from '../../services/local-store';
import { CATEGORY_ICONS, TYPOLOGY_ICONS, selectClass } from './fields';

const actionBtn =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-semibold transition hover:bg-[color:var(--polis-surface-2)] motion-reduce:transition-none';

const REPORT_REASONS = [
  'Misinformation', 'Harassment', 'Spam', 'Private personal data', 'Wrong locale', 'Other',
];

/**
 * One raised action. Typology badge, locale + tag chips, and like / bookmark /
 * share-copy / report — all local state until accounts + moderation exist.
 */
export default function PostCard({ post, preview = false }: { post: Post; preview?: boolean }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [reported, setReported] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (preview) return;
    const sync = () => {
      setLiked(loadLikes().includes(post.id));
      setSaved(loadBookmarks().includes(post.id));
      setReported(loadReports().some((r) => r.postId === post.id));
    };
    sync();
    return onLocalChange(sync);
  }, [post.id, preview]);

  const TypologyIcon = TYPOLOGY_ICONS[post.authorType] ?? BadgeCheck;
  const CategoryIcon = CATEGORY_ICONS[post.category] ?? Flag;
  const displayName = post.authorName || '@' + post.authorHandle;
  const shareText =
    `${post.title} — ${[post.city, post.county && `${post.county} County`, post.state].filter(Boolean).join(', ')}\n` +
    (post.sourceUrl ||
      (typeof window !== 'undefined' ? `${window.location.origin}/raise#${post.id}` : `/raise#${post.id}`));
  const isWin = post.category === 'win' || post.status === 'win' || post.status === 'resolved';

  return (
    <SpotlightCard className="p-4">
      <article id={post.id} aria-label={post.title}>
        <div className="flex items-start gap-3">
          <Avatar label={displayName} name={displayName} fallback={post.authorHandle.slice(0, 2).toUpperCase()} size={38} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-[13.5px] font-bold leading-tight">{displayName}</span>
              <span className={cn(small, faint)}>@{post.authorHandle}</span>
              <span className={cn(small, faint)}>· {relativeTime(post.createdAt)}</span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Badge tone="plum">
                <TypologyIcon size={11} aria-hidden /> {typologyLabel(post.authorType)}
              </Badge>
              <Badge tone={isWin ? 'teal' : post.category === 'deadline' ? 'gold' : 'rose'}>
                <CategoryIcon size={11} aria-hidden /> {categoryLabel(post.category)}
              </Badge>
              {post.local && <span className={chipGold}>{LOCAL_BADGE}</span>}
              {post.status && post.status !== 'open' && (
                <span className={isWin ? chipTeal : chip}>
                  {isWin && <CheckCircle2 size={11} aria-hidden />}
                  {post.status.replace(/[-_]+/g, ' ')}
                </span>
              )}
            </div>
          </div>
        </div>

        <h3 className={cn(h3, 'mt-2.5')}>{post.title}</h3>
        {post.body && <p className={cn(body, muted, 'mt-1 whitespace-pre-wrap')}>{post.body}</p>}

        <p className={cn(small, faint, 'mt-2 flex flex-wrap items-center gap-x-2 gap-y-1')}>
          <span className="inline-flex items-center gap-1 font-semibold">
            <MapPin size={12} strokeWidth={1.75} aria-hidden />
            {[post.city, post.county && `${post.county} County`, post.state].filter(Boolean).join(' · ') || 'Locale not set'}
          </span>
          {post.tags.map((t) => (
            <span key={t} className="font-semibold text-polis-gold">#{t}</span>
          ))}
          {post.mentions.map((m) => (
            <span key={m} className="font-semibold text-polis-rose">@{m}</span>
          ))}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-1 border-t border-polis-border pt-2">
          <button
            type="button"
            disabled={preview}
            aria-pressed={liked}
            aria-label={liked ? `Unlike: ${post.title}` : `Like: ${post.title}`}
            onClick={() => toggleLike(post.id)}
            className={cn(actionBtn, liked ? 'text-polis-rose' : muted, preview && 'opacity-50')}
          >
            <Heart size={16} strokeWidth={1.75} fill={liked ? 'currentColor' : 'none'} aria-hidden />
            <span className={mono}>{post.likes + (liked ? 1 : 0)}</span>
          </button>
          <span className={cn(actionBtn, faint)} aria-label={`${post.comments} comments`}>
            <MessageCircle size={16} strokeWidth={1.75} aria-hidden />
            <span className={mono}>{post.comments}</span>
            <span className="hidden sm:inline">comments</span>
          </span>
          <button
            type="button"
            disabled={preview}
            aria-pressed={saved}
            aria-label={saved ? `Remove bookmark: ${post.title}` : `Bookmark — shows under Watching: ${post.title}`}
            onClick={() => toggleBookmark(post.id)}
            className={cn(actionBtn, saved ? 'text-polis-gold' : muted, preview && 'opacity-50')}
          >
            <Bookmark size={16} strokeWidth={1.75} fill={saved ? 'currentColor' : 'none'} aria-hidden />
            <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
          </button>
          <CopyButton
            text={shareText}
            value={shareText}
            label="Share"
            aria-label={`Copy share text: ${post.title}`}
            className={cn(actionBtn, muted, 'border-0 bg-transparent shadow-none')}
            onCopy={() => setNote('Share text copied — paste it anywhere.')}
          >
            <span className="hidden sm:inline">Share</span>
          </CopyButton>
          {post.sourceUrl ? (
            <a
              href={post.sourceUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Source: ${post.title}`}
              className={cn(actionBtn, muted)}
            >
              <ExternalLink size={16} strokeWidth={1.75} aria-hidden />
              <span className="hidden sm:inline">Source</span>
            </a>
          ) : post.local && !preview ? (
            <button
              type="button"
              aria-label={`Delete from this device: ${post.title}`}
              onClick={() => removeLocalPost(post.id)}
              className={cn(actionBtn, muted)}
            >
              <Trash2 size={16} strokeWidth={1.75} aria-hidden />
              <span className="hidden sm:inline">Delete</span>
            </button>
          ) : null}
          <button
            type="button"
            disabled={preview || reported}
            aria-expanded={reporting}
            aria-label={reported ? `Reported: ${post.title}` : `Report: ${post.title}`}
            onClick={() => setReporting((v) => !v)}
            className={cn(actionBtn, reported ? 'text-polis-teal' : muted, preview && 'opacity-50')}
          >
            <Flag size={16} strokeWidth={1.75} fill={reported ? 'currentColor' : 'none'} aria-hidden />
            <span className="hidden sm:inline">{reported ? 'Reported' : 'Report'}</span>
          </button>
        </div>

        {reporting && !reported && (
          <form
            className="mt-2 flex flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              addReport(post.id, reason);
              setReporting(false);
              setNote('Report saved on this device. The moderation queue arrives with accounts — nothing was sent yet.');
            }}
          >
            <label className={cn(small, muted, 'font-semibold')} htmlFor={`report-${post.id}`}>
              Reason
            </label>
            <select
              id={`report-${post.id}`}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={cn(selectClass, 'h-9 w-auto flex-1 sm:flex-none')}
            >
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex min-h-9 items-center rounded-full border border-polis-border bg-polis-surface px-3 py-1.5 text-[12px] font-bold transition hover:border-polis-rose/60 motion-reduce:transition-none"
            >
              Save report locally
            </button>
          </form>
        )}
        {note && (
          <p role="status" className={cn(small, 'mt-2 text-polis-teal')}>{note}</p>
        )}
      </article>
    </SpotlightCard>
  );
}
