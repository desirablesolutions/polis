import * as React from 'react';
import {
  BorderBeamCard,
  CollabAvatar,
  ExpandableCard,
  FeatureVoting,
  GradientHeading,
  HaloBadge,
  HaloButton,
  MorphSurface,
  RollingNumber,
} from '../ui/cult';
import {
  TremorBarList,
  TremorCategoryBar,
  TremorDonutChart,
  TremorProgressBar,
  TremorSparkChart,
  TremorTracker,
} from '../ui/tremor';

/**
 * Right-rail audit widgets built from the vendored Cult UI + Tremor Raw
 * component sets (adapted, MIT / Apache-2.0 — see NOTICE.md), re-skinned
 * to POLIS tokens. Visible on every page via the Layout rail fallback.
 */
export default function RailShowcase() {
  return (
    <div className="flex flex-col gap-3">
      <BorderBeamCard className="p-4">
        <div className="flex items-center justify-between gap-2">
          <HaloBadge pulse>Live audit</HaloBadge>
          <CollabAvatar
            people={[
              { name: 'Arepo Desir' },
              { name: 'Kirkland Carden' },
              { name: 'Benjamin Culberson' },
              { name: 'Ruwa Romman' },
              { name: 'Nicole Love Hendrickson' },
            ]}
            size={26}
          />
        </div>
        <GradientHeading eyebrow="Citizen audit desk" sub="Line items, not vibes.">
          Budget gravity
        </GradientHeading>
        <div className="mt-2 flex items-baseline gap-2">
          <RollingNumber value={90164} prefix="#" className="text-lg font-semibold" />
          <span className="text-xs opacity-70">comment confirmation filed</span>
        </div>
        <TremorBarList
          className="mt-3"
          data={[
            { name: 'Sheriff + Police', value: 421.8 },
            { name: 'Fire / EMS', value: 224.3 },
            { name: 'Local transit', value: 25.8 },
            { name: 'Homelessness prevention', value: 1.01 },
          ]}
          valueFormatter={(v) => `$${v}M`}
        />
        <TremorCategoryBar
          className="mt-3"
          values={[421.8, 224.3, 25.8, 1.01]}
          labels={['Safety', 'Fire', 'Transit', 'Housing']}
        />
        <HaloButton
          className="mt-3 w-full"
          onClick={() => {
            window.location.href = '/budget';
          }}
        >
          Audit the budget
        </HaloButton>
      </BorderBeamCard>

      <section className="card widget" aria-label="Leverage voting">
        <h3>Rank the next move</h3>
        <FeatureVoting
          items={[
            { id: 'microtransit', title: 'Duluth microtransit pilot', detail: 'Scope by March 2027', votes: 24 },
            { id: 'housing', title: 'Housing <50% AMI', detail: 'Eviction diversion scale-up', votes: 22 },
            { id: 'gcps', title: 'GCPS board watch', detail: '367-vote margin = movable', votes: 19 },
            { id: 'pathways', title: 'Pathways enrollment', detail: 'Jan 20 state deadline', votes: 17 },
          ]}
        />
      </section>

      <section className="card widget" aria-label="Leverage trend">
        <h3>Leverage curve</h3>
        <TremorSparkChart
          data={[
            { day: 'Dec 29', leverage: 12 },
            { day: 'Jan 5', leverage: 21 },
            { day: 'Jan 11', leverage: 17 },
            { day: 'Jan 16', leverage: 23 },
            { day: 'Jan 20', leverage: 25 },
            { day: 'Jan 23', leverage: 19 },
          ]}
          categories={['leverage']}
          index="day"
        />
        <TremorTracker
          className="mt-2"
          data={[
            { key: 'filed', color: 'emerald', tooltip: 'Budget comment filed · 90164' },
            { key: 'adoption', color: 'yellow', tooltip: 'Jan 5 adoption vote' },
            { key: 'council', color: 'gray', tooltip: 'Jan 11 Duluth council' },
            { key: 'dsa', color: 'yellow', tooltip: 'Jan 16 DSA convention' },
            { key: 'pathways', color: 'rose', tooltip: 'Jan 20 Pathways deadline' },
          ]}
        />
        <TremorProgressBar className="mt-3" value={64} label="January action window" />
        <TremorDonutChart
          className="mt-3"
          data={[
            { name: 'County', value: 46 },
            { name: 'City', value: 22 },
            { name: 'State', value: 21 },
            { name: 'Federal', value: 11 },
          ]}
          category="value"
          index="name"
          label="where power sits"
        />
      </section>

      <ExpandableCard
        summary={<span className="text-sm font-semibold">How ranking works</span>}
      >
        <p className="text-[13px] leading-relaxed opacity-80">
          Leverage × feasibility, scored per dossier. No engagement bait, no outrage
          algorithm — every card sourced, dated, and actionable at the level that
          actually decides.
        </p>
      </ExpandableCard>

      <MorphSurface
        trigger={<span className="text-sm font-semibold">Your node, in one tap</span>}
      >
        <p className="text-[13px] leading-relaxed opacity-80">
          See the agenda first → one-screen brief → two-minute script → route 5–20
          people. Max two meetings a month; automate the admin, spend spoons on humans.
        </p>
      </MorphSurface>
    </div>
  );
}
