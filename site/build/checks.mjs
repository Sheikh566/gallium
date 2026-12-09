const reservedIds = new Set(['content', 'sidebar', 'palette', 'page-actions', 'toc-h', 'agents-h', 'comps-h', 'element-tile', 'land-h', 'use-h']);
const reservedPrefixes = ['nav-', 'cg-'];

export const isReservedId = (id) => reservedIds.has(id) || reservedPrefixes.some((prefix) => id.startsWith(prefix));

export function assertUniqueIds(html, where) {
  const seen = new Set();
  const dupes = new Set();
  for (const [, id] of html.matchAll(/\sid="([^"]+)"/g)) (seen.has(id) ? dupes : seen).add(id);
  if (dupes.size) throw new Error(`${where}: duplicate id ${[...dupes].map((id) => `"${id}"`).join(', ')}`);
}

const fence = /^ {0,3}(```|~~~)/;

export function assertNoBareTags(markdown, where) {
  let open = null;
  const found = [];
  markdown.split('\n').forEach((line, i) => {
    const match = line.match(fence);
    if (match) {
      if (!open) open = match[1];
      else if (line.trim().startsWith(open)) open = null;
      return;
    }
    if (open) return;
    const prose = line.replace(/(`+)[^`]*?\1/g, '').replace(/\\</g, '');
    const tag = prose.match(/<\/?[A-Za-z][\w-]*(?:\s[^>]*)?\/?>/);
    if (tag) found.push(`  line ${i + 1}: ${tag[0]}`);
  });
  if (found.length) throw new Error(`${where}: raw HTML tag outside code:\n${found.join('\n')}`);
}
