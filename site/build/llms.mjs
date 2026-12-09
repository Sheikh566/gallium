import { origin } from './paths.mjs';
import { rewriteMarkdownLinks } from './links.mjs';

export const indexLine = `> Documentation index: ${origin}/llms.txt`;

export function llmsIndex(source, resolveLink) {
  return rewriteMarkdownLinks(source, (href) => resolveLink(href, 'llms.txt')?.markdown ?? null);
}

export function llmsFull(pages, version) {
  const header = [
    `# Gallium ${version}: full documentation`,
    '',
    `> Every Gallium docs page in one file: getting started, the agent guide, GalliumProvider, all components in sidebar order, then the guides. The index with one link per page is ${origin}/llms.txt.`,
  ].join('\n');
  return [header, ...pages.map((page) => page.markdownBody)].join('\n\n---\n\n') + '\n';
}
