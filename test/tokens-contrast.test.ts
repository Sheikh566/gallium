// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(__dirname, '..');
const read = (f: string) => readFileSync(resolve(root, f), 'utf8');
const json = JSON.parse(read('dist/tokens.json'));
const css = read('dist/tokens.css');
const prefixed = read('dist/tokens.prefixed.css');
const looks = read('dist/looks.css');
const looksPrefixed = read('dist/looks.prefixed.css');
const components = read('dist/gallium.css');
const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '');

type Themed = { name: string; value: { light: string; dark: string } };
const colors: Themed[] = json.color.tokens;
const shadows: Themed[] = json.shadow.tokens;
const statics: { name: string; value: string }[] = ['spacing', 'radius', 'focus', 'meniscus', 'spring', 'opacity', 'material'].flatMap((g) => json[g].tokens);
const fonts = Object.keys(json.type.families).map((k) => `font-${k}`);
const allNames = [...colors, ...shadows, ...statics].map((t) => t.name).concat(fonts);
const textClasses: string[] = json.type.groups.flatMap((g: { styles: { name: string }[] }) => g.styles.map((s) => s.name));

function decls(sheet: string, selector: string): Record<string, string> {
  const body = stripComments(sheet);
  const at = body.indexOf(`${selector} {`);
  expect(at, selector).toBeGreaterThanOrEqual(0);
  const open = body.indexOf('{', at);
  const out: Record<string, string> = {};
  for (const m of body.slice(open + 1, body.indexOf('}', open)).matchAll(/--([\w-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

function rgb(hex: string): [number, number, number] {
  expect(hex, hex).toMatch(/^#[0-9a-f]{6}$/i);
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
}
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = (hex: string) => { const [r, g, b] = rgb(hex).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const CVD: Record<string, number[][] | null> = {
  normal: null,
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
function oklab(hex: string, vision: string): number[] {
  let c = rgb(hex).map(lin);
  const m = CVD[vision];
  if (m) c = m.map((row) => Math.min(1, Math.max(0, row[0] * c[0] + row[1] * c[1] + row[2] * c[2])));
  const [r, g, b] = c;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const mm = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * mm - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * mm - 0.808675766 * s];
}
const distance = (a: string, b: string, vision: string) => Math.hypot(...oklab(a, vision).map((v, i) => v - oklab(b, vision)[i]));

const themes = ['light', 'dark'] as const;
const token = (name: string) => { const t = colors.find((c) => c.name === name); expect(t, name).toBeTruthy(); return t!.value; };
const charts = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6'];

describe('generated token stylesheets', () => {
  it('tokens.css, tokens.prefixed.css, looks.css and looks.prefixed.css match scripts/generate-tokens.mjs output (no drift)', () => {
    const out = execFileSync(process.execPath, [resolve(root, 'scripts/generate-tokens.mjs'), '--check'], { cwd: root, encoding: 'utf8' });
    expect(out).toMatch(/looks\.prefixed\.css match/);
  });

  it('tokens.css defines every token under both names, in every theme scope', () => {
    const scopes = { light: decls(css, ':root, [data-theme="light"]'), dark: decls(css, '[data-theme="dark"]') };
    const system = decls(css, ':root:not([data-theme="light"])');
    for (const theme of themes) {
      for (const t of [...colors, ...shadows]) {
        expect(scopes[theme][t.name], `${t.name} ${theme}`).toBe(t.value[theme]);
        expect(scopes[theme][`ga-${t.name}`], `--ga-${t.name} ${theme}`).toBe(`var(--${t.name})`);
      }
    }
    for (const t of [...colors, ...shadows]) expect(system[t.name], `${t.name} system dark`).toBe(t.value.dark);
    const rootVars = decls(css, ':root');
    for (const n of [...statics.map((t) => t.name), ...fonts]) {
      expect(rootVars[n], n).toBeTruthy();
      expect(rootVars[`ga-${n}`], `--ga-${n}`).toBe(`var(--${n})`);
    }
  });

  it('tokens.css scopes themes anywhere in the tree, with matching color-scheme', () => {
    expect(decls(css, ':root, [data-theme="light"]')).toBeTruthy();
    expect(css).toMatch(/:root, \[data-theme="light"\] \{[^}]*color-scheme: light;/);
    expect(css).toMatch(/@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme="light"\]\) \{[^}]*color-scheme: dark;/);
    expect(css).toMatch(/\[data-theme="dark"\] \{[^}]*color-scheme: dark;/);
  });

  it('tokens.css ships both .text-* and .ga-text-* classes', () => {
    for (const n of textClasses) {
      expect(css, n).toContain(`.${n} { font-family: var(--font-`);
      expect(css, `ga-${n}`).toContain(`.ga-${n} { font-family: var(--ga-font-`);
    }
  });

  it('tokens.prefixed.css defines only --ga-* properties and .ga-text-* classes', () => {
    const body = stripComments(prefixed);
    expect(body.match(/--(?!ga-)[\w-]+/g)).toBeNull();
    expect(body.match(/(^|[^\w-])\.text-/g)).toBeNull();
    const light = decls(prefixed, ':root, [data-theme="light"]'), dark = decls(prefixed, '[data-theme="dark"]');
    for (const t of [...colors, ...shadows]) {
      expect(light[`ga-${t.name}`], `--ga-${t.name} light`).toBe(t.value.light);
      expect(dark[`ga-${t.name}`], `--ga-${t.name} dark`).toBe(t.value.dark);
    }
    const rootVars = decls(prefixed, ':root');
    for (const n of [...statics.map((t) => t.name), ...fonts]) expect(rootVars[`ga-${n}`], `--ga-${n}`).toBeTruthy();
    for (const n of textClasses) expect(body, n).toContain(`.ga-${n} {`);
  });

  it('declares the gallium.tokens and gallium.components cascade layers', () => {
    for (const sheet of [css, prefixed, components]) expect(stripComments(sheet)).toMatch(/^\s*@layer gallium\.tokens, gallium\.components;/);
    expect(stripComments(css)).toMatch(/@layer gallium\.tokens \{/);
    expect(stripComments(prefixed)).toMatch(/@layer gallium\.tokens \{/);
    expect(stripComments(components)).toMatch(/@layer gallium\.components \{/);
  });
});

type Look = { name: string; usage: string; tokens: Record<string, string> };
const lookList: Look[] = json.looks.items;
const LOOK_KEYS = ['alloy', 'studio', 'env-accent', 'env-accent-2', 'meniscus-scale', 'viscosity'];
const ALLOYS = ['gallium', 'gilt', 'copper', 'rose', 'obsidian', 'bismuth', 'pearl'];
const value = (name: string) => statics.find((t) => t.name === name)?.value;

describe('alloys, studios and looks', () => {
  it('defines every built-in alloy: an f0 colour, a finish and a film, with a flat fill for the new ones only', () => {
    const names = colors.map((t) => t.name);
    for (const a of ALLOYS) {
      expect(names, a).toContain(`${a}-f0`);
      for (const n of ['finish', 'film']) expect(Number(value(`${a}-${n}`)), `${a}-${n}`).toBeGreaterThanOrEqual(0);
      expect(names.includes(`${a}-flat`), `${a}-flat`).toBe(a !== 'gallium' && a !== 'gilt');
      if (a !== 'gilt') expect(names, `on-${a}`).not.toContain(`on-${a}`);
    }
    expect(token('gallium-f0')).toEqual({ light: '#e3e4e6', dark: '#e3e4e6' });
    expect(token('gilt-f0')).toEqual({ light: '#f0c97a', dark: '#f0c97a' });
    for (const n of ['brass', 'patina', 'rust']) expect(names, n).not.toContain(`${n}-f0`);
  });

  it('keeps the accents out of the theme blocks, so a [data-theme] region inside a look keeps the look\'s accents', () => {
    for (const sheet of [css, prefixed]) {
      for (const sel of [':root, [data-theme="light"]', ':root:not([data-theme="light"])', '[data-theme="dark"]']) {
        const vars = decls(sheet, sel);
        for (const n of ['env-accent', 'env-accent-2', 'ga-env-accent', 'ga-env-accent-2', 'alloy', 'studio']) expect(vars[n], `${sel} --${n}`).toBeUndefined();
      }
    }
    expect([value('env-accent'), value('env-accent-2')]).toEqual(['#ff8a4c', '#6c63ff']);
  });

  it('defaults to gallium in the loft, at scale 1 and viscosity 1', () => {
    expect([value('alloy'), value('studio'), value('meniscus-scale'), value('viscosity')]).toEqual(['gallium', 'loft', '1', '1']);
  });

  it('ships the label inks and halos with the same value in both themes', () => {
    expect(token('ink-on-dark')).toEqual({ light: '#eef0f2', dark: '#eef0f2' });
    expect(token('ink-on-light')).toEqual({ light: '#15171a', dark: '#15171a' });
    expect(token('halo-on-dark')).toEqual({ light: '#00000099', dark: '#00000099' });
    expect(token('halo-on-light')).toEqual({ light: '#ffffff8c', dark: '#ffffff8c' });
  });

  it('ships five looks that set only the six look tokens, with known alloys and studios', () => {
    expect(lookList.map((l) => l.name)).toEqual(['noir', 'holo', 'pearl', 'forge', 'mercury']);
    for (const l of lookList) {
      expect(Object.keys(l.tokens), l.name).toEqual(LOOK_KEYS);
      expect(ALLOYS, l.name).toContain(l.tokens.alloy);
      expect(['loft', 'noir', 'horizon', 'aurora', 'neon'], l.name).toContain(l.tokens.studio);
      expect(Number(l.tokens['meniscus-scale'])).toBeGreaterThanOrEqual(0.6);
      expect(Number(l.tokens['meniscus-scale'])).toBeLessThanOrEqual(1.5);
      expect(Number(l.tokens.viscosity)).toBeGreaterThanOrEqual(0.5);
      expect(Number(l.tokens.viscosity)).toBeLessThanOrEqual(2);
    }
  });

  it('looks.css sets each look token under both names, above the theme blocks, in the tokens layer', () => {
    expect(stripComments(looks)).toMatch(/^\s*@layer gallium\.tokens, gallium\.components;\s*@layer gallium\.tokens \{/);
    for (const l of lookList) {
      const vars = decls(looks, `[data-look="${l.name}"][data-look][data-look]`);
      for (const [k, v] of Object.entries(l.tokens)) {
        expect(vars[k], `${l.name} --${k}`).toBe(v);
        expect(vars[`ga-${k}`], `${l.name} --ga-${k}`).toBe(v);
      }
      expect(Object.keys(vars)).toHaveLength(LOOK_KEYS.length * 2);
    }
  });

  it('looks.prefixed.css sets only --ga-* names', () => {
    const body = stripComments(looksPrefixed);
    expect(body.match(/--(?!ga-)[\w-]+/g)).toBeNull();
    for (const l of lookList) {
      const vars = decls(looksPrefixed, `[data-look="${l.name}"][data-look][data-look]`);
      expect(vars).toEqual(Object.fromEntries(Object.entries(l.tokens).map(([k, v]) => [`ga-${k}`, v])));
    }
  });

  it('a look selector outranks every theme selector in tokens.css', () => {
    const specificity = (sel: string) => (sel.match(/\[[^\]]+\]|:(?!not\()[\w-]+/g) || []).length;
    const strongest = Math.max(...[':root', '[data-theme="light"]', '[data-theme="dark"]', ':root:not([data-theme="light"])'].map(specificity));
    expect(specificity('[data-look="noir"][data-look][data-look]')).toBeGreaterThan(strongest);
    for (const sel of [':root, [data-theme="light"]', ':root:not([data-theme="light"])', '[data-theme="dark"]']) expect(css).toContain(sel + ' {');
  });
});

describe('gallium.css', () => {
  const body = stripComments(components);

  it('reads every token as var(--ga-name, var(--name)), so either token file works', () => {
    const names = new Set(allNames);
    for (const m of body.matchAll(/var\(--(?!ga-)([\w-]+)/g)) {
      expect(names.has(m[1]), `unknown custom property --${m[1]}`).toBe(true);
      expect(body.slice(0, m.index).endsWith(`var(--ga-${m[1]}, `), `--${m[1]} is read without its --ga- name first`).toBe(true);
    }
  });

  it('shows the flat fill until the first WebGL frame, but only hides the canvas with .ga-flat', () => {
    expect(body).toContain('.ga-flat > .ga-metal { display: none; }');
    expect(body).not.toMatch(/data-ga-painted\]\)*\s*>\s*\.ga-metal/);
    for (const sel of ['.ga-btn--liquid', '.ga-pool', '.ga-seg', '.ga-check__box', '.ga-toast', '.ga-dialog__surface--liquid']) {
      expect(body, sel).toContain(`${sel}:is(.ga-flat, :not([data-ga-painted]))`);
    }
  });

  it('exposes density and stable styling hooks', () => {
    expect(body).toMatch(/\[data-density="compact"\] \{/);
    for (const hook of ['--ga-card-padding', '--ga-table-cell-padding', '--ga-menu-max-height', '--ga-control-height']) expect(body, hook).toContain(`var(${hook}`);
  });

  it('styles the dashboard components and supports forced colours', () => {
    for (const cls of ['.ga-table-wrap', '.ga-table__pin-end', '.ga-combo__panel', '.ga-combo__option.is-active', '.ga-date__day.is-in-range', '.ga-date__day.is-range-end', '.ga-cmd__surface', '.ga-cmd__item.is-active']) {
      expect(body, cls).toContain(cls);
    }
    expect(body).toContain('@media (forced-colors: active)');
  });
});

describe('colour contrast (WCAG 2.1)', () => {
  const grounds = ['ground', 'ground-raised', 'well'];

  it('ink holds 7:1 on ground, ground-raised and well in both themes', () => {
    for (const theme of themes) for (const bg of grounds) {
      expect(contrast(token('ink')[theme], token(bg)[theme]), `ink on ${bg} (${theme})`).toBeGreaterThanOrEqual(7);
    }
  });

  it('ink-muted holds 4.5:1 on ground, ground-raised and well in both themes', () => {
    for (const theme of themes) for (const bg of grounds) {
      expect(contrast(token('ink-muted')[theme], token(bg)[theme]), `ink-muted on ${bg} (${theme})`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('every chart series holds 3:1 on ground and ground-raised in both themes', () => {
    for (const theme of themes) for (const c of charts) for (const bg of ['ground', 'ground-raised']) {
      expect(contrast(token(c)[theme], token(bg)[theme]), `${c} on ${bg} (${theme})`).toBeGreaterThanOrEqual(3);
    }
  });

  it('neighbouring chart slots stay apart for normal, protan, deutan and tritan vision in both themes', () => {
    for (const theme of themes) for (const vision of Object.keys(CVD)) for (let i = 0; i < charts.length - 1; i++) {
      const [a, b] = [token(charts[i])[theme], token(charts[i + 1])[theme]];
      expect(distance(a, b, vision), `${charts[i]} vs ${charts[i + 1]} (${theme}, ${vision})`).toBeGreaterThanOrEqual(0.08);
    }
  });
});
