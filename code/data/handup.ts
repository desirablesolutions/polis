/**
 * POLIS v0.8.0 — "Hand-Up": data lane for neighbors experiencing homelessness.
 *
 * FRAME (strict, see docs/HANDUP_ETHICS.md)
 * - Hand-ups, not handouts: a formal, consent-first route from tonight's need
 *   to a case packet officials must answer. Dignity language throughout:
 *   "neighbors experiencing homelessness", never labels that reduce a person
 *   to their housing status.
 * - Alias by default. No exact locations, no public profiles, no photos.
 *   Consent is per-field and revocable; nothing is shared because a form
 *   was filled in — each field travels only where its consent says.
 * - Housing First: housing is not earned by sobriety, treatment, work, or
 *   paperwork. Supports wrap around housing; they never gate it.
 * - Gamification rewards TRAINING and FOLLOW-THROUGH by helpers and by the
 *   system keeping its promises. It NEVER rewards extracting data from a
 *   neighbor, and a neighbor's points/progress are never a condition of help.
 * - Stats honesty: every figure carries year + source + scope. PIT counts
 *   are one January night and undercount doubled-up/couch-surfing neighbors;
 *   where a primary source could not be verified, the stat says so.
 * - Research cutoff: 2026-12-30. Latest national release is HUD's 2025 AHAR
 *   Part 1 (Jan 2025 count, published May 2026). A preliminary Jan 2026
 *   national figure (~698,425) was reported in Nov 2026 without published
 *   breakdowns, so it is noted, not seeded as a headline stat.
 * - Resource contacts: only phone numbers verified in research are seeded.
 *   Anything unverified is name + finder route (211 / Georgia DCA), never a
 *   guessed number. Call before referring; programs and beds change.
 */

export type HandupScope = 'national' | 'georgia' | 'gwinnett' | 'gwinnett-coc';

export interface HandupStat {
  id: string;
  label: string;
  /** Display value, e.g. "745,652" or "$1,012,300". */
  value: string;
  /** Numeric value where one exists, for charts. */
  numeric?: number;
  year: number;
  source: string;
  sourceUrl: string;
  scope: HandupScope;
  /** Plain-language caveat shown next to the number, always. */
  note: string;
}

const AHAR_2025 =
  'HUD, 2025 Annual Homelessness Assessment Report (AHAR) Part 1: Point-in-Time Estimates (Jan 2025 count, released May 2026)';
const AHAR_2025_URL =
  'https://nlihc.org/resource/hud-2025-annual-homelessness-assessment-report-finds-first-reduction-overall-homelessness';
const AHAR_2024 =
  'HUD, 2024 AHAR Part 1 / HUD Exchange CoC Populations & Subpopulations (Jan 2024 count)';
const AHAR_2024_URL =
  'https://files.hudexchange.info/reports/published/CoC_PopSub_NatlTerrDC_2024.pdf';
const GA_DCA_PIT =
  'Georgia Department of Community Affairs, PIT Reports, Data, and Resources (Balance of State CoC)';
const GA_DCA_PIT_URL =
  'https://dca.georgia.gov/affordable-housing/homelessness-assistance/point-time-homeless-count/pit-reports-data-and-resources';

