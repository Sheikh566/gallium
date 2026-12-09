import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { outDir, repoDir } from './paths.mjs';

export const dashboardUrl = '/examples/dashboard/';

const sourceDir = join(repoDir, 'examples/dashboard');

function run(command, args) {
  execFileSync(command, args, { cwd: sourceDir, stdio: ['ignore', 'ignore', 'inherit'] });
}

export function buildDashboard() {
  if (!existsSync(join(sourceDir, 'node_modules/vite'))) run('npm', ['ci']);
  run('npx', ['vite', 'build', '--base', dashboardUrl, '--outDir', join(outDir, dashboardUrl), '--emptyOutDir', '--logLevel', 'warn']);
}
