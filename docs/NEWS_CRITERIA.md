# News Criteria (POLIS v0.5.0)

Five criteria, weighted to 100, applied uniformly to all 24 sources incl. left-leaning outlets. Fox News carries a red/black-list 'propaganda' label explicitly marked **POLIS editorial classification**, with basis + evidence links in `src/data/news.json` and on its source page. The label is removable if the factuality record changes; the numeric score uses the same formula as every other source.

- **Factuality** (30 pts): Accuracy record: failed fact-checks, retractions, court findings of falsity, headline/body match.
- **Bias (distance from center)** (20 pts): Story selection, framing and language lean, news vs opinion separated. Scored as distance, not direction.
- **Ownership & transparency** (15 pts): Who owns/funds it, conflicts disclosed, donor/advertiser firewall.
- **Corrections practice** (15 pts): Visible corrections policy, speed and prominence of fixes, editor's notes.
- **Sourcing standards** (20 pts): Named sources, primary documents linked, anonymous-source discipline, separation of news/opinion.

Bias direction: AllSides/Ad Fontes summaries cited per source; rater disagreement shown. User votes (localStorage) power /news/vote distribution bars + filtration; votes never overwrite editorial scores — both are displayed.