export const HANDUP_STATS: HandupStat[] = [
  // ---- National (one January night, PIT) ----
  {
    id: 'us-total-2025',
    label: 'People experiencing homelessness on one night (U.S.)',
    value: '745,652',
    numeric: 745652,
    year: 2025,
    source: AHAR_2025,
    sourceUrl: AHAR_2025_URL,
    scope: 'national',
    note: 'Down 3.3% from the 2024 record of 771,480 — first decrease since 2016. One January night; excludes neighbors doubled up with family/friends, so the true number without a home of their own is higher.',
  },
  {
    id: 'us-unsheltered-2025',
    label: 'Sleeping unsheltered — street, vehicle, encampment (U.S.)',
    value: '266,320',
    numeric: 266320,
    year: 2025,
    source: AHAR_2025,
    sourceUrl: AHAR_2025_URL,
    scope: 'national',
    note: 'About 36% of everyone counted. The other 479,332 were in emergency shelter, transitional housing, or safe havens that night.',
  },
  {
    id: 'us-families-2025',
    label: 'People in families with children (U.S.)',
    value: '230,366',
    numeric: 230366,
    year: 2025,
    source: AHAR_2025,
    sourceUrl: AHAR_2025_URL,
    scope: 'national',
    note: 'Down 11.2% from 259,473 in 2024 — the drop that drove the national decrease. Individuals not in families (515,286) hit a record high the same night.',
  },
  {
    id: 'us-chronic-2025',
    label: 'Individuals with chronic patterns of homelessness (U.S.)',
    value: '155,750',
    numeric: 155750,
    year: 2025,
    source: AHAR_2025,
    sourceUrl: AHAR_2025_URL,
    scope: 'national',
    note: 'Highest on record: a disability plus a year or more homeless, or 4+ episodes in 3 years totaling 12+ months. About 6 in 10 were unsheltered. This is the group permanent supportive housing is built for.',
  },
  {
    id: 'us-veterans-2025',
    label: 'Veterans experiencing homelessness (U.S.)',
    value: '32,495',
    numeric: 32495,
    year: 2025,
    source: AHAR_2025,
    sourceUrl: AHAR_2025_URL,
    scope: 'national',
    note: 'Lowest on record, down ~56% since 2009 — proof that targeted housing investment (HUD-VASH vouchers + VA services) works when funded.',
  },
  {
    id: 'us-youth-2025',
    label: 'Unaccompanied youth under 25 (U.S.)',
    value: '35,159',
    numeric: 35159,
    year: 2025,
    source: AHAR_2025,
    sourceUrl: AHAR_2025_URL,
    scope: 'national',
    note: 'Young people on their own, not with a parent/guardian. School-district counts (which include doubled-up youth) are far larger.',
  },
  {
    id: 'us-total-2024',
    label: 'People experiencing homelessness on one night (U.S., prior year)',
    value: '771,480',
    numeric: 771480,
    year: 2024,
    source: AHAR_2024,
    sourceUrl: AHAR_2024_URL,
    scope: 'national',
    note: 'The record high: 497,256 sheltered / 274,224 unsheltered, up 18.1% in one year, driven largely by families (+39% to 259,473 people) as rents and evictions rose and pandemic aid ended.',
  },
  // ---- Causes / structure ----
  {
    id: 'cause-affordability',
    label: 'Former leaseholders who lost housing for economic reasons (CA statewide study)',
    value: '58%',
    numeric: 58,
    year: 2023,
    source:
      'UCSF Benioff Homelessness and Housing Initiative, California Statewide Study of Homelessness (3,000+ surveys, 2021–22), via National Alliance to End Homelessness',
    sourceUrl:
      'https://endhomelessness.org/blog/california-statewide-study-of-homelessness-may-have-nationwide-implications/',
    scope: 'national',
    note: 'Most pointed to high rent. 89% said affordability was the barrier to getting back into housing; 96% said a housing voucher would help. Homelessness is primarily a housing-cost crisis, not a character crisis.',
  },
  {
    id: 'cause-shortage',
    label: 'Rental homes short for extremely low-income households (U.S.)',
    value: '~7.3 million',
    numeric: 7300000,
    year: 2024,
    source: 'National Low Income Housing Coalition, The Gap (shortage of homes affordable & available at ≤30% AMI)',
    sourceUrl: 'https://commonladder.org/learn/evidence/structural-root-causes/',
    scope: 'national',
    note: 'About 37 affordable, available homes per 100 extremely low-income renter households. No service system can house people into supply that does not exist.',
  },
  {
    id: 'cause-dv',
    label: 'Women experiencing homelessness who cite domestic violence as a major contributor',
    value: '~25%',
    numeric: 25,
    year: 2017,
    source: 'Peer-reviewed literature review on Housing First for DV survivors (Jasinski et al.; Wilder Research), Housing & Society',
    sourceUrl: 'https://www.tandfonline.com/doi/full/10.1080/08882746.2017.1323305',
    scope: 'national',
    note: 'Older studies, consistently replicated in direction: fleeing violence is a leading pathway into homelessness for women, and abusers often sabotage credit, income, and housing to trap survivors.',
  },
  // ---- Georgia ----
  {
    id: 'ga-total-2025',
    label: 'People experiencing homelessness on one night (Georgia)',
    value: '12,284',
    numeric: 12284,
    year: 2025,
    source: 'HUD Point-in-Time counts by state (Jan 2025), via Georgia DCA PIT resources',
    sourceUrl: GA_DCA_PIT_URL,
    scope: 'georgia',
    note: 'Essentially flat vs 12,290 in Jan 2024 (5,617 sheltered / 6,673 unsheltered). More than half of Georgians counted were unsheltered — a shelter-capacity gap, not a lack of need.',
  },
  {
    id: 'ga-bos-2025',
    label: 'Georgia Balance of State CoC (GA-501) — includes Gwinnett',
    value: '6,643',
    numeric: 6643,
    year: 2025,
    source: GA_DCA_PIT,
    sourceUrl: GA_DCA_PIT_URL,
    scope: 'georgia',
    note: 'The largest CoC in Georgia by count, covering most counties outside metro Atlanta CoCs. Its 4,407 unsheltered figure was counted in 2024 and carried forward into 2025 (unsheltered counts are biennial), so treat the split as approximate.',
  },
  {
    id: 'ga-atlanta-2025',
    label: 'City of Atlanta CoC (GA-500), for comparison',
    value: '2,894',
    numeric: 2894,
    year: 2025,
    source: GA_DCA_PIT,
    sourceUrl: GA_DCA_PIT_URL,
    scope: 'georgia',
    note: 'Gwinnett is NOT in the Atlanta CoC and has no CoC of its own — it sits in the Balance of State, with HomeFirst Gwinnett running local coordinated entry.',
  },
  // ---- Gwinnett ----
  {
    id: 'gwinnett-pit-2024',
    label: 'Gwinnett County point-in-time count (one night)',
    value: '356',
    numeric: 356,
    year: 2024,
    source: 'Georgia 2024 PIT data as reported in secondary local analysis; county led the Jan 22, 2024 count',
    sourceUrl: 'https://accessnorthga.com/news/gwinnett-county-to-lead-homeless-population-count-initiative',
    scope: 'gwinnett',
    note: 'HONEST GAP: we could not verify a published primary county PIT report for 2024/2025. 356 is the figure cited from state PIT data in local reporting — a floor, not a census. Suburban homelessness hides in cars, motels, woods, and doubled-up couches that a one-night count misses.',
  },
  {
    id: 'gwinnett-pit-2019',
    label: 'Gwinnett point-in-time count (one night, prior published)',
    value: '930',
    numeric: 930,
    year: 2019,
    source: 'Gwinnett County 2022 CAPER (HUD Consolidated Annual Performance & Evaluation Report)',
    sourceUrl:
      'https://www.gwinnettcounty.com/static/departments/financialservices/hud_grants/2022/gwinnett-county-2022-caper.pdf',
    scope: 'gwinnett',
    note: '812 sheltered / 118 unsheltered. The swing between 930 (2019) and ~356 (2024) says more about count methodology and shelter inventory than about need disappearing.',
  },
  {
    id: 'gwinnett-served',
    label: 'People served by HomeFirst Gwinnett since 2018',
    value: '14,000+',
    numeric: 14000,
    year: 2023,
    source: 'Gwinnett County 2023 Human Services Needs Assessment (HomeFirst 2023 budget request)',
    sourceUrl: 'https://www.gwinnettcounty.com/documents/d/gwinnett-county/hhs-hma-final-ecosystem-map-pdf',
    scope: 'gwinnett',
    note: 'Direct services + referrals to shelter, rapid re-housing, transitional and permanent supportive housing. In 2021 alone: 4,968 people got emergency shelter services and 1,649 got eviction prevention. Flow through the system dwarfs the one-night count.',
  },
  {
    id: 'gwinnett-estimate-2021',
    label: 'Estimated people experiencing homelessness in Gwinnett (county chair, 2021)',
    value: '8,000–10,000',
    year: 2021,
    source: 'Chairwoman Nicole Love Hendrickson, quoted at The Resting Spot opening, United Way of Greater Atlanta',
    sourceUrl:
      'https://unitedwayatlanta.org/from-dream-to-reality-long-awaited-shelter-for-women-and-children-opens-in-gwinnett-county/',
    scope: 'gwinnett',
    note: 'An annual-flow estimate, not a one-night count — which is exactly why it is 20x the PIT figure. Both can be true: hundreds on a given night, thousands across a year.',
  },
  {
    id: 'gwinnett-laa-contract-2026',
    label: 'County contract with Latin American Association (Norcross Assessment Center / coordinated entry), 2026',
    value: '$1,012,300',
    numeric: 1012300,
    year: 2026,
    source: 'Gwinnett County Board of Commissioners work session, Jan 20, 2026 (contract Jan 1–Dec 31, 2026)',
    sourceUrl:
      'https://gwinnettcounty.opengeorgia.org/meetings/2026-01-20-gwinnett-county-board-of-commissioners-work-session-2026-01-20-6d3d25ba-de8b-4b4c-b951-c1a90e6436cd?t=871',
    scope: 'gwinnett',
    note: 'This is the "~$1.01M" figure: ONE contract for the county front door, ≈0.04% of the $2.58B combined 2026 county budget. It is NOT total homelessness spending — see ESG and housing-fund stats below. Precision matters when we ask officials for more.',
  },
  {
    id: 'gwinnett-budget-2026',
    label: 'Gwinnett County combined budget, 2026 (operating + capital)',
    value: '$2.58 billion',
    numeric: 2580000000,
    year: 2026,
    source: 'Gwinnett County 2026 Budget in Brief (adopted Jan 6, 2026)',
    sourceUrl: 'https://www.gwinnettcounty.com/documents/d/gwinnett-county/budget-in-brief-2026',
    scope: 'gwinnett',
    note: '$2.15B operating + $431M capital. Health & Welfare is ~1.0% of the operating budget. The coordinated-entry contract above is roughly 4 cents per $100 of county spending.',
  },
  {
    id: 'gwinnett-esg-2026',
    label: 'Federal Emergency Solutions Grant (ESG) for homelessness services, FFY2026 plan',
    value: '$511,174',
    numeric: 511174,
    year: 2026,
    source: 'Gwinnett County FFY2026 Annual Action Plan (draft)',
    sourceUrl: 'https://www.gwinnettcounty.com/documents/d/gwinnett-county/gwinnett-county-action-plan-draft-ffy-2026-pdf',
    scope: 'gwinnett',
    note: 'Federal pass-through, not county general funds. In 2025 the county expended $236,806 in ESG assisting 1,311 people. A Homelessness Task Force was established June 2, 2026 — a live venue for case packets.',
  },
  {
    id: 'gwinnett-ahdf',
    label: 'Affordable Housing Development Fund deployed (ARPA + HOME)',
    value: '$21 million',
    numeric: 21000000,
    year: 2025,
    source: 'Atlanta Regional Commission, Regional Housing Successes',
    sourceUrl: 'https://atlantaregional.org/what-we-do/housing/successes/',
    scope: 'gwinnett',
    note: '$19M American Rescue Plan + $2M HOME; funded e.g. Ivy Ridge (256 units ≤60% AMI) and an extended-stay hotel conversion. One-time federal money — the open question for officials is what replaces it.',
  },
];

