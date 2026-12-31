# POLIS — Costs Ledger (v0.9.0, Lane B)

Pricing checked **2026-12-30** (sources per line). Screen twin:
`/meta/costs`. Data twin: `src/data/meta.ts` (`META_COST_*`, `META_FUNDING`).
Actual vs list vs modeled is labeled on every figure.

## Current actual: ~$0/month

Vercel free (Hobby) tier, `gwinnett-townhall.vercel.app` subdomain, no
live DB/auth, no email sending, canvas globe (no tile vendor), seed data
in-repo. Fact, not a business model: Hobby is non-commercial, hard-capped
(100 GB transfer, 1M CDN requests), and there are no backups because
there is nothing server-side to back up.

## Assumptions (modeled, stated to be argued with)

Per monthly active user (MAU): 25 pageviews, ~150 CDN requests, 8.75 MB
transfer, 40 API reads (~0.8 MB DB egress), 2 transactional emails
(digest discipline), 1.5 map loads on self-hosted PMTiles, 0.5 MB
cumulative stored files. Human costs excluded from infra and named below.

## Scenarios — recommended production (Vercel Pro + Supabase Pro)

| Scenario | Vercel | Supabase | Email | Maps+storage | Domain | Misc | **Total/mo** | Per user | Per 1k |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1k MAU | $20 | $25 | $0 | $2 | $1 | $0 | **$46** | $0.0460 | $46.00 |
| 10k MAU | $40 | $30 | $20 | $2 | $1 | $0 | **$93** | $0.0093 | $9.30 |
| 100k MAU | $120 | $75 | $160 | $5 | $1 | $20 | **$381** | $0.0038 | $3.81 |
| 1M MAU | $320 | $3,195 | $1,085 | $20 | $1 | $100 | **$4,721** | $0.0047 | $4.72 |

Notes: Vercel Flat Rate CDN tiers (+$20 @10M req, +$100 @50M, +$300
@150M) drive the hosting steps. Supabase at 1M is dominated by MAU
overage (900k × $0.00325 = $2,925) + compute/egress/storage — at that
scale self-host auth/Postgres or federate locale nodes so no single
org pays a 1M-MAU tax. Email at 100k+ is a top-2 line: digest or die.
Lean column (Hobby + Supabase Free + free email) is ~$1–25/mo up to
10k MAU but pauses, caps, and is non-commercial — fine for rehearsal,
not for a public instrument.

## Line items, list pricing, sources

- **Vercel** — Hobby $0 (100 GB, 1M CDN req, hard caps). Pro $20/mo
  platform fee incl. 1 deploying seat + $20 usage credit + Flat Rate CDN
  base (1M req / 1 TB); tiers +$20/+100/+300; on-demand transfer from
  $0.15/GB. *vercel.com/pricing + plan docs, checked 2026-12-27…30.*
- **Supabase (projected)** — Free $0 (500 MB DB, 50k MAU, 5 GB egress,
  1 GB storage, idle pause). Pro from $25/mo: 100k MAU then
  $0.00325/MAU, 8 GB disk then $0.125/GB, 250 GB egress then $0.09/GB
  (cached $0.03), 100 GB storage then $0.0213/GB, $10 compute credit,
  daily backups. *supabase.com/pricing, checked 2026-12-30.*
- **Domain** — .org at Cloudflare Registrar (at-cost): $8.50 yr 1,
  $11.20/yr renewal ≈ $0.93/mo. *Checked 2026-12-30.*
- **Resend email (projected)** — Free 3,000/mo (100/day). Pro $20/mo
  50k, overage $0.90/1k. Scale $160/mo 200k, $650/mo 1M.
  *resend.com/pricing, checked 2026-12-30.*
- **Maps (open stack)** — MapLibre + Protomaps PMTiles on Cloudflare R2:
  $0.0185/GB-mo from 2027-01-01 (10 GB free), Class B $0.36/M (10M
  free), egress $0. Regional archive = single-digit dollars. Contrast
  Mapbox GL JS: 50k loads free then $5/1k — thousands/mo at 1.5M loads.
  *developers.cloudflare.com/r2/pricing updated 2026-12-30; Mapbox tiers
  checked 2026-12-12.*
- **Storage/bandwidth** — inside the lines above; text-first static
  makes bandwidth a rounding error. Auth MAU and email are the meters.
- **Misc** — modeled allowance $0/$0/$20/$100 (logs, backups, uptime).

## Human costs (the real bill)

Moderation, verification/editorial, legal review, support, data-refresh:
10–50× infra at scale. A 100k-MAU POLIS needs at minimum a part-time
editor/moderator and counsel on retainer for Enemies/Ledger. Budget
people first; servers are the cheap part.

## Funding — no ads, ever

- **Supporters:** 1% of 10k MAU × $5 = $500/mo vs $93 infra. 0.1% of
  1M × $10 = $10,000/mo vs $4,721. Infra sustainability is easy;
  paying humans is the campaign.
- **Locale-node sponsorship:** ~$46/mo/node; library/union/congregation/
  newsroom sponsors, named + capped + disclosed, zero editorial control.
- **Grants + fiscal host** for editorial/verification work.
- **Decentralization as cost architecture:** federated nodes on
  free/Pro tiers syndicate signed static exports; no central MAU tax,
  no single takedown point.
- **Money never buys** ranking, case removal, ratings, or silence.
  Right of reply and correction are free. Sponsors go in the ledger too.
