import { existsSync } from 'node:fs';
import { join, posix } from 'node:path';
import { githubUrl, origin, readmeMarkdownUrl, readmeUrl, repoDir } from './paths.mjs';

const external = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

export function createLinkResolver(pages) {
  const bySource = new Map(pages.filter((p) => p.source).map((p) => [p.source, p]));
  const anchorChecks = new Map();

  function resolve(href, fromSource) {
    if (external.test(href)) return null;
    const [pathPart, anchor = ''] = href.split('#');
    const hash = anchor ? `#${anchor}` : '';
    if (!pathPart) {
      const page = bySource.get(fromSource);
      anchorChecks.set(`${fromSource}\0${href}`, { href, fromSource, page, anchor });
      return { html: hash, markdown: hash };
    }
    const target = posix.normalize(posix.join(posix.dirname(fromSource), decodeURIComponent(pathPart)));
    const page = bySource.get(target);
    if (page) {
      if (anchor) anchorChecks.set(`${fromSource}\0${href}`, { href, fromSource, page, anchor });
      return { html: page.url + hash, markdown: `${origin}${page.mdUrl}${hash}` };
    }
    if (target === 'README.md') return { html: readmeUrl, markdown: readmeMarkdownUrl };
    if (target === 'llms.txt') return { html: '/llms.txt', markdown: `${origin}/llms.txt` };
    if (!target.startsWith('../') && existsSync(join(repoDir, target))) {
      const blob = `${githubUrl}/blob/main/${target}${hash}`;
      return { html: blob, markdown: blob };
    }
    throw new Error(`${fromSource}: cannot resolve link "${href}" (looked for ${target})`);
  }

  function checkAnchors() {
    const missing = [...anchorChecks.values()].filter(({ page, anchor }) => !page.ids.has(anchor));
    if (missing.length) {
      const lines = missing.map(({ fromSource, href, page }) => `  ${fromSource}: "${href}" has no matching heading on ${page.url}`);
      throw new Error(`Broken anchors:\n${lines.join('\n')}`);
    }
  }

  return { resolve, checkAnchors };
}

const fence = /^ {0,3}(```|~~~)/;

export function rewriteMarkdownLinks(source, rewrite) {
  let open = null;
  return source
    .split('\n')
    .map((line) => {
      const match = line.match(fence);
      if (match) {
        if (!open) open = match[1];
        else if (line.trim().startsWith(open)) open = null;
        return line;
      }
      if (open) return line;
      return line
        .split(/(`+[^`]*`+)/)
        .map((part, i) => (i % 2 ? part : part.replace(/\]\(([^)\s]+)\)/g, (all, href) => {
          const next = rewrite(href);
          return next == null ? all : `](${next})`;
        })))
        .join('');
    })
    .join('\n');
}
