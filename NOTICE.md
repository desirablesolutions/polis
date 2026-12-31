# NOTICE — third-party libraries, vendored adaptations & licenses

POLIS v3 (2026-12-29) actually installs and visibly uses the libraries below —
no paper adoption. Installed packages retain their own licenses in
`node_modules`. Adapted components are credited per-file in `src/ui/cult/`
and `src/ui/tremor/`.

## Installed packages (package.json)

- Tailwind CSS v4 + @tailwindcss/vite — MIT — https://tailwindcss.com
- Radix UI primitives (dialog, tooltip, popover, tabs, switch, slider,
  scroll-area, avatar, separator, slot) — MIT — https://radix-ui.com
- Motion (`motion`, imported as `motion/react`) — MIT — https://motion.dev
- class-variance-authority, clsx, tailwind-merge — MIT / Apache-2.0
- TanStack Query/Table/Virtual/Form — MIT — https://tanstack.com
- Effect — MIT — https://effect.website
- Lucide icons (`lucide-react`) — ISC — https://lucide.dev
- Fonts via Fontsource: Geist Variable, Instrument Serif, JetBrains Mono —
  OFL-1.1 — https://fontsource.org
- Astro, React — MIT. Prettier (dev) — MIT.

## Adapted component sets (source inspected, re-skinned to POLIS tokens)

- **Cult UI** — MIT, Copyright (c) 2023 Jordan-Gilliam —
  https://github.com/nolly-studio/cult-ui (shadcn registry,
  `apps/www/registry/default/ui`). Adapted into `src/ui/cult/`:
  HaloBadge, HaloButton, BorderBeamCard, DirectionAwareTabs, CollabAvatar,
  FeatureVoting, GradientHeading, RollingNumber, ExpandableCard,
  MorphSurface; plus core `src/ui/` Poll, Dock, Expandable, PromptComposer,
  CopyButton, SpotlightCard follow Cult UI choice-poll / dock / expandable /
  prompt-composer / copy-button patterns. Honest note: upstream files were
  inspected but not copied verbatim into this repo (a security check on the
  cloned tree blocked direct file copying); implementations were rewritten
  against the registry component patterns and POLIS tokens.
- **Tremor Raw** — Apache-2.0 — https://github.com/tremorlabs/tremor
  (`src/components/{BarList,DonutChart,SparkChart,Tracker,ProgressBar,CategoryBar}`).
  Adapted into `src/ui/tremor/` (TremorBarList, TremorDonutChart,
  TremorSparkChart, TremorTracker, TremorProgressBar, TremorCategoryBar)
  with Tremor-shaped props, rendered as dependency-free SVG/CSS instead of
  Recharts. Core `src/ui/` BarList/Donut/Sparkline/Tracker/Stat/Progress
  share the same rendering code. Same no-verbatim-copy note as Cult UI.
- Dashral (MIT free) and beUI starc007/ui-components (MIT): pattern
  inspiration only (dashboard cards, command palette, micro-interactions).
- React Bits — MIT + Commons Clause; **no code vendored** (redistribution
  risk in the downloadable bundle); AnimatedCounter/GradientText/Marquee/
  Spotlight patterns re-implemented originally on Motion.

Layout logic references familiar three-column social patterns; no X/Twitter
branding, assets, or code used.

## Official portraits (public/officials/)

Wikimedia Commons, license verified per file 2026-12-30; only public domain / CC-BY / CC-BY-SA accepted. Credit + source also stored per official in src/data/officials-national.json and shown on profile pages.

