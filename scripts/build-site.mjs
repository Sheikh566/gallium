import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(root, 'site');
const out = join(site, 'public');

const copies = [
  ['demo/favicon.svg', 'favicon.svg'],
  ['demo/og.png', 'og.png'],
  ['dist/fonts.css', 'dist/fonts.css'],
  ['dist/tokens.css', 'dist/tokens.css'],
  ['dist/gallium.css', 'dist/gallium.css'],
  ['dist/gallium.js', 'dist/gallium.js'],
  ['llms.txt', 'llms.txt'],
];

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'dist'), { recursive: true });

const demo = readFileSync(join(root, 'demo/index.html'), 'utf8');
const page = demo.replaceAll('"../dist/', '"dist/');
if (page.includes('../dist/')) throw new Error('demo/index.html still points outside the site after rewriting ../dist/');
writeFileSync(join(out, 'index.html'), page);

for (const [from, to] of copies) cpSync(join(root, from), join(out, to));

console.log(`Built ${copies.length + 1} files into ${out}`);
