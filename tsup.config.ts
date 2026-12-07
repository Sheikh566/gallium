import { defineConfig, type Options } from 'tsup';
import type { Plugin } from 'esbuild';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };

const globals: Record<string, string> = { react: 'React', 'react-dom': 'ReactDOM' };
const globalReact: Plugin = {
  name: 'global-react',
  setup(build) {
    build.onResolve({ filter: /^react(-dom)?$/ }, (args) => ({ path: args.path, namespace: 'global-react' }));
    build.onLoad({ filter: /.*/, namespace: 'global-react' }, (args) => ({ contents: `module.exports = window.${globals[args.path]};`, loader: 'js' }));
  }
};

const index = readFileSync('src/index.ts', 'utf8');
const types = readFileSync('src/types.ts', 'utf8');
const names = (list: string) => list.split(',').map((s) => s.trim()).filter(Boolean);
const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const subpaths = [...index.matchAll(/^export \{([^}]*)\} from '\.\/(components\/\w+|provider)';$/gm)].map(([, list, from]) => {
  const values = names(list);
  const typeNames = [...index.matchAll(new RegExp(`^export type \\{([^}]*)\\} from '\\./${from}';$`, 'gm'))].flatMap((m) => names(m[1]));
  for (const v of values) if (new RegExp(`^export (?:interface|type) ${v}Props\\b`, 'm').test(types)) typeNames.unshift(`${v}Props`);
  return { name: from === 'provider' ? 'provider' : kebab(from.slice('components/'.length)), from, values, types: typeNames };
});

const subpathEntries: Plugin = {
  name: 'gallium-subpaths',
  setup(build) {
    build.onResolve({ filter: /^gallium-subpath:/ }, (args) => ({ path: args.path.slice('gallium-subpath:'.length), namespace: 'gallium-subpath' }));
    build.onLoad({ filter: /.*/, namespace: 'gallium-subpath' }, (args) => {
      const s = subpaths.find((x) => x.name === args.path)!;
      return { contents: `export { ${s.values.join(', ')} } from './src/${s.from}';`, resolveDir: process.cwd(), loader: 'ts' };
    });
  }
};

function writeSubpathTypes(): void {
  mkdirSync('dist/components', { recursive: true });
  for (const s of subpaths) {
    let dts = `export { ${s.values.join(', ')} } from '../index.js';\n`;
    if (s.types.length) dts += `export type { ${s.types.join(', ')} } from '../index.js';\n`;
    writeFileSync(`dist/components/${s.name}.d.ts`, dts);
  }
}

const components = [...index.matchAll(/^export \{([^}]*)\} from/gm)].flatMap((m) => names(m[1])).filter((name) => /^[A-Z]/.test(name));
const dsBundle = '/* @ds-bundle: ' + JSON.stringify({ format: 4, namespace: 'Gallium', components: components.map((name) => ({ name })) }) + ' */';
const about = `/*
  Gallium ${pkg.version}: a liquid-metal component library. MIT licence. https://github.com/Sheikh566/gallium
  Browser script: reads React 18+ from window.React and window.ReactDOM, and sets window.Gallium.
  Built from src/ by tsup; edit the sources, not this file.
*/`;

const shared: Options = {
  clean: false,
  platform: 'browser'
};

export default defineConfig((): Options[] => {
  for (const dir of ['dist/chunks', 'dist/components']) rmSync(dir, { recursive: true, force: true });
  return [
    {
      ...shared,
      entry: { index: 'src/index.ts' },
      format: ['esm'],
      target: 'es2020',
      external: ['react', 'react-dom', '@floating-ui/dom'],
      splitting: true,
      sourcemap: true,
      dts: { entry: { index: 'src/index.ts' } },
      outExtension: () => ({ js: '.mjs', dts: '.d.ts' }),
      esbuildPlugins: [subpathEntries],
      esbuildOptions(options) {
        options.entryPoints = { index: 'src/index.ts', ...Object.fromEntries(subpaths.map((s) => [`components/${s.name}`, `gallium-subpath:${s.name}`])) };
        options.chunkNames = 'chunks/[name]-[hash]';
      },
      banner: { js: '"use client";' },
      onSuccess: async () => { writeSubpathTypes(); }
    },
    {
      ...shared,
      entry: { gallium: 'src/index.ts' },
      format: ['iife'],
      globalName: 'Gallium',
      target: 'es2018',
      splitting: false,
      sourcemap: false,
      outExtension: () => ({ js: '.js' }),
      esbuildPlugins: [globalReact],
      banner: { js: dsBundle + '\n' + about },
      onSuccess: async () => { copyFileSync('src/gallium.global.d.ts', 'dist/gallium.d.ts'); }
    }
  ];
});