- Chuck Schumer — U.S. Senate Photographic Studio/Jeff McEvoy — Public domain — https://commons.wikimedia.org/wiki/File:Chuck_Schumer_official_photo.jpg
- Hakeem Jeffries — Office of Representative Hakeem Jeffries — Public domain — https://commons.wikimedia.org/wiki/File:Rep-Hakeem-Jeffries-Official-Portrait_(cropped).jpg
- Mike Johnson — United States Congress — Public domain — https://commons.wikimedia.org/wiki/File:Speaker_Mike_Johnson_Official_Portrait_(cropped)(b).jpg
- John Thune — U.S. Senate Photographic Studio — Public domain — https://commons.wikimedia.org/wiki/File:John_Thune_117th_Congress_portrait.jpg
- Nancy Pelosi — John Harrington — Public domain — https://commons.wikimedia.org/wiki/File:Official_photo_of_Speaker_Nancy_Pelosi_in_2019.jpg
- Alexandria Ocasio-Cortez — Franmarie Metzler; U.S. House Office of Photography — Public domain — https://commons.wikimedia.org/wiki/File:Alexandria_Ocasio-Cortez_Official_Portrait.jpg
- Bernie Sanders — Anderseidesvik — CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:Bernie_Sanders_February_2026_(cropped).jpg
- Elizabeth Warren — Gage Skidmore — CC BY-SA 2.0 — https://commons.wikimedia.org/wiki/File:Elizabeth_Warren_(49375200863)_(cropped).jpg
- Raphael Warnock — U.S. Senate Photographic Studio, Rebecca Hammel — Public domain — https://commons.wikimedia.org/wiki/File:Raphael_Warnock_official_photo.jpg
- Jon Ossoff — U.S. Senate Photographic Studio — Public domain — https://commons.wikimedia.org/wiki/File:Jon_Ossoff_Senate_Portrait_2021.jpg
- Hank Johnson — US House Office of Photography — Public domain — https://commons.wikimedia.org/wiki/File:Hank_Johnson_official_photo_2.jpg
- Keisha Lance Bottoms — Executive Office of the President of the United States — Public domain — https://commons.wikimedia.org/wiki/File:Keisha_Lance_Bottoms.jpg
- Brian Kemp — Governor's Photographer, Office of Governor Brian P. Kemp — Public domain — https://commons.wikimedia.org/wiki/File:Brian_Kemp_portrait,_2024_(cropped)_(cropped).jpg
- Ruwa Romman — Georgia General Assembly — Public domain — https://commons.wikimedia.org/wiki/File:Ruwa_Romman.jpg
- Nicole Love Hendrickson — Gwinnett County Government — CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:2021-03-03_BOC_2021_State_of_the_County_(114)_(cropped).jpg
- Gavin Newsom — Charles Ommanney – Office of the Governor of California — Public domain — https://commons.wikimedia.org/wiki/File:Governor_of_California_Gavin_Newsom_(cropped_3x4).jpg
- Xavier Becerra — USDAgov — Public domain — https://commons.wikimedia.org/wiki/File:White_House_Challenge_to_End_Hunger_and_Build_Healthy_Communities_Kickoff_(20230324-OSEC-TEW-0131)_(cropped).jpg
- Greg Abbott — NASA Johnson Space Center / NASA-JSC/ROBERT MARKOWITZ — Public domain — https://commons.wikimedia.org/wiki/File:Greg_Abbott_at_NASA_2024_(3x4_cropped).jpg
- Gina Hinojosa — Tashara Parker — CC BY 4.0 — https://commons.wikimedia.org/wiki/File:Gina_Hinojosa_in_February_2026.png
- JB Pritzker — Oscar Garza — CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:Governor_JB_Pritzker_Official_Portrait.jpg
- Gretchen Whitmer — LBJLibraryNow — Public domain — https://commons.wikimedia.org/wiki/File:2025_-_Gretchen_Whitmer_(cropped).jpg
- Jocelyn Benson — JFM Photo 73 — CC BY 4.0 — https://commons.wikimedia.org/wiki/File:SOS_Jocelyn_Benson_web.jpg
- Zohran Mamdani — Dmitryshein — CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:Zohran_Mamdani_05.25.25_(b)_(cropped).jpg
- Brandon Johnson — Fotografía oficial de la Presidencia de Colombia — Public domain — https://commons.wikimedia.org/wiki/File:Brandon_Johnson_2024.jpg
- Karen Bass — mayor of Los Angeles — Public domain — https://commons.wikimedia.org/wiki/File:Karen_Bass,_2023_(cropped).jpg
- Nithya Raman — Nithya Raman — Public domain — https://commons.wikimedia.org/wiki/File:Nithya_Raman,_2022.jpg
