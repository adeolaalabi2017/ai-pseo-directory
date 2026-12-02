#!/usr/bin/env node
/**
 * scripts/generate-pages.mjs
 *
 * Zero-dependency page planner for the pSEO scaffold.
 * 1. Loads the JSON data layer (tools, platforms, overlays).
 * 2. Runs light contract checks (swap in ajv schema validation in CI).
 * 3. Enumerates every page opportunity per archetype:
 *      - published overlays -> "published" (page gets generated)
 *      - uncovered combos   -> "candidate" (queue for editorial enrichment)
 * 4. Writes pages-manifest.json and prints a summary.
 *
 * Usage: node scripts/generate-pages.mjs
 * Env:   MAX_PAIRS (default 5000) caps the enumerated VS candidates.
 */
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'data');
const OUT = path.join(ROOT, 'pages-manifest.json');
const MAX_PAIRS = Number(process.env.MAX_PAIRS ?? 5000);

async function loadDir(dir) {
  const entries = await readdir(path.join(DATA, dir));
  const files = entries.filter((f) => f.endsWith('.json'));
  const records = [];
  for (const f of files) {
    records.push(JSON.parse(await readFile(path.join(DATA, dir, f), 'utf8')));
  }
  return records;
}

const [toolsRaw, comparisons, compatRecords, altsRaw, platformsFile] = await Promise.all([
  loadDir('tools'),
  loadDir('comparisons'),
  loadDir('compatibility'),
  loadDir('alternatives'),
  readFile(path.join(DATA, 'platforms.json'), 'utf8').then(JSON.parse),
]);

const tools = new Map(toolsRaw.map((t) => [t.slug, t]));
const platforms = new Map(platformsFile.platforms.map((p) => [p.key, p]));

// ---------- contract checks (full ajv validation happens in CI) ----------
const errors = [];

for (const t of toolsRaw) {
  if (!t.slug || !t.name) errors.push(`tools: record missing slug/name (id=${t.id ?? '?'})`);
  if (!t.last_verified) errors.push(`tools/${t.slug}: missing last_verified`);
  if (!Array.isArray(t.sources) || t.sources.length === 0) {
    errors.push(`tools/${t.slug}: sources required - every claim must trace to an official page`);
  }
}

for (const c of comparisons) {
  if (!tools.has(c.tool_a)) errors.push(`${c.id}: unknown tool_a '${c.tool_a}'`);
  if (!tools.has(c.tool_b)) errors.push(`${c.id}: unknown tool_b '${c.tool_b}'`);
  if (c.tool_a === c.tool_b) errors.push(`${c.id}: self-comparison`);
  if (
    c.status === 'published' &&
    (!c.verdict?.summary || (c.dimensions?.length ?? 0) < 5 || (c.faq?.length ?? 0) < 2)
  ) {
    errors.push(`${c.id}: status=published but overlay incomplete (verdict + >=5 dimensions + >=2 FAQ required)`);
  }
}

for (const r of compatRecords) {
  if (!tools.has(r.tool)) errors.push(`${r.id}: unknown tool '${r.tool}'`);
  if (!platforms.has(r.platform_key)) {
    errors.push(`${r.id}: platform_key '${r.platform_key}' not in data/platforms.json - add it to the registry`);
  }
  if (r.support !== 'unverified' && (r.install_steps?.length ?? 0) === 0) {
    errors.push(`${r.id}: support='${r.support}' requires install_steps`);
  }
}

for (const p of altsRaw) {
  if (!tools.has(p.tool)) errors.push(`${p.id}: unknown tool '${p.tool}'`);
  for (const r of p.ranked_alternatives ?? []) {
    if (!tools.has(r.tool)) errors.push(`${p.id}: ranked tool '${r.tool}' not in dataset - add it`);
  }
  if (p.status === 'published' && (p.ranked_alternatives?.length ?? 0) < 3) {
    errors.push(`${p.id}: status=published but fewer than 3 ranked alternatives`);
  }
}

