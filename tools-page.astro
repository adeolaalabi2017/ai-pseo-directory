---
/**
 * templates/tools-page.astro
 *
 * Copy to src/pages/tools/[slug].astro in your Astro project (repo root =
 * Astro root, so the /data/... globs resolve).
 *
 * Renders the hub page for one tool. Hubs are the center of the internal
 * link mesh (PLAN.md section 6): every hub links out to ALL of that tool's
 * pages - the alternatives overlay, every published VS overlay, every
 * published compatibility record - which is how hundreds of long-tail pages
 * get crawled without backlinks. Mobile platform support is covered inline
 * here instead of on dedicated pages (those platform keys have
 * compat_pages: false in data/platforms.json).
 */
import Layout from '../layouts/Layout.astro';

const toolModules = import.meta.glob('/data/tools/*.json', { eager: true });
const cmpModules = import.meta.glob('/data/comparisons/*.json', { eager: true });
const compatModules = import.meta.glob('/data/compatibility/*.json', { eager: true });
const altModules = import.meta.glob('/data/alternatives/*.json', { eager: true });
const registryModules = import.meta.glob('/data/platforms.json', { eager: true });

const tools = {};
for (const mod of Object.values(toolModules)) {
  const t = mod.default ?? mod;
  tools[t.slug] = t;
}

const registryFile = Object.values(registryModules)[0];
const registry = (registryFile.default ?? registryFile).platforms.reduce((acc, p) => {
  acc[p.key] = p;
  return acc;
}, {});

const comparisons = Object.values(cmpModules).map((m) => m.default ?? m);
const compatRecords = Object.values(compatModules).map((m) => m.default ?? m);
const altOverlays = Object.values(altModules).map((m) => m.default ?? m);

export function getStaticPaths() {
  return Object.values(tools).map((tool) => ({
    params: { slug: tool.slug },
    props: {
      tool,
      vsPages: comparisons
        .filter((c) => c.status === 'published' && (c.tool_a === tool.slug || c.tool_b === tool.slug))
        .map((c) => ({ id: c.id, opponent: c.tool_a === tool.slug ? c.tool_b : c.tool_a })),
      compatPages: compatRecords
        .filter((r) => r.support !== 'unverified' && r.tool === tool.slug)
        .map((r) => ({
          id: r.id,
          support: r.support,
          platform: registry[r.platform_key]?.label ?? r.platform_key,
        })),
      altOverlay: altOverlays.find((p) => p.status === 'published' && p.tool === tool.slug) ?? null,
    },
  }));
}

const { tool, vsPages, compatPages, altOverlay } = Astro.props;
const title = `${tool.name} in 2026: Pricing, Platform Support and Alternatives`;
const description =
  `Everything verified about ${tool.name}: entry price, free tier, platform support, every "${tool.name} vs" comparison and the best ${tool.name} alternatives. Data last verified ${tool.last_verified}.`.slice(0, 155);
const price = tool.pricing.entry_price_usd
  ? `$${tool.pricing.entry_price_usd}/mo (${tool.pricing.entry_plan_name ?? 'entry plan'})`
  : tool.pricing.free_tier
    ? 'Free tier'
    : 'See site';

const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: '/tools/' },
      { '@type': 'ListItem', position: 3, name: tool.name },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    applicationCategory: tool.category,
    operatingSystem: tool.platforms.map((p) => p.os).join(', '),
    description: tool.tagline,
    offers: { '@type': 'Offer', price: tool.pricing.entry_price_usd ?? 0, priceCurrency: 'USD' },
    // aggregateRating: only add it once a citable rating_count field exists on
    // the tool record (PLAN.md section 7). Never invent scores.
  },
];
---

