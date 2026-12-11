import { staticPrefix } from './output.mjs';
import { origin } from './paths.mjs';

export function sitemap(urls) {
  const entries = urls.map((url) => `  <url><loc>${origin}${url}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;

export const headers = () =>
  [
    '/*.md',
    '  Content-Type: text/markdown; charset=utf-8',
    '/llms.txt',
    '  Content-Type: text/plain; charset=utf-8',
    '/llms-full.txt',
    '  Content-Type: text/plain; charset=utf-8',
    '/robots.txt',
    '  Content-Type: text/plain; charset=utf-8',
    '/examples/dashboard/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    `${staticPrefix}*`,
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
  ].join('\n');
