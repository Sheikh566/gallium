import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';
import { outDir } from './paths.mjs';

export const staticPrefix = '/static/';

export function writeOutput(path, content) {
  const file = join(outDir, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

export function publishStatic(name, content) {
  const hash = createHash('sha256').update(content).digest('hex').slice(0, 10);
  const ext = extname(name);
  const url = `${staticPrefix}${basename(name, ext)}.${hash}${ext}`;
  writeOutput(url.slice(1), content);
  return url;
}