<Layout title={title} description={description}>
  <article class="tool-hub">
    <nav class="crumbs" aria-label="Breadcrumb">
      <a href="/">Home</a> &gt; <a href="/tools/">Tools</a> &gt; <span>{tool.name}</span>
    </nav>

    <h1>{tool.name} (2026): Pricing, Platform Support and Alternatives</h1>
    <p class="freshness">
      Data last verified <time datetime={tool.last_verified}>{tool.last_verified}</time>. Sources listed at the bottom.
    </p>

    <p class="tagline"><strong>{tool.tagline}</strong></p>
    <p>{tool.description}</p>

    <section>
      <h2>Quick facts</h2>
      <table>
        <tbody>
          <tr><th>Vendor</th><td>{tool.vendor}</td></tr>
          <tr><th>Category</th><td>{tool.category}</td></tr>
          <tr><th>Entry price</th><td>{price}</td></tr>
          <tr><th>Free tier</th><td>{tool.pricing.free_tier ? 'Yes' : 'No'}</td></tr>
          <tr><th>API</th><td>{tool.api_available ? 'Yes' : 'No'}</td></tr>
        </tbody>
      </table>
    </section>

    <section>
      <h2>What it does</h2>
      <ul>{tool.features.map((f) => <li>{f}</li>)}</ul>
      <h3>Typical use cases</h3>
      <ul>{tool.use_cases.map((u) => <li>{u}</li>)}</ul>
    </section>

    <section>
      <h2>Where {tool.name} runs</h2>
      <table>
        <thead>
          <tr><th>Platform</th><th>Supported</th><th>How</th><th>Notes</th></tr>
        </thead>
        <tbody>
          {tool.platforms.map((p) => (
            <tr>
              <td>{p.os}</td>
              <td>{p.supported ? 'Yes' : 'No'}</td>
              <td>{p.method?.replaceAll('-', ' ') ?? '—'}</td>
              <td>{p.notes ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>

    {compatPages.length > 0 && (
      <section>
        <h2>Verified compatibility pages</h2>
        <ul>
          {compatPages.map((p) => (
            <li>
              <a href={`/compat/${p.id}/`}>Does {tool.name} run on {p.platform}?</a>{' '}
              <span class={`badge badge-${p.support}`}>
                {p.support === 'yes' ? 'Yes' : p.support === 'partial' ? 'Partial' : 'No'}
              </span>
            </li>
          ))}
        </ul>
      </section>
    )}

    {altOverlay && (
      <section class="top-picks">
        <h2>Top picks: {tool.name} alternatives</h2>
        <p>{altOverlay.intro.slice(0, 220)}…</p>
        <ul>
          {altOverlay.ranked_alternatives.slice(0, 3).map((r) => (
            <li>
              <strong>{tools[r.tool]?.name ?? r.tool}</strong> — best for {r.best_for} ·
              <a href={tools[r.tool]?.website ?? '#'} rel="sponsored nofollow noopener" target="_blank">visit</a>
            </li>
          ))}
        </ul>
        <p><a href={`/alternatives/${altOverlay.id}/`}>See the full ranked list of {tool.name} alternatives</a></p>
      </section>
    )}

    {vsPages.length > 0 && (
      <section>
        <h2>{tool.name} vs the field</h2>
        <ul>
          {vsPages.map((v) => (
            <li><a href={`/compare/${v.id}/`}>{tool.name} vs {tools[v.opponent]?.name ?? v.opponent}</a></li>
          ))}
        </ul>
      </section>
    )}

    <section class="related">
      <h2>More tool hubs</h2>
      <ul>
        {Object.values(tools)
          .filter((t) => t.slug !== tool.slug)
          .slice(0, 6)
          .map((t) => <li><a href={`/tools/${t.slug}/`}>{t.name}</a></li>)}
      </ul>
    </section>

    {tool.affiliate?.has_program && tool.affiliate?.link && (
      <p class="cta">
        <!-- FTC disclosure required above monetized CTAs (PLAN.md section 10). -->
        <a href={tool.affiliate.link} rel="sponsored nofollow noopener" target="_blank">
          Try {tool.name}
        </a>
      </p>
    )}

    <footer class="sources">
      <h2>Sources</h2>
      <ul>
        {tool.sources.map((s) => <li><a href={s} rel="nofollow noopener" target="_blank">{s}</a></li>)}
      </ul>
    </footer>
  </article>

  <script type="application/ld+json" set:html={JSON.stringify(structuredData)} is:inline />
</Layout>
