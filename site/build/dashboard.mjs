import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fontPreload } from './fonts.mjs';
import { publishStatic, writeOutput } from './output.mjs';
import { outDir, repoDir } from './paths.mjs';

export const dashboardUrl = '/examples/dashboard/';

const sourceDir = join(repoDir, 'examples/dashboard');
const stylesheetTag = /<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/;
const googleFontsImport = /@import\s*(?:url\()?["']https:\/\/fonts\.googleapis\.com\/[^"']+["']\)?;/;

function run(command, args) {
  execFileSync(command, args, { cwd: sourceDir, stdio: ['ignore', 'ignore', 'inherit'] });
}

function selfHostFonts(fonts) {
  const indexPath = `${dashboardUrl.slice(1)}index.html`;
  const index = readFileSync(join(outDir, indexPath), 'utf8');
  const tag = stylesheetTag.exec(index);
  if (!tag) throw new Error('The dashboard build has no stylesheet link to rewrite');
  const builtCss = join(outDir, tag[1]);
  const css = readFileSync(builtCss, 'utf8');
  if (!googleFontsImport.test(css)) throw new Error('The dashboard stylesheet no longer imports Google Fonts; update selfHostFonts');
  const stylesheet = publishStatic('dashboard.css', css.replace(googleFontsImport, ''));
  rmSync(builtCss);
  const tags = [
    fontPreload(fonts.latin.Unbounded),
    fontPreload(fonts.latin['Instrument Sans']),
    `<link rel="stylesheet" href="${fonts.stylesheet}">`,
    `<link rel="stylesheet" href="${stylesheet}">`,
  ].join('\n    ');
  writeOutput(indexPath, index.replace(tag[0], tags));
}

export function buildDashboard(assets) {
  if (!existsSync(join(sourceDir, 'node_modules/vite'))) run('npm', ['ci']);
  run('npx', ['vite', 'build', '--base', dashboardUrl, '--outDir', join(outDir, dashboardUrl), '--emptyOutDir', '--logLevel', 'warn']);
  selfHostFonts(assets.fonts);
}
