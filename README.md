# ai-pseo-directory

Playbook + starter scaffold for a **programmatic SEO data directory** focused on AI tools. Three machine-projected page archetypes from one structured JSON dataset:

| Archetype | Example query | Example page |
| --- | --- | --- |
| **Alternatives** | `chatgpt alternatives` | Best ChatGPT Alternatives in 2026 (Tested) |
| **VS comparisons** | `claude vs chatgpt` | Claude vs ChatGPT: Which Should You Use? |
| **Compatibility matrix** | `does midjourney run on linux` | Does Midjourney Run on Ubuntu? Yes — Here's How |

**Read [PLAN.md](./PLAN.md) first** — it is the full playbook: strategy, keyword math, quality gates against Google's scaled-content-abuse policy, the Astro build pipeline, the JSON-LD implementation, and the ads + affiliate revenue model with a worked month-12 scenario.

## Repository map

```text
data/
├── schemas/            # JSON Schema contracts (the data layer's rules)
│   ├── tool.schema.json
│   ├── comparison.schema.json
│   ├── compatibility.schema.json
│   └── alternatives.schema.json
├── platforms.json      # canonical OS/chip registry (compatibility axes)
├── tools/              # one JSON record per AI tool (7 samples included)
├── comparisons/        # VS-page editorial overlays
├── compatibility/      # per tool x platform support records
└── alternatives/       # alternatives-page editorial overlays
templates/              # Astro page templates for the three archetypes
scripts/generate-pages.mjs   # validates the dataset + enumerates all page candidates
```

## How it fits together

```text
JSON data layer ──> validation (schemas + generate-pages.mjs) ──> Astro getStaticPaths()
      ^                                                                   |
      |                                                                   v
 human verification cadence                                        static HTML pages
 (last_verified + sources on every record)                        + sitemap + JSON-LD
```

- **Tool records** are the single source of truth (name, vendor, pricing, platforms, API, affiliate flags).
- **Editorial overlays** (comparisons / alternatives / compatibility) add the human judgment layer. A page is generated **only** when its overlay has `status: "published"` — that is the mechanical quality gate.
- **`pages-manifest.json`** (generated) lists every published URL plus every candidate combination still to enrich — your working queue.

## Quick start

1. Create the Astro app at the repo root so the templates' `/data/...` globs resolve:
   ```bash
   npm create astro@latest .
   ```
2. Copy the three files from `templates/` into `src/pages/compare/`, `src/pages/alternatives/` and `src/pages/compat/` (rename each to `[slug].astro`).
3. Run the planner:
   ```bash
   node scripts/generate-pages.mjs
   ```
4. Build and deploy to any static host (Cloudflare Pages / Netlify / Vercel free tiers all work). Add `@astrojs/sitemap`.

## Sample data disclaimer

The seven tool records and three sample pages are **illustrative starter data compiled at scaffold creation**. AI tool pricing, plans and platform support change frequently — every record carries `last_verified` and `sources` for exactly this reason. Re-verify before publishing anything. Affiliate commission structures likewise change constantly; confirm current terms in each partner portal before publishing rates.
