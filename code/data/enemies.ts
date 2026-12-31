/**
 * POLIS v0.7.0 — "Enemies of the People": data lane.
 *
 * FRAME (strict, see docs/ENEMIES.md)
 * - Surgical curing of the body politic, in grace and kindness. This is a
 *   public-record ledger for accountability and repair, NOT antagonistic
 *   pursuit of any person.
 * - No doxxing: no home addresses, no private contact details, ever.
 * - No threats, no violence, no calls for either. Remedies named here are
 *   lawful process only (elections, courts, impeachment, regulation,
 *   correction, restitution, exoneration).
 * - Right of reply and correction: every case carries `reply`; a subject's
 *   response, and any exoneration, acquittal, reversal, or dismissal, must
 *   be recorded with the same prominence as the claim it answers.
 * - Charges are not findings. Every claim labels its exact procedural
 *   status. Appearance in the Epstein files is not a crime; only the exact
 *   documented nature of an association is recorded.
 * - Motives and inner states (hatred, intent to harm a group, etc.) are
 *   never asserted as fact. Only documented actions and statements.
 * - Research cutoff: 2026-12-30. Late-2026 statuses that rest on secondary
 *   reporting rather than a primary docket are labeled uncertain in `status`.
 */

export type EvidenceTier =
  | 'conviction'
  | 'court-filing'
  | 'official-record'
  | 'reputable-reporting'
  | 'allegation-unverified';

export type DramaRole =
  | 'antagonist'
  | 'protagonist'
  | 'deuteragonist'
  | 'tritagonist'
  | 'chorus'
  | 'messenger'
  | 'foil';

export interface EnemyClaim {
  id: string;
  text: string;
  tier: EvidenceTier;
  /** Exact procedural label: charge vs finding vs settlement vs allegation. */
  status: string;
  sourceUrl: string;
  sourceName: string;
  /** ISO date of the event or of the cited source, whichever the text states. */
  date: string;
}

export interface EnemyCase {
  slug: string;
  name: string;
  kind: 'official' | 'tech' | 'entity';
  tier: 'primary' | 'lesser';
  role: DramaRole;
  summary: string;
  claims: EnemyClaim[];
  timeline: { date: string; event: string; sourceUrl: string }[];
  reply: { status: string; note: string };
  graph: {
    /** -100..100 influence over the body politic (reach of decisions). */
    power: number;
    /** -100 harm .. 100 benefit, evidence-based, documented actions only. */
    benefit: number;
    /** 0..100 — how much of the placement rests on unresolved matters. */
    uncertainty: number;
  };
  influenceByMunicipality?: {
    place: string;
    /** 0..100 how directly decisions reach residents there. */
    reach: number;
    /** 0..100 how dependent residents/services are on the actor. */
    dependence: number;
    note: string;
  }[];
}

