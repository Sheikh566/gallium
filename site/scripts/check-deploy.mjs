import { execFileSync } from 'node:child_process';
import config from '../cloudflare.config.ts';

const expected = process.argv[2];
if (!expected) throw new Error('Usage: node scripts/check-deploy.mjs <commit sha>');

const worker = config.worker.name;
const output = execFileSync('npx', ['cf', 'workers', 'deployments', 'list', '--worker', worker, '--per-page', '1'], {
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'inherit'],
});
const [latest] = JSON.parse(output).deployments;
if (!latest) throw new Error(`${worker} has no deployments`);

const message = latest.annotations?.['workers/message'];
if (message !== expected) throw new Error(`${worker} is serving the deployment for ${message ?? 'an unlabelled version'}, not ${expected}`);

const share = latest.versions.reduce((total, version) => total + version.percentage, 0);
if (latest.versions.length !== 1 || share !== 100) {
  throw new Error(`${worker} splits traffic across ${latest.versions.length} versions (${share}%) instead of serving one at 100%`);
}

console.log(`${worker} serves ${expected} to all traffic (deployment ${latest.id})`);
