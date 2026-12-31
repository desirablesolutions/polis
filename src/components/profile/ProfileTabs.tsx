import { useState } from "react";
import { ExternalLink, Megaphone, PenLine } from "lucide-react";
import { EmptyState, Tabs } from "../../ui";
import RecordTable from "../RecordTable";
import { MiniPlane } from "../ComplexPlane";
import { body, btnPrimary, card, eyebrow, faint, grid2, h2, h3, muted, small, stack } from "../tokens";
import {
  formatDate,
  locationLabel,
  typologyMeta,
  type RecordEntry,
  type UnifiedProfile,
} from "../../services/typology";
import { cn } from "../../services/utils";
import { TagChip, TypologyBadge } from "./TypologyBadge";

const TAB_IDS = ["overview", "record", "posts", "about"] as const;
const TAB_LABELS: Record<string, string> = {
  overview: "Overview", record: "Record", posts: "Posts", about: "About",
};

/**
 * Profile body tabs (client island): Overview / Record / Posts / About.
 * Record renders the TanStack 5-year table for officials; Posts is the
 * social lane's surface (empty state until posts land in the data layer).
 */
export default function ProfileTabs({
  profile,
  records = [],
}: {
  profile: UnifiedProfile;
  records?: RecordEntry[];
}) {
  const [tab, setTab] = useState<string>("overview");
  const meta = typologyMeta(profile.typology);
  const place = locationLabel(profile);

  const facts: Array<[string, string]> = [
    ["Type", meta.label],
    ...(profile.office ? [["Office", profile.office] as [string, string]] : []),
    ...(profile.party ? [["Party", profile.party] as [string, string]] : []),
    ...(profile.level ? [["Level", profile.level] as [string, string]] : []),
    ...(place ? [["Place", place] as [string, string]] : []),
    ...(profile.termStart ? [["Term start", formatDate(profile.termStart)] as [string, string]] : []),
    ...(profile.termEnd ? [["Term ends", formatDate(profile.termEnd)] as [string, string]] : []),
    ...(profile.nextElection ? [["Next election", formatDate(profile.nextElection)] as [string, string]] : []),
    ...(profile.joined ? [["Joined POLIS", formatDate(profile.joined)] as [string, string]] : []),
    ...profile.facts,
    ...(profile.photoCredit ? [["Photo credit", profile.photoCredit] as [string, string]] : []),
  ];

  return (
    <div className="flex flex-col gap-3">
      <Tabs
        tabs={[...TAB_IDS]}
        labels={TAB_LABELS}
        value={tab}
        onChange={setTab}
        label={`${profile.name} profile sections`}
      />

      {tab === "overview" && (
        <div className="flex flex-col gap-3" role="tabpanel" aria-label="Overview">
          <div className={profile.plane ? grid2 : ""}>
            <section className={card}>
              <p className={eyebrow}>{meta.label} · @{profile.handle}</p>
              <h2 className={cn(h2, "mt-1")}>
                {profile.kind === "official" ? "Who they are, on the record" : `About ${profile.name}`}
              </h2>
              {profile.bioParas.length ? (
                <div className={cn(stack, "mt-2.5")}>
                  {profile.bioParas.slice(0, 6).map((p, i) => (
                    <p key={i} className={cn(body, muted)}>{p}</p>
                  ))}
                </div>
              ) : (
                <p className={cn(body, muted, "mt-2.5")}>
                  {meta.blurb} No bio on file yet — POLIS fills this from public sources,
                  never invented copy.
                </p>
              )}
              {profile.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {profile.tags.map((t) => <TagChip key={t} tag={t} />)}
                </div>
              )}
            </section>

            {profile.plane && (
              <section className={card} aria-label="Complex plane position">
                <p className={eyebrow}>Complex plane</p>
                <h2 className={cn(h2, "mt-1 mb-2")}>Party × ideology</h2>
                <MiniPlane
                  name={profile.name} party={profile.party} photo={profile.photo}
                  plane={profile.plane} slug={profile.slug}
                />
              </section>
            )}
          </div>

          {profile.kind === "official" && (
            <section className={card}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className={eyebrow}>5-year record</p>
                  <h2 className={cn(h2, "mt-1")}>
                    {records.length
                      ? `${records.length} sourced ${records.length === 1 ? "entry" : "entries"}`
                      : "Record assembling"}
                  </h2>
                </div>
                <button type="button" onClick={() => setTab("record")} className={btnPrimary}>
                  Open the record
                </button>
              </div>
              <p className={cn(body, muted, "mt-2")}>
                {records.length
                  ? "Votes and actions with dates, positions, outcomes, and a source link on every row. Filter by topic, position, or year in the Record tab."
                  : "Votes and actions land in the Record tab with a source link on every row. Until then, the dossier summary above is the auditable surface."}
              </p>
            </section>
          )}
        </div>
      )}

      {tab === "record" && (
        <div role="tabpanel" aria-label="Record">
          {profile.kind === "official" ? (
            <RecordTable records={records} officialName={profile.name} />
          ) : (
            <EmptyState
              title="No voting record here"
              body={`${profile.name} is a ${meta.label.toLowerCase()}, not an officeholder — actions, endorsements, and Raise posts will collect here instead. Officials carry the 5-year record tables.`}
              action={
                <a href="/directory?type=official" className={btnPrimary}>
                  Browse officials
                </a>
              }
            />
          )}
        </div>
      )}

      {tab === "posts" && (
        <div role="tabpanel" aria-label="Posts">
          <EmptyState
            title={`No posts from @${profile.handle} yet`}
            body="Issue posts and Raise actions from this node will appear here, ranked by leverage — no outrage algorithm, no ads."
            action={
              <span className="flex flex-wrap justify-center gap-2">
                <a href="/playbook" className={btnPrimary}>
                  <PenLine size={13} strokeWidth={2} aria-hidden /> Raise an action
                </a>
                <a href="/issues" className="inline-flex items-center gap-1.5 rounded-full border border-polis-border bg-polis-surface px-3 py-1.5 text-[12.5px] font-semibold transition hover:border-polis-rose/60 motion-reduce:transition-none">
                  <Megaphone size={13} strokeWidth={1.75} aria-hidden /> Browse issues
                </a>
              </span>
            }
          />
        </div>
      )}

      {tab === "about" && (
        <div className="flex flex-col gap-3" role="tabpanel" aria-label="About">
          <section className={card}>
            <div className="flex items-center gap-2">
              <h2 className={h2}>Details</h2>
              <TypologyBadge typology={profile.typology} linked />
            </div>
            <p className={cn(body, muted, "mt-1.5")}>{meta.blurb}</p>
            <dl className="mt-3 divide-y divide-polis-border/60">
              {facts.map(([k, v]) => (
                <div key={k} className="flex gap-3 py-2 text-[13px]">
                  <dt className="w-32 shrink-0 font-bold text-polis-muted">{k}</dt>
                  <dd className="min-w-0 break-words">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {profile.links.length > 0 && (
            <section className={card}>
              <h3 className={h3}>Links</h3>
              <ul className="mt-2 flex flex-col gap-1.5">
                {profile.links.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noreferrer noopener"
                      className="inline-flex items-center gap-1.5 font-semibold text-polis-rose underline-offset-4 hover:underline">
                      {l.label} <ExternalLink size={12} strokeWidth={2} aria-hidden />
                    </a>
                    <span className={cn(small, faint, "block break-all")}>{l.url}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className={cn(small, faint)}>
            POLIS profiles public officials, organizations, and opted-in citizens only.
            Every fact here traces to a public source; corrections welcome via a Raise post.
          </p>
        </div>
      )}
    </div>
  );
}
