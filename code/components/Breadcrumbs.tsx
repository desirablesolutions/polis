import { ChevronRight } from 'lucide-react';
import { cn } from '../services/utils';

/**
 * POLIS breadcrumbs — Nation › State › County › City, or any generic trail.
 *
 *   <Breadcrumbs locale={{ state:'GA', stateName:'Georgia',
 *     county:'gwinnett-ga', countyName:'Gwinnett County',
 *     city:'duluth-ga', cityName:'Duluth' }} />
 *   <Breadcrumbs trail={[{label:'Nation',href:'/nation'},{label:'Map'}]} />
 *
 * Structured-data friendly: emits schema.org BreadcrumbList JSON-LD plus
 * microdata-free semantic <nav><ol>. On narrow screens the trail scrolls
 * horizontally (edge-faded) instead of hiding middle crumbs — every crumb
 * stays reachable by touch and keyboard, with 44px-tall targets.
 * Server-renderable (no hooks) — safe to use in .astro without client:*.
 */

export interface Crumb {
  label: string;
  href?: string;
}

export interface BreadcrumbLocale {
  state?: string;
  stateName?: string;
  county?: string;
  countyName?: string;
  city?: string;
  cityName?: string;
}

/** Build the canonical Nation › State › County › City trail for a locale. */
export function localeTrail(locale: BreadcrumbLocale): Crumb[] {
  const trail: Crumb[] = [{ label: 'Nation', href: '/nation' }];
  if (!locale.state) return trail;
  const st = locale.state.toLowerCase();
  trail.push({ label: locale.stateName || locale.state.toUpperCase(), href: `/state/${st}` });
  if (locale.county) {
    trail.push({
      label: locale.countyName || locale.county,
      href: `/county/${st}/${locale.county}`,
    });
  }
  if (locale.city) {
    trail.push({ label: locale.cityName || locale.city, href: `/city/${st}/${locale.city}` });
  }
  return trail;
}

export default function Breadcrumbs({
  trail,
  locale,
  className,
  ariaLabel = 'Breadcrumb',
  jsonLd = true,
}: {
  trail?: Crumb[];
  locale?: BreadcrumbLocale;
  className?: string;
  ariaLabel?: string;
  /** Emit schema.org BreadcrumbList JSON-LD (default true). */
  jsonLd?: boolean;
}) {
  const crumbs = trail?.length ? trail : locale ? localeTrail(locale) : [{ label: 'Nation', href: '/nation' }];
  const last = crumbs.length - 1;

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: c.href } : {}),
    })),
  };

  return (
    <nav aria-label={ariaLabel} className={cn('min-w-0', className)}>
      {jsonLd && (
        <script
          type="application/ld+json"
          // Labels/hrefs come from POLIS seed data, not user input; still
          // escape '<' so a label can never break out of the script tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
          }}
        />
      )}
      <ol className="polis-breadcrumbs flex min-w-0 items-center gap-x-1 overflow-x-auto text-[12.5px] leading-[1.45]">
        {crumbs.map((crumb, i) => {
          const isLast = i === last;
          return (
            <li key={`${crumb.label}-${i}`} className="flex min-w-0 shrink-0 items-center gap-1">
              {i > 0 && (
                <ChevronRight
                  size={13}
                  strokeWidth={2}
                  aria-hidden
                  className="shrink-0 text-[color:var(--polis-faint)]"
                />
              )}
              {isLast || !crumb.href ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className="inline-flex min-h-[44px] max-w-[62vw] items-center truncate px-1 font-bold sm:max-w-none"
                  title={crumb.label}
                >
                  {crumb.label}
                </span>
              ) : (
                <a
                  href={crumb.href}
                  className="inline-flex min-h-[44px] max-w-[46vw] items-center truncate px-1 font-semibold text-polis-muted transition hover:text-polis-rose motion-reduce:transition-none sm:max-w-none"
                  title={crumb.label}
                >
                  {crumb.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