/* ------------------------------------------------------------------ */
/* Needs sectors                                                       */
/* ------------------------------------------------------------------ */

export interface HandupSector {
  id: string;
  label: string;
  /** Icon name (lucide-style), matching living-cost.ts convention. */
  icon: string;
  /** What the neighbor is actually asking for, in their terms. */
  plainNeed: string;
  /**
   * What the SYSTEM must have ready before it may call this sector served.
   * These are requirements on us, never preconditions on the neighbor.
   */
  baseRequirements: string[];
  /** First concrete step a helper can take today. */
  firstStep: string;
}

export const HANDUP_SECTORS: HandupSector[] = [
  {
    id: 'shelter-tonight',
    label: 'A safe place tonight',
    icon: 'moon',
    plainNeed: 'Somewhere safe to sleep tonight — bed, motel voucher, warming/cooling station, safe parking.',
    baseRequirements: [
      'Same-night option that does not require ID, sobriety, or a referral first',
      'Options for single adults, families together, couples, and people with pets — not only women-with-children',
      'Safe-parking and motel-voucher fallback when beds are full, with the wait stated honestly',
      'Transport to the bed, not just an address',
    ],
    firstStep: 'Call HomeFirst Gwinnett coordinated entry (770-847-6765) or 211 and ask what is open tonight, then confirm before sending anyone.',
  },
  {
    id: 'housing-placement',
    label: 'A home of my own',
    icon: 'home',
    plainNeed: 'Permanent housing: rapid re-housing, permanent supportive housing, voucher, or an affordable unit.',
    baseRequirements: [
      'Housing First: no sobriety/treatment/work preconditions, ever',
      'Coordinated-entry assessment offered, with consent, and a named navigator',
      'Landlord recruitment + deposit/first-month help so a voucher is usable, not theoretical',
      'A realistic timeline in writing — no silent waitlists',
    ],
    firstStep: 'With consent, start the coordinated-entry assessment and record the neighbor’s housing preferences (area, household, accessibility) in the case packet.',
  },
  {
    id: 'food',
    label: 'Food & water',
    icon: 'shopping-basket',
    plainNeed: 'Meals today, groceries, SNAP, water, a place to store and cook food.',
    baseRequirements: [
      'Same-day meal/pantry options mapped by coarse area, with hours verified monthly',
      'SNAP application help that does not require a fixed address',
      'Options that respect dietary, cultural, and medical needs',
    ],
    firstStep: 'Dial 211 for the nearest open pantry today; offer to help start a SNAP application via Georgia Gateway.',
  },
  {
    id: 'health',
    label: 'Health care',
    icon: 'heart-pulse',
    plainNeed: 'A doctor, prescriptions, dental care, wound care, glasses, a medical respite bed.',
    baseRequirements: [
      'Care that does not require insurance or ID up front (FQHC / sliding-scale)',
      'Prescription continuity: refills, storage, refrigeration where needed',
      'Medical respite so nobody is discharged from a hospital to the street',
      'Dental care treated as health care, not a luxury',
    ],
    firstStep: 'Connect to a federally qualified health center or Gwinnett OneStop health services; ask what they need to be seen this week.',
  },
  {
    id: 'behavioral-health',
    label: 'Mental health & recovery',
    icon: 'sprout',
    plainNeed: 'Counseling, crisis support, substance-use treatment on request, harm-reduction supplies.',
    baseRequirements: [
      'Voluntary, on-request services — treatment is offered, never a condition of housing or shelter',
      'Crisis routes that do not default to police (988, Georgia Crisis & Access Line)',
      'Harm reduction without moralizing: naloxone, safe supplies, wound care',
    ],
    firstStep: 'Ask what kind of support they want, if any. Offer 988 (call/text) and View Point Health / Georgia Crisis & Access Line 1-800-715-4225.',
  },
  {
    id: 'safety',
    label: 'Safety from violence',
    icon: 'shield',
    plainNeed: 'Safety from a partner, family member, trafficker, or anyone exploiting them; confidential shelter.',
    baseRequirements: [
      'Confidential location handling: never record or display where a survivor is staying',
      'Safety planning by trained advocates, not well-meaning improvisation',
      'No requirement to report to police to receive shelter or housing help',
      'Quick-exit and alias protections in every digital surface',
    ],
    firstStep: 'Offer the National DV Hotline 1-800-799-7233 (text START to 88788) and PADV’s 24-hour crisis line 404-873-1766. Let them choose.',
  },
  {
    id: 'income-benefits',
    label: 'Income & benefits',
    icon: 'wallet',
    plainNeed: 'SSI/SSDI, SNAP, TANF, unemployment, VA benefits, tax credits, a bank account, cash assistance.',
    baseRequirements: [
      'Benefits screening with consent, and help with the paperwork mountain',
      'A mailing-address solution so benefit letters actually arrive',
      'No benefit conditioned on program compliance beyond the program’s own rules',
    ],
    firstStep: 'Screen for unclaimed benefits together; veterans go straight to the VA homeless line 1-877-424-3838.',
  },
  {
    id: 'work',
    label: 'Work & livelihood',
    icon: 'briefcase',
    plainNeed: 'A job, gig work, training, tools, work clothes, a way to get paid without a bank account.',
    baseRequirements: [
      'Work offered as opportunity, never as rent for dignity or shelter',
      'ID, transport, childcare, and shift realities solved alongside the job lead',
      'Fair pay and safe conditions; no exploitative “work for a bed” arrangements',
    ],
    firstStep: 'Ask about skills and the work they want — then match, don’t assign. Record barriers (transport, schedule) as system problems to solve.',
  },
  {
    id: 'documents',
    label: 'ID & documents',
    icon: 'id-card',
    plainNeed: 'State ID, birth certificate, Social Security card, DD-214, school/medical records, a phone and email.',
    baseRequirements: [
      'Fee waivers / vouchers for ID replacement; nobody should pay to prove they exist',
      'Secure document storage (physical + consented digital copies) so one theft is not a reset to zero',
      'Phone, charging, and internet access treated as basic infrastructure',
    ],
    firstStep: 'List exactly which documents are missing and start with the one that unlocks the most others (usually birth certificate → state ID).',
  },
  {
    id: 'transport',
    label: 'Getting around',
    icon: 'bus',
    plainNeed: 'Bus fare, rides to appointments, car repair/insurance help, a bicycle.',
    baseRequirements: [
      'Fare/ride help tied to real appointments, not rationed by suspicion',
      'Appointment scheduling that accounts for bus reality in a car county',
      'Vehicle-dwelling neighbors treated as housed-in-a-car, with safe parking — not as a nuisance to tow',
    ],
    firstStep: 'Map the next three appointments and solve the ride for each before booking anything else.',
  },
  {
    id: 'family',
    label: 'Children & family',
    icon: 'baby',
    plainNeed: 'Keeping the family together, school stability, childcare, diapers/formula, reunification support.',
    baseRequirements: [
      'Families sheltered together — no splitting by age or gender of children',
      'McKinney-Vento school rights: immediate enrollment + transport to school of origin',
      'Childcare that matches real work/shelter hours',
    ],
    firstStep: 'Ask about school enrollment and connect to the district McKinney-Vento liaison; Family Promise of Gwinnett (678-376-8950) serves families with children.',
  },
  {
    id: 'legal',
    label: 'Legal help',
    icon: 'scale',
    plainNeed: 'Eviction defense, record expungement, protective orders, benefits appeals, immigration-safe advice.',
    baseRequirements: [
      'Free legal aid routes named plainly, with intake that does not require an address',
      'No legal advice from untrained helpers — warm referral only',
      'Immigration status never recorded in Hand-Up; advice routes are status-safe',
    ],
    firstStep: 'Identify the deadline (court date, appeal window) first, then warm-refer to legal aid the same day.',
  },
  {
    id: 'belonging',
    label: 'Belonging & voice',
    icon: 'users',
    plainNeed: 'Community, faith or cultural connection if wanted, a say in decisions, being treated as a neighbor.',
    baseRequirements: [
      'People with lived experience paid and seated where decisions are made',
      'Faith/cultural connection offered, never required or proselytized as a condition',
      'A grievance route that actually answers, in writing, on a deadline',
    ],
    firstStep: 'Invite — don’t enroll. Ask what community they miss and what they would change about this system; record it in the packet with consent.',
  },
];

