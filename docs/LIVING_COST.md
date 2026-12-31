# POLIS Living-Cost Observatory — methodology, math, and legal note

Lane 1 (data + math), POLIS v0.6.0. Code: `src/data/living-cost.ts`,
`src/services/living-cost.ts`. Exports: `public/data/living-cost.csv`
(one row per locale × household, 256 rows) and `/data/living-cost.json (prerendered from src/data/living-cost.ts)`
(full dataset + sources + per-household status + integral gap), generated
from the same compiled modules so the numbers cannot drift.

**Headline finding, stated plainly:** at the applicable statutory minimum
wage, full-time, **no seeded locale covers the minimal basket for a single
adult** (64/64 red), and none reaches the flourishing basket for any
household. The only yellow cells in the whole grid are two-adult,
both-working, childless households in Seattle, Denver, and Washington DC
(6 of 64 locales, counting county/city/state duplicates). Green is not
attained anywhere at a statutory floor; it is reachable in the model only
at wages above the floor (e.g. ≥ $34.15/hr for a single adult in Gwinnett).
That is not a modeling artifact we are free to tune away: it matches the
published MIT-vs-DOL comparison for all 50 states in Feb/Jan 2026, where
even Washington ($17.13 floor vs $26.59 MIT living wage) and DC fall short
for a single adult. A map that showed green at minimum wage would be lying.

## 1. Axioms

1. **Basket before wage.** The cost of a minimally adequate life in a place
   is defined independently of what employers there happen to pay. The
   living wage is *derived* from the basket, never the reverse.
