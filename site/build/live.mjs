import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dashboardUrl } from './dashboard.mjs';
import { repoDir } from './paths.mjs';

const demoHtml = readFileSync(join(repoDir, 'demo/index.html'), 'utf8');
const specimens = new Set([...demoHtml.matchAll(/h\(Spec, \{ name: '(\w+)'/g)].map((match) => match[1]));
const demoAnchors = new Set([...demoHtml.matchAll(/ id="([\w-]+)"/g)].map((match) => match[1]));

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const elsewhere = {
  Toaster: { specimen: 'Toast' },
  Glyph: { anchor: 'glyphs' },
  AppShell: { url: dashboardUrl, label: 'See it in the example dashboard' },
};

export function liveLink(title) {
  const override = elsewhere[title] ?? {};
  if (override.url) return override;
  if (override.anchor) {
    if (!demoAnchors.has(override.anchor)) throw new Error(`demo/index.html has no #${override.anchor} for ${title}`);
    return { url: `/#${override.anchor}`, label: 'See it live' };
  }
  const specimen = override.specimen ?? title;
  if (override.specimen && !specimens.has(specimen)) throw new Error(`demo/index.html has no ${specimen} specimen for ${title}`);
  return specimens.has(specimen) ? { url: `/#c-${kebab(specimen)}`, label: 'See it live' } : null;
}
