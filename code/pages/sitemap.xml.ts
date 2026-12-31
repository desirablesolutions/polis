import type { APIRoute } from 'astro';
import { CANONICAL_ORIGIN, publicEnv } from '../main/prelude';
import { expandRoutes } from '../routes/generate';

/**
 * Machine sitemap (v0.7.0): every concrete route the registry expands to —
 * including the v0.7.0 Enemies of the People pages and every seeded
 * /enemies/case/[slug] instance (registry-driven, no list kept here) —
 * static patterns plus every data-driven instance — minus the system
 * surfaces (/404, /error, /offline) that crawlers should not index.
 * Because it reads the same expansion as the catch-all router, it can
 * never list a URL that does not exist or miss one that does.
 * Origin comes from the request / configured site, so the same build is
 * correct on Vercel preview and production.
 */
const EXCLUDED_GROUPS = new Set(['system']);

export const GET: APIRoute = ({ site, url }) => {
  const envOrigin = publicEnv('PUBLIC_SITE_URL')?.replace(/\/$/, '');
  const requestOrigin = site?.origin || url.origin;
  const origin =
    envOrigin || (requestOrigin.includes('localhost') ? CANONICAL_ORIGIN : requestOrigin);
  const paths = expandRoutes()
    .filter((route) => !EXCLUDED_GROUPS.has(route.group))
    .map((route) => route.url);
  const unique = [...new Set(paths)];
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${unique.map((p) => `  <url><loc>${esc(origin + p)}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
