import GithubSlugger from 'github-slugger';
import { Marked } from 'marked';
import { escapeHtml } from './highlight.mjs';

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };

export const htmlToText = (html) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, name) => entities[name])
    .replace(/\s+/g, ' ')
    .trim();

function inlineSegments(tokens) {
  return tokens.flatMap((token) => {
    if (token.type === 'codespan') return [{ text: token.text, code: true }];
    if (token.tokens) return inlineSegments(token.tokens);
    if (token.type === 'br') return [{ text: ' ', code: false }];
    return [{ text: token.text ?? '', code: false }];
  });
}

function cutSegments(segments, length) {
  const out = [];
  let used = 0;
  for (const segment of segments) {
    if (used >= length) break;
    out.push({ ...segment, text: segment.text.slice(0, length - used) });
    used += segment.text.length;
  }
  return out;
}

export function describe(segments) {
  const normalized = segments.map((s) => ({ ...s, text: s.text.replace(/\s+/g, ' ') }));
  const plain = normalized.map((s) => s.text).join('');
  const start = plain.length - plain.trimStart().length;
  const match = plain.slice(start).match(/^.*?[.!?](?=\s+[A-Z`"(]|$)/);
  const end = start + (match ? match[0].length : plain.trim().length);
  const kept = cutSegments(normalized, end);
  const join = (code, text) => kept.map((s) => (s.code ? code(s.text) : text(s.text))).join('').trim();
  return {
    description: join((t) => t, (t) => t),
    descriptionMarkdown: join((t) => `\`${t}\``, (t) => t.replace(/</g, '\\<')),
    descriptionHtml: join((t) => `<code>${escapeHtml(t)}</code>`, escapeHtml),
  };
}

export const describeText = (text) => describe([{ text, code: false }]);

export function splitTitle(source) {
  const match = source.match(/^\s*# +(.+?)\s*#*\s*\n/);
  if (!match) return { title: null, body: source };
  return { title: match[1], body: source.slice(match[0].length).replace(/^\s*\n/, '') };
}

export function renderMarkdown(body, { highlight, rewriteHref, isReserved }) {
  const slugger = new GithubSlugger();
  const slug = (text) => {
    let id = slugger.slug(text);
    while (isReserved(id)) id = slugger.slug(text);
    return id;
  };
  const toc = [];
  const ids = new Set();
  let summary = null;
  const marked = new Marked({ gfm: true });

  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        const text = htmlToText(inner);
        const id = slug(text);
        ids.add(id);
        if (depth === 2 || depth === 3) toc.push({ id, text, depth });
        return `<h${depth} id="${id}">${inner}</h${depth}>\n`;
      },
      paragraph({ tokens }) {
        const inner = this.parser.parseInline(tokens);
        if (!summary) summary = describe(inlineSegments(tokens));
        return `<p>${inner}</p>\n`;
      },
      code({ text, lang }) {
        const language = (lang || '').trim().split(/\s+/)[0];
        const attrs = language ? ` data-lang="${escapeHtml(language)}"` : '';
        const cls = language ? ` class="language-${escapeHtml(language)}"` : '';
        return `<pre${attrs}><code${cls}>${highlight(text.replace(/\n$/, ''), language)}</code></pre>\n`;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        const target = rewriteHref(href) ?? href;
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        return `<a href="${escapeHtml(target)}"${titleAttr}>${inner}</a>`;
      },
      table(token) {
        return `<div class="table-wrap">${marked.Renderer.prototype.table.call(this, token)}</div>\n`;
      },
    },
  });

  const html = marked.parse(body);
  return { html, toc, ids, ...(summary ?? describeText('')) };
}
