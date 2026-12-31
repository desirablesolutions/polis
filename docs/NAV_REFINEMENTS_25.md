# Navigation refinements — Lane A (pill/nav)

Scope: `SpringPill`, `FloatingHeader`, `FloatingFooter`, `NavEnhancements`
(new), `GlobalSearch`, `Breadcrumbs`, shell `controls`, nav triggers in
`LocaleSwitcher`/`I18nMenu`/`AccountMenu`, `Layout.astro`, `global.css`,
ui primitives `dock` + `icon-button`. No screens, data, routes, or meta
touched. All routes, sets, anchors, and the five-at-a-time contract are
preserved; side arrows still jump action sets.

## 1. The spacing fix (the headline bug)

**Before:** `.pill-set { justify-content: center; gap: 2px }` with fixed
44px `flex: none` actions inside a footer pill capped at 360px. The five
icons formed a 228px cluster in the middle: at 430px viewport, 88px of dead
space inside the pill (44px each side); on desktop, 80px. The header had
the same clustering inside its flexible viewport, and the desktop set-dots
column stole ~20px from one side, breaking symmetry.

**After:** the action **is** the cell. `.pill-set` is
`display:flex; justify-content:space-between; gap:0` and every child is
`flex: 1 1 0; min-width: 0` — five **equal cells across the full component
width**, zero artificial gap. The circular highlight moved to an inner
`.pill-action-disc` (equal w/h, `border-radius:50%`) centered in its cell
by grid. Natural margin = pill `padding-inline` (20px footer/desktop
header, 14px small header), which also houses the side arrows clear of the
first/last disc. Dots overlay the outer edge, out of flow. Footer cap
raised 360 → 440px so it breathes like the header; header stays 600px.

### Spacing math (cell = pill-inner ÷ 5; centers at padding + cell·(i+½))

Footer — `width: min(440px, 100vw-20px)` (≤340px: `100vw-16px`),
`padding-inline: 20px`, disc 44px at every width:

| viewport | pill | inner | cell | icon centers (px from pill left) |
|---:|---:|---:|---:|---|
| 320 | 304 | 264 | **52.8** | 46.4 · 99.2 · 152.0 · 204.8 · 257.6 |
| 360 | 340 | 300 | **60.0** | 50 · 110 · 170 · 230 · 290 |
| 390 | 370 | 330 | **66.0** | 53 · 119 · 185 · 251 · 317 |
| 430 | 410 | 370 | **74.0** | 57 · 131 · 205 · 279 · 353 |
| 768 / desktop | 440 | 400 | **80.0** | 60 · 140 · 220 · 300 · 380 |

Header — `width: min(600px, 100vw-20px)` (≤430px: `100vw-12px`),
padding 20px (≤430px: 14px), anchors theme/search/account 44px cells
(≤430px: 40px, ≤340px: 38px) + wordmark ≈70px ≥1100px;
cell = (pill − 2·padding − anchors) ÷ 5:

| viewport | pill | anchors | cell | disc |
|---:|---:|---:|---:|---:|
| 320 | 308 | 114 | **33.2** | 32 |
| 360 | 348 | 120 | **40.0** | 36 |
| 390 | 378 | 120 | **46.0** | 36 |
| 430 | 418 | 120 | **54.0** | 36 |
| 768 | 600 | 132 | **85.6** | 40 |
| 1280 | 600 | 202 | **71.6** | 44 |

Honest limit: eight controls (3 anchors + 5 set actions) cannot each be
44px wide inside a 320px viewport (8×44 = 352 > 308). Header cells are
maximized instead (33.2px at 320, 40px at 360, ≥46px from 390 up) while
cell **height stays 48px everywhere** and footer cells are ≥52.8px wide at
every width. The same equal-cell treatment was applied to the ui `Dock`
primitive, which had the identical `justify-around` + fixed-size bug.

## 2. The refinements (32, each implemented)

