#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = resolve(root, 'dist/gallium.css');
const OUT = resolve(root, 'dist/css');
const check = process.argv.includes('--check');

const LAYERS = '@layer gallium.tokens, gallium.components;';
const HEADER = /^\/\* ---------- (.+?) ---------- \*\/$/;
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase();

function skipString(css, i) {
  const q = css[i];
  for (i++; i < css.length; i++) {
    if (css[i] === '\\') i++;
    else if (css[i] === q) return i + 1;
  }
  throw new Error('Unterminated string in gallium.css');
}

function skipComment(css, i) {
  const end = css.indexOf('*/', i + 2);
  if (end < 0) throw new Error('Unterminated comment in gallium.css');
  return end + 2;
}

function matchBrace(css, open) {
  let depth = 0;
  for (let i = open; i < css.length;) {
    const c = css[i];
    if (c === '"' || c === "'") { i = skipString(css, i); continue; }
    if (c === '/' && css[i + 1] === '*') { i = skipComment(css, i); continue; }
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return i + 1;
    i++;
  }
  throw new Error('Unbalanced braces in gallium.css');
}

function parse(css) {
  const out = [];
  let i = 0;
  while (i < css.length) {
    if (/\s/.test(css[i])) { i++; continue; }
    if (css.startsWith('/*', i)) {
      const end = skipComment(css, i);
      out.push({ kind: 'comment', text: css.slice(i, end) });
      i = end;
      continue;
    }
    const start = i;
    while (i < css.length) {
      const c = css[i];
      if (c === '"' || c === "'") { i = skipString(css, i); continue; }
      if (c === '/' && css[i + 1] === '*') { i = skipComment(css, i); continue; }
      if (c === ';') {
        out.push({ kind: 'statement', text: css.slice(start, i + 1) });
        i++;
        break;
      }
      if (c === '{') {
        const end = matchBrace(css, i);
        out.push({ kind: 'block', text: css.slice(start, end), prelude: css.slice(start, i).trim(), body: css.slice(i + 1, end - 1) });
        i = end;
        break;
      }
      if (c === '}') throw new Error(`Unexpected "}" in gallium.css at ${i}`);
      i++;
      if (i === css.length) throw new Error('Unterminated statement at the end of gallium.css');
    }
  }
  return out;
}

function splitSelectors(prelude) {
  const out = [];
  let depth = 0, start = 0;
  for (let i = 0; i < prelude.length; i++) {
    const c = prelude[i];
    if (c === '"' || c === "'") { i = skipString(prelude, i) - 1; continue; }
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === ',' && depth === 0) { out.push(prelude.slice(start, i).trim()); start = i + 1; }
  }
  out.push(prelude.slice(start).trim());
  return out.filter(Boolean);
}

const GROUPING = /^@(media|supports|container|layer)\b/;
const blockOf = (cls) => cls.split(/__|--/)[0];
function firstBlock(selector) {
  const m = selector.match(/\.(ga-[a-z0-9]+(?:-[a-z0-9]+)*(?:(?:__|--)[a-z0-9-]+)*)/);
  return m ? blockOf(m[1]) : null;
}

if (!existsSync(SOURCE)) {
  console.error('dist/gallium.css not found');
  process.exit(1);
}
const source = readFileSync(SOURCE, 'utf8');

const inner = [];
for (const s of parse(source)) {
  if (s.kind === 'block' && /^@layer\s+gallium\.components$/.test(s.prelude)) inner.push(...parse(s.body));
  else if (s.kind === 'comment' || (s.kind === 'statement' && /^@layer\b/.test(s.text))) continue;
  else {
    console.warn(`split-css: a rule outside @layer gallium.components was kept in the split: ${s.text.slice(0, 60)}`);
    inner.push(s);
  }
}

