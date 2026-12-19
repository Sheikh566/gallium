import { cpSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fontPreload } from './fonts.mjs';
import { writeOutput } from './output.mjs';
import { outDir, repoDir } from './paths.mjs';

const copies = [
  ['demo/favicon.svg', 'favicon.svg'],
  ['demo/og.png', 'og.png'],
];

const { version } = JSON.parse(readFileSync(join(repoDir, 'package.json'), 'utf8'));

const externalSources = ['../dist/', 'fonts.googleapis.com', 'cdnjs.cloudflare.com'];

function replaceTag(page, pattern, replacement) {
  if (!pattern.test(page)) throw new Error(`demo/index.html has no tag matching ${pattern}`);
  return page.replace(pattern, replacement);
}

function selfHost(demo, assets) {
  const { fonts } = assets;
  const fontTags = [
    fontPreload(fonts.latin.Unbounded),
    fontPreload(fonts.latin['Instrument Sans']),
    `<link rel="stylesheet" href="${fonts.stylesheet}">`,
  ].join('\n');
  let page = replaceTag(demo, /<link rel="stylesheet" href="\.\.\/dist\/fonts\.css[^"]*">/, fontTags);
  page = replaceTag(page, /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2\?family=Unbounded:wght@800[^"]*">/, `<style>${fonts.heroCss}</style>`);
  page = replaceTag(page, /"https:\/\/cdnjs\.cloudflare\.com\/[^"]*\/react\.production\.min\.js"/, `"${assets.react}"`);
  page = replaceTag(page, /"https:\/\/cdnjs\.cloudflare\.com\/[^"]*\/react-dom\.production\.min\.js"/, `"${assets.reactDom}"`);
  page = page.replace(/"\.\.\/dist\/([\w.-]+)\?v=[^"]*"/g, (match, file) => {
    if (!assets.dist[file]) throw new Error(`demo/index.html loads dist/${file}, which the site does not publish`);
    return `"${assets.dist[file]}"`;
  });
  page = page.replace('</head>', `<meta name="gallium-version" content="${version}">\n</head>`);
  const left = externalSources.filter((source) => page.includes(source));
  if (left.length) throw new Error(`The homepage still loads from ${left.join(', ')} after rewriting demo/index.html`);
  return page;
}

export function buildHomepage(assets) {
  writeOutput('index.html', selfHost(readFileSync(join(repoDir, 'demo/index.html'), 'utf8'), assets));
  for (const [from, to] of copies) cpSync(join(repoDir, from), join(outDir, to));
}
