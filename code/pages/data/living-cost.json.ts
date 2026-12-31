import type { APIRoute } from 'astro';
import { HOUSEHOLDS, LIVING_COST_LOCALES, LIVING_COST_SOURCES, SECTORS } from '../../data/living-cost';

/** Prerendered JSON export of the seeded living-cost dataset (v0.6.0).
 * Generated from the same data module the UI reads, so it cannot drift. */
export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      version: '0.6.0',
      note: 'Sector baskets monthly USD, minimal basket; flourishing = minimal x1.25. See /living-cost/methodology.',
      sources: LIVING_COST_SOURCES,
      sectors: SECTORS,
      households: HOUSEHOLDS,
      locales: LIVING_COST_LOCALES,
    }),
    { headers: { 'content-type': 'application/json' } },
  );