/* ------------------------------------------------------------------ */
/* Resources (verified contacts only)                                  */
/* ------------------------------------------------------------------ */

export interface HandupResource {
  id: string;
  name: string;
  scope: HandupScope;
  /** Only seeded when verified in research. Absent = use the finder route. */
  phone?: string;
  url: string;
  description: string;
  tags: string[];
  /** How/when this contact was verified; shown so helpers can re-check. */
  verified: string;
}

export const HANDUP_RESOURCES: HandupResource[] = [
  {
    id: 'call-211',
    name: '211 (United Way) — dial 2-1-1',
    scope: 'national',
    phone: '211',
    url: 'https://www.211.org',
    description:
      'Free, confidential, 24/7 front door for local help: shelter tonight, food, rent/utility assistance, childcare, health care. In metro Atlanta, United Way 211 covers Gwinnett. Start here when you do not know where to start.',
    tags: ['shelter-tonight', 'food', 'income-benefits', 'finder'],
    verified: 'National 211 system; Gwinnett coverage confirmed via Family Promise of Gwinnett resources page, 2026-12-30.',
  },
  {
    id: 'call-988',
    name: '988 Suicide & Crisis Lifeline — call or text 988',
    scope: 'national',
    phone: '988',
    url: 'https://988lifeline.org',
    description:
      '24/7 crisis support by call, text, or chat. Veterans press 1. A crisis route that does not default to police. If someone is in immediate danger, call 911.',
    tags: ['behavioral-health', 'crisis', 'veterans'],
    verified: 'Federal 988 system; veterans option confirmed via VA National Call Center page, 2026-12-30.',
  },
  {
    id: 'dv-hotline',
    name: 'National Domestic Violence Hotline',
    scope: 'national',
    phone: '1-800-799-7233',
    url: 'https://www.thehotline.org',
    description:
      '24/7 confidential support for anyone experiencing domestic violence. Text START to 88788. Safety planning and shelter referrals; you do not have to report to police to get help.',
    tags: ['safety', 'crisis', 'shelter-tonight'],
    verified: 'Number given in task brief and confirmed in Gwinnett resource listings, 2026-12-30.',
  },
  {
    id: 'va-homeless-line',
    name: 'VA National Call Center for Homeless Veterans (1-877-4AID-VET)',
    scope: 'national',
    phone: '1-877-424-3838',
    url: 'https://www.va.gov/homeless/NationalCallCenter.asp',
    description:
      '24/7, free and confidential. Trained counselors connect veterans who are homeless or at risk — and family/friends helping them — to VA housing, health care, and benefits. You do not need to be enrolled in VA care to call.',
    tags: ['veterans', 'housing-placement', 'income-benefits'],
    verified: 'VA.gov National Call Center page, 2026-12-30.',
  },
  {
    id: 'ga-dca-coordinated-entry',
    name: 'Georgia DCA — “I Am Homeless and Need Help” (Balance of State CoC)',
    scope: 'georgia',
    url: 'https://dca.georgia.gov/affordable-housing/homelessness-assistance/georgia-balance-state-continuum-care/i-am-homeless-and',
    description:
      'State finder for coordinated entry by county, including Gwinnett’s access point, plus the statewide DV line 1-800-334-2836 (1-800-33-HAVEN). Use this to verify the current access point for any Georgia county.',
    tags: ['finder', 'housing-placement', 'safety'],
    verified: 'Georgia DCA page listing HomeFirst Gwinnett as Gwinnett access point, 2026-12-30.',
  },
  {
    id: 'ga-crisis-access-line',
    name: 'Georgia Crisis & Access Line (via View Point Health)',
    scope: 'georgia',
    phone: '1-800-715-4225',
    url: 'https://www.viewpointhealth.org',
    description:
      '24/7 statewide line for mental-health and substance-use crises and service access. View Point Health is the community behavioral-health provider serving Gwinnett.',
    tags: ['behavioral-health', 'crisis'],
    verified: 'Number listed in Gwinnett family-safety resource listings, 2026-12-30.',
  },
  {
    id: 'homefirst-gwinnett',
    name: 'HomeFirst Gwinnett — Norcross Assessment Center (coordinated entry)',
    scope: 'gwinnett',
    phone: '770-847-6765',
    url: 'https://homefirstgwinnett.org/',
    description:
      'Gwinnett’s front door: housing assessment and referrals to diversion, emergency shelter (including The Resting Spot for women and families with children), rapid re-housing, rental/utility assistance. Run with the Latin American Association at 5320 Jimmy Carter Blvd, Norcross. Call first — hours and bed availability change.',
    tags: ['shelter-tonight', 'housing-placement', 'coordinated-entry'],
    verified: 'Georgia DCA coordinated-entry listing + Gwinnett County Public Library guide + United Way, 2026-12-30.',
  },
  {
    id: 'gwinnett-onestop',
    name: 'Gwinnett OneStop 4 Help',
    scope: 'gwinnett',
    phone: '770-822-8850',
    url: 'https://www.gwinnettcounty.com',
    description:
      'County emergency assistance: hunger, health, and housing help, warming stations in cold weather, and referrals. Shelters in Gwinnett are limited — OneStop is a referral hub, so call before sending anyone across the county.',
    tags: ['shelter-tonight', 'food', 'health', 'finder'],
    verified: 'Family Promise of Gwinnett + City of Lawrenceville resource pages, 2026-12-30.',
  },
  {
    id: 'gwinnett-cares',
    name: 'Gwinnett Cares / Coalition Helpline',
    scope: 'gwinnett',
    phone: '770-995-3339',
    url: 'https://www.gwinnettcounty.com',
    description:
      'Countywide information and referral: homelessness prevention, emergency shelter referrals, food, medication help, childcare, employment, legal referrals, counseling, senior services.',
    tags: ['finder', 'income-benefits', 'food'],
    verified: 'Family Promise of Gwinnett resources + GCPS community resources, 2026-12-30.',
  },
  {
    id: 'padv',
    name: 'Partnership Against Domestic Violence (PADV)',
    scope: 'gwinnett',
    phone: '404-873-1766',
    url: 'https://padv.org/what-we-do/',
    description:
      '24-hour crisis line; confidential emergency shelter in Gwinnett and Fulton counties, safety planning, legal advocacy, supportive housing, counseling in English and Spanish. Shelter locations are confidential — never record or share where a survivor stays.',
    tags: ['safety', 'shelter-tonight', 'legal'],
    verified: 'PADV “What We Do” page + Gwinnett courts family-violence page, 2026-12-30.',
  },
  {
    id: 'family-promise-gwinnett',
    name: 'Family Promise of Gwinnett County',
    scope: 'gwinnett',
    phone: '678-376-8950',
    url: 'https://familypromisegwinnett.org/resources/',
    description:
      'Short-term shelter and stabilization for families with children (Promise Haven, Lawrenceville): case management focused on employment, budgeting, saving, parenting, and securing stable housing. Structured program — not a walk-in emergency shelter; call to ask about openings.',
    tags: ['family', 'shelter-tonight', 'housing-placement'],
    verified: 'Family Promise resources page + Gwinnett school/family resource listings, 2026-12-30.',
  },
  {
    id: 'rainbow-village',
    name: 'Rainbow Village (Duluth)',
    scope: 'gwinnett',
    phone: '770-497-1888',
    url: 'https://rainbowvillage.org/programs/',
    description:
      'Transitional housing community in Duluth for families with children experiencing or imminently facing homelessness: apartments, family coaching, education, early-childhood and youth programs, mental-health services. Waitlists are common — confirm availability before referring.',
    tags: ['family', 'housing-placement'],
    verified: 'Multiple Gwinnett resource listings (GCPS, SVDP 2026 packet), 2026-12-30.',
  },
  {
    id: 'home-of-hope',
    name: 'Home of Hope at Gwinnett Children’s Shelter',
    scope: 'gwinnett',
    phone: '678-546-8770',
    url: 'https://familypromisegwinnett.org/resources/',
    description:
      'Residential support for mothers with children working toward stability: housing support, case management, life-skills development. Eligibility limits apply (including ages of children) — call to confirm fit before referring.',
    tags: ['family', 'shelter-tonight'],
    verified: 'Family Promise of Gwinnett resources + StandUp for Kids Gwinnett guide, 2026-12-30.',
  },
  {
    id: 'salvation-army-gwinnett',
    name: 'The Salvation Army of Gwinnett County (Lawrenceville)',
    scope: 'gwinnett',
    url: 'https://www.211.org',
    description:
      'Food pantry, limited financial assistance, and temporary-housing help by appointment. HONEST GAP: no phone number verified in this research pass — reach them via 211 or Gwinnett Cares (770-995-3339) rather than a guessed number.',
    tags: ['food', 'income-benefits', 'finder'],
    verified: 'Services confirmed in GCPS community resources; phone deliberately not seeded (unverified), 2026-12-30.',
  },
];