### Touch & gesture
1. **Equal flex cells, full width** — above; before: centered 228px cluster.
2. **Touch targets ≥44px** — cells 48px tall (44 scrolled), footer ≥52.8px
   wide, rail links and footer-nav links `min-height:44px`, breadcrumb
   links 44px, back-to-top/offline-dismiss 44px, `IconButton` 44px.
   Side arrows and dots keep slim visuals but expand hit area via
   `::before` (≈44px wide × full pill height; dots ≈44px tall).
3. **Drag-follow 1:1 + rubber band** — before: hard clamp at 140px.
   After: finger-true to 56px, then 0.32× resistance (iOS edge feel),
   transform-only in rAF, `data-dragging` grabbing cursor + disc shrink.
4. **Snap by projection** — before: distance ≥36px *or* flick. After:
   projected landing (`dx + vx·140`) ≥44px or flick, so a reversed drag
   cancels and a short fast flick still bumps; spring-overshoot settle.
5. **Haptics** — guarded `navigator.vibrate(8)` on bump/dot/arrow;
   no-op when unsupported, blocked, or reduced-motion.
6. **No double-tap zoom / callout** — `touch-action: manipulation` on all
   pill controls, `pan-y` on the pill (vertical scroll stays native),
   `-webkit-touch-callout: none`, `user-select: none` on pills.
7. **Wheel normalization** — `deltaMode` lines/pages converted to px,
   stale accumulation decays after 240ms; one notch per gesture kept.

### Keyboard & focus
8. **Roving arrow keys** — ←/→/Home/End move between set actions (RTL-aware).
9. **Direct set jump** — `1`–`N` while a pill is hovered/focused, plus
   PageUp/PageDown; `[`/`]` kept. Dots/arrows carry `aria-keyshortcuts`.
10. **Focus retention across set swaps** — before: focused action unmounted
    → focus fell to `<body>`. After: same-position action in the new set
    receives focus.
11. **Focus ring hugs the disc** — before: global outline around the whole
    control. After: 2px gold ring offset from the circular disc only.
12. **Skip link** — first tab stop, "Skip to main content", safe-area aware;
    `<main tabindex="-1">`. Before: none.
13. **Global shortcuts** — `/` opens search, `g`+h/n/m/d/r/e/l/s/p section
    jumps, `?` shortcut sheet (focus in, Esc out, focus restored). Never
    fires while typing or with modifiers.
14. **Cmd-K combobox semantics** — `role=combobox`, `aria-expanded/controls/
    activedescendant`, option ids, result count in a polite live region;
    trigger gets `aria-haspopup/expanded/keyshortcuts`.
15. **Cmd-K keyboard depth** — arrows wrap, Home/End, PageUp/PageDown ±5
    (before: clamped ↑/↓ only); Esc closes only the palette.
16. **Cmd-K focus trap + restore** — Tab cycles inside the palette; closing
    returns focus to the trigger disc. Before: focus lost to body.

### Screen reader & semantics
17. **Live region manners** — set-change announcements only after a real
    change (before: announced on mount); dots announce "label (n / total)".
18. **Badge in the accessible name** — "Deadlines (3)" instead of a silent
    visual badge; badge stays `aria-hidden` to avoid double-reading.
19. **Deep-link active state** — `routeActive` ignores hash fragments;
    header/footer re-sync on `popstate`/`hashchange`; rail + footer links
    (`data-nav-sync`) sync `aria-current`/`.active` from pathname + `?tab=`.
20. **Breadcrumbs never hide crumbs** — before: middle crumbs
    `display:none` on mobile (unreachable). After: horizontally scrollable,
    edge-faded trail, 44px targets, `aria-current="page"` kept.
21. **Active = disc + gold pip** — non-color cue under the icon, so current
    section is not communicated by color alone.

### Visual & layout
22. **Label tooltips** — hover (fine pointers, 450ms delay) and keyboard
    focus show the action name above the footer pill / below the header
    pill; viewport clips x only so tooltips escape vertically.
23. **Safe areas actually engage** — `viewport-fit=cover` added (before:
    every `env(safe-area-inset-*)` computed to 0 on iPhone); pill widths
    also subtract left/right insets for landscape notches.
