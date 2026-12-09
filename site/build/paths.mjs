import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const siteDir = join(dirname(fileURLToPath(import.meta.url)), '..');
export const repoDir = join(siteDir, '..');
export const outDir = join(siteDir, 'public');
export const assetsDir = join(siteDir, 'assets');
export const origin = 'https://galliumui.dev';
export const githubUrl = 'https://github.com/Sheikh566/gallium';
export const readmeUrl = `${githubUrl}#readme`;
export const readmeMarkdownUrl = 'https://raw.githubusercontent.com/Sheikh566/gallium/main/README.md';