/* ------------------------------------------------------------------ */
/* Gamified training — rewards helpers for learning & follow-through,  */
/* NEVER for extracting data from a neighbor. See HANDUP_ETHICS.md.    */
/* ------------------------------------------------------------------ */

export interface HandupTrainingChoice {
  text: string;
  feedback: string;
  /** Points for the HELPER's training record. Never tied to a neighbor. */
  points: number;
}

export interface HandupTrainingModule {
  id: string;
  title: string;
  audience: 'helper' | 'neighbor' | 'official' | 'all';
  lessons: string[];
  scenario: {
    prompt: string;
    choices: HandupTrainingChoice[];
  };
  badge: string;
}

export const HANDUP_TRAINING: HandupTrainingModule[] = [
  {
    id: 'dignity-first-contact',
    title: 'First contact: dignity before data',
    audience: 'helper',
    lessons: [
      'Introduce yourself, say what Hand-Up is and is not, and ask permission to talk. “No” ends the conversation warmly.',
      'Use the name or alias they offer. Never ask for a legal name, ID, or story as the price of help.',
      'Ask “What would help most right now?” before any form. Tonight’s need outranks intake completeness.',
      'Language: “neighbor experiencing homelessness”, never “the homeless”, “vagrant”, “transient”, or “addict”.',
    ],
    scenario: {
      prompt:
        'You meet a neighbor sleeping in their car. You have a tablet with the intake form open. What do you do first?',
      choices: [
        {
          text: 'Start the form: legal name, date of birth, last address, how long homeless.',
          feedback:
            'That extracts data before trust or consent, and none of it gets them a safe place tonight. Intake serves the neighbor, not the database.',
          points: 0,
        },
        {
          text: 'Introduce yourself, ask if it’s okay to talk, and ask what would help most tonight.',
          feedback:
            'Right. Consent first, tonight’s need first. The form can wait; the person cannot.',
          points: 10,
        },
        {
          text: 'Take a photo for the case packet so officials see it is real.',
          feedback:
            'Never. No photos without explicit, revocable consent — and a packet never needs a face to be believed. Aggregate counts and consented words carry the case.',
          points: 0,
        },
      ],
    },
    badge: 'Dignity First',
  },
  {
    id: 'consent-per-field',
    title: 'Consent is per-field, not per-form',
    audience: 'all',
    lessons: [
      'Every field has its own consent: what is collected, who sees it, for what, and until when.',
      'Alias is the default identity. Exact location is never collected; coarse area only, and only if useful.',
      'Consent can be withdrawn field-by-field, and withdrawal deletes or seals that field — no penalty, no lost help.',
      'A signature on one thing (e.g. shelter referral) never implies consent to another (e.g. a public story).',
    ],
    scenario: {
      prompt:
        'A neighbor consents to a shelter referral but not to sharing their story with officials. The packet template has a “story” section. You…',
      choices: [
        {
          text: 'Include a summary anyway — officials respond to stories, and it helps everyone.',
          feedback:
            'That breaks consent and trust, and it teaches every neighbor watching that “no” is decorative. The packet goes without the story.',
          points: 0,
        },
        {
          text: 'Send the referral; leave the story out and note “story withheld by neighbor’s choice”.',
          feedback:
            'Exactly right. The withheld note itself signals to officials that consent here is real.',
          points: 10,
        },
        {
          text: 'Ask again more persuasively, explaining the funding stakes.',
          feedback:
            'Re-asking after a clear no is pressure, especially from someone holding resources. Accept the answer the first time.',
          points: 2,
        },
      ],
    },
    badge: 'Consent Keeper',
  },
  {
    id: 'housing-first',
    title: 'Housing First, always',
    audience: 'all',
    lessons: [
      'Housing is the platform, not the prize: no sobriety, treatment, work, or paperwork preconditions.',
      'Evidence: Housing First raises housing retention and cuts ER/jail cycling; veteran homelessness fell ~56% since 2009 under targeted housing investment.',
      'Supports are offered persistently and refused freely. Refusal never costs the home.',
      '“Housing ready” gatekeeping is the old model. If a step requires proving worthiness, redesign the step.',
    ],
    scenario: {
      prompt:
        'A neighbor with a substance-use disorder is offered a permanent supportive housing unit. A volunteer says they should complete treatment first “to be ready”. You…',
      choices: [
        {
          text: 'Agree — a unit is scarce and should go to someone who will succeed.',
          feedback:
            'Scarcity is real, but “readiness” screening is how the highest-need neighbors stay outside longest. Housing First prioritizes by need and vulnerability, with supports attached.',
          points: 0,
        },
        {
          text: 'House them now, offer treatment and harm-reduction supports alongside, no conditions.',
          feedback:
            'Housing First in one sentence. Stability first makes every other goal more reachable.',
          points: 10,
        },
        {
          text: 'Offer transitional housing with mandatory programming as a compromise.',
          feedback:
            'Better than the street, but mandatory programming as a gate is the model the evidence moved away from. Offer it as a choice, not a toll booth.',
          points: 4,
        },
      ],
    },
    badge: 'Housing First',
  },
  {
    id: 'safety-and-survivors',
    title: 'Safety, survivors, and what never to record',
    audience: 'helper',
    lessons: [
      'Never record or display where a survivor is staying, their exact location, or identifying details.',
      'Offer routes, don’t impose them: DV hotline 1-800-799-7233, PADV 404-873-1766, 988, 211.',
      'No police report is required for shelter or housing help. Safety planning belongs to trained advocates.',
      'Digital safety: alias accounts, quick-exit, no location metadata, no public profiles.',
    ],
    scenario: {
      prompt:
        'A neighbor quietly says they left a violent partner last night and begs you not to write down where they are staying. The form has a “current location” field. You…',
      choices: [
        {
          text: 'Fill it in but mark it private — the system needs it for outreach.',
          feedback:
            '“Private” fields leak, get subpoenaed, and get seen by more eyes than promised. If it must never be known, it must never be recorded.',
          points: 0,
        },
        {
          text: 'Leave location blank, use their alias, and offer PADV/hotline routes for them to choose.',
          feedback:
            'Right. Coarse area only if they offer it; safety routes offered, not imposed.',
          points: 10,
        },
        {
          text: 'Call police on their behalf so there is a record.',
          feedback:
            'Well-meant, but it overrides their judgment about their own danger and can escalate it. Offer, explain options, follow their lead — unless someone is in immediate danger right now.',
          points: 2,
        },
      ],
    },
    badge: 'Safe Hands',
  },
  {
    id: 'case-packet-craft',
    title: 'Building a case packet officials must answer',
    audience: 'helper',
    lessons: [
      'A packet = consented needs by sector + aggregate context (stats with year/source) + a specific ask + a reply deadline.',
      'Route to the level that can act: county chair/commissioner for county systems, GA-04 for federal housing funds, state for Balance of State CoC.',
      'Numbers carry their caveats (one-night PIT vs annual flow) — precision is credibility.',
      'Follow-through is the game: log the send, the reply, and the silence. Silence past deadline escalates, politely and publicly in aggregate.',
    ],
    scenario: {
      prompt:
        'Your packet asks Gwinnett to fund more family shelter beds. Which evidence line is strongest?',
      choices: [
        {
          text: '“Homelessness is out of control and everyone can see it.”',
          feedback:
            'Feeling without figures is easy to nod at and file away. Officials budget against numbers.',
          points: 1,
        },
        {
          text: '“HomeFirst served 14,000+ people since 2018; the one-night PIT count (~356 in 2024) is a floor. The 2026 coordinated-entry contract is $1,012,300 — ≈0.04% of the $2.58B county budget.”',
          feedback:
            'Sourced, dated, scoped, and honest about what each number is. That is a packet that survives a budget hearing.',
          points: 10,
        },
        {
          text: 'A neighbor’s full name, photo, and story, shared without asking because it is compelling.',
          feedback:
            'Compelling and forbidden. Consent is not a formatting choice.',
          points: 0,
        },
      ],
    },
    badge: 'Packet Crafter',
  },
  {
    id: 'follow-through',
    title: 'Follow-through: the system keeps its promises',
    audience: 'all',
    lessons: [
      'Every promise gets an owner and a date: “I will call HomeFirst with you Tuesday at 10” beats “someone will help”.',
      'Points reward completed follow-through — calls made, rides solved, replies logged — never data extracted.',
      'If the system fails (full shelter, dead number, missed deadline), record the failure in aggregate. System failures are data; neighbors are not.',
      'Close the loop with the neighbor first, then with the board. They hear outcomes before the public does.',
    ],
    scenario: {
      prompt:
        'You promised to check shelter availability and call back by 6pm. At 5:45 the shelter says it is full. You…',
      choices: [
        {
          text: 'Wait until tomorrow — no good news to report yet.',
          feedback:
            'Silence reads as abandonment, and tonight still needs a plan. Bad news on time beats good news late.',
          points: 0,
        },
        {
          text: 'Call by 6 with the truth, the backup options you already checked (211, OneStop warming station, motel voucher ask), and the next step you own.',
          feedback:
            'Follow-through is keeping the appointment even when the answer is hard — with alternatives already in hand.',
          points: 10,
        },
        {
          text: 'Text “sorry, full” and log the quest complete.',
          feedback:
            'A text may be right if that is their chosen channel — but the quest completes when the neighbor has a next step, not when you sent a message.',
          points: 3,
        },
      ],
    },
    badge: 'Promise Keeper',
  },
];

