// @vitest-environment node
// tokens.json and tokens.css are both written by hand: every colour token must carry the same value in each theme block.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(__dirname, '..');
const json = JSON.parse(readFileSync(resolve(root, 'dist/tokens.json'), 'utf8'));
const css = readFileSync(resolve(root, 'dist/tokens.css'), 'utf8');

/** The custom properties declared in the first block that follows `selector`. */
function block(selector: string): Record<string, string> {
  const at = css.indexOf(selector);
  expect(at, selector).toBeGreaterThanOrEqual(0);
  const open = css.indexOf('{', at);
  // The media query wraps a second block; take the innermost one that holds declarations.
  const start = css.slice(open + 1).trimStart().startsWith(':root') ? css.indexOf('{', open + 1) : open;
  const body = css.slice(start + 1, css.indexOf('}', start));
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

describe('design tokens', () => {
  const light = block(':root, [data-theme="light"]'), media = block('@media (prefers-color-scheme: dark)'), dark = block('[data-theme="dark"] {');
  const colors: { name: string; value: { light: string; dark: string } }[] = json.color.tokens;

  it('every colour token in tokens.json has the same value in each theme block of tokens.css', () => {
    for (const t of colors) {
      expect(light[t.name], `${t.name} light`).toBe(t.value.light);
      expect(media[t.name], `${t.name} dark (system)`).toBe(t.value.dark);
      expect(dark[t.name], `${t.name} dark`).toBe(t.value.dark);
    }
  });

  it('ships six chart series colours, in slot order', () => {
    const names = colors.map((t) => t.name).filter((n) => n.startsWith('chart-'));
    expect(names).toEqual(['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6']);
  });
});
