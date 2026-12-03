# Programmatic SEO Data Directory — Playbook (AI Tools Edition)

**Stack:** Astro (static output) · JSON data layer · GitHub Actions CI · display ads + affiliate
**Operator model:** solo founder, 15–20 h/week
**This repo is the scaffold:** schemas, sample records, page templates and the page planner live alongside this plan. See [14. Repo map](#14-repo-map).

---

## 0. TL;DR

| Question | Answer |
| --- | --- |
| What are we building? | A static directory of three machine-projected page types: **"[Tool] alternatives"**, **"[Tool A] vs [Tool B]"**, and **"Does [Tool] run on [OS/chip]?"** — every page generated from one structured JSON dataset of AI tools |
| Why AI tools? | New tools launch monthly and every launch creates dozens of missing comparisons; search intent is commercial; vendors pay recurring affiliate commissions |
| Corpus at launch | ~150-tool dataset → ~2,130 quality-gated pages (150 alternatives + 780 tier-1 comparisons + ~1,200 compatibility) |
| Month-12 target | ~60k monthly pageviews → ~$2,600/mo blended (ads ~$1,080 + affiliate ~$1,512; illustrative model in §10) |
| Core discipline | No page ships until its editorial overlay passes the quality gate (§8). That is what keeps a pSEO site out of Google's "scaled content abuse" crosshairs |

## 1. The model in one page

Programmatic SEO (pSEO) means you maintain a **dataset, not a blog**. Pages are *projections* of the dataset through templates: add one tool record, and the system knows it belongs on an alternatives page, in hundreds of potential comparison pages, and in a compatibility matrix. The work shifts from "write articles" to "keep the best-verified dataset in the niche and let templates do the rest."

Why this compounds in the AI-tools niche specifically:

- **Combinatorial demand.** Every new tool multiplies the number of "X vs Y" and "alternative to X" searches people make. A niche with 300 active tools is a comparison space with tens of thousands of queries, most of them long-tail and barely contested.
- **Churn creates freshness demand.** Pricing, models and platform support change monthly. Searchers actively seek pages that say "verified this month," which rewards an operation that re-verifies data on a schedule — a moat generic blogs do not build.
- **Commercial intent throughout.** People searching "claude vs chatgpt" or "best jasper alternative" are choosing what to pay for. That is the highest-value traffic class for both affiliate commissions and display ads.
- **Low content ceiling.** Comparison and compatibility pages need *structured judgment*, not long essays. A solo founder with a good template can cover hundreds of queries a solo blogger cannot.

The flywheel: dataset → generated pages → rankings → revenue funds data verification → fresher dataset → better rankings and trust. Non-goals: no scraped reviews, no auto-generated filler prose, no doorway pages with nothing unique on them. Those are what get pSEO sites deindexed; §8 is the survival layer.

## 2. The three page archetypes

| Archetype | Search intent | Example query | Example H1 | Funnel stage | Primary revenue |
| --- | --- | --- | --- | --- | --- |
| Alternatives to X | Commercial investigation, "switcher" intent | `chatgpt alternatives`, `jasper alternatives free` | The 7 Best ChatGPT Alternatives in 2026 (Tested) | Mid–bottom | Affiliate + ads |
| X vs Y | Bottom-funnel decision | `claude vs chatgpt`, `runway vs midjourney` | Claude vs ChatGPT: Which Should You Use in 2026? | Bottom | Affiliate + ads |
| Does X run on Y | Informational, very long tail | `does midjourney run on linux`, `chatgpt mac app apple silicon` | Does Midjourney Run on Linux (Ubuntu)? Yes — Here's How | Top | Ads + internal linking |

**Alternatives pages** are the affiliate router: a ranked, justified list where every card carries a tracked link. The ranking *reasons* (best_for, key_differentiator) are the editorial layer that makes the page worth ranking.

**VS pages** are the money pages. Verdict first, then a head-to-head table with a named winner per dimension, quick facts (pricing, free tier, API, platforms), FAQ, and CTAs on both tools. Even when one tool has no affiliate program, the page earns from display ads and from routing switchers to tools that do.

**Compatibility pages** ("Does [Software] run on [OS/Chip]?") look low-value but do three jobs: they absorb extremely specific long-tail queries with almost no competition; they form the internal-link mesh that gets hundreds of sibling pages crawled; and they build the "this site actually tests things" trust that lifts the commercial pages. Monetize with display ads, and where support = no, route to workarounds or alternatives (affiliate opportunities).

## 3. Keyword universe and the combinatorial math

With **n** tools in the dataset and **m** platform keys in the registry:

| Page type | Formula | n = 150, m = 20 |
| --- | --- | --- |
| Alternatives | n | 150 |
| X vs Y candidates | n × (n−1) ÷ 2 | 11,175 |
| Compatibility cells | n × m | 3,000 raw |

Do **not** build 11,175 pages. Publish subsets in tiers:

- **Tier 1 comparisons:** the top ~40 tools by search demand, pairwise → 780 pages. These carry nearly all "x vs y" volume.
- **Tier 2:** comparisons where one side is a top-40 tool — generate on demand as candidates, enrich only when the keyword queue shows impressions.
- **Compatibility after intent filter:** ~1,200 of the 3,000 cells make sense as pages (desktop OS/chip combos people actually search; skip nonsense cells). Total launch corpus ≈ 2,130 pages.

**Prioritization rubric (0–10 per candidate page):** estimated volume 40% · commercial intent 25% · competition 20% · data confidence 15%. Export the candidate list from `scripts/generate-pages.mjs` (`pages-manifest.json`), join a keyword CSV (Ahrefs/Semrush/Keyword Chef), score, and work the queue top-down.

**Volume validation caveat:** no keyword tool has reliable numbers for individual "[tool] vs [tool]" queries. Validate the *pattern* ("ai tools comparison" head terms, "vs" modifier volumes) and assume the long tail. The compatibility archetype is the safest bet: "does X run on Y" queries are verifiable in autocomplete and People-Also-Ask boxes even when tools show zero volume.

## 4. The data layer: JSON schemas as the single source of truth

Pages are projections; the dataset is the product. Four contracts live in `data/schemas/`:

| Contract | File | Feeds |
| --- | --- | --- |
| Tool record (single source of truth) | `tool.schema.json` | Everything: name, vendor, pricing, platforms, API, ratings, affiliate flags |
| Platform registry | `data/platforms.json` | The compatibility matrix axes (OS/chip keys) |
| VS overlay | `comparison.schema.json` | Verdict, dimensions, FAQ per pair |
| Compatibility record | `compatibility.schema.json` | Support status, method, requirements per tool × platform |
| Alternatives overlay | `alternatives.schema.json` | Curated ranking per tool |

Field philosophy — the three fields that make this work:

1. **`last_verified` (required everywhere).** Every record carries the date a human last confirmed it. Pages render a "Data last verified" stamp. Hot tools get re-verified weekly, the rest monthly.
2. **`sources` (required everywhere).** Every claim traces to an official pricing page, docs or changelog. If you cannot source it, it does not ship.
3. **`status` (draft / published / paused).** The publishing gate: overlays with `status: draft` never generate pages. `paused` pages stay live but noindexed. This single field enforces the quality bar mechanically instead of by discipline.

The **overlay pattern** is the key idea: base facts (name, pricing, platforms) render automatically from tool records, but each page type requires a human *editorial overlay* — a verdict, five+ judged dimensions, an FAQ — before the page flips to published. You get programmatic scale without programmatic sameness.

## 5. Build pipeline (Astro static output)

Astro renders everything to plain HTML at build time — no server, no database, near-zero hosting cost even at 20k+ pages.

```text
repo/
├── data/                  # the dataset (schemas, tools, overlays)
├── templates/             # the three page archetypes (copy into src/pages/)
├── scripts/generate-pages.mjs   # validates + enumerates the page universe
└── site/                  # Astro app: npm create astro@latest
    └── src/pages/
        ├── tools/[slug].astro        # hub pages
        ├── compare/[slug].astro      # vs pages        (from templates/)
        ├── alternatives/[slug].astro # alternatives    (from templates/)
        └── compat/[slug].astro       # compatibility   (from templates/)
```

Mechanics, all shown in the template files:

- **`getStaticPaths()`** reads the JSON data layer and returns one route per published record. A page exists only if its overlay is published — the gate lives in code, not in memory.
- **`@astrojs/sitemap`** emits the sitemap automatically from generated routes.
- **Validation in CI (GitHub Actions):** committed at `.github/workflows/build.yml`. On every push and PR: a JSON syntax gate over `data/`, then `generate-pages.mjs` contract checks, then `pages-manifest.json` is uploaded as a build artifact (your keyword-queue input). The `npm ci` + `astro build` steps self-skip until the Astro app exists at the repo root, so the workflow is green from the first commit. A bad record means a red build — never a broken live site. Upgrade path: once the Astro app exists, `npm i -D ajv` and add a schema-validation step that maps each `data/` directory to its contract in `data/schemas/` before the build.

```yaml
# .github/workflows/build.yml — the real file is committed in this repo; shape:
on: { push: { branches: [main] }, pull_request: { branches: [main] } }
steps:
  - node scripts/generate-pages.mjs      # JSON gate + contract checks (always)
  - upload pages-manifest.json artifact  # candidate queue input
  - npm ci && npx astro build            # self-skips until package.json exists
  # deploy: Cloudflare Pages / Netlify / Vercel — free tiers all handle static
```

- **Deploys:** Cloudflare Pages, Netlify or Vercel free tier; builds of 2–5k pages take well under a minute. Static output also survives traffic spikes (a viral comparison) with no server to fall over.
- **Incremental publishing:** because generation is data-driven, "publishing" is editing JSON and committing. Nothing else to operate.

## 6. On-page anatomy (what each template renders)

Common to all three archetypes:

- **H1 with the year** and a modifier that matches intent ("Tested", "Which Should You Use").
- **Freshness stamp** — "Data last verified 2026-XX-XX" near the H1. This is a conversion and trust element, not decoration.
- **Breadcrumb** + BreadcrumbList JSON-LD.
- **Internal-link mesh:** every page links to (a) the hub pages of both tools, (b) 3–4 sibling pages of the same archetype, (c) one page of a different archetype. Hub pages (`/tools/[slug]/`) link out to *all* of a tool's alternatives/compat/vs pages — this hub-and-spoke is what gets thousands of long-tail pages crawled and indexed without backlinks.

Per archetype:

- **VS:** verdict box above the fold (the actual answer, not "it depends"), head-to-head table with a winner chip per row, per-dimension notes, quick-facts table (price, free tier, API, platforms), FAQ (accordion), dual CTA.
- **Alternatives:** curation criteria section ("how we chose"), ranked cards with best_for + key_differentiator + entry price, CTA per card, FAQ.
- **Compatibility:** support badge (Yes / Partial / No) first, requirements table, numbered install steps, limitations, "if it doesn't run" workarounds block, sources, and sibling compatibility pages for the same tool (the matrix cross-links itself).

## 7. Structured data (JSON-LD)

| Page type | Schema types to emit |
| --- | --- |
| Tool hub | `SoftwareApplication` (with `operatingSystem`, `offers`), `BreadcrumbList` |
| VS page | `BreadcrumbList`, `FAQPage` |
| Alternatives | `ItemList` (ranked), `FAQPage`, `BreadcrumbList` |
| Compatibility | `SoftwareApplication` + `operatingSystem`, `BreadcrumbList` |

Implement exactly as shown in the templates: `<script type="application/ld+json" set:html={JSON.stringify(...)} />` in Astro. Two honest caveats: since August 2023 Google shows **FAQ rich results only for authoritative government/health sites** — ship the markup anyway (it costs nothing and aids machine comprehension), but do not expect FAQ snippets. And only emit `aggregateRating` from *citable* review counts (G2/Capterra with a source link); never invent scores.

## 8. Quality gates — the survival layer

In March 2024 Google introduced its **"scaled content abuse"** spam policy: mass-produced pages created primarily to manipulate rankings, with little unique value, are a deindexing risk regardless of how they were made. A pSEO site lives or dies on whether its pages would still be worth visiting if they were hand-written. The gates, all mechanical:

1. **Overlay minimums (enforced by schema + CI):** verdict summary ≥ 120 chars; ≥ 5 judged dimensions with ≥ 40-char notes each; ≥ 2 FAQ entries with ≥ 50-char answers; alternatives intro ≥ 150 chars. A page that cannot clear these stays `draft`.
2. **No page without a reason.** `generate-pages.mjs` outputs candidates — you *enrich*, then publish. The candidate queue is never auto-published.
3. **First-hand signals on top pages.** Screenshots from your own accounts, a short "how we tested" block, concrete observations ("Claude held the brief's tone across a 3,000-word draft with no steering"). Add these manually to the top ~100 pages; they differentiate against every template site in the SERP.
4. **Uniqueness budget.** Templates vary modules by archetype and by data (winner chips, requirements tables, workarounds). Two published pages must not be boilerplate-identical; the overlay content guarantees this.
5. **Prune rule.** Any page with zero Search Console impressions after 90 days gets noindexed or deleted. Index bloat is the silent killer of pSEO sites; keep the index clean on a schedule.

Add an author box and a public methodology page ("how we verify data") — E-E-A-T signals are cheap to add and this niche rewards verifiability.

## 9. Launch, indexing and the first backlinks

- **Domain:** brandable, no tool names in the domain (trademark exposure, and it caps the brand). Tool names in page titles/H1s is standard nominative use and is fine.
- **Tiered publishing:** ship 200–400 pages per week, not 2,000 at once. Crawl budget and internal equity distribute better, and you can fix template issues before they replicate across the corpus.
- **Sitemaps:** one shard per archetype behind a sitemap index (limit is 50k URLs per file — you have years of headroom). Submit in Search Console; URL-inspect the 20 hub pages at launch.
- **First links, solo-friendly:** pitch the site as a data source — AI tool vendors happily link to credible comparison pages ("as featured on"); pitch roundup-style pages to newsletters in the niche; answer journalist requests (Qwoted/Featured) as the "AI tool data" source; participate honestly where your audience already hangs out. Ten real links beat a hundred directory submissions.
- **Expectations:** long-tail compat pages typically surface in 2–6 weeks; head terms like "chatgpt alternatives" take 3–6+ months. The plan's revenue model assumes month-12 traffic, not month-3.

## 10. Monetization: display ads + affiliate, layered

**Ad ladder** (verify current requirements before applying):

| Network | Entry threshold (approx — verify) | Fit for this site |
| --- | --- | --- |
| Ezoic | None | Day one; lower RPMs but real data |
| Journey by Mediavine | Below Mediavine's main threshold (~10k sessions) | First "premium" step |
| Monumetric | ~10k pageviews | Alternative first step |
| Mediavine | ~50k sessions/30 days | The month-6..12 target |
| Raptive | ~100k pageviews | Tier above Mediavine |

Commonly reported display RPMs for US-heavy tech/AI audiences run roughly **$10–45** depending on season, geo mix and layout; treat all RPM figures as ranges, not promises. Compat and alternatives pages are the best ad inventory (multi-section pages, tables keep users scrolling); keep comparison tables above the fold regardless of ad slots.

**Affiliate layer.** The chat giants (ChatGPT, Claude, Gemini) have no affiliate programs — monetize those pages with ads and route switchers to tools that do pay. Programs that exist in the AI niche (structures change constantly — verify current terms in each partner portal before publishing):

| Vendor | Program | Typical structure (verify) |
| --- | --- | --- |
| Jasper | PartnerStack | ~25–30% recurring for the first 12 months |
| Writesonic | PartnerStack/in-house | ~30% recurring |
| Copy.ai | in-house | ~40% of the first year (historical) |
| Synthesia | PartnerStack | Flat per conversion |
| Murf, Descript, ElevenLabs | mixed | 15–25% or flat per signup |
| Notion (AI add-on) | PartnerStack | ~50% of the first 12 months (historical) |

**Placement:** verdict-box CTA and "Visit" column on VS pages; every ranked card linked on alternatives pages; workarounds and alternatives blocks on compatibility pages; "top picks" widget on hub pages. Mark outbound monetized links `rel="sponsored nofollow"`, put an FTC disclosure line above the first CTA and near link clusters, and respect each program's terms (no brand-name bidding, no cookie-stuffing tricks).

**Worked month-12 model (illustrative — every assumption is a dial you will tune with real data):**

60,000 monthly pageviews. Ads at an $18 blended RPM → **$1,080/mo**. High-intent share (VS + alternatives) 40% → 24,000 PVs; outbound affiliate CTR 6% → 1,440 clicks; merchant conversion 3% → ~43 orders; $35 average commission → **~$1,512/mo**. Blended ≈ **$2,592/mo**.

| Blended RPM | Ads | Affiliate (same funnel) | Total/mo |
| --- | --- | --- | --- |
| $12 | $720 | $1,512 | $2,232 |
| $18 | $1,080 | $1,512 | $2,592 |
| $25 | $1,500 | $1,512 | $3,012 |

The affiliate layer is why you build *commercial* pages and not just info pages: it roughly doubles blended revenue at the same traffic, and it is the layer that keeps working if ad rates dip. For EEA/UK traffic, Google ad serving requires an IAB TCF-certified consent management platform — set it up at the network application stage, not after.

## 11. The 12-week solo roadmap (15–20 h/week)

| Week | Focus | Deliverables |
| --- | --- | --- |
| 1 | Niche carve-out + dataset seed | Pick a wedge (e.g. "AI video tools" or "AI coding tools"), 100-tool seed list from launch feeds/directories, SERP audit of the 10 queries you most want |
| 2 | Data foundation | Schemas finalized (this repo), 20 tool records fully verified with sources, domain registered, applications to 5 affiliate programs |
| 3 | Build | Astro app at repo root, three templates wired and pixel-perfect, methodology page, author box |
| 4 | Tier-1 corpus | Top-40 tool set locked; VS overlays written for the 50 highest-priority pairs |
| 5 | Launch corpus | Publish ~500 pages (tier-1 VS + all alternatives + top compat), hub pages, full internal-link mesh, sitemaps |
| 6 | Indexing | Search Console verified, sitemap index submitted, manual inspection on hubs, robots finalized |
| 7 | Compat scale | +700 compatibility pages behind a verification pass (every `last_verified` touched by a human) |
| 8 | Content ops | Weekly re-verification cadence running; changelog-style "what changed" blocks begin |
| 9 | Monetize v1 | Ad network application (Ezoic or Journey), affiliate deep links live with disclosures + `rel="sponsored"`, GA4 outbound-click events |
| 10 | Links | Vendor "featured on" outreach, newsletter pitches, journalist-request answers; target 10 real backlinks |
| 11 | Analyze + prune | GSC query mining, noindex/delete zero-impression pages, double down on the archetype that won |
| 12 | Review | Rebuild the keyword queue from real impressions; plan the next 500 pages; document your own playbooks |

## 12. KPIs and measurement

| Metric | Source | M3 target | M6 target | M12 target |
| --- | --- | --- | --- | --- |
| Indexation rate (indexed ÷ published) | GSC sitemap report | 40% | 70% | 80% |
| Impressions / month | GSC | 15k | 120k | 400k |
| Avg position, tier-1 "[a] vs [b]" | GSC | top 25 | top 12 | top 6 |
| Blended RPM | ad network | n/a (below thresholds) | $8–12 | $15–25 |
| Affiliate EPC | partner dashboards | baseline | $0.40 | $0.80 |
| Pages with zero impressions in 90d | GSC | < 40% | < 30% | < 25% |

One dashboard habit from day one: a weekly export of GSC queries matched back to pages. It tells you which candidates to enrich next, which templates underperform, and it *is* your keyword queue.

## 13. Risks and mitigations

| Risk | Early signal | Mitigation |
| --- | --- | --- |
| Scaled content abuse hit | Sitewide impressions collapse after a core/spam update | §8 gates: overlay minimums, prune rule, first-hand content; never auto-publish candidates |
| AI-tool churn (pricing/plans change monthly) | Stale `last_verified` dates | Weekly cadence on hot tools; visible verification stamps; changelog blocks |
| Affiliate program termination or ban | Email from network / tracking drop | Read every TOS before applying; diversify across 5+ programs; no brand bidding |
| Trademark complaints | Vendor cease-and-desist | No tool names in domain/logo; factual nominative use in titles only; honor logo usage rules |
| SERP volatility on head terms | Rank swings on "alternatives" queries | Three archetypes diversify intent; long tail is the volume base, not the head |
| Data errors erode trust | Correction emails, bounce spikes | `sources` required per record; "report a correction" link on every page; fix fast and publicly |

## 14. Repo map

```text
ai-pseo-directory/
├── PLAN.md                        # this playbook
├── README.md                      # quick start + roadmap
├── data/
│   ├── schemas/
│   │   ├── tool.schema.json           # single source of truth per tool
│   │   ├── comparison.schema.json     # VS overlay contract
│   │   ├── compatibility.schema.json  # compat matrix contract
│   │   └── alternatives.schema.json   # alternatives overlay contract
│   ├── platforms.json                 # OS/chip registry (matrix axes)
│   ├── tools/                         # 7 sample records: chatgpt, claude, gemini,
│   │                                  # perplexity, midjourney, runway, jasper
│   ├── comparisons/chatgpt-vs-claude.json
│   ├── compatibility/midjourney-on-linux-ubuntu-lts.json
│   └── alternatives/chatgpt-alternatives.json
├── templates/
│   ├── tools-page.astro           # copy to src/pages/tools/[slug].astro (hub)
│   ├── comparison-page.astro      # copy to src/pages/compare/[slug].astro
│   ├── alternatives-page.astro    # copy to src/pages/alternatives/[slug].astro
│   └── compatibility-page.astro   # copy to src/pages/compat/[slug].astro
├── scripts/
│   └── generate-pages.mjs         # validates dataset, enumerates candidates,
│                                  # writes pages-manifest.json
└── .github/workflows/build.yml    # CI: JSON gate → contract checks → astro build
```

**Next steps checklist:** create the Astro app at the repo root so `/data/...` globs resolve · replace sample records with your verified 100-tool dataset · run `node scripts/generate-pages.mjs` · enrich the top 50 candidates · deploy to Cloudflare Pages.
