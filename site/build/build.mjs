import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { buildAssets } from './assets.mjs';
import { buildDashboard, dashboardUrl } from './dashboard.mjs';
import { createCodeHighlighter } from './highlight.mjs';
import { buildHomepage } from './homepage.mjs';
import { createLinkResolver, rewriteMarkdownLinks } from './links.mjs';
import { liveLink } from './live.mjs';
import { indexLine, llmsFull, llmsIndex } from './llms.mjs';
import { assertNoBareTags, assertUniqueIds, isReservedId } from './checks.mjs';
import { describeText, renderMarkdown, splitTitle } from './markdown.mjs';
import { buildNav, descriptionOverrides, sidebarPages } from './pages.mjs';
import { writeOutput } from './output.mjs';
import { origin, outDir, repoDir } from './paths.mjs';
import { headers, robots, sitemap } from './seo.mjs';
import { renderPage } from './template.mjs';

const landing = {
  url: '/docs/',
  mdUrl: '/docs.md',
  title: 'Gallium docs',
  ...describeText('Documentation for Gallium, a React component library whose controls are drawn as liquid metal.'),
};

function listMarkdown(dir) {
  return readdirSync(join(repoDir, dir), { recursive: true })
    .filter((file) => file.endsWith('.md'))
    .map((file) => `${dir}/${file}`.replaceAll('\\', '/'));
}

function loadPages() {
  const sources = new Set([...listMarkdown('docs'), 'CHANGELOG.md']);
  const pages = sidebarPages(sources);
  const missing = pages.filter((page) => !sources.has(page.source));
  if (missing.length) throw new Error(`Missing Markdown sources: ${missing.map((p) => p.source).join(', ')}`);
  for (const page of pages) {
    const { title, body } = splitTitle(readFileSync(join(repoDir, page.source), 'utf8'));
    Object.assign(page, { title: title ?? page.navTitle, body, mdUrl: `${page.url}.md` });
  }
  return pages;
}

function landingMarkdown(nav, pages) {
  const byUrl = new Map(pages.map((page) => [page.url, page]));
  const sections = nav.map(({ title, items }) => {
    const lines = items.map(({ url }) => {
      const page = byUrl.get(url);
      return `- [${page.title}](${origin}${page.mdUrl}): ${page.descriptionMarkdown}`;
    });
    return `## ${title}\n\n${lines.join('\n')}`;
  });
  return `# ${landing.title}\n\n${sections.join('\n\n')}\n`;
}

const outputPath = (url) => (url.endsWith('/') ? `${url.slice(1)}index.html` : `${url.slice(1)}.html`);

async function build() {
  rmSync(outDir, { recursive: true, force: true });
  const assets = buildAssets();
  buildHomepage(assets);
  buildDashboard(assets);

  const version = JSON.parse(readFileSync(join(repoDir, 'package.json'), 'utf8')).version;
  const highlight = await createCodeHighlighter();
  const pages = loadPages();
  const nav = buildNav(pages);
  const links = createLinkResolver(pages);

  for (const page of pages) {
    const rendered = renderMarkdown(page.body, {
      highlight,
      rewriteHref: (href) => links.resolve(href, page.source)?.html ?? null,
      isReserved: isReservedId,
    });
    const override = descriptionOverrides[page.url];
    if (override) Object.assign(rendered, describeText(override));
    const body = rewriteMarkdownLinks(page.body, (href) => links.resolve(href, page.source)?.markdown ?? null).trimEnd();
    Object.assign(page, rendered, { markdownBody: `# ${page.title}\n\n${body}\n` });
  }
  links.checkAnchors();

  const components = pages
    .filter((page) => page.section === 'Components')
    .map(({ title, url, description, descriptionHtml, group }) => ({ title, url, description, descriptionHtml, group }));
  const step = ({ title, url }) => ({ title, url });

  pages.forEach((page, i) => {
    const html = renderPage({
      kind: page.kind,
      title: page.title,
      description: page.description,
      descriptionHtml: page.descriptionHtml,
      html: page.html,
      toc: page.toc,
      url: page.url,
      mdUrl: page.mdUrl,
      nav,
      prev: i > 0 ? step(pages[i - 1]) : { title: 'Docs', url: landing.url },
      next: i < pages.length - 1 ? step(pages[i + 1]) : null,
      version,
      assets,
      live: page.kind === 'component' ? liveLink(page.title) : null,
    });
    assertUniqueIds(html, page.url);
    assertNoBareTags(page.markdownBody, page.mdUrl);
    writeOutput(outputPath(page.url), html);
    writeOutput(page.mdUrl.slice(1), `${indexLine}\n\n${page.markdownBody}`);
  });

  const landingHtml = renderPage({
    kind: 'landing',
    title: landing.title,
    description: landing.description,
    descriptionHtml: landing.descriptionHtml,
    html: '',
    toc: [],
    url: landing.url,
    mdUrl: landing.mdUrl,
    nav,
    prev: null,
    next: step(pages[0]),
    version,
    assets,
    components,
  });
  assertUniqueIds(landingHtml, landing.url);
  writeOutput(outputPath(landing.url), landingHtml);
  const landingTwin = landingMarkdown(nav, pages);
  assertNoBareTags(landingTwin, landing.mdUrl);
  writeOutput(landing.mdUrl.slice(1), `${indexLine}\n\n${landingTwin}`);

  const search = pages.map((page) => ({
    title: page.title,
    url: page.url,
    group: page.group ?? page.section,
    description: page.description,
    headings: page.toc.map((entry) => entry.text),
  }));
  writeOutput('docs/search.json', JSON.stringify(search));

  writeOutput('llms.txt', llmsIndex(readFileSync(join(repoDir, 'llms.txt'), 'utf8'), links.resolve));
  const full = llmsFull(pages.filter((page) => page.kind !== 'changelog'), version);
  assertNoBareTags(full, '/llms-full.txt');
  writeOutput('llms-full.txt', full);
  writeOutput('sitemap.xml', sitemap(['/', landing.url, ...pages.map((page) => page.url), dashboardUrl]));
  writeOutput('robots.txt', robots());
  writeOutput('_headers', headers());

  console.log(`Built ${pages.length + 1} docs pages into ${relative(process.cwd(), outDir) || '.'}`);
}

await build();