24. **Scroll-aware header** — scrolled state now also shrinks the disc
    44→40px and cell 48→44px (before: padding only), target stays ≥44px.
25. **Short-landscape mode** — `max-height:500px`: slimmer pills, notch and
    dots retire, main padding tightens.
26. **Anchor scroll offset** — `scroll-margin-top`/`scroll-padding-top`
    84px + safe-area, so in-page anchors land below the fixed header pill.
27. **Contrast & forced colors** — `prefers-contrast: more` lifts nav text
    and dots to full strength; `forced-colors: active` keeps discs, rings,
    active state, and progress legible in Windows HC mode.
28. **Reduced motion** — instant set swap and no drag paint (kept), plus
    progress bar, back-to-top, skip link, and tooltips stop animating;
    back-to-top scrolls instantly.

### Loading, offline, performance
29. **Navigation progress** — indeterminate top bar + `aria-busy` on
    `<main>` for internal link clicks; cleared on `pageshow` (bfcache-safe).
    Before: silent full-page loads.
30. **Offline / back-online banner** — `online`/`offline` events, polite
    live region, link to `/offline`, dismissible, auto "Back online"
    confirmation. Before: no signal at all.
31. **Intent prefetch** — hover/focus/touch prefetches internal routes once
    per href; skipped entirely on Save-Data or 2G connections.
32. **Scroll restoration + back-to-top + Cmd-K recents** — position saved
    per URL and restored on back/forward/reload only (fresh navs start at
    top); back-to-top disc appears after 640px, clear of pill + safe area,
    returns focus to main; Cmd-K remembers the last 6 opened results,
    offers them on an empty query with a clear button, highlights matched
    text, and its empty state offers clear-filters + News/Map/Raise
    instead of a dead end.

## 3. Files changed

- `src/components/shell/SpringPill.tsx` — cell/disc contract, drag physics,
  keyboard, focus retention, haptics, live-region manners, badge naming.
- `src/components/shell/NavEnhancements.tsx` — **new**: progress, offline,
  shortcuts + help sheet, prefetch, scroll restoration, active sync,
  back-to-top.
- `src/components/shell/FloatingHeader.tsx` / `FloatingFooter.tsx` —
  popstate/hashchange active re-sync.
- `src/components/shell/controls.tsx`, `src/components/LocaleSwitcher.tsx`,
  `src/components/I18nMenu.tsx`, `src/components/AccountMenu.tsx` — disc
  span + `data-label` on pill triggers.
- `src/components/GlobalSearch.tsx` — combobox, recents, trap/restore,
  empty state, highlighting, `/` opener.
- `src/components/Breadcrumbs.tsx` — scrollable trail, no hidden crumbs.
- `src/layouts/Layout.astro` — skip link, `viewport-fit=cover`, per-scheme
  `theme-color`, `main tabindex=-1`, `data-nav-sync`, NavEnhancements mount.
- `src/styles/global.css` — pill geometry, tooltips, dots/edges hit areas,
  nav-enhancement styles, contrast/forced-colors/landscape/print rules.
- `src/ui/dock.tsx`, `src/ui/icon-button.tsx` — equal cells; 44px target.
- `docs/NAV_REFINEMENTS_25.md` — this file.

## 4. Verification & caveats

- Spacing verified by CSS/DOM math (table above): cell = inner ÷ 5 at
  320/360/390/430/tablet/desktop for both pills.
- **Not screenshot-verified**: this lane has no browser; per the visual
  rebuild skill the result is unverified until the coordinator captures
  desktop + phone screenshots of the integrated build.
- `astro check`: **0 errors** (229 files). `astro build` rendered all
  pages (32.7s) and the new markup/CSS is present in `dist/index.html`
  (disc spans, skip link, `viewport-fit=cover`, `.pill-set` equal cells),
  but the final chunk step hit `ENOENT dist/chunks/AboutScreen_*.mjs` —
  a parallel lane was building into the same `dist/` concurrently.
  Coordinator should re-run one clean build after integrating lanes.
