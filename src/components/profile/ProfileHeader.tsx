import { Calendar, ExternalLink, MapPin } from "lucide-react";
import { Avatar } from "../../ui";
import {
  formatDate,
  initials,
  locationLabel,
  typologyMeta,
  type UnifiedProfile,
} from "../../services/typology";
import { cn } from "../../services/utils";
import { PartyBadge, TagChip, TypologyBadge } from "./TypologyBadge";

export interface ProfileStat { label: string; value: string }

/**
 * Profile header shared by /u, /official, /entity: typology-washed cover,
 * photo-or-monogram avatar, badges, location/term line, stats strip, tags,
 * outbound links. Server-rendered (no client directive needed).
 */
export function ProfileHeader({
  profile,
  stats,
}: {
  profile: UnifiedProfile;
  stats: ProfileStat[];
}) {
  const meta = typologyMeta(profile.typology);
  const place = locationLabel(profile);
  const term = [profile.termStart, profile.termEnd].filter(Boolean)
    .map((d) => formatDate(d)).join(" – ");
  return (
    <section aria-label={`${profile.name} profile`} className="overflow-hidden rounded-3xl border border-polis-border bg-polis-surface shadow-[0_14px_40px_rgba(10,2,16,0.22)]">
      <div
        aria-hidden
        className="h-16 sm:h-20"
        style={{
          background:
            `radial-gradient(420px 120px at 12% 0%, color-mix(in srgb, ${meta.color} 42%, transparent), transparent 70%),` +
            `radial-gradient(360px 110px at 92% 10%, rgba(232,196,118,0.28), transparent 70%),` +
            `linear-gradient(120deg, color-mix(in srgb, ${meta.color} 26%, var(--polis-card)), var(--polis-card))`,
        }}
      />
      <div className="px-4 pb-4 sm:px-5">
        <div className="-mt-9 flex items-end justify-between gap-3">
          <span
            className="rounded-full p-[3px]"
            style={{ background: `linear-gradient(140deg, ${meta.color}, var(--polis-gold))` }}
          >
            <Avatar
              name={profile.name}
              src={profile.photo}
              alt={profile.photo ? `Photo of ${profile.name}` : profile.name}
              fallback={initials(profile.name)}
              size={72}
              className="ring-2 ring-[var(--polis-bg)]"
            />
          </span>
          <div className="flex flex-wrap justify-end gap-1.5 pb-1">
            <TypologyBadge typology={profile.typology} linked />
            <PartyBadge party={profile.party} />
            {profile.level && (
              <span className="inline-flex items-center rounded-full border border-polis-border bg-polis-surface px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.07em] text-polis-muted leading-[1.5]">
                {profile.level}
              </span>
            )}
          </div>
        </div>

        <h1 className="mt-2.5 text-[26px] font-semibold leading-[1.08] tracking-[-0.02em]">
          {profile.name}
        </h1>
        <p className="mt-0.5 text-[12.5px] text-[color:var(--polis-faint)]">
          @{profile.handle}
          {profile.office ? <> · <span className="font-semibold text-polis-muted">{profile.office}</span></> : null}
          {profile.district && profile.kind === "official" ? <> · {profile.district}</> : null}
        </p>
        {profile.bio && profile.kind !== "official" && (
          <p className="mt-2 max-w-prose text-[13.5px] leading-[1.55] text-polis-muted">{profile.bio}</p>
        )}
        {profile.kind === "official" && profile.bio && (
          <p className="mt-2 max-w-prose text-[13.5px] leading-[1.55] text-polis-muted">{profile.bio}</p>
        )}

        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-polis-muted">
          {place && (
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} strokeWidth={1.75} aria-hidden /> {place}
            </span>
          )}
          {term && (
            <span className="inline-flex items-center gap-1">
              <Calendar size={12} strokeWidth={1.75} aria-hidden /> Term {term}
            </span>
          )}
          {profile.nextElection && (
            <span className="inline-flex items-center gap-1">
              <Calendar size={12} strokeWidth={1.75} aria-hidden />
              Next election {formatDate(profile.nextElection)}
            </span>
          )}
          {profile.joined && (
            <span className="inline-flex items-center gap-1">
              <Calendar size={12} strokeWidth={1.75} aria-hidden /> Joined {formatDate(profile.joined)}
            </span>
          )}
        </div>

        {profile.photo && profile.photoCredit && (
          <p className="mt-1.5 text-[11px] text-[color:var(--polis-faint)]">
            Photo: {profile.photoCredit}
          </p>
        )}

        {stats.length > 0 && (
          <dl
            className={cn(
              "mt-3.5 grid gap-px overflow-hidden rounded-2xl border border-polis-border bg-polis-border",
              stats.length >= 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3",
            )}
          >
            {stats.map((s) => (
              <div key={s.label} className="bg-polis-card px-3 py-2.5">
                <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-polis-gold">{s.label}</dt>
                <dd className="mt-0.5 truncate text-[15px] font-bold leading-tight" title={s.value}>{s.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {(profile.tags.length > 0 || profile.links.length > 0) && (
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            {profile.tags.map((t) => <TagChip key={t} tag={t} />)}
            {profile.links.map((l) => (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 rounded-full border border-polis-border bg-polis-surface px-2.5 py-1 text-[11.5px] font-semibold text-polis-rose transition hover:border-polis-rose/60 motion-reduce:transition-none"
              >
                {l.label} <ExternalLink size={11} strokeWidth={2} aria-hidden />
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
