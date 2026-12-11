import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { publishStatic } from './output.mjs';
import { siteDir } from './paths.mjs';

const families = [
  { name: 'Unbounded', pkg: 'unbounded', weights: '400 600', heroWeight: '800' },
  { name: 'Instrument Sans', pkg: 'instrument-sans', weights: '400 600' },
  { name: 'Geist Mono', pkg: 'geist-mono', weights: '400 500' },
];

const subsetFace = /src: url\(\.\/files\/([\w-]+\.woff2)\)[^;]*;\s*unicode-range: ([^;]+);/g;

function face(name, weights, { url, range }) {
  return `@font-face{font-family:"${name}";font-style:normal;font-display:swap;font-weight:${weights};src:url(${url}) format("woff2");unicode-range:${range}}`;
}

function publishSubsets(pkg) {
  const dir = join(siteDir, 'node_modules/@fontsource-variable', pkg);
  const subsets = [...readFileSync(join(dir, 'wght.css'), 'utf8').matchAll(subsetFace)].map(([, file, range]) => ({
    url: publishStatic(file, readFileSync(join(dir, 'files', file))),
    range,
    latin: file.includes('-latin-wght-'),
  }));
  if (!subsets.some((subset) => subset.latin)) throw new Error(`@fontsource-variable/${pkg} has no latin subset in wght.css`);
  return subsets;
}

export function buildFonts() {
  const faces = [];
  const heroFaces = [];
  const latin = {};
  for (const { name, pkg, weights, heroWeight } of families) {
    const subsets = publishSubsets(pkg);
    latin[name] = subsets.find((subset) => subset.latin).url;
    for (const subset of subsets) {
      faces.push(face(name, weights, subset));
      if (heroWeight) heroFaces.push(face(name, heroWeight, subset));
    }
  }
  return {
    stylesheet: publishStatic('fonts.css', `${faces.join('\n')}\n`),
    heroCss: heroFaces.join('\n'),
    latin,
  };
}

export const fontPreload = (url) => `<link rel="preload" as="font" type="font/woff2" href="${url}" crossorigin>`;