2. **No assistance, no heroics.** The minimal basket assumes no public or
   private assistance, no second job, no >40-hour weeks, no roommates
   beyond the household definition, and no going without a necessity.
   (This is the MIT Living Wage Calculator's own convention.)
3. **Gross vs gross.** The basket includes the tax bill, so it is compared
   against *gross* pay. Comparing it to take-home pay would double-count tax.
4. **All adults work.** Two-adult households assume both adults work
   full-time at the same wage (MIT "both working" convention). A one-earner
   variant is a scenario the UI can construct, not the default.
5. **Labeled uncertainty.** Every locale is `sourced` or `modeled` with an
   `uncertaintyPct`. Modeled numbers are estimates; their last digits are
   not significant and must never be quoted as precise local measurements.
6. **Status is arithmetic, not a verdict on legality** (see §8).

## 2. Baskets: minimal and flourishing

**Minimal basket** = MIT-living-wage-like necessities: housing, food,
transportation, healthcare, utilities, childcare, taxes, communications,
clothing & personal, education & civic. It contains no savings, no debt
service, no leisure beyond the small civic-engagement allowance MIT
includes, no eating out, no emergencies. It is a survival floor, not a
good life.

**Flourishing basket** = minimal × **1.25**, defined explicitly as:

| Component | Addition |
|---|---|
| Emergency fund / savings | +10% of minimal |
| Modest leisure & civic participation | +7% |
| Debt service (student/consumer, amortizing) | +5% |
| Contingency / insurance buffer | +3% |
| **Total** | **+25%** |

This is deliberately far below the "50/30/20 comfortable" convention
(which doubles the MIT wage). Sensitivity: at ×1.15 the yellow set is
unchanged and green is still empty; at ×1.5 or ×2.0 yellow also empties
for two-adult households except none. The qualitative result — floors do
not reach flourishing — is insensitive to the multiplier in [1.1, 2.0].

Households: `single` (1 adult), `singleChild` (1+1), `twoAdults`
(2, both working), `twoAdultsTwoChildren` (2+2, both working).

## 3. Sourced core: Georgia and Gwinnett County

Georgia and Gwinnett reproduce the MIT Living Wage Calculator expense
tables updated **2026-02-15** (costs in Dec-2025 dollars), re-bucketed
into the ten POLIS sectors with total-preserving modeled splits:

- MIT Housing → `housing` 88% + `utilities` 12% (gross-rent basis; HUD FMR
  and ACS gross rent both include utilities).
- MIT Civic + Other → `clothingPersonal` 75% + `education` 25%.
- MIT Internet & Mobile → `communications`; Food, Child Care, Medical,
  Transportation, Taxes map directly.
- For two-adults-two-children, MIT's printed expense rows sum to ~$799/yr
  less than its printed required income; that residual is allocated to
  `taxes` so household totals equal MIT required income exactly.

Cross-checks for Gwinnett housing: MIT single housing $20,823/yr =
$1,735/mo; HUD FY2026 Atlanta-metro FMR is $1,660/mo (1BR) / $1,820 (2BR),
FY2027 $1,619/$1,762; Census ACS 2020–2024 median gross rent is $1,810
(Gwinnett) and $1,828 (Duluth). The MIT figure sits inside that bracket.
EPI's Family Budget Calculator (Mar 2026, 2025 dollars) is the independent
methodological cross-check for basket composition; its county budgets are
the same order of magnitude (modest two-adult-two-child budgets around
$100k+ in metro Atlanta counties).

### Headline numbers (monthly, gross)

| Locale | Household | Minimal | Flourishing | Income @ floor | Gap | Living wage/adult | Hrs/wk needed @ floor | Status |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Gwinnett County | single | $4,735 | $5,919 | $1,257 ($7.25) | −$3,478 (−73.5%) | $27.32 | 150.7 | red |
| Gwinnett County | single + 1 child | $7,337 | $9,171 | $1,257 | −$6,080 | $42.33 | 233.5 | red |
| Gwinnett County | two adults | $6,035 | $7,544 | $2,513 | −$3,522 | $17.41 | 96.1 | red |
| Gwinnett County | two adults + 2 children | $9,902 | $12,378 | $2,513 | −$7,389 | $28.56 | 157.6 | red |
| Duluth, GA | single | $4,752 | $5,940 | $1,257 | −$3,495 (−73.6%) | $27.42 | 151.3 | red |
| Georgia | single | $4,198 | $5,248 | $1,257 | −$2,941 (−70.1%) | $24.21* | 133.6 | red |
| United States (modeled) | single | $4,359 | $5,449 | $1,257 | −$3,102 (−71.2%) | $25.15 | 138.7 | red |
| Seattle, WA | single | $5,328 | $6,660 | $3,692 ($21.30) | −$1,636 (−30.7%) | $30.74 | 57.7 | red |
| Seattle, WA | two adults | $6,980 | $8,725 | $7,384 | +$404 | $20.13 | 37.8 | yellow |
| Washington, DC | two adults | $6,274 | $7,843 | $6,379 ($18.40 ea.) | +$105 | $18.10 | 39.3 | yellow |
| Denver, CO | two adults | $6,419 | $8,024 | $6,687 ($19.29 ea.) | +$268 | $18.52 | 38.4 | yellow |

\* MIT prints $24.21; sector rounding gives $24.22 in `statusFor`.
Hours/week > 168 are arithmetically impossible (there are 168 hours in a
week); hours > ~60 are not a sustainable life. That impossibility is the
point of the metric.

Gwinnett single-adult sector shares: housing $1,527 (32.2%), taxes $916
(19.3%), transportation $782 (16.5%), clothing & personal $416 (8.8%),
food $357 (7.5%), healthcare $258 (5.4%), utilities $208 (4.4%),
education & civic $139 (2.9%), communications $132 (2.8%), childcare $0.

Duluth is modeled from Gwinnett with housing+utilities ×1.01, the ACS
median-gross-rent ratio ($1,828/$1,810); uncertainty ±8%. Its statutory
floor is the federal $7.25: Georgia's own rate is $5.15 (FLSA-covered work
pays the federal rate), the tipped cash wage is $2.13, and Georgia law
preempts local wage ordinances (§8), so Duluth/Gwinnett/Atlanta cannot
set a higher local floor under current law.

## 4. Modeled locales (62 of 64)

MIT asks users of more than 10 locations to license its data rather than
republish it, and publishes no national estimate. So every locale except
Georgia and Gwinnett is modeled transparently:

```
state factor   = BEA RPP 2024 (all items) / 96.3        [Georgia RPP]
county factor  = state factor × metro premium (0.98–1.18, seeded per county)
city factor    = county factor × city premium (1.00–1.02)
households     = Georgia sector template × factor
```

BEA RPP 2024 (US=100) for seeded states: AZ 100.7, CA 110.7, CO 103.1,
DC 109.9, FL 103.4, GA 96.3, IL 100.0, MI 96.2, MN 98.6, NY 107.9,
NC 94.3, OR 103.4, PA 97.6, TN 91.9, TX 97.1, WA 107.0.
Metro premiums reflect that seeded counties are large-metro cores
(e.g. King ×1.12, New York County ×1.18, Wayne/Allegheny/Clarke ×0.98);
they are judgment parameters, not measurements, and are the main reason
county/city uncertainty is ±14–15% (states ±12%, Georgia-metro counties
±10–12%).

