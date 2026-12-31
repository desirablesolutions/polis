/**
 * Screen registry — lazy loaders for every single-file screen in this folder.
 *
 * The catch-all router (src/pages/[...path].astro) resolves a registry
 * route's `screen` name through this glob; main.boot() validates that every
 * routed screen exists here. This module exists because Astro hoists
 * getStaticPaths() out of page frontmatter, so the glob cannot live there.
 *
 * Adding a screen = drop `FooScreen.astro` in this folder + add one literal
 * to src/routes/registry.ts. No edit needed here — the glob picks it up.
 */
export const screenModules = import.meta.glob('./*.astro') as Record<
  string,
  () => Promise<{ default: any }>
>;

export const screenNames = Object.keys(screenModules).map((key) =>
  key.replace(/^\.\//, '').replace(/\.astro$/, ''),
);

export async function loadScreen(name: string): Promise<any> {
  const load = screenModules[`./${name}.astro`] ?? screenModules['./ErrorScreen.astro'];
  return (await load()).default;
}

/**
 * Living-Cost Observatory screens (v0.6.0, Lane 2 UI). The glob above picks
 * these files up automatically; this list is the explicit registry contract
 * for the routes lane. Screen keys = file basenames, exactly:
 *   LivingCostScreen              → /living-cost
 *   LivingCostMethodologyScreen   → /living-cost/methodology
 *   LivingCostEquationsScreen     → /living-cost/equations
 *   LivingCostCompareScreen       → /living-cost/compare
 *   LivingCostDetectorScreen      → /living-cost/detector
 *   LivingCostDataScreen          → /living-cost/data
 */
export const livingCostScreens = [
  'LivingCostScreen',
  'LivingCostMethodologyScreen',
  'LivingCostEquationsScreen',
  'LivingCostCompareScreen',
  'LivingCostDetectorScreen',
  'LivingCostDataScreen',
] as const;

/**
 * Enemies of the People screens (v0.7.0, Lane 2 UI). The glob above picks
 * these files up automatically; this list is the explicit registry contract
 * for the routes lane. Screen keys = file basenames, exactly:
 *   EnemiesScreen             → /enemies
 *   EnemyCaseScreen           → /enemies/case/:slug   (slug via registry param)
 *   EnemiesGraphScreen        → /enemies/graph
 *   EnemiesInfluenceScreen    → /enemies/influence
 *   EnemiesMethodologyScreen  → /enemies/methodology
 *   EnemiesSubmitScreen       → /enemies/submit-evidence
 *   EnemiesTheoryScreen       → /enemies/theory
 */
export const enemiesScreens = [
  'EnemiesScreen',
  'EnemyCaseScreen',
  'EnemiesGraphScreen',
  'EnemiesInfluenceScreen',
  'EnemiesMethodologyScreen',
  'EnemiesSubmitScreen',
  'EnemiesTheoryScreen',
] as const;

/** Hand-Up screens (v0.8.0): HandUp/Intake/Academy/Phaneron/Tracker/Alias. */
export const handUpScreens = ['HandUpScreen','HandUpIntakeScreen','HandUpAcademyScreen','HandUpPhaneronScreen','HandUpTrackerScreen','HandUpAliasScreen'] as const;
