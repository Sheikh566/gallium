import { defineConfig, type Options } from 'tsup';
import type { Plugin } from 'esbuild';
import { copyFileSync, readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };

// The global build reads React from window.React, as the browser script always has.
const globalReact: Plugin = {
  name: 'global-react',
  setup(build) {
    build.onResolve({ filter: /^react$/ }, () => ({ path: 'react', namespace: 'global-react' }));
    build.onLoad({ filter: /.*/, namespace: 'global-react' }, () => ({ contents: 'module.exports = window.React;', loader: 'js' }));
  }
};

const components = ['Button', 'Toggle', 'Segmented', 'Slider', 'Pool', 'Glyph', 'Badge', 'TextField', 'Checkbox', 'RadioGroup', 'Progress', 'Spinner', 'Toast', 'Dialog', 'Menu', 'Tooltip',
  'Popover', 'Select', 'Toaster', 'Tabs', 'ToggleGroup', 'Accordion', 'Drawer', 'Alert', 'Card', 'Textarea', 'Field', 'NumberInput',
  'Skeleton', 'Avatar', 'Breadcrumbs', 'Pagination', 'Stepper', 'GalliumProvider'];
// Bundle metadata for design tools, kept from the hand-written script.
const dsBundle = '/* @ds-bundle: ' + JSON.stringify({ format: 4, namespace: 'Gallium', components: components.map((name) => ({ name })) }) + ' */';
const about = `/*
  Gallium ${pkg.version}: a liquid-metal component library. MIT licence. https://github.com/Sheikh566/gallium
  Browser script: reads React 18+ from window.React and sets window.Gallium.
  Built from src/ by tsup; edit the sources, not this file.
*/`;

const shared: Options = {
  entry: { index: 'src/index.ts' },
  clean: false, // dist/ also holds the hand-written CSS and tokens
  sourcemap: false,
  splitting: false,
  platform: 'browser'
};

export default defineConfig([
  {
    ...shared,
    format: ['esm'],
    target: 'es2020',
    external: ['react'],
    dts: true,
    outExtension: () => ({ js: '.mjs', dts: '.d.ts' }),
    banner: { js: '"use client";' }
  },
  {
    ...shared,
    entry: { gallium: 'src/index.ts' },
    format: ['iife'],
    globalName: 'Gallium',
    target: 'es2018',
    outExtension: () => ({ js: '.js' }),
    esbuildPlugins: [globalReact],
    banner: { js: dsBundle + '\n' + about },
    // Types for window.Gallium, for pages that use the script tag.
    onSuccess: async () => { copyFileSync('src/gallium.global.d.ts', 'dist/gallium.d.ts'); }
  }
]);