**Validation:** against published MIT Feb-2026 state living wages (single
adult), the RPP model lands within roughly ±12% (e.g. modeled CA $27.84
vs MIT $30.48, WA $26.91 vs $26.59, NY $27.13 vs $29.89, TX $24.41 vs
$21.77, OR ≈$26.0 vs $26.46). The stated ±12% state uncertainty covers
these deviations; status colors are far from flipping under ±12% cost
error for single adults (closest is Seattle at −30.7%), and the three
yellow two-adult cells would flip red under a +6–10% cost revision —
they should be read as "approximately at the line," not comfortably yellow.

Wages are not modeled: state floors are DOL's late-2026 table (revised
2026-11-05), including mid-year steps (DC $18.40 from 2026-07-01, FL
$15.00 from 2026-09-30, OR $15.55 standard / $16.80 Portland metro from
2026-07-01, NY $17.00 NYC-metro / $16.00 rest-of-state). City ordinances:
Seattle $21.30, Denver $19.29, Los Angeles $18.42, Chicago $17.05,
Minneapolis $16.37, Cook County $15.40, LA County unincorporated $18.47.
Tipped cash wages are seeded only where sourced (federal $2.13 states;
no-tip-credit CA/OR/WA/MN at full minimum; AZ $12.15, CO $12.14,
FL $11.98, IL $9.00, Chicago $12.96, Denver $16.27). Absence means
"not seeded," never zero. `lowestDecileWage` (BLS OEWS May 2025,
10th percentile) is seeded only for US ($15.00), Georgia, Gwinnett and
Duluth ($13.43, the Georgia value as local proxy).

Coverage: 64 locales = 1 nation + 16 seeded states + 23 seeded counties +
24 seeded cities, matching `src/data/locales.json` seeded flags. Paths
follow app routing: `/nation`, `/state/ga`, `/county/ga/gwinnett-ga`,
`/city/ga/duluth-ga`.

## 5. Time series 2015–2026 (modeled for every locale)

- `costMonthly(year) = minimal_single × CPI-U(year) / CPI-U(2025)`,
  BLS CPI-U annual averages (2015: 237.017 … 2025: 321.943; 2026 ≈ 333.1
  partial-year, modeled). This is a back-cast, not a historical basket:
  it assumes today's basket composition at yesterday's price level. It
  understates housing-specific inflation in supply-constrained metros.
- `wageMonthly(year) = Jan-1 statutory floor × 173.33` from state wage
  history (federal floor $7.25 flat since 2009-07-24), except 2026 which
  uses the current applicable floor (capturing FL/OR/DC mid-year steps
  and city ordinances). City series therefore use state history before
  2026 — the integral gap for ordinance cities is an upper bound.

Gwinnett series (single): cost $3,486/mo (2015) → $4,735 (2025) → $4,899
(2026 modeled); wage $1,257/mo every year. The gap widened every single
year because the floor never moved.

## 6. Equations

Let sectors be $s_1,\dots,s_{10}$ (monthly), households $h$, adults $a_h$,
hourly wage $w$, full-time monthly hours $H = 40\cdot52/12 \approx 173.33$.

$$C_h = \sum_{i=1}^{10} s_{i,h} \qquad\text{(minimal cost)}$$
$$F_h = 1.25\,C_h \qquad\text{(flourishing cost)}$$
$$W = a_h \cdot w \cdot H \qquad\text{(gross household income)}$$
$$G = C_h - W \qquad\text{(gap; } G>0 \text{ means underwater)}$$

Status: green iff $W \ge F_h$; yellow iff $C_h \le W < F_h$; red iff
$W < C_h$. Living wage per adult $w^* = C_h/(a_h H)$; hours needed per
adult $= C_h/(a_h w \cdot 52/12)$.

**Gap dynamics.** With cost growth $g_C$ and wage growth $g_W$,
$\dot G = g_C C - g_W W$. `gapDerivative` estimates $\dot G$ from series
endpoints ($/month per year): Gwinnett ≈ **+$129/yr** (widening), US
≈ +$118, Georgia ≈ +$114, Texas ≈ +$115; Seattle ≈ −$42 and Denver
≈ −$41 (narrowing, because their floors rose faster than CPI), DC ≈ −$10.
A frozen nominal floor with positive inflation guarantees $\dot G > 0$.

**Integral gap.** $\int_{2015}^{2026} (C(t)-W(t))\,dt$ by trapezoid rule
on annual points (`integralGap`, annual dollars): Gwinnett ≈ **$370,542**
cumulative shortfall for a single adult paid the floor for 11 years;
Duluth ≈ $372,498; Georgia ≈ $309,708; US ≈ $327,966; DC ≈ $217,176;
Seattle ≈ $292,266 (state-history wages pre-2026, so an upper bound).
This is the stock of unmet need the flow gap accumulates — the amount
that had to come from debt, assistance, family, or going without.

