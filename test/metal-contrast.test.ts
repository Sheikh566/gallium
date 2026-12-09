// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { flatTop, STUDIOS, type Lighting, type Vec3 } from '../src/renderer/metal';
import { contrast, SAMPLE_ROTATIONS, LABEL_CONTRAST } from '../src/renderer/ink';
import { lin, parseColor } from '../src/renderer/color';

const json = JSON.parse(readFileSync(resolve(__dirname, '../dist/tokens.json'), 'utf8'));
type Theme = 'light' | 'dark';
const color = (name: string, theme: Theme) => json.color.tokens.find((t: { name: string }) => t.name === name).value[theme] as string;
const number = (name: string) => Number(json.material.tokens.find((t: { name: string }) => t.name === name).value);
const rgba = (hex: string) => parseColor(hex, [0, 0, 0, 1]);
const linear = (hex: string) => lin(rgba(hex)) as Vec3;

interface Setup { alloy: string; studio: string; accent: string; accent2: string }

function worstLabel(s: Setup, theme: Theme) {
  const env = (n: string) => linear(color('env-' + n, theme));
  const L: Lighting = {
    zen: env('zenith'), wall: env('wall'), key: env('key'), win: env('window'), shade: env('shade'), floor: env('shade'),
    accent: linear(s.accent), accent2: linear(s.accent2), studio: STUDIOS.indexOf(s.studio as (typeof STUDIOS)[number]), ceil: 1, finish: number(s.alloy + '-finish')
  };
  const tops = SAMPLE_ROTATIONS.map((rot) => [...flatTop(L, linear(color(s.alloy + '-f0', theme)), number(s.alloy + '-film'), rot), 1]);
  const worst = (ink: string) => Math.min(...tops.map((t) => contrast(rgba(ink), t)));
  return Math.max(worst(color('ink', theme)), worst(color('ink-on-dark', theme)), worst(color('ink-on-light', theme)));
}

const ALLOYS = ['gallium', 'gilt', 'copper', 'rose', 'obsidian', 'bismuth', 'pearl'];

describe('label contrast on built-in metal, at every sampled room rotation', () => {
  for (const theme of ['light', 'dark'] as const) {
    it(`${theme}: every built-in alloy in the loft gives some ink 7:1`, () => {
      for (const alloy of ALLOYS) {
        const best = worstLabel({ alloy, studio: 'loft', accent: color('env-accent', theme), accent2: color('env-accent-2', theme) }, theme);
        expect(best, alloy).toBeGreaterThanOrEqual(LABEL_CONTRAST);
      }
    });

    it(`${theme}: every look gives some ink 7:1`, () => {
      for (const look of json.looks.items as Array<{ name: string; tokens: Record<string, string> }>) {
        const t = look.tokens;
        const best = worstLabel({ alloy: t.alloy, studio: t.studio, accent: t['env-accent'], accent2: t['env-accent-2'] }, theme);
        expect(best, look.name).toBeGreaterThanOrEqual(LABEL_CONTRAST);
      }
    });
  }
});