const BASE = 'base';
function fileFor(name) {
  const head = name.split(/\s*\(|:/)[0].trim();
  return /^[A-Z][A-Za-z0-9]*$/.test(head) ? kebab(head) : BASE;
}

const sections = [{ name: null, file: BASE, items: [] }];
for (const s of inner) {
  const m = s.kind === 'comment' && s.text.match(HEADER);
  if (m) sections.push({ name: m[1], file: fileFor(m[1]), header: s.text, items: [] });
  else sections[sections.length - 1].items.push(s);
}

const titles = new Map([[BASE, 'shared base']]);
for (const sec of sections) if (sec.file !== BASE && !titles.has(sec.file)) titles.set(sec.file, sec.name.split(/\s*\(|:/)[0].trim());

const owner = new Map();
function claim(items, file, nested) {
  for (const s of items) {
    if (s.kind !== 'block') continue;
    if (s.prelude.startsWith('@')) {
      if (nested && GROUPING.test(s.prelude)) claim(parse(s.body), file, nested);
      continue;
    }
    for (const sel of splitSelectors(s.prelude)) {
      const b = firstBlock(sel);
      if (b && !owner.has(b)) owner.set(b, file);
    }
  }
}
claim(sections[0].items, BASE, false);
for (const sec of sections) if (sec.file !== BASE) claim(sec.items, sec.file, false);
for (const sec of sections) if (sec.file === BASE) claim(sec.items, BASE, false);
for (const sec of sections) claim(sec.items, sec.file, true);

const componentsDir = resolve(root, 'src/components');
const indexFile = resolve(root, 'src/index.ts');
const exported = existsSync(indexFile)
  ? [...readFileSync(indexFile, 'utf8').matchAll(/^export \{([^}]*)\} from '\.\/components\/(\w+)';$/gm)].map((m) => m[2])
  : [];

function sourceClasses(name, seen = new Set()) {
  const file = resolve(componentsDir, `${name}.ts`);
  if (seen.has(file) || !existsSync(file)) return new Set();
  seen.add(file);
  const text = readFileSync(file, 'utf8');
  const blocks = new Set([...text.matchAll(/(?<![\w-])ga-[a-z0-9]+(?:-[a-z0-9]+)*/g)].map((m) => blockOf(m[0])));
  for (const m of text.matchAll(/^import (?!type\b)([^;]*?) from '\.\/(\w+)';$/gm)) {
    const helper = /^[a-z]/.test(m[2]);
    if (helper || /\b[A-Z][A-Za-z0-9]*\b/.test(m[1].replace(/\btype\s+\w+/g, ''))) for (const b of sourceClasses(m[2], seen)) blocks.add(b);
  }
  return blocks;
}

const sourceFor = new Map();
for (const name of exported) sourceFor.set(kebab(name), name);
for (const sec of sections) if (sec.file !== BASE && !sourceFor.has(sec.file)) sourceFor.set(sec.file, titles.get(sec.file));
for (const [file, name] of sourceFor) if (!titles.has(file)) titles.set(file, name);

const deps = new Map();
for (const [file, name] of sourceFor) {
  const out = new Set();
  for (const b of sourceClasses(name)) {
    const o = owner.get(b);
    if (o && o !== BASE && o !== file) out.add(o);
  }
  deps.set(file, out);
}

const chunks = new Map();
const emit = (file, section, text) => {
  if (!chunks.has(file)) chunks.set(file, []);
  chunks.get(file).push({ section, text });
};

function route(s, home) {
  const out = new Map();
  if (s.kind !== 'block' || home === BASE) return out.set(home, s.text);
  if (s.prelude.startsWith('@')) {
    if (!GROUPING.test(s.prelude)) return out.set(home, s.text);
    const parts = new Map();
    let pending = [];
    for (const child of parse(s.body)) {
      if (child.kind === 'comment') { pending.push(child.text); continue; }
      const routed = route(child, home);
      let first = true;
      for (const [file, text] of routed) {
        if (!parts.has(file)) parts.set(file, []);
        const withComment = pending.length && (file === home || (!routed.has(home) && first));
        parts.get(file).push(...(withComment ? pending : []), text);
        if (withComment) pending = [];
        first = false;
      }
    }
    if (pending.length) (parts.get(home) || parts.set(home, []).get(home)).push(...pending);
    if (parts.size === 1 && parts.has(home)) return out.set(home, s.text);
    for (const [file, list] of parts) out.set(file, `${s.prelude} {\n${list.map((t) => '  ' + t).join('\n')}\n}`);
    return out;
  }
  const groups = new Map();
  for (const sel of splitSelectors(s.prelude)) {
    const b = firstBlock(sel);
    const o = b && owner.get(b);
    const file = o && o !== BASE && !deps.get(home)?.has(o) ? o : home;
    if (!groups.has(file)) groups.set(file, []);
    groups.get(file).push(sel);
  }
  if (groups.size === 1 && groups.has(home)) return out.set(home, s.text);
  const body = s.text.slice(s.text.indexOf('{', s.prelude.length));
  for (const [file, sels] of groups) out.set(file, `${sels.join(', ')} ${body}`);
  return out;
}

for (const sec of sections) {
  let pending = [];
  for (const s of sec.items) {
    if (s.kind === 'comment') { pending.push(s.text); continue; }
    const routed = route(s, sec.file);
    let first = true;
    for (const [file, text] of routed) {
      const withComment = pending.length && (file === sec.file || (!routed.has(sec.file) && first));
      for (const c of withComment ? pending : []) emit(file, sec, c);
      if (withComment) pending = [];
      emit(file, sec, text);
      first = false;
    }
  }
  for (const c of pending) emit(sec.file, sec, c);
  if (!sec.items.length && sec.file !== BASE && !chunks.has(sec.file)) chunks.set(sec.file, []);
}
for (const file of sourceFor.keys()) if (!chunks.has(file)) chunks.set(file, []);

const needs = (file) => [...(deps.get(file) || [])].filter((o) => chunks.get(o)?.length).sort();

function render(file) {
  const list = chunks.get(file);
  const title = titles.get(file);
  const required = file === BASE ? [] : [BASE, ...needs(file)];
  let head = `/* Gallium: ${title} styles, generated from dist/gallium.css by scripts/split-css.mjs. Edit gallium.css, not this file.\n`;
  head += file === BASE
    ? '   Needs tokens.css (or tokens.prefixed.css). Every component stylesheet needs this file too. */\n'
    : `   Needs tokens.css (or tokens.prefixed.css) and ${required.map((f) => f + '.css').join(', ')}. */\n`;
  let body = '';
  let last = null;
  for (const { section, text } of list) {
    if (section !== last && section.file === file) {
      body += section.header ? `\n${section.header}\n` : '\n';
      last = section;
    }
    body += text + '\n';
  }
  if (!list.length) body = `\n/* ${title} has no rules of its own: it is drawn with the classes in the files named above. */\n`;
  return `${head}${LAYERS}\n\n@layer gallium.components {\n${body}\n} /* @layer gallium.components */\n`;
}

const files = new Map();
const order = [BASE, ...[...chunks.keys()].filter((f) => f !== BASE).sort()];
for (const file of order) files.set(`${file}.css`, render(file));

const innerText = inner.map((s) => s.text).join('\n');
let emitted = 0;
for (const list of chunks.values()) for (const { text } of list) emitted += (text.match(/\{[^{}]*\}/g) || []).length;
const expected = (innerText.match(/\{[^{}]*\}/g) || []).length;
if (emitted < expected) {
  console.error(`split-css: ${expected - emitted} of ${expected} rules from gallium.css are missing from the split`);
  process.exit(1);
}

const existing = existsSync(OUT) ? readdirSync(OUT).filter((f) => f.endsWith('.css')) : [];
const stale = existing.filter((f) => !files.has(f));

if (check) {
  const problems = [];
  for (const [name, css] of files) {
    const path = resolve(OUT, name);
    if (!existsSync(path)) problems.push(`missing dist/css/${name}`);
    else if (readFileSync(path, 'utf8') !== css) problems.push(`out of date dist/css/${name}`);
  }
  for (const f of stale) problems.push(`stale dist/css/${f}`);
  if (problems.length) {
    console.error(problems.join('\n'));
    console.error('dist/css/ does not match dist/gallium.css: run node scripts/split-css.mjs');
    process.exit(1);
  }
  console.log(`dist/css/ is up to date (${files.size} files)`);
} else {
  mkdirSync(OUT, { recursive: true });
  for (const f of stale) rmSync(resolve(OUT, f));
  for (const [name, css] of files) writeFileSync(resolve(OUT, name), css);
  console.log(`Wrote ${files.size} files to dist/css/${stale.length ? `, removed ${stale.length} stale` : ''}`);
}