/* ------------------------------------------------------------------ */
/* Quests — follow-through by helpers/system. Never neighbor data.     */
/* ------------------------------------------------------------------ */

export interface HandupQuest {
  id: string;
  title: string;
  description: string;
  points: number;
  cadence: 'once' | 'weekly' | 'monthly' | 'per-case';
  /** What counts as done — always a kept promise or a learned skill. */
  completion: string;
}

export const HANDUP_QUESTS: HandupQuest[] = [
  {
    id: 'quest-training-core',
    title: 'Complete the six core training modules',
    description: 'Dignity, consent, Housing First, safety, packets, follow-through.',
    points: 60,
    cadence: 'once',
    completion: 'All six scenarios answered; badges earned. No neighbor data involved.',
  },
  {
    id: 'quest-verify-resources',
    title: 'Verify five resource listings',
    description: 'Call five seeded resources; confirm phone, hours, eligibility, and tonight’s process. Correct the board.',
    points: 25,
    cadence: 'monthly',
    completion: 'Five listings re-verified with date + initials; dead numbers flagged, never guessed.',
  },
  {
    id: 'quest-warm-handoff',
    title: 'Complete a warm handoff',
    description: 'With consent, stay on the line / in the room until the neighbor is connected to coordinated entry, 211, or the chosen service.',
    points: 20,
    cadence: 'per-case',
    completion: 'Connection confirmed by the neighbor, not just attempted by the helper.',
  },
  {
    id: 'quest-packet-sent',
    title: 'Send a consented case packet',
    description: 'Packet with per-field consent, sourced stats, a specific ask, and a reply deadline, routed to the right official.',
    points: 30,
    cadence: 'per-case',
    completion: 'Send logged with date, recipient, and deadline. Points are for the craft, not the neighbor’s story.',
  },
  {
    id: 'quest-reply-logged',
    title: 'Log the reply — or the silence',
    description: 'Record the official’s answer, or escalate politely when the deadline passes. Aggregate response times go on the Phaneron board.',
    points: 15,
    cadence: 'per-case',
    completion: 'Reply/silence logged and the neighbor informed first.',
  },
  {
    id: 'quest-ride-solved',
    title: 'Solve the ride',
    description: 'Every appointment in a neighbor’s next 7 days has a confirmed way to get there and back.',
    points: 15,
    cadence: 'weekly',
    completion: 'Rides confirmed with the neighbor; no appointment left to “figure out transport”.',
  },
  {
    id: 'quest-documents-unlocked',
    title: 'Unlock one document',
    description: 'Help replace one ID/document (birth certificate, state ID, SS card, DD-214) with fees covered.',
    points: 20,
    cadence: 'per-case',
    completion: 'Document in the neighbor’s hands, with consented secure copy stored if they want one.',
  },
  {
    id: 'quest-board-tended',
    title: 'Tend the Phaneron board',
    description: 'Review aggregate needs/offers: merge duplicates, expire stale offers, suppress any cell under the k-anonymity floor.',
    points: 10,
    cadence: 'weekly',
    completion: 'Board reviewed; no cell below k=5 displayed; no identifying detail present.',
  },
];