if (errors.length) {
  console.error(`\n${errors.length} contract error(s):`);
  for (const e of errors) console.error(` - ${e}`);
  process.exit(1);
}

// ---------- enumerate the page universe ----------
const published = [];
const candidates = [];

const vsUrl = (id) => `/compare/${id}/`;
const compatUrl = (id) => `/compat/${id}/`;
const altsUrl = (id) => `/alternatives/${id}/`;

for (const c of comparisons) {
  if (c.status === 'published') published.push({ type: 'vs', slug: c.id, url: vsUrl(c.id) });
}

for (const r of compatRecords) {
  if (r.support !== 'unverified') published.push({ type: 'compat', slug: r.id, url: compatUrl(r.id) });
}

for (const p of altsRaw) {
  if (p.status === 'published') published.push({ type: 'alternatives', slug: p.id, url: altsUrl(p.id) });
}

// VS candidates: every unordered pair without an overlay (alphabetical key
// convention keeps each pair unique).
const overlayPairs = new Set(comparisons.map((c) => [c.tool_a, c.tool_b].sort().join('|')));
const slugs = [...tools.keys()].sort();
let pairCount = 0;
for (let i = 0; i < slugs.length && pairCount < MAX_PAIRS; i++) {
  for (let j = i + 1; j < slugs.length && pairCount < MAX_PAIRS; j++) {
    const key = [slugs[i], slugs[j]].join('|');
    if (overlayPairs.has(key)) continue;
    candidates.push({ type: 'vs', id: `${key.split('|')[0]}-vs-${key.split('|')[1]}`, status: 'candidate' });
    pairCount++;
  }
}

// Compatibility candidates: tools x platforms where the registry allows pages.
// Refine this filter with real Search Console / keyword data before enriching.
for (const t of toolsRaw) {
  for (const p of platforms.values()) {
    if (!p.compat_pages) continue;
    const id = `${t.slug}-on-${p.key}`;
    if (compatRecords.some((r) => r.id === id)) continue;
    candidates.push({ type: 'compat', id, status: 'candidate' });
  }
}

// Alternatives candidates: every tool without an overlay.
const altOverlayTools = new Set(altsRaw.map((p) => p.tool));
for (const slug of slugs) {
  if (!altOverlayTools.has(slug)) {
    candidates.push({ type: 'alternatives', id: `${slug}-alternatives`, status: 'candidate' });
  }
}

// ---------- manifest + summary ----------
const manifest = {
  generated_at: new Date().toISOString(),
  counts: {
    tools: toolsRaw.length,
    platform_keys: [...platforms.keys()].length,
    published: { vs: 0, compat: 0, alternatives: 0, total: published.length },
    candidates: { vs: 0, compat: 0, alternatives: 0, total: candidates.length },
  },
  published,
  candidates,
  note: 'Candidates are a planning queue - join keyword volume data, enrich the overlay, flip status to published. Never auto-publish candidates.',
};

for (const p of published) manifest.counts.published[p.type]++;
for (const c of candidates) manifest.counts.candidates[c.type]++;

await writeFile(OUT, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

console.log('pSEO page universe');
console.log('------------------');
console.log(`tools in dataset:      ${toolsRaw.length}`);
console.log(`platform keys:         ${manifest.counts.platform_keys}`);
console.log(`published pages:       ${published.length}`);
console.log(`  vs:                  ${manifest.counts.published.vs}`);
console.log(`  compatibility:       ${manifest.counts.published.compat}`);
console.log(`  alternatives:        ${manifest.counts.published.alternatives}`);
console.log(`candidates (queue):    ${candidates.length}`);
console.log(`  vs:                  ${manifest.counts.candidates.vs}`);
console.log(`  compatibility:       ${manifest.counts.candidates.compat}`);
console.log(`  alternatives:        ${manifest.counts.candidates.alternatives}`);
console.log(`\nManifest written to ${path.relative(process.cwd(), OUT)}`);
