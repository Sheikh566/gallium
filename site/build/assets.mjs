import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildFonts } from './fonts.mjs';
import { publishStatic } from './output.mjs';
import { assetsDir, repoDir, siteDir } from './paths.mjs';

const publishFile = (dir, file) => publishStatic(file, readFileSync(join(dir, file)));

export function buildAssets() {
  const dist = (file) => publishFile(join(repoDir, 'dist'), file);
  return {
    fonts: buildFonts(),
    dist: {
      'tokens.css': dist('tokens.css'),
      'looks.css': dist('looks.css'),
      'gallium.css': dist('gallium.css'),
      'gallium.js': dist('gallium.js'),
    },
    react: publishFile(join(siteDir, 'node_modules/react/umd'), 'react.production.min.js'),
    reactDom: publishFile(join(siteDir, 'node_modules/react-dom/umd'), 'react-dom.production.min.js'),
    docsCss: publishFile(assetsDir, 'docs.css'),
    docsJs: publishFile(assetsDir, 'docs.js'),
  };
}
