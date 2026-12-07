#!/usr/bin/env node
import * as esbuild from 'esbuild';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const KiB = 1024;

const SHADER = [/uZen/, /webgl2/, /gl_FragColor|out vec4/];
const FLOATING = [/\bcomputePosition\b/, /\bautoUpdate\b/];

const probes = [
  { name: 'matte field (root)', code: `import { TextField } from '@sheikh566/gallium';`, max: 5 * KiB, forbid: { 'WebGL2 renderer': SHADER, 'Floating UI': FLOATING } },
  { name: 'matte field (subpath)', code: `import { TextField } from '@sheikh566/gallium/text-field';`, max: 5 * KiB, forbid: { 'WebGL2 renderer': SHADER, 'Floating UI': FLOATING } },
  { name: 'metal button', code: `import { Button } from '@sheikh566/gallium';`, max: 22 * KiB, forbid: { 'Floating UI': FLOATING } },
  { name: 'overlay popover', code: `import { Popover } from '@sheikh566/gallium';`, max: 35 * KiB },
  { name: 'everything', code: `import * as G from '@sheikh566/gallium';`, max: 90 * KiB }
];

const failures = [];
const fail = (msg) => failures.push(msg);

const selfReference = {
  name: 'self-reference',
  setup(build) {
    build.onResolve({ filter: /^@sheikh566\/gallium(\/.*)?$/ }, (args) => {
      const sub = '.' + args.path.slice(pkg.name.length);
      const target = pkg.exports[sub];
      const file = typeof target === 'string' ? target : target && (target.import || target.default);
      if (!file) return { errors: [{ text: `package.json "exports" has no "${sub}"` }] };
      return { path: resolve(root, file) };
    });
  }
};

async function bundle(code, minify) {
  const result = await esbuild.build({
    stdin: { contents: `${code}\nconsole.log(${code.includes('* as G') ? 'G' : code.match(/\{ (\w+) \}/)[1]});`, resolveDir: root, loader: 'js' },
    bundle: true,
    write: false,
    minify,
    format: 'esm',
    platform: 'browser',
    target: 'es2020',
    external: ['react', 'react-dom'],
    plugins: [selfReference],
    logLevel: 'silent'
  });
  return result.outputFiles[0].contents;
}

const rows = [];
for (const probe of probes) {
  try {
    const min = await bundle(probe.code, true);
    const text = Buffer.from(await bundle(probe.code, false)).toString('utf8');
    const gz = gzipSync(min, { level: 9 }).length;
    const leaks = Object.entries(probe.forbid || {}).filter(([, res]) => res.some((re) => re.test(text))).map(([what]) => what);
    const ok = gz < probe.max && leaks.length === 0;
    if (gz >= probe.max) fail(`${probe.name}: ${(gz / KiB).toFixed(2)} KiB gzipped, over the ${probe.max / KiB} KiB budget`);
    for (const what of leaks) fail(`${probe.name}: contains ${what}`);
    rows.push([probe.name, (min.length / KiB).toFixed(2), (gz / KiB).toFixed(2), `< ${probe.max / KiB}`, leaks.length ? `leaks ${leaks.join(', ')}` : ok ? 'ok' : 'over budget']);
  } catch (e) {
    fail(`${probe.name}: ${e.message}`);
    rows.push([probe.name, '-', '-', `< ${probe.max / KiB}`, 'build failed']);
  }
}

const built = readdirSync(resolve(root, 'dist/components')).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4));
for (const name of built) {
  const entry = pkg.exports[`./${name}`];
  if (!entry || entry.import !== `./dist/components/${name}.mjs` || entry.types !== `./dist/components/${name}.d.ts`) fail(`package.json "exports" lacks "./${name}" for dist/components/${name}.mjs`);
}
for (const [sub, target] of Object.entries(pkg.exports)) {
  const files = typeof target === 'string' ? [target] : Object.values(target);
  for (const file of files) {
    if (file.includes('*')) {
      const dir = resolve(root, file.slice(0, file.indexOf('*')));
      if (!existsSync(dir) || readdirSync(dir).length === 0) fail(`package.json "exports" "${sub}" points at missing or empty ${file}`);
    } else if (!existsSync(resolve(root, file))) {
      fail(`package.json "exports" "${sub}" points at missing ${file}`);
    }
  }
}

const modules = ['dist/index.mjs', ...built.map((n) => `dist/components/${n}.mjs`), ...readdirSync(resolve(root, 'dist/chunks')).filter((f) => f.endsWith('.mjs')).map((f) => `dist/chunks/${f}`)];
for (const file of modules) if (!readFileSync(resolve(root, file), 'utf8').startsWith('"use client";')) fail(`${file} does not start with "use client"`);

const script = readFileSync(resolve(root, 'dist/gallium.js'), 'utf8');
const header = script.match(/\/\* @ds-bundle: (\{.*?\}) \*\//);
if (!header) fail('dist/gallium.js has no @ds-bundle header');
else {
  const listed = new Set(JSON.parse(header[1]).components.map((c) => c.name));
  for (const name of ['ScrollArea', 'NavList', 'DataTable', 'Combobox', 'DateRangePicker', 'CommandPalette', 'AppShell', 'Stat', 'EmptyState', 'GalliumProvider']) {
    if (!listed.has(name)) fail(`dist/gallium.js @ds-bundle header lacks ${name}`);
  }
  rows.push(['browser script (gallium.js)', (script.length / KiB).toFixed(2), (gzipSync(script, { level: 9 }).length / KiB).toFixed(2), '-', `${listed.size} components listed`]);
}

const head = ['probe', 'raw KiB', 'gzip KiB', 'budget KiB', 'result'];
const widths = head.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)));
const line = (r) => r.map((c, i) => (i > 0 && i < 4 ? c.padStart(widths[i]) : c.padEnd(widths[i]))).join('  ');
console.log(line(head));
console.log(widths.map((w) => '-'.repeat(w)).join('  '));
rows.forEach((r) => console.log(line(r)));
console.log(`\n${built.length} subpath entries, ${modules.length} ESM modules checked.`);

if (failures.length) {
  console.error(`\nbundle:check failed:\n${failures.map((f) => `  - ${f}`).join('\n')}`);
  process.exit(1);
}
console.log('bundle:check passed.');
