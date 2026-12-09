import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { outDir, repoDir } from './paths.mjs';

const copies = [
  ['demo/favicon.svg', 'favicon.svg'],
  ['demo/og.png', 'og.png'],
  ['dist/fonts.css', 'dist/fonts.css'],
  ['dist/tokens.css', 'dist/tokens.css'],
  ['dist/looks.css', 'dist/looks.css'],
  ['dist/gallium.css', 'dist/gallium.css'],
  ['dist/gallium.js', 'dist/gallium.js'],
];

export function buildHomepage() {
  const demo = readFileSync(join(repoDir, 'demo/index.html'), 'utf8');
  const page = demo.replaceAll('"../dist/', '"dist/');
  if (page.includes('../dist/')) throw new Error('demo/index.html still points outside the site after rewriting ../dist/');
  writeOutput('index.html', page);
  for (const [from, to] of copies) {
    mkdirSync(dirname(join(outDir, to)), { recursive: true });
    cpSync(join(repoDir, from), join(outDir, to));
  }
}

export function writeOutput(path, content) {
  const file = join(outDir, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}