/* ------------------------------------------------------------------ */
/* Officials — routing targets for case packets                        */
/* ------------------------------------------------------------------ */

export interface HandupOfficial {
  id: string;
  name: string;
  role: string;
  level: 'county' | 'federal' | 'state' | 'finder';
  /** Public route only. No private contact details, ever. */
  publicRoute: string;
  url: string;
  /** What this office can actually move. */
  askFor: string;
}

export const HANDUP_OFFICIALS: HandupOfficial[] = [
  {
    id: 'hendrickson',
    name: 'Nicole Love Hendrickson',
    role: 'Chairwoman, Gwinnett County Board of Commissioners',
    level: 'county',
    publicRoute: 'nicole.hendrickson@gwinnettcounty.com',
    url: 'https://www.gwinnettcounty.com',
    askFor:
      'County budget lines: coordinated entry, shelter capacity, the Homelessness Task Force (est. June 2, 2026), replacing one-time ARPA housing money.',
  },
  {
    id: 'carden',
    name: 'Kirkland Carden',
    role: 'Gwinnett County Commissioner',
    level: 'county',
    publicRoute: 'kirkland.carden@gwinnettcounty.com',
    url: 'https://www.gwinnettcounty.com',
    askFor:
      'District-level cases and county service gaps; co-signature pressure on budget asks routed to the Chair.',
  },
  {
    id: 'hank-johnson',
    name: 'Hank Johnson',
    role: 'U.S. Representative, Georgia’s 4th District (GA-04)',
    level: 'federal',
    publicRoute: 'Contact form via house.gov member page',
    url: 'https://hankjohnson.house.gov',
    askFor:
      'Federal housing funds: HUD CoC/ESG appropriations, Housing Choice Vouchers, HUD-VASH for veterans, McKinney-Vento protections.',
  },
  {
    id: 'congress-finder',
    name: 'Find your U.S. Representative & Senators',
    role: 'Generic congressional finder (any district)',
    level: 'finder',
    publicRoute: 'house.gov / senate.gov lookup by ZIP',
    url: 'https://www.house.gov/representatives/find-your-representative',
    askFor:
      'Neighbors outside GA-04, and Senate asks on HUD appropriations. Route by the neighbor’s chosen coarse area — never require an exact address to write a representative.',
  },
  {
    id: 'ga-dca-bos',
    name: 'Georgia DCA — Balance of State Continuum of Care',
    role: 'State CoC lead agency (GA-501, includes Gwinnett)',
    level: 'state',
    publicRoute: 'Coordinated-entry finder and CoC contacts via DCA',
    url: 'https://dca.georgia.gov/affordable-housing/homelessness-assistance/georgia-balance-state-continuum-care/i-am-homeless-and',
    askFor:
      'CoC policy, coordinated-entry standards, PIT methodology, and state homelessness funding decisions affecting Gwinnett.',
  },
];

/* ------------------------------------------------------------------ */
/* Phaneron community board — aggregate only, k-anonymity floor k=5.   */
/* Seed below is ILLUSTRATIVE structure, not real neighbors. Live      */
/* cells must be computed from consented intakes, coarse area only,    */
/* and any cell with count < 5 must be suppressed or merged upward.    */
/* ------------------------------------------------------------------ */

export interface PhaneronNeedCell {
  /** Coarse area only (city/zone). Never a street, camp, or exact place. */
  area: string;
  sectorId: string;
  /** Aggregate count of neighbors who consented to aggregate display. */
  count: number;
  window: string;
}

export interface PhaneronOffer {
  id: string;
  offer: string;
  area: string;
  sectorId: string;
  /** How the offer is claimed — always via a helper/coordinated entry. */
  claimRoute: string;
  expires: string;
}

export const PHANERON_K_ANONYMITY = 5;