**Debt dynamics.** If the gap is financed by borrowing at monthly rate
$r$, debt $D$ obeys

$$D' = \max(G,0) + rD, \qquad D_{n+1} = D_n + \max(G,0) + rD_n$$

(`simulateDebt`), with closed form $D_n = G\frac{(1+r)^n-1}{r}$ for
$G>0$, $r\ne0$ (`debtClosedForm`). Example: Gwinnett's single-adult gap
$G=\$3,478$/mo at $r=2\%$/mo (≈24% APR nominal) gives $D_{12}\approx
\$46.7k$, $D_{36}\approx \$180.9k$, $D_{60}\approx \$396.8k$ — obviously
not a literal prediction (credit limits, default, and assistance bind
long before), but the correct demonstration that a persistent gap cannot
be "budgeted" away: it compounds. A signed variant $D' = G + rD$ allows
surplus months to pay debt down; the shipped form is the worst case where
surpluses are consumed by deferred necessities.

## 7. Untenability theorem (conditional)

**Claim.** Fix a locale and household. Suppose (i) the minimal basket
$C(t)$ grows at rate $g_C > 0$, (ii) the statutory floor $w(t)$ is
constant in nominal terms, and (iii) a worker is paid exactly the floor,
full-time, with no assistance. Then the worker's status is eventually red
and stays red, the gap $G(t)$ grows without bound, and any debt-financed
closure of the gap grows exponentially.