export const ENEMIES_SOURCES: {
  id: string;
  name: string;
  url: string;
  date: string;
  note: string;
}[] = [
  { id: 'loc-impeachment-trump', name: 'Library of Congress — Donald J. Trump, Federal Impeachment research guide', url: 'https://guides.loc.gov/federal-impeachment/donald-trump', date: '2026-12-30', note: 'Official record of both impeachments, articles, and Senate outcomes.' },
  { id: 'constitution-annotated', name: 'Constitution Annotated (Congress.gov) — President Donald Trump and Impeachable Offenses', url: "https://constitution.congress.gov/browse/essay/artII-S4-4-9/ALDE_00000035/['Trump',%20'acquitted']#ALDF_00000584", date: '2026-12-30', note: 'Articles, House adoption 2019-12-18, acquittals.' },
  { id: 'senate-impeachment', name: 'U.S. Senate — About Impeachment', url: 'https://www.senate.gov/about/powers-procedures/impeachment.htm', date: '2026-12-30', note: 'House majority, Senate two-thirds, Chief Justice presides for a president, disqualification practice.' },
  { id: 'crs-impeachment', name: 'Congressional Research Service R46013 — Impeachment and the Constitution (2019-11-20)', url: 'https://www.congress.gov/crs_external_products/R/PDF/R46013/R46013.3.pdf', date: '2019-11-20', note: 'Constitutional mechanics and thresholds.' },
  { id: 'jan6-report', name: 'Final Report, Select Committee to Investigate the January 6th Attack (executive summary)', url: 'https://en.wikisource.org/wiki/Final_Report_of_the_Select_Committee_to_Investigate_the_January_6th_Attack_on_the_United_States_Capitol/Executive_Summary:_Overview', date: '2022-12-22', note: 'Committee finding, labeled as such; not a court finding.' },
  { id: 'raffensperger-ap', name: 'Associated Press via WVLT — Trump, on tape, presses Ga. official to "find" him votes', url: 'https://www.wvlt.tv/2021/01/03/last-days-in-georgia-runoffs-that-will-decide-senate-control/', date: '2021-01-03', note: 'Recorded 2021-01-02 call; Georgia counted three times, certified margin 11,779.' },
  { id: 'carroll-2cir', name: 'U.S. Court of Appeals, Second Circuit — Carroll v. Trump, No. 24-644 (decided 2025-09-08)', url: 'https://ww3.ca2.uscourts.gov/decisions/OPN/24-644_2_opn.pdf', date: '2025-09-08', note: 'Civil liability findings and $83.3M judgment affirmed; recites $5M Carroll II verdict affirmed 2024.' },
  { id: 'ny-fraud-ap', name: 'Associated Press via IPM — Appeals court throws out civil fraud penalty (2025-08-21)', url: 'https://www.ipm.org/2025-08-21/an-appeals-court-throws-out-a-massive-civil-fraud-penalty-against-president-trump', date: '2025-08-21', note: 'Penalty vacated as excessive; fraud liability narrowly upheld; divided panel.' },
  { id: 'ga-dismissal-npr', name: 'NPR via NCPR — Georgia election interference case dropped', url: 'https://www.northcountrypublicradio.org/news/npr/nx-s1-5611431/the-georgia-election-interference-case-against-trump-and-others-has-been-dropped', date: '2025-11-26', note: 'Dismissed in its entirety by Judge McAfee on successor prosecutor motion.' },
  { id: 'trump-cases-2026', name: 'SmartProNews — The Trump Files: The Courts (2026-11-12)', url: 'https://www.smartpronews.com/politics/trump-files-courts/', date: '2026-11-12', note: 'Secondary late-2026 status summary; statuses resting only on this are labeled uncertain.' },
  { id: 'ny-appeal-2026', name: 'People v. Trump explainer, updated 2026-12-14 (secondary)', url: 'https://www.digitaltrainingjet.com/post/the-role-of-stormy-daniels-in-modern-pop-culture-narratives', date: '2026-12-14', note: 'Secondary summary of Nov 2026 appeal argument and Second Circuit removal ruling; labeled uncertain where uncorroborated by a docket.' },
  { id: 'reuters-openai-nyt', name: 'Reuters — Democratic lawmakers probe DOJ filing in OpenAI copyright case (2026-11-19)', url: 'https://www.reuters.com/legal/government/democratic-lawmakers-probe-doj-filing-openai-copyright-case-2026-11-19/', date: '2026-11-19', note: 'NYT v. OpenAI/Microsoft filed 2023, still pending; fair use undecided.' },
  { id: 'altman-board', name: 'OpenAI leadership timeline summary (board removal/return, WilmerHale review)', url: 'https://openai.com.tr/blog/openai-leadership-sam-altman-board/', date: '2026-12-23', note: 'Secondary summary of OpenAI announcements; board statement quoted, review outcome included.' },
  { id: 'anthropic-settlement', name: 'AP via WAMC — Anthropic to pay authors $1.5B (2025-09-05)', url: 'https://www.wamc.org/2025-09-05/anthropic-to-pay-authors-1-5b-to-settle-lawsuit-over-pirated-chatbot-training-material?_amp=true', date: '2025-09-05', note: 'Bartz class settlement over pirated copies; settlement, not a liability finding.' },
  { id: 'anthropic-rsp', name: 'Anthropic — Responsible Scaling Policy (effective 2024-10-15)', url: 'https://assets.claude.com/616dee633636e5bd309cb73aed8622e80fe47839.pdf', date: '2024-10-15', note: 'Documented public safety commitment; self-governance, not regulation.' },
  { id: 'ftc-facebook', name: 'FTC — $5 Billion Penalty and Sweeping New Privacy Restrictions on Facebook (2019-07-24)', url: 'https://www.ftc.gov/news-events/news/press-releases/2019/07/ftc-imposes-5-billion-penalty-sweeping-new-privacy-restrictions-facebook', date: '2019-07-24', note: 'Settlement of charges of violating 2012 order; allegations labeled as such by FTC.' },
  { id: 'ec-meta', name: 'European Commission — fines Meta €797.72 million, Facebook Marketplace (2024-11-14)', url: 'https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_24_5801/IP_24_5801_EN.pdf', date: '2024-11-14', note: 'Regulatory finding of abuse of dominance; Meta stated it would appeal.' },
  { id: 'meta-leak-unverified', name: 'BeirutTech summarizing a reported leaked Meta AI audio (2026-12-29)', url: 'https://beiruttech.net/en/article/leaked-meta-ai-chief-audio-challenges-zuckerberg-jobs-promise', date: '2026-12-29', note: 'UNVERIFIED: no primary recording authenticated by POLIS; tiered allegation-unverified, excluded from scoring.' },
  { id: 'sec-musk', name: 'SEC court filing — distribution plan motion, SEC v. Musk/Tesla (filed 2022-03-08)', url: 'https://www.sec.gov/files/tesla-motion-030822.pdf', date: '2022-03-08', note: 'Final judgments 2018-10-16: $20M penalties each, injunctions; settled without admission.' },
  { id: 'musk-epstein-files', name: 'Musk–Epstein files fact-check summary (updated 2026-12-07, secondary)', url: 'https://www.mountbonnell.info/elons-austin/investigating-alleged-ties-between-elon-musk-and-ghislaine-maxwell', date: '2026-12-07', note: 'Secondary summary of DOJ 2026-01-30 release and NBC reporting: 2012–13 emails, no visit shown, no wrongdoing indicated.' },
  { id: 'gates-epstein', name: 'GeekWire on NYT reporting — Gates–Epstein connections (2019-10)', url: 'https://www.geekwire.com/2019/new-york-times-report-reveals-connections-bill-gates-jeffrey-epstein/', date: '2019-10-12', note: 'Meetings from 2011 reported; Gates spokesperson denial of partnership/friendship and regret quoted in full.' },
  { id: 'gates-microsoft', name: 'DOJ — Judge\'s Findings of Fact in Microsoft antitrust case, press conference transcript (1999-11-05)', url: 'https://www.justice.gov/archive/ag/speeches/1999/microsoft11599.htm', date: '1999-11-05', note: 'Court found monopoly power and anticompetitive practices harming consumers (entity finding).' },
  { id: 'gates-polio', name: 'Gates Foundation — $1.2B commitment to end polio (2022-10-16)', url: 'https://www.gatesfoundation.org/about/newsroom/press-releases/2022/10/world-health-summit-gates-foundation-commits-over-one-billion-to-end-polio', date: '2022-10-16', note: 'Documented public-benefit commitment; foundation self-report, labeled as such.' },
  { id: 'haugen-senate', name: 'U.S. Senate (Blumenthal) — Hearing with Facebook whistleblower Frances Haugen (2021-10-05)', url: 'https://www.blumenthal.senate.gov/newsroom/press/release/blumenthal-chairs-hearing-with-facebook-whistleblower-frances-haugen', date: '2021-10-05', note: 'Official record of testimony and documents provided to Congress.' },
  { id: 'brown-pulitzer', name: 'Pulitzer Prizes — Julie K. Brown special citation (2026)', url: 'https://www.pulitzer.org/winners/julie-k-brown', date: '2026', note: '2017–18 reporting exposed Epstein abuse and the system that protected him.' },
  { id: 'usc-3592', name: '18 U.S.C. § 3592 — Mitigating and aggravating factors (federal death sentence)', url: 'https://uscode.house.gov/us/usc/119-136/t18/s3592', date: '2026-12-30', note: 'Statutory criteria text for LEGAL_ANALYSIS.' },
  { id: 'crs-capital', name: 'CRS R42096 — Federal Capital Offenses overview (2023-07-05)', url: 'https://www.everycrsreport.com/reports/R42096.html', date: '2023-07-05', note: 'Eligibility, intent, statutory aggravator, weighing, unanimity.' },
  { id: 'rome-statute-art7', name: 'Rome Statute Part 2, Article 7 — Crimes against humanity (UN legal text)', url: 'https://legal.un.org/icc/statute/99_corr/2.htm', date: '2026-12-30', note: 'Elements text for LEGAL_ANALYSIS.' },
  { id: 'icc-us-nonparty', name: 'Human Rights Watch — Q&A: The ICC and the United States (2020-09-02)', url: 'https://www.hrw.org/news/2020/09/02/qa-international-criminal-court-and-united-states', date: '2020-09-02', note: 'US not a State Party; complementarity; limited jurisdictional routes.' },
];

const REPLY_OPEN =
  'Right of reply open: POLIS invites a response from the subject or their representative through public channels; any reply, correction, acquittal, reversal, dismissal, or exoneration will be published in this file with equal prominence. No reply has been received by POLIS as of the 2026-12-30 cutoff; documented public denials are recorded inside the claims themselves.';

