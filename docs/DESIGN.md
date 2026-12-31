# POLIS Design System — v0.5.0

**POLIS — People's Oversight & Local Intelligence System.** The agora, instrumented.
X-desktop logical layout, civic ethos inverted: no ads, no outrage ranking, every card
sourced/dated/actionable, ranked by leverage × feasibility. **Beveled 3D American style:
Old Glory navy / red / cream / gold**, tasteful in both themes, AA contrast throughout.
Patterns studied from Bluesky/Threads/Linear/Arc-class products; no copied assets.

## Typography
- **Geist Variable** (`@fontsource-variable/geist`, stack falls back Inter → system) for all UI.
  Body 14.5px, UI 13–15px, letter-spacing −0.011em, antialiased.
- Headings Geist 650, tight −0.02em, capped small: h1 clamp(23–28px), h2 19px, h3 15px.
- **Instrument Serif italic** for small accents only (`h1 em`, `h2 em`, `.serif-accent`).
- **JetBrains Mono** 11.5px for data (`.mono`, `.kbd`).
- Icons: Lucide only, 1.75 stroke, 15–20px. No emoji UI icons. Icon-first in the pills;
  labels return on wide screens (header ≥1100px, footer ≥760px), icon-only on mobile
  with `aria-label` + `title` always present.

## Spring pill bars (header + footer, v0.5.0)
Two floating pills, **fixed on scroll** (safe-area aware), each holding **infinite
action STATES**. One bump — **wheel over the pill, horizontal swipe, tap either edge
notch, or `[` / `]` while hovered/focused** — springs to the next set with physical
overshoot and settle (Motion spring: stiffness 380, damping 24, mass 0.9). The index
is unbounded, so bumping wraps forever in both directions (…2, 0, 1, 2, 0…); state
dots jump directly (shortest wrap). `prefers-reduced-motion` = instant swap.
A red/cream/navy notch marks the top (header) / bottom (footer) center.
Anchors never swap out, so Cmd-K and menus never unmount mid-bump.
Each pill **opens on the set containing the current route**; the active action gets
**one shared highlight** (navy→red bevel wash + gold underline) — no privileged icons,
Raise included. Implementation: `src/components/shell/SpringPill.tsx`.

- **Header** (`FloatingHeader.tsx`, theme icon FIRST, then wordmark, set, search, account):
  0 core nav — Agora · Nation · Directory · Issues (+People on desktop);
  1 locales+map — locale switcher · language · Structure/map · deadline bell;
  2 create+raise+education — Raise · Education · Playbook · Join.
  15 actions vs 9 in v0.4.0. Shrinks slightly on scroll.
- **Footer** (`FloatingFooter.tsx`, replaces the mobile dock on every viewport;
  legacy `.polis-dock` auto-hides when the footer pill is mounted):
  0 feed actions — Agora · Watching · Deadlines · Wins (`?tab=`-aware active state);
  1 news+ledger+infrastructure — Issues · Budget · Meetings · Structure;
  2 profile+settings+sitemap — Profile · Settings · Sitemap · Sources.
- Integration: mount `<FloatingHeader client:load …/>` and
  `<FloatingFooter client:load pathname={path}/>` once in Layout; `.polis-main`
  already reserves top/bottom clearance for the fixed pills.

## Account menu
`src/components/AccountMenu.tsx` (Radix Popover → bottom sheet on small screens).
Signed out: honest pre-auth note (no password sign-in exists yet), create-local-profile
CTA to `/welcome`, benefits list. Signed in (local profile from onboarding via
`services/local-store`): avatar/initials, handle, typology chip, home locale, my-posts
and saved counts, settings/edit, switch locale, inline language picker, confirmed
local sign-out. Nothing is posted or sent — it says so.

## i18n
`src/i18n/{en,es,zh,tl,vi,ar}.ts` + `index.ts` (`useI18n` hook/service).
**107 keys × 6 languages**: nav, pill sets/actions, account, common chrome, key
headings. Persisted `localStorage['polis-lang']`, broadcasts `polis-lang-change`,
updates `<html lang>` and `<html dir>` — **Arabic is RTL** (logical CSS properties,
mirrored pill chevrons/swipe). Language dropdown lives in header set 1
(`I18nMenu.tsx`); `<I18nCoverageNote/>` states the honest scope: interface chrome is
translated, dossiers/posts/lessons stay in their original language rather than
machine-translating the public record.

## Mobile dropdowns — never off-screen
Audited: popover / dialog / tooltip (`src/ui/*`), search palette, locale, account,
language, deadline bell. Radix `avoidCollisions` + `collisionPadding` (12 popover /
8 tooltip); width capped `calc(100vw - 24px)`, height capped with internal scroll;
≤640px every popover/dialog/palette becomes a **bottom sheet** pinned inside
`env(safe-area-inset-bottom)`; 40–44px targets; 16px input font (no iOS zoom);
no horizontal overflow 320–430px (pill actions flex, desktop-only extras retire,
dots overlay on mobile).

## Tokens — beveled 3D + American palette
Tailwind v4 CSS-first in `src/styles/global.css`. Flag palette, both themes AA:
navy `#0A3161`, red `#B31942`, cream `#FFF6E5`, gold `#E8C476` (dark) / `#7A5C14`
(light text). Dark = navy ink `#0A1128`, cream text, gold accent, red-rose `#FF9DB0`;
light = cream paper `#FFF8E7`, navy text, red accent. Legacy var names
(`--polis-rose/plum/blush`, `--bg/--line/…` aliases) remap onto the flag palette so
older screens inherit it. Tighter: 14px radius, 12–14px card padding.

Bevel tokens (per theme):
- `--bevel-hi` inset top highlight · `--bevel-lo` lower shade · `--bevel-edge` border
- `--bevel-sheen` top-light gradient overlay
- `--bevel-shadow` raised (hi + lo + side edges + drop)
- `--bevel-shadow-pressed` pressed/active (inset well)
- `--bevel-shadow-inset` inputs/wells

Utility classes for ui-facing code: `.bevel` / `.bevel-raised`, `.bevel-btn`
(+`:active` pressed), `.bevel-card`, `.bevel-chip`, `.bevel-input`, `.bevel-pill`,
`.bevel-dialog`, `.bevel-inset`, `.bevel-pressed`. The shared class API
(`.card .btn .chip .tabs .tab inputs/selects .palette-box .nav a.active .cta-raise
.avatar .bar .kbd .ring`) is beveled centrally in global.css, so existing screens
pick up the 3D treatment without edits. Primary buttons: gold-on-navy (dark) /
navy-on-cream (light) with a red lower edge.

## Shell layout (resizable, unchanged)
Grid max 1440px, defaults **248 / 800 / 352**, drag handles on both center edges
(`shell/ResizeHandle.tsx`), double-click reset, keyboard-operable separators,
sticky independently-scrollable rails, ≤1180px icon rail, ≤900px single column
(now with fixed spring pills instead of the dock).

## Accessibility
Semantic landmarks, aria labels/current/expanded/pressed, pill state announced via
`aria-live`, dots/edges are real buttons, visible gold focus rings, reduced-motion
respect (instant pill swap), print stylesheet (pills hidden), local-only state
(theme, locale, language, profile, pane widths).

## Honesty rules
CONFIRMED vs INFERRED vs UNVERIFIED labels stay visible. Dossier text in-app is
excerpted; full text in Drive. Local interactions labeled local. Pre-auth account
state and i18n coverage stated plainly in the UI. Public officials/meetings/issues only.