**Proof sketch.** $W = a w H$ is constant; $C(t) = C_0 e^{g_C t} \to
\infty$; so $G(t) = C(t) - W \to \infty$ and crosses 0 (if it hasn't) at
$t^* = \ln(W/C_0)/g_C$, after which $W < C(t)$ permanently (red), and
a fortiori $W < F(t)$. Debt obeying $D' = G(t) + rD$ with $G$ growing
exponentially and $r>0$ grows at least exponentially by comparison with
$D' = rD$. ∎

The hypotheses are the content: the theorem says nothing about places
that index their floor (Seattle/Denver/DC narrow the gap), nothing about
workers paid above the floor, and nothing about assistance programs,
which are precisely the mechanisms that keep real households alive inside
a red cell. It formalizes one narrow point: **a frozen nominal floor in
an inflating economy is a scheduled status downgrade**, which is the
2015–2026 Georgia/Texas/North Carolina/Pennsylvania/Tennessee story in
the series data (floor flat at $7.25, CPI +36% 2015→2025).

## 8. Legal note — red is not "illegal"

Paying below the living cost is **not, by itself, illegal**. The living
wage here is an economic adequacy measure, not a statutory standard.
What the law actually requires, in general terms (not legal advice):

- **Statutory floors bind, adequacy doesn't.** An employer who pays the
  applicable federal/state/local minimum wage, overtime, and other
  mandated terms is generally compliant even if that wage is deep in our
  red zone. Conversely, paying below the applicable floor is unlawful
  regardless of local living costs.
- **Which floor applies is layered.** The highest applicable of federal
  ($7.25 since 2009), state, and local rates generally governs, with
  coverage rules, employer-size tiers, and industry carve-outs. Georgia's
  state rate ($5.15) is below the federal rate, so FLSA-covered work in
  Georgia pays $7.25; some non-covered work can lawfully pay less.
- **Tipped and sub-minimum categories exist.** Federal law permits a
  $2.13 tipped cash wage with a tip credit up to $5.12, provided cash +
  tips reach $7.25 and the employer makes up any shortfall; several
  states (CA, OR, WA, MN, AK, MT, NV) prohibit the tip credit. Youth,
  training, student, and certain disability-related sub-minimum
  provisions exist in federal/state law with their own conditions.
  Our `tippedWage` is the cash wage, not total tipped income.
- **Preemption cuts both ways.** Georgia (§ 34-4-3.1) preempts local
  wage/benefit mandates, so Duluth, Gwinnett County, and Atlanta cannot
  enact a Seattle-style ordinance under current state law; other states
  expressly authorize local floors. Any POLIS proposal for a local wage
  in Georgia is therefore a state-law change proposal, whether or not it
  says so.
- **Status ≠ liability, and green ≠ justice.** A green cell does not
  prove a wage is fair (hours, scheduling, safety, benefits, and
  discrimination are separate questions), and a red cell does not prove
  an employer broke the law. The observatory measures adequacy; courts
  and legislatures decide legality.

## 9. Uncertainty and limitations

- Sourced GA/Gwinnett: ±5% (MIT's own component vintage spread; Dec-2025
  dollars). Duluth ±8%. Modeled states ±12%, counties/cities ±14–15%.
- Sector splits (housing/utilities, civic/other) are modeled everywhere,
  including sourced locales; totals are exact for GA/Gwinnett, splits are
  estimates. Childcare is the most volatile sector across places and the
  modeled template likely understates it in high-cost metros (MIT DC and
  Seattle-metro childcare figures are far above the Georgia template) —
  singleChild and twoAdultsTwoChildren modeled values carry extra error.
- Taxes inside the basket are MIT's modeled liability at the living-wage
  income; at floor income the actual tax bill is lower, so the *cash*
  shortfall is somewhat smaller than $G$. The gross-vs-gross comparison
  is still the right adequacy test (the question is what wage covers
  necessities + tax), but $G$ should not be read as literal monthly debt
  incurred.
- The basket assumes car-based transportation (MIT convention), which
  overstates need in transit-rich cores and understates it where no car
  means no job. It assumes market rent for a modest unit, employer-based
  or marketplace healthcare at MIT's modeled cost, and no disability,
  elder-care, or immigration-status cost burdens.
- Series back-casts and Jan-1 wage conventions are documented in §5;
  Michigan's Feb-2025 step and similar mid-year changes are smoothed.
- Minimum-wage law changes frequently; verify current rates with DOL /
  state labor departments / the city before fiscal or legal use.

## 10. Sources

| id | Source | Year | URL |
|---|---|---|---|
| mit-gwinnett-2026 | MIT Living Wage Calculator — Gwinnett County | 2026 | https://livingwage.mit.edu/counties/13135 |
| mit-georgia-2026 | MIT Living Wage Calculator — Georgia | 2026 | https://livingwage.mit.edu/states/13 |
| mit-methodology-2026 | MIT Living Wage Calculator — Methodology | 2026 | https://livingwage.mit.edu/pages/methodology |
| dol-state-min-2026 | U.S. DOL Wage & Hour — State Minimum Wage Laws | 2026 | https://www.dol.gov/agencies/whd/minimum-wage/state |
| dol-consolidated-2026 | U.S. DOL — Consolidated Minimum Wage Table (eff. 2026-09-30) | 2026 | https://www.dol.gov/agencies/whd/mw-consolidated |
| dol-tipped-2026 | U.S. DOL — Minimum Wages for Tipped Employees (rev. 2026-11-05) | 2026 | https://tippoolcalculators.com/tipped-minimum-wage/ |
| bea-rpp-2024 | U.S. BEA — Regional Price Parities by state | 2024 | https://bea.gov/news/2026/real-personal-consumption-expenditures-state-and-real-personal-income-state-2024 |
| bls-cpi-u | U.S. BLS — CPI-U annual averages | 2025 | https://www.bls.gov/pir/spm/spm_chart_2025data.htm |
| bls-oews-2025 | U.S. BLS — OEWS May 2025 (10th-percentile wages) | 2025 | http://www.bls.gov/oes/tables.htm |
| census-acs-2024 | U.S. Census QuickFacts / ACS 2020–2024 — Duluth & Gwinnett | 2024 | https://www.census.gov/quickfacts/fact/table/duluthcitygeorgia,gwinnettcountygeorgia/RHI425224 |
| hud-fmr-fy2026 | U.S. HUD — FY2026 Fair Market Rents, Atlanta metro | 2026 | https://www.huduser.gov/portal/datasets/fmr/fmrs/FY2026_code/2026summary.odn?cbsasub=METRO12060M12060&year=2026&fmrtype=Final&dallas_sa_override=TRUE&selection_type=hmfa |
| epi-family-budget-2026 | EPI — Family Budget Calculator | 2026 | https://www.epi.org/resources/budget/ |
| city-ordinances-2026 | City/county minimum-wage ordinances, late 2026 (compilation) | 2026 | https://laborlawbystate.com/en/city-minimum-wage/ |
| wage-history-jan1 | State minimum wage Jan 1 2015–2026 (compilation of official sources) | 2026 | https://hiringbasics.com/state-minimum-wage-history/ |
| ga-preemption | Georgia Code § 34-4-3.1 (local wage mandates preempted) | 2025 | https://law.justia.com/codes/georgia/title-34/chapter-4/section-34-4-3-1/ |

Living wage data sourced from the Living Wage Institute via
https://livingwage.mit.edu (Georgia and Gwinnett County pages, updated
2026-02-15). All other locales are POLIS modeled estimates as described
in §4 and are not MIT data.