export const ENEMY_CASES: EnemyCase[] = [
  {
    slug: 'donald-j-trump',
    name: 'Donald J. Trump',
    kind: 'official',
    tier: 'primary',
    role: 'antagonist',
    summary:
      'Primary case file and impeachment paperwork ledger. A sitting president (45th and 47th) impeached twice and acquitted twice by the Senate; convicted in New York in 2024 on 34 felony counts (appeal pending at cutoff); three other criminal cases dismissed without trial findings; civil liability findings in the Carroll and New York fraud cases, the latter penalty vacated on appeal. Charges, findings, acquittals, and dismissals are labeled separately throughout — the ledger records the paper, it does not re-try it.',
    claims: [
      {
        id: 'trump-impeach-2019',
        text: 'First impeachment: House adopted two articles on 2019-12-18 — abuse of power (230–197) and obstruction of Congress (229–198), concerning soliciting Ukraine investigations while military aid was held. Senate acquitted on both articles 2020-02-05 (48–52 and 47–53), short of the two-thirds required to convict.',
        tier: 'official-record',
        status: 'finding — impeached by House; acquitted by Senate (no conviction, no removal)',
        sourceUrl: 'https://guides.loc.gov/federal-impeachment/donald-trump',
        sourceName: 'Library of Congress, Federal Impeachment guide',
        date: '2020-02-05',
      },
      {
        id: 'trump-impeach-2021',
        text: 'Second impeachment: House adopted a single article, incitement of insurrection, on 2021-01-13 (232–197) after the January 6 Capitol attack. Senate voted 57–43 to convict on 2021-02-13 — a majority, ten votes short of two-thirds — so he was adjudged not guilty. He is the only U.S. president impeached twice.',
        tier: 'official-record',
        status: 'finding — impeached by House; acquitted by Senate (majority for conviction, threshold not met)',
        sourceUrl: 'https://guides.loc.gov/federal-impeachment/donald-trump',
        sourceName: 'Library of Congress, Federal Impeachment guide',
        date: '2021-02-13',
      },
      {
        id: 'trump-jan6-committee',
        text: 'The House Select Committee\'s final report (2022-12-22) concluded: "The central cause of January 6th was one man, former President Donald Trump, whom many others followed." This is a legislative committee finding after 1,000+ interviews, not a criminal court finding; Trump denied wrongdoing.',
        tier: 'official-record',
        status: 'finding — congressional committee conclusion; not a court conviction',
        sourceUrl: 'https://en.wikisource.org/wiki/Final_Report_of_the_Select_Committee_to_Investigate_the_January_6th_Attack_on_the_United_States_Capitol/Executive_Summary:_Overview',
        sourceName: 'January 6 Select Committee Final Report, executive summary',
        date: '2022-12-22',
      },
      {
        id: 'trump-raffensperger-call',
        text: 'On a recorded call on 2021-01-02, Trump pressed Georgia Secretary of State Brad Raffensperger to "find 11,780 votes," one more than the certified 11,779-vote margin, after Georgia had counted three times. Raffensperger refused, stating the data Trump cited was wrong.',
        tier: 'reputable-reporting',
        status: 'documented statement — recorded call reported by AP; no criminal finding on the call (Georgia case later dismissed)',
        sourceUrl: 'https://www.wvlt.tv/2021/01/03/last-days-in-georgia-runoffs-that-will-decide-senate-control/',
        sourceName: 'Associated Press via WVLT',
        date: '2021-01-03',
      },
      {
        id: 'trump-ny-conviction',
        text: 'A Manhattan jury convicted Trump on 2024-05-30 on 34 felony counts of falsifying business records in the first degree. On 2025-01-10 he was sentenced to an unconditional discharge — no prison, fine, or probation — leaving the conviction on record. Trump denies wrongdoing and appealed.',
        tier: 'conviction',
        status: 'conviction — standing at cutoff; sentence unconditional discharge; appeal pending',
        sourceUrl: 'https://www.smartpronews.com/politics/trump-files-courts/',
        sourceName: 'SmartProNews, The Trump Files: The Courts (secondary summary of court record)',
        date: '2025-01-10',
      },
      {
        id: 'trump-ny-appeal-2026',
        text: 'Late-2026 status (secondary reporting, not verified against the docket by POLIS): the New York Appellate Division heard the conviction appeal on 2026-11-05 without yet ruling, and on 2026-11-23 the Second Circuit revived a bid to move the case to federal court. Neither step vacated the conviction.',
        tier: 'reputable-reporting',
        status: 'uncertain — secondary reporting only; conviction not overturned in any report found',
        sourceUrl: 'https://www.digitaltrainingjet.com/post/the-role-of-stormy-daniels-in-modern-pop-culture-narratives',
        sourceName: 'People v. Trump explainer, updated 2026-12-14 (secondary)',
        date: '2026-12-14',
      },
      {
        id: 'trump-federal-cases-dismissed',
        text: 'The two federal criminal cases (2020-election obstruction, D.C.; classified documents, Florida) were dismissed after the 2024 election — the election case on the prosecutor\'s motion under the sitting-president policy (2024-11-25), the documents case by the trial judge on appointment grounds (2024-07-15). Neither reached a jury finding on the underlying charges; Trump denied wrongdoing in both.',
        tier: 'court-filing',
        status: 'charge — dismissed without trial finding (not an acquittal on the merits, not a conviction)',
        sourceUrl: 'https://www.smartpronews.com/politics/trump-files-courts/',
        sourceName: 'SmartProNews, The Trump Files: The Courts (secondary summary of court record)',
        date: '2024-11-25',
      },
      {
        id: 'trump-georgia-dismissed',
        text: 'The Georgia racketeering/election case (indicted 2023-08-14) was dismissed in its entirety on 2025-11-26 after the Fulton County DA\'s disqualification, on the successor prosecutor\'s motion arguing the conduct was conceived in Washington and federal court was the proper venue. No trial finding was made; Trump denied wrongdoing.',
        tier: 'court-filing',
        status: 'charge — dismissed in entirety, no trial finding',
        sourceUrl: 'https://www.northcountrypublicradio.org/news/npr/nx-s1-5611431/the-georgia-election-interference-case-against-trump-and-others-has-been-dropped',
        sourceName: 'NPR via NCPR',
        date: '2025-11-26',
      },
      {
        id: 'trump-carroll',
        text: 'Civil juries found Trump liable for sexually abusing and defaming E. Jean Carroll ($5M, 2023, affirmed on appeal in 2024) and for defaming her again ($83.3M, 2024, affirmed by the Second Circuit 2025-09-08). These are civil liability findings under a preponderance standard, not criminal convictions; Trump denies the assault and has appealed further.',
        tier: 'court-filing',
        status: 'finding — civil liability (not criminal); $83.3M affirmed 2025, further review sought',
        sourceUrl: 'https://ww3.ca2.uscourts.gov/decisions/OPN/24-644_2_opn.pdf',
        sourceName: 'Second Circuit, Carroll v. Trump No. 24-644',
        date: '2025-09-08',
      },
      {
        id: 'trump-ny-fraud',
        text: 'In the New York civil fraud case, a trial judge found persistent fraud in financial statements (2024); on 2025-08-21 a divided Appellate Division panel vacated the ~$500M penalty as an excessive fine while narrowly leaving the fraud liability finding in place, with further appeal to the state\'s highest court available. Trump denied wrongdoing and called the ruling a victory.',
        tier: 'court-filing',
        status: 'finding — civil fraud liability narrowly upheld; monetary penalty vacated on appeal',
        sourceUrl: 'https://www.ipm.org/2025-08-21/an-appeals-court-throws-out-a-massive-civil-fraud-penalty-against-president-trump',
        sourceName: 'Associated Press via IPM',
        date: '2025-08-21',
      },
      {
        id: 'trump-epstein-association',
        text: 'Documented association only: Trump and Jeffrey Epstein socialized in overlapping New York/Palm Beach circles in the 1990s–early 2000s; in a 2002 profile Trump called Epstein a "terrific guy" he had known 15 years; after Epstein\'s 2019 arrest Trump said they had a falling out long before and he was "not a fan." No criminal wrongdoing by Trump in connection with Epstein\'s crimes has been established, and appearance in released files is not evidence of a crime.',
        tier: 'reputable-reporting',
        status: 'documented association — social contact and public statements only; no charge or finding',
        sourceUrl: 'https://en.wikipedia.org/wiki/Relationship_of_Donald_Trump_and_Jeffrey_Epstein',
        sourceName: 'Wikipedia summary of contemporaneous reporting (secondary; exact-nature label applied)',
        date: '2026-12-28',
      },
    ],
    timeline: [
      { date: '2019-12-18', event: 'House adopts two articles of impeachment (abuse of power; obstruction of Congress).', sourceUrl: 'https://guides.loc.gov/federal-impeachment/donald-trump' },
      { date: '2020-02-05', event: 'Senate acquits on both articles (48–52; 47–53).', sourceUrl: 'https://guides.loc.gov/federal-impeachment/donald-trump' },
      { date: '2021-01-02', event: 'Recorded call pressing Georgia Secretary of State to "find 11,780 votes"; refused.', sourceUrl: 'https://www.wvlt.tv/2021/01/03/last-days-in-georgia-runoffs-that-will-decide-senate-control/' },
      { date: '2021-01-13', event: 'House adopts incitement-of-insurrection article (232–197).', sourceUrl: 'https://guides.loc.gov/federal-impeachment/donald-trump' },
      { date: '2021-02-13', event: 'Senate votes 57–43 to convict; short of two-thirds, acquitted.', sourceUrl: 'https://guides.loc.gov/federal-impeachment/donald-trump' },
      { date: '2024-05-30', event: 'NY jury convicts on 34 felony counts of falsifying business records.', sourceUrl: 'https://www.smartpronews.com/politics/trump-files-courts/' },
      { date: '2025-01-10', event: 'Sentenced to unconditional discharge; conviction stands, appeal follows.', sourceUrl: 'https://www.smartpronews.com/politics/trump-files-courts/' },
      { date: '2025-08-21', event: 'NY appeals court vacates civil fraud penalty; liability narrowly upheld.', sourceUrl: 'https://www.ipm.org/2025-08-21/an-appeals-court-throws-out-a-massive-civil-fraud-penalty-against-president-trump' },
      { date: '2025-11-26', event: 'Georgia election case dismissed in its entirety.', sourceUrl: 'https://www.northcountrypublicradio.org/news/npr/nx-s1-5611431/the-georgia-election-interference-case-against-trump-and-others-has-been-dropped' },
      { date: '2026-11-05', event: 'NY Appellate Division hears conviction appeal (secondary reporting; no ruling reported by cutoff).', sourceUrl: 'https://www.digitaltrainingjet.com/post/the-role-of-stormy-daniels-in-modern-pop-culture-narratives' },
    ],
    reply: { status: 'open — documented public denials recorded in claims', note: REPLY_OPEN },
    graph: { power: 100, benefit: -70, uncertainty: 25 },
    influenceByMunicipality: [
      { place: 'Gwinnett County, GA', reach: 95, dependence: 80, note: 'Federal executive decisions (funding, enforcement, disaster aid) reach every county service; the 2021 Georgia vote-pressure call directly concerned Georgia certification.' },
      { place: 'Duluth, GA', reach: 90, dependence: 70, note: 'Same federal reach at city scale; residents depend on federal programs administered through county/state.' },
      { place: 'United States (national)', reach: 100, dependence: 90, note: 'Head of the executive branch; impeachment ledger is the constitutional remedy track.' },
    ],
  },
  {
    slug: 'sam-altman-openai',
    name: 'Sam Altman / OpenAI',
    kind: 'tech',
    tier: 'lesser',
    role: 'foil',
    summary:
      'Lesser tech tier. Documented record only: a board removal for stated lack of candor followed by reinstatement and a review that found no conduct mandating removal, and pending copyright litigation against OpenAI in which no liability finding has been made. No criminal charge, no regulatory finding against Altman personally in this file.',
    claims: [
      {
        id: 'altman-board-removal',
        text: 'On 2023-11-17 OpenAI\'s board removed Altman as CEO, stating he "was not consistently candid in his communications with the board." He was reinstated within days (agreement 2023-11-21, return confirmed 2023-11-29) under a new board.',
        tier: 'reputable-reporting',
        status: 'documented action — board statement and reinstatement; the underlying candor specifics were not published',
        sourceUrl: 'https://openai.com.tr/blog/openai-leadership-sam-altman-board/',
        sourceName: 'OpenAI leadership timeline summary (secondary, from OpenAI announcements)',
        date: '2023-11-29',
      },
      {
        id: 'altman-wilmerhale',
        text: 'A WilmerHale review commissioned by the new board (summary published 2024-03-08) found a breakdown in trust between the prior board and Altman and that his conduct did not mandate removal — an exonerating data point recorded with equal weight.',
        tier: 'reputable-reporting',
        status: 'finding — internal review summary; conduct did not mandate removal',
        sourceUrl: 'https://openai.com.tr/blog/openai-leadership-sam-altman-board/',
        sourceName: 'OpenAI leadership timeline summary (secondary)',
        date: '2024-03-08',
      },
      {
        id: 'openai-nyt-copyright',
        text: 'The New York Times sued OpenAI and Microsoft in 2023 alleging millions of articles were used without permission to train ChatGPT. As of 2026-11-19 the case remained pending; whether AI training is fair use had not been decided, and the DOJ had filed a brief supporting OpenAI\'s fair-use position.',
        tier: 'court-filing',
        status: 'charge (civil claim) — pending, no liability finding; defendant denies infringement',
        sourceUrl: 'https://www.reuters.com/legal/government/democratic-lawmakers-probe-doj-filing-openai-copyright-case-2026-11-19/',
        sourceName: 'Reuters',
        date: '2026-11-19',
      },
    ],
    timeline: [
      { date: '2023-11-17', event: 'Board removes Altman as CEO, citing candor.', sourceUrl: 'https://openai.com.tr/blog/openai-leadership-sam-altman-board/' },
      { date: '2023-11-29', event: 'Altman returns as CEO under new initial board.', sourceUrl: 'https://openai.com.tr/blog/openai-leadership-sam-altman-board/' },
      { date: '2023-12-27', event: 'NYT files copyright suit against OpenAI/Microsoft (filed 2023, per Reuters).', sourceUrl: 'https://www.reuters.com/legal/government/democratic-lawmakers-probe-doj-filing-openai-copyright-case-2026-11-19/' },
      { date: '2024-03-08', event: 'WilmerHale review summary: conduct did not mandate removal.', sourceUrl: 'https://openai.com.tr/blog/openai-leadership-sam-altman-board/' },
    ],
    reply: { status: 'open', note: REPLY_OPEN },
    graph: { power: 75, benefit: -20, uncertainty: 55 },
    influenceByMunicipality: [
      { place: 'Gwinnett County, GA', reach: 60, dependence: 45, note: 'Residents, schools, and small businesses use ChatGPT-class tools; training-data and pricing decisions are made centrally, effects are local.' },
    ],
  },
  {
    slug: 'anthropic-dario-amodei',
    name: 'Anthropic / Dario Amodei',
    kind: 'tech',
    tier: 'lesser',
    role: 'foil',
    summary:
      'Lesser tech tier. Documented record: a $1.5B author class settlement over pirated book copies (settlement, with a court also ruling training on lawfully acquired books was fair use), set against a published Responsible Scaling Policy. Both the harm-side and benefit-side documents are in the file; neither is inflated.',
    claims: [
      {
        id: 'anthropic-bartz-settlement',
        text: 'Anthropic agreed on 2025-09-05 to pay $1.5 billion (about $3,000 per work, ~500,000 works) to settle the Bartz author class action alleging it downloaded pirated copies of books to train Claude, and to destroy the pirated copies. A settlement is not an admission or a liability finding.',
        tier: 'court-filing',
        status: 'settlement — agreed 2025-09-05, court approval process followed; no admission stated',
        sourceUrl: 'https://www.wamc.org/2025-09-05/anthropic-to-pay-authors-1-5b-to-settle-lawsuit-over-pirated-chatbot-training-material?_amp=true',
        sourceName: 'AP via WAMC',
        date: '2025-09-05',
      },
      {
        id: 'anthropic-rsp',
        text: 'Anthropic\'s Responsible Scaling Policy (updated, effective 2024-10-15) publicly commits not to train or deploy models capable of causing catastrophic harm unless safety and security measures keep risks below acceptable levels, with capability thresholds and required safeguards. It is self-governance, not a regulatory finding or a guarantee.',
        tier: 'official-record',
        status: 'documented statement — company policy commitment on the public record',
        sourceUrl: 'https://assets.claude.com/616dee633636e5bd309cb73aed8622e80fe47839.pdf',
        sourceName: 'Anthropic, Responsible Scaling Policy',
        date: '2024-10-15',
      },
    ],
    timeline: [
      { date: '2024-10-15', event: 'Updated Responsible Scaling Policy takes effect.', sourceUrl: 'https://assets.claude.com/616dee633636e5bd309cb73aed8622e80fe47839.pdf' },
      { date: '2025-09-05', event: '$1.5B Bartz author settlement agreed.', sourceUrl: 'https://www.wamc.org/2025-09-05/anthropic-to-pay-authors-1-5b-to-settle-lawsuit-over-pirated-chatbot-training-material?_amp=true' },
    ],
    reply: { status: 'open', note: REPLY_OPEN },
    graph: { power: 65, benefit: -5, uncertainty: 50 },
    influenceByMunicipality: [
      { place: 'Gwinnett County, GA', reach: 50, dependence: 35, note: 'Claude-class tools used by local writers, students, and businesses; author-compensation precedent affects local creators.' },
    ],
  },
  {
    slug: 'meta-mark-zuckerberg',
    name: 'Meta / Facebook (Mark Zuckerberg)',
    kind: 'tech',
    tier: 'lesser',
    role: 'antagonist',
    summary:
      'Lesser tech tier. Documented record: a record $5B FTC privacy settlement (2019) and a €797.72M European Commission antitrust fine (2024, appeal stated). One reported leaked-audio item is carried only as allegation-unverified and excluded from scoring. Findings are against the company; Zuckerberg is named as its controlling executive, not as a personally convicted party.',
    claims: [
      {
        id: 'meta-ftc-5b',
        text: 'Facebook agreed to pay a $5 billion penalty and submit to a 20-year privacy order to settle FTC charges that it violated a 2012 order by deceiving users about control of their personal information (announced 2019-07-24). The FTC labeled the underlying violations as allegations resolved by settlement.',
        tier: 'official-record',
        status: 'settlement — charges resolved by consent order and penalty; no trial finding',
        sourceUrl: 'https://www.ftc.gov/news-events/news/press-releases/2019/07/ftc-imposes-5-billion-penalty-sweeping-new-privacy-restrictions-facebook',
        sourceName: 'Federal Trade Commission',
        date: '2019-07-24',
      },
      {
        id: 'meta-ec-fine',
        text: 'The European Commission fined Meta €797.72 million on 2024-11-14, finding it abused dominant positions by tying Facebook Marketplace to Facebook and imposing unfair trading conditions on rival classified-ads providers. Meta disputed the decision and said it would appeal.',
        tier: 'official-record',
        status: 'finding — regulatory decision; appeal stated by Meta, final court outcome not in this file',
        sourceUrl: 'https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_24_5801/IP_24_5801_EN.pdf',
        sourceName: 'European Commission press release IP/24/5801',
        date: '2024-11-14',
      },
      {
        id: 'meta-leaked-audio-unverified',
        text: 'A December 2026 report describes an alleged leaked recording of a Meta AI chief telling founders AI will replace human workers. POLIS has not authenticated any primary recording, speaker, or context. Carried only to show the tiering rule: alleged leaked recordings are never asserted as fact.',
        tier: 'allegation-unverified',
        status: 'allegation — unverified; excluded from graph scoring until a primary source is authenticated',
        sourceUrl: 'https://beiruttech.net/en/article/leaked-meta-ai-chief-audio-challenges-zuckerberg-jobs-promise',
        sourceName: 'BeirutTech (secondary summary of a reported leak)',
        date: '2026-12-29',
      },
    ],
    timeline: [
      { date: '2019-07-24', event: 'FTC $5B privacy settlement and 20-year order announced.', sourceUrl: 'https://www.ftc.gov/news-events/news/press-releases/2019/07/ftc-imposes-5-billion-penalty-sweeping-new-privacy-restrictions-facebook' },
      { date: '2024-11-14', event: 'European Commission fines Meta €797.72M over Marketplace tying.', sourceUrl: 'https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_24_5801/IP_24_5801_EN.pdf' },
    ],
    reply: { status: 'open — Meta\'s documented dispute of the EC decision recorded in claim', note: REPLY_OPEN },
    graph: { power: 85, benefit: -45, uncertainty: 35 },
    influenceByMunicipality: [
      { place: 'Gwinnett County, GA', reach: 85, dependence: 75, note: 'Facebook/Instagram/WhatsApp are primary community, church, school, and small-business channels locally; privacy and ranking decisions land directly on residents.' },
      { place: 'Duluth, GA', reach: 80, dependence: 70, note: 'Local groups and Marketplace commerce run on Meta platforms.' },
    ],
  },
  {
    slug: 'elon-musk',
    name: 'Elon Musk',
    kind: 'tech',
    tier: 'lesser',
    role: 'antagonist',
    summary:
      'Lesser tech tier. Documented record: SEC securities-fraud charges over "funding secured" tweets resolved by settlement and final judgment ($20M penalty, no admission), and — recorded at exact-nature strength only — 2012–13 emails with Jeffrey Epstein in released DOJ files showing contact and discussed visits, with no visit and no wrongdoing shown. Appearance in files is not a crime.',
    claims: [
      {
        id: 'musk-sec-settlement',
        text: 'The SEC charged Musk with securities fraud over August 2018 tweets claiming Tesla take-private funding was "secured." Final judgment entered 2018-10-16 required a $20M civil penalty (Tesla paid a separate $20M) and an injunction; Musk settled without admitting or denying the allegations and stepped down as Tesla chair for three years.',
        tier: 'court-filing',
        status: 'settlement — final judgment on consent; no admission, no trial finding of fraud',
        sourceUrl: 'https://www.sec.gov/files/tesla-motion-030822.pdf',
        sourceName: 'SEC filing, SEC v. Musk/Tesla (2022-03-08)',
        date: '2018-10-16',
      },
      {
        id: 'musk-epstein-emails',
        text: 'Exact nature only: emails released by DOJ on 2026-01-30 show at least 16 messages between Musk and Epstein in 2012–2013, including discussion of a possible island visit. Reporting on the release states the emails do not show that Musk visited, and do not indicate wrongdoing by Musk; Musk has said he never went to the island and that Epstein never advised him. A 2023 subpoena for documents in the U.S. Virgin Islands v. JPMorgan case was a document request, not an accusation.',
        tier: 'reputable-reporting',
        status: 'documented association — email contact and discussed plans only; no visit, charge, or finding shown',
        sourceUrl: 'https://www.mountbonnell.info/elons-austin/investigating-alleged-ties-between-elon-musk-and-ghislaine-maxwell',
        sourceName: 'Fact-check summary of DOJ release/NBC reporting (secondary)',
        date: '2026-01-30',
      },
    ],
    timeline: [
      { date: '2018-08-07', event: '"Funding secured" tweet about taking Tesla private at $420.', sourceUrl: 'https://www.sec.gov/files/tesla-motion-030822.pdf' },
      { date: '2018-10-16', event: 'Final judgment: $20M penalties each for Musk and Tesla, injunctions.', sourceUrl: 'https://www.sec.gov/files/tesla-motion-030822.pdf' },
      { date: '2026-01-30', event: 'DOJ releases Epstein files including 2012–13 Musk–Epstein emails; no visit or wrongdoing shown in reporting.', sourceUrl: 'https://www.mountbonnell.info/elons-austin/investigating-alleged-ties-between-elon-musk-and-ghislaine-maxwell' },
    ],
    reply: { status: 'open — documented denials recorded in claims', note: REPLY_OPEN },
    graph: { power: 90, benefit: -35, uncertainty: 45 },
    influenceByMunicipality: [
      { place: 'Gwinnett County, GA', reach: 70, dependence: 55, note: 'X as a public-information channel, Tesla/Starlink infrastructure, and federal-contractor footprint reach local residents and agencies.' },
    ],
  },
  {
    slug: 'bill-gates',
    name: 'Bill Gates',
    kind: 'tech',
    tier: 'lesser',
    role: 'foil',
    summary:
      'Lesser tech tier, mixed ledger by design. Documented record: court findings that Microsoft held and abused monopoly power while Gates led it (entity finding); reported meetings with Jeffrey Epstein from 2011, which Gates has called a huge mistake while denying any partnership or friendship; and large documented public-health commitments. No criminal charge or finding against Gates in this file.',
    claims: [
      {
        id: 'gates-microsoft-antitrust',
        text: 'In U.S. v. Microsoft, the trial court\'s 1999 findings of fact held that Microsoft had monopoly power in PC operating systems, abused that power, and harmed consumers and innovation, while Gates was chairman/CEO. This is a finding against the company; the breakup remedy was later reversed on appeal and the case settled.',
        tier: 'official-record',
        status: 'finding — court findings of fact against Microsoft (entity); remedy later reversed/settled',
        sourceUrl: 'https://www.justice.gov/archive/ag/speeches/1999/microsoft11599.htm',
        sourceName: 'DOJ transcript on Judge Jackson\'s findings of fact',
        date: '1999-11-05',
      },
      {
        id: 'gates-epstein-meetings',
        text: 'Exact nature only: the New York Times reported in October 2019 that Gates met Epstein on numerous occasions starting in 2011, including at least three times at Epstein\'s Manhattan townhouse, after Epstein\'s 2008 conviction, in discussions Gates\' spokesperson described as about philanthropy. The spokesperson stated Gates had "absolutely no business partnership or personal friendship with Epstein," never socialized or attended parties with him, discontinued contact, and "regrets ever meeting with Epstein." Gates later called the relationship "a huge mistake." No charge or finding against Gates arises from the meetings.',
        tier: 'reputable-reporting',
        status: 'documented association — reported meetings plus on-record denial of partnership/friendship; no charge or finding',
        sourceUrl: 'https://www.geekwire.com/2019/new-york-times-report-reveals-connections-bill-gates-jeffrey-epstein/',
        sourceName: 'GeekWire reporting NYT findings and Gates spokesperson statement',
        date: '2019-10-12',
      },
      {
        id: 'gates-polio-commitment',
        text: 'Benefit side, documented: the Gates Foundation committed $1.2 billion in October 2022 to polio eradication (nearly $5B contributed to the Global Polio Eradication Initiative by then), part of a global effort the foundation reports has cut polio cases by more than 99% since 1988. Foundation self-report, labeled as such.',
        tier: 'official-record',
        status: 'documented action — philanthropic commitment (self-reported by foundation)',
        sourceUrl: 'https://www.gatesfoundation.org/about/newsroom/press-releases/2022/10/world-health-summit-gates-foundation-commits-over-one-billion-to-end-polio',
        sourceName: 'Gates Foundation press release',
        date: '2022-10-16',
      },
    ],
    timeline: [
      { date: '1999-11-05', event: 'Court findings: Microsoft monopoly power, abuse, consumer harm.', sourceUrl: 'https://www.justice.gov/archive/ag/speeches/1999/microsoft11599.htm' },
      { date: '2011-01-01', event: 'Reported start of Gates–Epstein meetings (year as reported by NYT; exact first date not in source).', sourceUrl: 'https://www.geekwire.com/2019/new-york-times-report-reveals-connections-bill-gates-jeffrey-epstein/' },
      { date: '2019-10-12', event: 'NYT reports meetings; Gates spokesperson denies partnership/friendship, expresses regret.', sourceUrl: 'https://www.geekwire.com/2019/new-york-times-report-reveals-connections-bill-gates-jeffrey-epstein/' },
      { date: '2022-10-16', event: 'Gates Foundation commits $1.2B to end polio.', sourceUrl: 'https://www.gatesfoundation.org/about/newsroom/press-releases/2022/10/world-health-summit-gates-foundation-commits-over-one-billion-to-end-polio' },
    ],
    reply: { status: 'open — documented denial/regret recorded in claim', note: REPLY_OPEN },
    graph: { power: 70, benefit: 25, uncertainty: 40 },
    influenceByMunicipality: [
      { place: 'Gwinnett County, GA', reach: 45, dependence: 30, note: 'Microsoft software in schools/offices and foundation-funded health programs reach residents indirectly.' },
    ],
  },
  {
    slug: 'frances-haugen',
    name: 'Frances Haugen',
    kind: 'tech',
    tier: 'lesser',
    role: 'protagonist',
    summary:
      'Protagonist actor for graph balance: a former Facebook product manager who disclosed internal research to regulators, Congress, and the press in 2021 and testified publicly. Her allegations against Facebook are labeled as allegations; the documented public-benefit action is the disclosure and testimony itself.',
    claims: [
      {
        id: 'haugen-testimony',
        text: 'Haugen testified before a Senate Commerce subcommittee on 2021-10-05 ("Protecting Kids Online: Testimony from a Facebook Whistleblower"), having provided internal documents to Congress; senators called on the SEC and FTC to investigate her claims. Facebook disputed her accusations.',
        tier: 'official-record',
        status: 'documented action — congressional testimony and document disclosure; underlying allegations disputed by Facebook',
        sourceUrl: 'https://www.blumenthal.senate.gov/newsroom/press/release/blumenthal-chairs-hearing-with-facebook-whistleblower-frances-haugen',
        sourceName: 'U.S. Senate, Blumenthal press release',
        date: '2021-10-05',
      },
    ],
    timeline: [
      { date: '2021-10-05', event: 'Senate testimony as Facebook whistleblower.', sourceUrl: 'https://www.blumenthal.senate.gov/newsroom/press/release/blumenthal-chairs-hearing-with-facebook-whistleblower-frances-haugen' },
    ],
    reply: { status: 'open', note: REPLY_OPEN },
    graph: { power: 35, benefit: 65, uncertainty: 30 },
    influenceByMunicipality: [
      { place: 'Gwinnett County, GA', reach: 40, dependence: 10, note: 'Disclosures inform local parents, schools, and policymakers weighing platform harms to teenagers.' },
    ],
  },
  {
    slug: 'julie-k-brown',
    name: 'Julie K. Brown',
    kind: 'entity',
    tier: 'lesser',
    role: 'deuteragonist',
    summary:
      'Deuteragonist actor: Miami Herald investigative reporter whose 2017–18 "Perversion of Justice" reporting exposed Jeffrey Epstein\'s systematic abuse and the justice system that protected him — the reporting that makes exact-nature association records like this ledger possible.',
    claims: [
      {
        id: 'brown-pulitzer-citation',
        text: 'The Pulitzer board awarded Brown a 2026 special citation for groundbreaking 2017–2018 reporting that exposed Epstein\'s systematic abuse of young women, the justice system that protected him, and his network of associates and enablers; her series revealed how prosecutors had shielded Epstein from federal sex-trafficking charges.',
        tier: 'official-record',
        status: 'finding — Pulitzer special citation for documented reporting',
        sourceUrl: 'https://www.pulitzer.org/winners/julie-k-brown',
        sourceName: 'The Pulitzer Prizes',
        date: '2026',
      },
    ],
    timeline: [
      { date: '2018', event: '"Perversion of Justice" series published by the Miami Herald (2018, per Pulitzer citation).', sourceUrl: 'https://www.pulitzer.org/winners/julie-k-brown' },
      { date: '2026', event: 'Pulitzer special citation awarded (2026 prizes; exact announcement date not in cited source).', sourceUrl: 'https://www.pulitzer.org/winners/julie-k-brown' },
    ],
    reply: { status: 'open', note: REPLY_OPEN },
    graph: { power: 40, benefit: 80, uncertainty: 15 },
    influenceByMunicipality: [
      { place: 'Gwinnett County, GA', reach: 35, dependence: 10, note: 'Reporting model and record inform local scrutiny of how powerful networks evade accountability.' },
    ],
  },
  {
    slug: 'brad-raffensperger',
    name: 'Brad Raffensperger',
    kind: 'official',
    tier: 'lesser',
    role: 'tritagonist',
    summary:
      'Tritagonist actor, Georgia-local: the Republican Secretary of State who, on the recorded 2021-01-02 call, refused presidential pressure to alter Georgia\'s certified count and stated the fraud data cited to him was wrong. Included so the graph records documented repair, not only harm.',
    claims: [
      {
        id: 'raffensperger-refusal',
        text: 'On the recorded 2021-01-02 call, Raffensperger told Trump "the challenge that you have is the data you have is wrong," noted Georgia had counted its votes three times, and did not alter the certified 11,779-vote Biden margin despite pressure to "find 11,780 votes."',
        tier: 'reputable-reporting',
        status: 'documented action — recorded call reported by AP',
        sourceUrl: 'https://www.wvlt.tv/2021/01/03/last-days-in-georgia-runoffs-that-will-decide-senate-control/',
        sourceName: 'Associated Press via WVLT',
        date: '2021-01-03',
      },
    ],
    timeline: [
      { date: '2021-01-02', event: 'Refuses on recorded call to alter Georgia\'s certified result.', sourceUrl: 'https://www.wvlt.tv/2021/01/03/last-days-in-georgia-runoffs-that-will-decide-senate-control/' },
    ],
    reply: { status: 'open', note: REPLY_OPEN },
    graph: { power: 45, benefit: 55, uncertainty: 20 },
    influenceByMunicipality: [
      { place: 'Gwinnett County, GA', reach: 80, dependence: 85, note: 'Georgia Secretary of State administers elections Gwinnett voters depend on; certification integrity is a direct local dependence.' },
      { place: 'Duluth, GA', reach: 75, dependence: 80, note: 'Same election-administration dependence at city scale.' },
    ],
  },
];

