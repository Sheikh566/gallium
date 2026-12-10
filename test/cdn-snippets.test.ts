import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(__dirname, '..');
const read = (file: string) => readFileSync(resolve(root, file), 'utf8');
const [major, minor] = JSON.parse(read('package.json')).version.split('.');
const cdnVersion = /cdn\.jsdelivr\.net\/npm\/@sheikh566\/gallium@([^/]+)\//g;

describe.each(['README.md', 'docs/getting-started.md'])('script-tag snippet in %s', (file) => {
  it('loads the current minor version from jsDelivr', () => {
    const versions = [...read(file).matchAll(cdnVersion)].map((match) => match[1]);
    expect(versions.length).toBeGreaterThan(0);
    expect(new Set(versions)).toEqual(new Set([`${major}.${minor}`]));
  });
});
