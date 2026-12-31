import { useEffect, useState } from 'react';
import {
  BookOpen, Globe2, GraduationCap, Home, Landmark, Map as MapIcon, Network,
  Newspaper, PenLine, UserPlus, Users, Wallet, HeartHandshake } from 'lucide-react';
import { ThemeToggle } from './controls';
import { PillAction, SpringPill, routeActive, type PillState } from './SpringPill';
import { GlobalSearch, type GlobalSearchItem } from '../GlobalSearch';
import { LocaleSwitcher, type LocaleData } from '../LocaleSwitcher';
import { AccountMenu } from '../AccountMenu';
import { I18nMenu } from '../I18nMenu';
import { useI18n } from '../../i18n';

/**
 * Floating header spring pill (v0.7.0) — fixed on scroll, infinite states.
 * Exactly FIVE icon actions per set at every width (Arepo 2026-12-30),
 * each in a circular highlight container; touch-drag springs between sets:
 *   0 core nav        Agora · Nation · Map · Directory · People
 *   1 locales + press locale switcher · language · News · Enemies · Infrastructure
 *   2 create + raise  Raise · Education · Playbook · Ledger · Join/create profile
 * Hrefs are the real routes; Additions/Living Cost live in the footer pill.
 * One bump (wheel / swipe / edge tap / [ ]) springs to the next set.
 * Anchors never swap out: theme FIRST (leftmost, as established), POLIS
 * wordmark, then the set, then Cmd-K search and the account menu.
 * Opens on the set containing the current route.
 */
// Enemies of the People (v0.7.0): Lincoln icon, glob-loaded with Landmark
// fallback (same contract as Layout/FloatingFooter).
const lincolnMods = import.meta.glob('../enemies/LincolnIcon.tsx', {
  eager: true,
}) as Record<string, any>;
const lincolnMod: any = Object.values(lincolnMods)[0] ?? {};
const LincolnIcon: any =
  lincolnMod.LincolnIcon ?? lincolnMod.default ?? lincolnMod.Lincoln ?? Landmark;

export function FloatingHeader({
  pathname, searchItems, localeData,
}: {
  pathname: string;
  searchItems: GlobalSearchItem[];
  localeData?: LocaleData;
}) {
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [search, setSearch] = useState('');
  useEffect(() => {
    const syncSearch = () => setSearch(window.location.search);
    syncSearch();
    window.addEventListener('popstate', syncSearch);
    window.addEventListener('hashchange', syncSearch);
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrolled(window.scrollY > 28));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('popstate', syncSearch);
      window.removeEventListener('hashchange', syncSearch);
      cancelAnimationFrame(raf);
    };
  }, []);

  const act = (href: string) => routeActive(pathname, href, search);
  const ic = { size: 18, strokeWidth: 1.75, 'aria-hidden': true } as const;

  const states: PillState[] = [
    {
      id: 'core',
      label: t('pill.coreNav'),
      content: (
        <>
          <PillAction href="/" label={t('nav.agora')} active={act('/')}><Home {...ic} /></PillAction>
          <PillAction href="/nation" label={t('nav.nation')} active={act('/nation')}><Globe2 {...ic} /></PillAction>
          <PillAction href="/map" label={t('nav.map')} active={act('/map')}><MapIcon {...ic} /></PillAction>
          <PillAction href="/directory" label={t('nav.directory')} active={act('/directory')}><BookOpen {...ic} /></PillAction>
          <PillAction href="/people" label={t('nav.people')} active={act('/people')}><Users {...ic} /></PillAction>
        </>
      ),
    },
    {
      id: 'locales',
      label: t('pill.localesMap'),
      content: (
        <>
          {localeData
            ? <LocaleSwitcher data={localeData} variant="compact" />
            : <PillAction href="/nation" label={t('common.changeLocale')} active={act('/nation')}><MapIcon {...ic} /></PillAction>}
          <I18nMenu />
          <PillAction href="/news" label={t('nav.news')} active={act('/news')}><Newspaper {...ic} /></PillAction>
          <PillAction href="/enemies" label={t('nav.enemies')} active={act('/enemies')}><LincolnIcon {...ic} /></PillAction>
          <PillAction href="/infrastructure" label={t('nav.infrastructure')} active={act('/infrastructure')}><Network {...ic} /></PillAction>
        </>
      ),
    },
    {
      id: 'create',
      label: t('pill.createRaise'),
      content: (
        <>
          <PillAction href="/raise" label={t('nav.raise')} active={act('/raise')}><PenLine {...ic} /></PillAction>
          <PillAction href="/education" label={t('nav.education')} active={act('/education')}><GraduationCap {...ic} /></PillAction>
          <PillAction href="/handup" label={t('nav.handup')} active={act('/handup')}><HeartHandshake {...ic} /></PillAction>
          <PillAction href="/ledger" label={t('nav.ledger')} active={act('/ledger')}><Wallet {...ic} /></PillAction>
          <PillAction href="/welcome" label={t('nav.welcome')} active={act('/welcome')}><UserPlus {...ic} /></PillAction>
        </>
      ),
    },
  ];

  const initial =
    act('/handup') || act('/raise') || act('/education') || act('/playbook') || act('/ledger') || act('/welcome') ? 2
    : act('/news') || act('/enemies') || act('/infrastructure') || act('/structure') || act('/events') || pathname.startsWith('/state') || pathname.startsWith('/county') || pathname.startsWith('/city') ? 1
    : 0;

  return (
    <SpringPill
      id="polis-header-pill"
      as="header"
      className={`polis-header-pill${scrolled ? ' scrolled' : ''}`}
      label={t('pill.headerLabel')}
      states={states}
      initialState={initial}
      leading={
        <>
          <ThemeToggle variant="icon" />
          <a className="header-wordmark" href="/" aria-label={t('brand.home')}>POLIS</a>
        </>
      }
      trailing={
        <>
          <GlobalSearch items={searchItems} variant="header" />
          <AccountMenu />
        </>
      }
    />
  );
}