export function getEnemyCase(slug: string): EnemyCase | undefined {
  return ENEMY_CASES.find((c) => c.slug === slug);
}

/**
 * Impeachment paperwork ledger — the lawful remedy track, step by step.
 * Verified against the Senate's impeachment explainer and CRS R46013:
 * House simple majority; Senate two-thirds of members present to convict;
 * Chief Justice presides when the president is tried; disqualification is a
 * separate vote the Senate has treated as simple-majority. The Speaker's
 * role is scheduling/recognition and appointing managers with the House —
 * the Constitution assigns the sole power of impeachment to the House and
 * the sole power to try to the Senate, not to any single officer.
 */
export const IMPEACHMENT_STEPS: {
  id: string;
  step: string;
  body: string;
  responsibleRole: string;
  threshold: string;
  description: string;
  sourceUrl: string;
}[] = [
  {
    id: 'inquiry',
    step: 'Inquiry and investigation',
    body: 'House of Representatives (committee)',
    responsibleRole: 'House Judiciary Committee (usual jurisdiction), with other committees as the House directs',
    threshold: 'Committee majority to report; House majority to authorize a formal inquiry if one is sought',
    description:
      'Evidence is gathered through hearings, subpoenas, and depositions. In 2019 fact-finding ran through Intelligence/Oversight/Foreign Affairs, with Judiciary handling the constitutional phase; practice varies by case.',
    sourceUrl: 'https://www.congress.gov/crs_external_products/R/PDF/R46013/R46013.3.pdf',
  },
  {
    id: 'speaker-scheduling',
    step: 'Scheduling and floor access',
    body: 'House of Representatives',
    responsibleRole: 'Speaker of the House (recognition, scheduling, rule for debate)',
    threshold: 'House majority adopts the rule governing consideration',
    description:
      'The Speaker controls when and under what rule articles reach the floor, but holds no personal impeachment power: the Constitution gives the sole power of impeachment to the House as a body.',
    sourceUrl: 'https://www.senate.gov/about/powers-procedures/impeachment.htm',
  },
  {
    id: 'articles-drafting',
    step: 'Drafting articles of impeachment',
    body: 'House Judiciary Committee (usual)',
    responsibleRole: 'Committee members and counsel; each article is a separate charge',
    threshold: 'Committee majority to approve each article for reporting',
    description:
      'Articles state the charge — treason, bribery, or other high crimes and misdemeanors — with supporting specifications. Each article is voted separately in committee and again on the floor.',
    sourceUrl: 'https://www.congress.gov/crs_external_products/R/PDF/R46013/R46013.3.pdf',
  },
  {
    id: 'house-vote',
    step: 'House vote on articles',
    body: 'House of Representatives',
    responsibleRole: 'All members voting; House managers then appointed to present the case',
    threshold: 'Simple majority of members present and voting, per article',
    description:
      'Adoption of any one article impeaches the officer — the constitutional equivalent of an indictment, not a removal. The House appoints managers who act as prosecutors before the Senate and transmits the articles.',
    sourceUrl: 'https://www.senate.gov/about/powers-procedures/impeachment.htm',
  },
  {
    id: 'senate-trial',
    step: 'Senate trial',
    body: 'Senate sitting as a High Court of Impeachment',
    responsibleRole: 'Senators under oath; House managers prosecute; Chief Justice presides when the president is tried',
    threshold: 'Procedural questions by Senate majority; conviction threshold below',
    description:
      'The Senate hears evidence and witnesses. When the president is the accused, the Chief Justice of the United States presides; for other officers the Senate\'s presiding officer does. There is no jury and no appeal.',
    sourceUrl: 'https://www.senate.gov/about/powers-procedures/impeachment.htm',
  },
  {
    id: 'senate-conviction',
    step: 'Conviction and removal',
    body: 'Senate',
    responsibleRole: 'Senators voting on each article separately',
    threshold: 'Two-thirds of senators present, on any one article',
    description:
      'Conviction on any single article removes the officer from office automatically. Falling short on every article is an acquittal, even if a majority voted to convict (as in 2021, 57–43).',
    sourceUrl: 'https://www.senate.gov/about/powers-procedures/impeachment.htm',
  },
  {
    id: 'disqualification',
    step: 'Disqualification from future office',
    body: 'Senate',
    responsibleRole: 'Senators, in a separate vote after conviction',
    threshold: 'Simple majority (Senate precedent; not specified in the constitutional text)',
    description:
      'After conviction the Senate may separately vote to bar the person from holding federal office in the future. Judgment in impeachment extends no further than removal and disqualification; criminal liability, if any, is for the ordinary courts.',
    sourceUrl: 'https://www.congress.gov/crs_external_products/R/PDF/R46013/R46013.3.pdf',
  },
];

