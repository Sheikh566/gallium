#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = (f) => resolve(root, 'dist', f);

const STATIC_GROUPS = ['spacing', 'radius', 'focus', 'meniscus', 'spring', 'opacity', 'material'];
const LIGHT = ':root, [data-theme="light"]';
const SYSTEM_DARK = ':root:not([data-theme="light"])';
const DARK = '[data-theme="dark"]';

export function generate(json) {
  const prefix = `${(json.css && json.css.prefix) || 'ga'}-`;
  const layers = (json.css && json.css.layers) || ['gallium.tokens', 'gallium.components'];
  const layer = layers[0];

  const themed = [...json.color.tokens, ...json.shadow.tokens];
  const statics = STATIC_GROUPS.map((g) => ({ note: json[g].note, tokens: json[g].tokens }));
  const fonts = Object.entries(json.type.families).map(([k, v]) => ({ name: `font-${k}`, value: v }));
  const styles = json.type.groups.flatMap((g) => g.styles.map((s) => ({ ...s, family: g.family })));

  const decl = (name, value, pad) => `${pad}--${name}: ${value};`;
  const comment = (text, pad) => `${pad}/* ${text} */`;

  function textClass(s, cls, fontVar) {
    const parts = [`font-family: var(--${fontVar}-${s.family})`, `font-size: ${s.fontSize}`, `line-height: ${s.lineHeight}`, `font-weight: ${s.fontWeight}`];
    if (s.letterSpacing) parts.push(`letter-spacing: ${s.letterSpacing}`);
    if (s.family === 'mono') parts.push('font-variant-numeric: tabular-nums');
    return `  .${cls} { ${parts.join('; ')}; }`;
  }

  function sheet(legacy) {
    const out = [];
    const themeVars = (theme, pad, aliases) => {
      const lines = [];
      for (const t of themed) {
        const v = t.value[theme];
        if (legacy) lines.push(decl(t.name, v, pad));
        else lines.push(decl(prefix + t.name, v, pad));
      }
      if (legacy && aliases) for (const t of themed) lines.push(decl(prefix + t.name, `var(--${t.name})`, pad));
      return lines;
    };

    out.push(legacy
      ? '/* Gallium — generated from tokens.json by scripts/generate-tokens.mjs. Do not edit by hand. */'
      : '/* Gallium — prefixed tokens only (--ga-*, .ga-text-*), generated from tokens.json by scripts/generate-tokens.mjs. Do not edit by hand. */');
    out.push(legacy
      ? `/* Every token has two names: --ink and --${prefix}ink (which reads --ink), so overriding either at a theme scope works.
   Everything sits in @layer ${layer}: unlayered app CSS wins without !important. To keep Tailwind utilities above
   Gallium, declare the order first: @layer theme, base, gallium, components, utilities; */`
      : `/* Use this file instead of tokens.css next to Tailwind v4, shadcn/ui or another design system: every custom
   property and class here carries the ${prefix} prefix (no bare font-sans, radius-md or chart-1), so nothing collides.
   gallium.css reads the ${prefix} names first, so it works the same with either file. */`);
    out.push(`@layer ${layers.join(', ')};`, '');
    out.push(`@layer ${layer} {`);

    out.push(`  ${LIGHT} {`, ...themeVars('light', '    ', true), '    color-scheme: light;', '  }');
    out.push('  @media (prefers-color-scheme: dark) {', `    ${SYSTEM_DARK} {`, ...themeVars('dark', '      ', false), '      color-scheme: dark;', '    }', '  }');
    out.push(`  ${DARK} {`, ...themeVars('dark', '    ', true), '    color-scheme: dark;', '  }');

    out.push('  :root {');
    const staticNames = [];
    for (const g of statics) {
      if (g.note) out.push(comment(g.note, '    '));
      for (const t of g.tokens) { out.push(decl(legacy ? t.name : prefix + t.name, t.value, '    ')); staticNames.push(t.name); }
    }
    for (const f of fonts) { out.push(decl(legacy ? f.name : prefix + f.name, f.value, '    ')); staticNames.push(f.name); }
    if (legacy) for (const n of staticNames) out.push(decl(prefix + n, `var(--${n})`, '    '));
    out.push('  }');

    if (legacy) for (const s of styles) out.push(textClass(s, s.name, 'font'));
    for (const s of styles) out.push(textClass(s, prefix + s.name, `${prefix}font`));
    out.push('}', '');
    return out.join('\n');
  }

  const lookSelector = (name) => `[data-look="${name}"][data-look][data-look]`;

  function looks(legacy) {
    const out = [];
    out.push(legacy
      ? '/* Gallium looks, generated from tokens.json by scripts/generate-tokens.mjs. Do not edit by hand. */'
      : '/* Gallium looks, prefixed tokens only (--ga-*), generated from tokens.json by scripts/generate-tokens.mjs. Do not edit by hand. */');
    out.push(legacy
      ? `/* Use with tokens.css. Put data-look="name" on <html> or any element. A look sets each token under both names,
   so a region below :root does not keep the root's resolved --${prefix}* values. The selector outranks the theme
   blocks of tokens.css, so a look wins on the same element whatever the import order. */`
      : `/* Use with tokens.prefixed.css. Put data-look="name" on <html> or any element. The selector outranks the theme
   blocks of tokens.prefixed.css, so a look wins on the same element whatever the import order. */`);
    out.push(`@layer ${layers.join(', ')};`, '');
    out.push(`@layer ${layer} {`);
    json.looks.items.forEach((look, i) => {
      if (i) out.push('');
      out.push(comment(`${look.name}: ${look.usage}`, '  '), `  ${lookSelector(look.name)} {`);
      const entries = Object.entries(look.tokens);
      if (legacy) for (const [n, v] of entries) out.push(decl(n, v, '    '));
      for (const [n, v] of entries) out.push(decl(prefix + n, v, '    '));
      out.push('  }');
    });
    out.push('}', '');
    return out.join('\n');
  }

  return { 'tokens.css': sheet(true), 'tokens.prefixed.css': sheet(false), 'looks.css': looks(true), 'looks.prefixed.css': looks(false) };
}

function main(argv) {
  const json = JSON.parse(readFileSync(dist('tokens.json'), 'utf8'));
  const files = generate(json);
  if (argv.includes('--check')) {
    const stale = Object.entries(files).filter(([f, text]) => {
      try { return readFileSync(dist(f), 'utf8') !== text; } catch { return true; }
    }).map(([f]) => f);
    if (stale.length) {
      console.error(`Out of date with dist/tokens.json: ${stale.map((f) => `dist/${f}`).join(', ')}. Run: node scripts/generate-tokens.mjs`);
      process.exit(1);
    }
    console.log(`${Object.keys(files).map((f) => `dist/${f}`).join(', ')} match dist/tokens.json.`);
    return;
  }
  for (const [f, text] of Object.entries(files)) writeFileSync(dist(f), text);
  console.log(`Wrote ${Object.keys(files).map((f) => `dist/${f}`).join(', ')}.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
