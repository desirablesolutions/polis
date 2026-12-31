/**
 * Living-Cost Observatory components (POLIS v0.6.0).
 * Integration lane: MiniCostGraph + LocaleCostCard are the locale-page modules —
 *   import { MiniCostGraph } from '../components/living-cost';
 *   <MiniCostGraph client:load path={Astro.url.pathname} />
 *   <MiniCostGraph client:load localeId="ga-gwinnett" />
 */
export { default as StatusChip } from './StatusChip';
export { default as IntegralGraph, LocaleOverlayGraph } from './IntegralGraph';
export { default as SectorTable } from './SectorTable';
export { default as SensitivityLab } from './SensitivityLab';
export { default as LocaleCostCard } from './LocaleCostCard';
export { default as MiniCostGraph } from './MiniCostGraph';
export { default as LivingCostNav } from './LivingCostNav';
export { default as LivingCostExplorer } from './LivingCostExplorer';
export { default as CompareExplorer } from './CompareExplorer';
export { default as DetectorExplorer } from './DetectorExplorer';
export { default as MethodologyTables } from './MethodologyTables';
export { default as DataTables } from './DataTables';
export { default as FeedbackDiagram } from './FeedbackDiagram';
export {
  TONE_META, allLocales, defaultHouseholdKey, defaultLocale, fmt$, fmtSigned$,
  householdMetas, integralGapDollars, legalFlags, resolveLocale, sectorMetas,
  sectorRows, sourceMetas, statusInfo, toneOf,
  type HouseholdKey, type LocaleCost, type SectorKey, type StatusInfo, type Tone,
} from './shared';