/**
 * Neutral legal-process analysis. This section tests statutory criteria
 * against the documented record and labels the gaps. It recommends no
 * outcome against any person and asserts no element that the record in
 * ENEMY_CASES does not establish.
 */
export const LEGAL_ANALYSIS: {
  id: string;
  title: string;
  body: string;
  sourceUrl: string;
  sourceName: string;
  date: string;
  elements?: { element: string; assessment: string; gap: string }[];
}[] = [
  {
    id: 'capital-punishment-criteria',
    title: 'Capital punishment — statutory criteria (neutral process analysis)',
    body:
      'Under the Federal Death Penalty Act, death is available only after conviction of a capital offense (a defined set, principally certain homicides, plus espionage and treason under 18 U.S.C. § 3591(a)(1)), a separate sentencing hearing, proof of the required intent, proof beyond a reasonable doubt of at least one statutory aggravating factor from § 3592, and a unanimous jury determination that aggravating factors outweigh mitigating factors (§ 3592(a) lists mitigation including impaired capacity, duress, minor participation, equally culpable defendants not facing death, and lack of significant prior criminal record). The Attorney General must authorize seeking death. Nothing in the ENEMY_CASES record — impeachments ending in acquittal, a business-records conviction, dismissed charges, civil findings, settlements — is a capital conviction or satisfies these criteria, and this ledger draws no contrary conclusion. The analysis is included so readers can see exactly how far the documented record is from the statutory threshold, and why lawful remedies here run through elections, impeachment, regulation, and ordinary courts.',
    sourceUrl: 'https://uscode.house.gov/us/usc/119-136/t18/s3592',
    sourceName: '18 U.S.C. § 3592 (see also CRS R42096)',
    date: '2026-12-30',
    elements: [
      { element: 'Capital offense conviction', assessment: 'No case in this ledger contains one.', gap: 'Threshold element absent; analysis stops here for every listed person.' },
      { element: 'Statutory aggravating factor (§ 3592(b)–(c))', assessment: 'Not reached without a capital conviction and noticed aggravators.', gap: 'No noticed aggravator exists in this record.' },
      { element: 'Weighing vs mitigation, unanimous jury', assessment: 'Procedural stage never entered.', gap: 'Mitigation would in any event require individualized proof.' },
      { element: 'Treason/espionage track (§ 3591(a)(1), § 3592(b))', assessment: 'No treason or espionage charge or conviction appears in this record; impeachment articles are not criminal charges.', gap: 'Constitutional treason requires levying war or adhering to enemies with two witnesses to the same overt act — not alleged in any filing in this file.' },
    ],
  },
  {
    id: 'crimes-against-humanity-art7',
    title: 'Crimes against humanity — ICC Rome Statute Article 7 elements vs this record',
    body:
      'Article 7 requires an enumerated act (murder, extermination, enslavement, deportation/forcible transfer, severe deprivation of liberty, torture, specified sexual violence, persecution on protected grounds in connection with another Article 7 act or ICC crime, enforced disappearance, apartheid, or other inhumane acts of similar character intentionally causing great suffering) committed as part of a widespread or systematic attack directed against a civilian population, pursuant to a state or organizational policy, with knowledge of the attack. Tested element-by-element against the ENEMY_CASES record, the elements are not established for any listed person: the record contains election, financial, privacy, competition, and copyright matters, plus association records — not proof of an Article 7 attack, policy, or enumerated act. Jurisdiction is a further gap: the United States is not a State Party to the Rome Statute, and the ICC is complementary to national courts. Labeling these gaps is the point of the section: grave legal terms must not be used as rhetoric where their elements are unproven.',
    sourceUrl: 'https://legal.un.org/icc/statute/99_corr/2.htm',
    sourceName: 'Rome Statute, Article 7 (UN legal text); jurisdiction note: Human Rights Watch Q&A',
    date: '2026-12-30',
    elements: [
      { element: 'Enumerated act (Art. 7(1)(a)–(k))', assessment: 'No act in this record is charged or found as an Article 7 act by any court.', gap: 'Civil/regulatory findings and one business-records conviction do not map onto the enumerated list.' },
      { element: 'Widespread or systematic attack on a civilian population', assessment: 'Not established in this record.', gap: 'No finding of a course of conduct involving multiple Article 7 acts against a civilian population.' },
      { element: 'State or organizational policy (Art. 7(2)(a))', assessment: 'Not established in this record.', gap: 'No policy document or finding in this file directs such an attack.' },
      { element: 'Knowledge of the attack', assessment: 'Not reached; depends on the elements above.', gap: 'Mens rea cannot be assessed without the act and attack elements.' },
      { element: 'ICC jurisdiction and complementarity', assessment: 'US is not a State Party; ICC acts only where national courts are unwilling or unable genuinely to proceed, or via territoriality/Security Council routes.', gap: 'No referral, territorial nexus, or complementarity determination exists in this record.' },
    ],
  },
  {
    id: 'charges-vs-findings',
    title: 'Charges vs findings — how to read this ledger',
    body:
      'An impeachment is a charge; only a two-thirds Senate vote convicts. An indictment is a charge; dismissal is neither conviction nor acquittal on the merits. A settlement resolves charges or claims without a trial finding and often without admission. A civil liability finding uses a preponderance standard and is not a criminal conviction. A regulatory decision is a finding by an agency, subject to court appeal. An allegation-unverified item is carried only to be labeled, never scored. Every claim in ENEMY_CASES carries its exact status so no reader has to guess which kind of paper they are looking at.',
    sourceUrl: 'https://www.senate.gov/about/powers-procedures/impeachment.htm',
    sourceName: 'U.S. Senate — About Impeachment',
    date: '2026-12-30',
  },
];
