import { useEffect, useState } from 'react';
import {
  Bell, CircleUserRound, Eye, FileText, Home, Landmark, ListTree,
  Network, Newspaper, PenLine, Scale, Info, Sparkles, Trophy, Wallet, HeartHandshake } from 'lucide-react';
import { PillAction, SpringPill, routeActive, type PillState } from './SpringPill';
import { useI18n } from '../../i18n';
import { loadProfile } from '../../services/local-store';

/**
 * Floating footer spring pill (v0.7.0) — replaces the old mobile dock on
 * every viewport; fixed above the safe area, infinite states:
 * Exactly FIVE icon actions per set at every width (Arepo 2026-12-30),
 * each in a circular highlight container; touch-drag springs between sets.
 *   0 feed actions              Agora · Watching · Deadlines · Wins · Raise
 *   1 news/ledger/infrastructure News · Ledger · Enemies · Infrastructure · Living Cost
 *   2 profile/settings/sitemap  Additions · Profile · Settings · Sitemap · Sources
 * Set 1 hrefs are the real routes (/news /ledger /enemies /infrastructure
 * /living-cost /additions) — labels and destinations match, active state is exact
 * (routeActive: path itself or a child path, never a prefix lookalike).
 * Active highlight tracks the actual route (including /raise-class routes
 * via the header, and feed ?tab= here) with ONE shared treatment — no
 * privileged icons. Opens on the set containing the current route.
 * Mounted once in Layout (the legacy `.polis-dock` was removed).
 */
// Enemies of the People (v0.7.0): Lincoln icon from the parallel components
// lane, glob-loaded so the pill builds before it lands and uses it the
// moment it does (named `LincolnIcon`, default, or `Lincoln`; size/
// strokeWidth props like lucide). Fallback until then: Landmark.
const lincolnMods = import.meta.glob('../enemies/LincolnIcon.tsx', {
  eager: true,
}) as Record<string, any>;
const lincolnMod: any = Object.values(lincolnMods)[0] ?? {};
const LincolnIcon: any =
  lincolnMod.LincolnIcon ?? lincolnMod.default ?? lincolnMod.Lincoln ?? Landmark;

export function FloatingFooter({ pathname }: { pathname: string }) {
  const { t } = useI18n();
  const [search, setSearch] = useState('');
  const [hasProfile, setHasProfile] = useState(false);
  useEffect(() => {
    // Deep-link active state stays honest across back/forward + hash jumps.
    const sync = () => setSearch(window.location.search);
    sync();
    setHasProfile(!!loadProfile());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const act = (href: string) => routeActive(pathname, href, search);
  const ic = { size: 19, strokeWidth: 1.75, 'aria-hidden': true } as const;
  const profileHref = hasProfile ? '/welcome' : '/welcome';

  const states: PillState[] = [
    {
      id: 'feed',
      label: t('pill.feedActions'),
      content: (
        <>
          <PillAction href="/" label={t('nav.agora')} active={act('/')}><Home {...ic} /></PillAction>
          <PillAction href="/?tab=watching" label={t('nav.watching')} active={act('/?tab=watching')}><Eye {...ic} /></PillAction>
          <PillAction href="/?tab=deadlines" label={t('nav.deadlines')} active={act('/?tab=deadlines') || act('/events')} badge="3"><Bell {...ic} /></PillAction>
          <PillAction href="/?tab=wins" label={t('nav.wins')} active={act('/?tab=wins')}><Trophy {...ic} /></PillAction>
          <PillAction href="/raise" label={t('nav.raise')} active={act('/raise')}><PenLine {...ic} /></PillAction>
        </>
      ),
    },
    {
      id: 'ledger',
      label: t('pill.newsLedger'),
      content: (
        <>
          <PillAction href="/news" label={t('nav.news')} active={act('/news')}><Newspaper {...ic} /></PillAction>
          <PillAction href="/ledger" label={t('nav.ledger')} active={act('/ledger')}><Wallet {...ic} /></PillAction>
          <PillAction href="/enemies" label={t('nav.enemies')} active={act('/enemies')}><LincolnIcon {...ic} /></PillAction>
          <PillAction href="/infrastructure" label={t('nav.infrastructure')} active={act('/infrastructure')}><Network {...ic} /></PillAction>
          <PillAction href="/living-cost" label={t('nav.livingCost')} active={act('/living-cost')}><Scale {...ic} /></PillAction>
        </>
      ),
    },
    {
      id: 'profile',
      label: t('pill.profileSettings'),
      content: (
        <>
          <PillAction href="/additions" label={t('nav.additions')} active={act('/additions')}><Sparkles {...ic} /></PillAction>
          <PillAction href={profileHref} label={t('nav.profile')} active={act('/welcome') || act('/about')}><CircleUserRound {...ic} /></PillAction>
          <PillAction href="/meta" label={t('nav.meta')} active={act('/meta')}><Info {...ic} /></PillAction>
          <PillAction href="/sitemap" label={t('nav.sitemap')} active={act('/sitemap')}><ListTree {...ic} /></PillAction>
          <PillAction href="/handup" label={t('nav.handup')} active={act('/handup')}><HeartHandshake {...ic} /></PillAction>
        </>
      ),
    },
  ];

  const initial =
    act('/meta') || act('/handup') || act('/additions') || act('/sitemap') || act('/sources') || act('/welcome') || act('/about') ? 2
    : act('/news') || act('/ledger') || act('/enemies') || act('/infrastructure') || act('/living-cost') ? 1
    : 0;

  return (
    <SpringPill
      id="polis-footer-pill"
      as="nav"
      className="polis-footer-pill"
      label={t('pill.footerLabel')}
      states={states}
      initialState={initial}
    />
  );
}