export const PHANERON_SEED: {
  illustrative: true;
  note: string;
  needs: PhaneronNeedCell[];
  offers: PhaneronOffer[];
} = {
  illustrative: true,
  note:
    'ILLUSTRATIVE SEED — structure only, not real people. Live board cells are aggregates of consented intakes by coarse area and sector, displayed only when count ≥ 5 (k-anonymity); smaller cells are suppressed or merged into a larger area. No names, aliases, photos, exact locations, or public profiles ever appear here.',
  needs: [
    { area: 'Norcross / Jimmy Carter corridor', sectorId: 'shelter-tonight', count: 18, window: 'last 30 days' },
    { area: 'Norcross / Jimmy Carter corridor', sectorId: 'housing-placement', count: 24, window: 'last 30 days' },
    { area: 'Lawrenceville', sectorId: 'family', count: 11, window: 'last 30 days' },
    { area: 'Lawrenceville', sectorId: 'transport', count: 9, window: 'last 30 days' },
    { area: 'Duluth', sectorId: 'documents', count: 7, window: 'last 30 days' },
    { area: 'Duluth', sectorId: 'work', count: 12, window: 'last 30 days' },
    { area: 'Buford / Mall of Georgia area', sectorId: 'food', count: 15, window: 'last 30 days' },
    { area: 'Snellville / Loganville', sectorId: 'health', count: 6, window: 'last 30 days' },
    { area: 'Countywide (merged small cells)', sectorId: 'safety', count: 8, window: 'last 30 days' },
    { area: 'Countywide (merged small cells)', sectorId: 'legal', count: 5, window: 'last 30 days' },
  ],
  offers: [
    {
      id: 'offer-rides',
      offer: 'Volunteer rides to coordinated-entry and medical appointments (weekday mornings)',
      area: 'Norcross / Duluth',
      sectorId: 'transport',
      claimRoute: 'Via helper or HomeFirst Gwinnett 770-847-6765 — never direct contact info on the board',
      expires: 'rolling, re-verify monthly',
    },
    {
      id: 'offer-id-fees',
      offer: 'ID-replacement fee fund (state ID / birth certificate) — no repayment, no conditions',
      area: 'Countywide',
      sectorId: 'documents',
      claimRoute: 'Via helper; fund pays the agency directly',
      expires: 'while funds last, balance shown in aggregate',
    },
    {
      id: 'offer-meals',
      offer: 'Community meal + pantry box, no questions, no sign-in sheet with real names',
      area: 'Lawrenceville',
      sectorId: 'food',
      claimRoute: 'Walk-in at posted coarse location/hours; alias or no name at all',
      expires: 'weekly, re-verify monthly',
    },
    {
      id: 'offer-storage',
      offer: 'Secure document & belongings storage lockers',
      area: 'Norcross / Jimmy Carter corridor',
      sectorId: 'documents',
      claimRoute: 'Via coordinated entry; neighbor holds the only key/code',
      expires: 'rolling, re-verify monthly',
    },
    {
      id: 'offer-landlords',
      offer: 'Landlords willing to rent with vouchers / rapid re-housing (deposit help available)',
      area: 'Countywide',
      sectorId: 'housing-placement',
      claimRoute: 'Via housing navigator only — unit addresses never posted publicly',
      expires: 'rolling, re-verify monthly',
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Runway templates — 7 / 30 / 90 day plans. The neighbor sets the     */
/* goals; the system owns the tasks. Missing a step is a system        */
/* signal, never a neighbor failure, and never costs housing or help.  */
/* ------------------------------------------------------------------ */

export interface HandupRunwayStep {
  day: string;
  neighborGoal: string;
  systemTask: string;
  owner: 'neighbor' | 'helper' | 'navigator' | 'official';
}

export interface HandupRunway {
  id: 'runway-7' | 'runway-30' | 'runway-90';
  title: string;
  horizonDays: 7 | 30 | 90;
  purpose: string;
  steps: HandupRunwayStep[];
}

export const HANDUP_RUNWAYS: HandupRunway[] = [
  {
    id: 'runway-7',
    title: '7-day runway: safe tonight, connected this week',
    horizonDays: 7,
    purpose: 'Stabilize the immediate crisis and make every promise small, owned, and kept.',
    steps: [
      { day: 'Day 0', neighborGoal: 'Safe place tonight, food, safety route if needed', systemTask: 'Confirm tonight’s bed/voucher/warming option by phone before directing anyone; solve the ride', owner: 'helper' },
      { day: 'Day 1', neighborGoal: 'Be heard: what matters most, in their words', systemTask: 'Consent-first intake by sector; alias set; per-field consent recorded', owner: 'helper' },
      { day: 'Day 2', neighborGoal: 'Front door opened', systemTask: 'Warm handoff to HomeFirst coordinated entry (770-847-6765) or chosen service; assessment scheduled', owner: 'navigator' },
      { day: 'Day 3–4', neighborGoal: 'Basics secured: phone/charging, storage, mail route, medications', systemTask: 'Document list started; benefits screen; health appointment booked with ride', owner: 'helper' },
      { day: 'Day 5–7', neighborGoal: 'A plan they chose, in writing they keep', systemTask: 'Case packet drafted from consented fields; 30-day runway agreed; next check-in date set', owner: 'navigator' },
    ],
  },
  {
    id: 'runway-30',
    title: '30-day runway: documents, income, housing path',
    horizonDays: 30,
    purpose: 'Remove the paper and money barriers between the neighbor and a home.',
    steps: [
      { day: 'Week 2', neighborGoal: 'ID and documents replaced', systemTask: 'Fees covered; secure copies stored only with consent', owner: 'helper' },
      { day: 'Week 2–3', neighborGoal: 'Income/benefits flowing or formally pending', systemTask: 'SSI/SNAP/TANF/VA applications filed with deadlines tracked; appeals calendared', owner: 'navigator' },
      { day: 'Week 3', neighborGoal: 'Housing path named: RRH, PSH, voucher, or unit', systemTask: 'Coordinated-entry status confirmed in writing; realistic timeline shared honestly', owner: 'navigator' },
      { day: 'Week 3–4', neighborGoal: 'Health and family stability: care started, kids in school', systemTask: 'Appointments kept via solved transport; McKinney-Vento liaison engaged if children', owner: 'helper' },
      { day: 'Day 30', neighborGoal: 'Review: what worked, what the system owes next', systemTask: 'Case packet sent to routed official with reply deadline; aggregate needs updated on Phaneron board', owner: 'official' },
    ],
  },
  {
    id: 'runway-90',
    title: '90-day runway: housed, supported, heard',
    horizonDays: 90,
    purpose: 'Move into housing with supports wrapped around it — and make officials answer for the gaps found on the way.',
    steps: [
      { day: 'Day 31–45', neighborGoal: 'Unit identified and lease-ready', systemTask: 'Landlord engagement, deposit/first-month help, inspection and paperwork shepherded', owner: 'navigator' },
      { day: 'Day 46–60', neighborGoal: 'Moved in: keys, utilities, furniture basics, food stocked', systemTask: 'Move-in kit delivered; utility assistance filed; address updated only where neighbor consents', owner: 'helper' },
      { day: 'Day 61–75', neighborGoal: 'Supports at their chosen level: health, recovery, work, community', systemTask: 'Warm referrals completed; refusal of any support costs nothing', owner: 'navigator' },
      { day: 'Day 76–90', neighborGoal: 'Stability check and voice: what should this system change?', systemTask: 'Retention check-in; grievances answered in writing; consented aggregate outcomes published', owner: 'helper' },
      { day: 'Day 90', neighborGoal: 'Next horizon set by the neighbor — or graduation from Hand-Up', systemTask: 'Official replies (or silence) logged and escalated; packet cycle closes or renews with fresh consent', owner: 'official' },
    ],
  },
];

/** Dignity language guardrails for every Hand-Up surface. */
export const HANDUP_LANGUAGE = {
  use: [
    'neighbor experiencing homelessness',
    'person without a home of their own',
    'hand-up',
    'alias (the name they choose here)',
    'coarse area',
    'consented / withheld by choice',
  ],
  never: [
    'the homeless (as a noun for people)',
    'vagrant / transient / bum',
    'addict / junkie',
    'handout / charity case',
    'camp location / exact spot',
    'success story (without explicit, revocable consent)',
  ],
} as const;
