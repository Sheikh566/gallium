// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { flatTop, STUDIOS, type Lighting, type Vec3 } from '../src/renderer/metal';
import { contrast, indicatorLamp, lighting, INDICATOR_CONTRAST, NO_LAMP, SAMPLE_ROTATIONS, SAMPLE_OFFSETS, LABEL_CONTRAST, MIN_CONTRAST, type Room } from '../src/renderer/ink';
import { lin, parseColor } from '../src/renderer/color';

const json = JSON.parse(readFileSync(resolve(__dirname, '../dist/tokens.json'), 'utf8'));
type Theme = 'light' | 'dark';
const color = (name: string, theme: Theme) => json.color.tokens.find((t: { name: string }) => t.name === name).value[theme] as string;
const fixed = (name: string) => json.material.tokens.find((t: { name: string }) => t.name === name).value as string;
const rgba = (hex: string) => parseColor(hex, [0, 0, 0, 1]);
const linear = (hex: string) => lin(rgba(hex)) as Vec3;

interface Setup { alloy: string; studio: string; accent: string; accent2: string }
const DEFAULT_ACCENTS = { accent: fixed('env-accent'), accent2: fixed('env-accent-2') };
const ALLOYS = ['gallium', 'gilt', 'copper', 'rose', 'obsidian', 'bismuth', 'pearl'];

function tops(s: Setup, theme: Theme, offsets: Array<[number, number]>) {
  const env = (n: string) => linear(color('env-' + n, theme));
  const L: Lighting = {
    zen: env('zenith'), wall: env('wall'), key: env('key'), win: env('window'), shade: env('shade'), floor: env('shade'),
    accent: linear(s.accent), accent2: linear(s.accent2), studio: STUDIOS.indexOf(s.studio as (typeof STUDIOS)[number]), ceil: 1, finish: Number(fixed(s.alloy + '-finish'))
  };
  return SAMPLE_ROTATIONS.flatMap((rot) => offsets.map((at) => [...flatTop(L, linear(color(s.alloy + '-f0', theme)), Number(fixed(s.alloy + '-film')), rot, at), 1]));
}

function bestInk(s: Setup, theme: Theme, offsets: Array<[number, number]> = SAMPLE_OFFSETS) {
  const t = tops(s, theme, offsets);
  const worst = (ink: string) => Math.min(...t.map((top) => contrast(rgba(ink), top)));
  return Math.max(worst(color('ink', theme)), worst(color('ink-on-dark', theme)), worst(color('ink-on-light', theme)));
}

describe('label contrast on built-in metal, at every sampled room turn and point across the face', () => {
  for (const theme of ['light', 'dark'] as const) {
    it(`${theme}: every built-in alloy in the loft gives some ink 7:1`, () => {
      for (const alloy of ALLOYS) {
        if (alloy === 'gilt') continue;
        expect(bestInk({ alloy, studio: 'loft', ...DEFAULT_ACCENTS }, theme), alloy).toBeGreaterThanOrEqual(LABEL_CONTRAST);
      }
    });

    it(`${theme}: gilt, whose reflectance and loft predate custom metal, holds 7:1 at the face centre and 6:1 across the face`, () => {
      const gilt = { alloy: 'gilt', studio: 'loft', ...DEFAULT_ACCENTS };
      expect(bestInk(gilt, theme, [[0, 0]])).toBeGreaterThanOrEqual(LABEL_CONTRAST);
      expect(bestInk(gilt, theme)).toBeGreaterThanOrEqual(6);
    });

    it(`${theme}: every look gives some ink 7:1`, () => {
      for (const look of json.looks.items as Array<{ name: string; tokens: Record<string, string> }>) {
        const t = look.tokens;
        expect(bestInk({ alloy: t.alloy, studio: t.studio, accent: t['env-accent'], accent2: t['env-accent-2'] }, theme), look.name).toBeGreaterThanOrEqual(LABEL_CONTRAST);
      }
    });

    it(`${theme}: every built-in alloy in every studio stays above the 4.5:1 warning`, () => {
      for (const studio of STUDIOS) for (const alloy of ALLOYS) {
        expect(bestInk({ alloy, studio, ...DEFAULT_ACCENTS }, theme), `${alloy} in ${studio}`).toBeGreaterThanOrEqual(MIN_CONTRAST);
      }
    });
  }
});

describe('studio flat tops', () => {
  const spread = (s: Setup, theme: Theme) => {
    const t = tops(s, theme, SAMPLE_OFFSETS);
    return Math.max(...[0, 1, 2].map((k) => Math.max(...t.map((c) => c[k])) - Math.min(...t.map((c) => c[k]))));
  };

  it('vary across the face and with the room in every studio but the loft, by more than the loft does', () => {
    for (const theme of ['light', 'dark'] as const) {
      const loft = spread({ alloy: 'gallium', studio: 'loft', ...DEFAULT_ACCENTS }, theme);
      for (const studio of STUDIOS.slice(1)) {
        expect(spread({ alloy: 'gallium', studio, ...DEFAULT_ACCENTS }, theme), `${studio} ${theme}`).toBeGreaterThan(loft);
      }
    }
  });

  it('read warm in the horizon studio with the default accents', () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const [r, , b] of tops({ alloy: 'gallium', studio: 'horizon', ...DEFAULT_ACCENTS }, theme, [[0, 0]])) expect(r).toBeGreaterThan(b);
    }
  });
});

describe('the lamp that lights indicators on a dark ground', () => {
  const room = (theme: Theme, studio: string): Room => {
    const env = (n: string) => linear(color('env-' + n, theme));
    return { zen: env('zenith'), wall: env('wall'), key: env('key'), win: env('window'), shade: env('shade'), accent: linear(DEFAULT_ACCENTS.accent), accent2: linear(DEFAULT_ACCENTS.accent2), studio: STUDIOS.indexOf(studio as (typeof STUDIOS)[number]) };
  };
  const metal = (alloy: string, theme: Theme) => ({ f0: linear(color(alloy + '-f0', theme)), finish: Number(fixed(alloy + '-finish')), film: Number(fixed(alloy + '-film')) });
  const ground = (theme: Theme) => lin(rgba(color('ground', theme)));
  const SMALL_AT_NIGHT = 3, THIN = 1;

  it('stays off for the default alloys in the loft and on a light ground, so default pixels do not move', () => {
    for (const theme of ['light', 'dark'] as const) for (const alloy of ['gallium', 'gilt']) for (const ceil of [SMALL_AT_NIGHT, THIN]) {
      expect(indicatorLamp(room(theme, 'loft'), metal(alloy, theme), ceil, ground('dark')), `${alloy} ${theme}`).toEqual(NO_LAMP);
    }
    for (const studio of STUDIOS) for (const alloy of ALLOYS) {
      expect(indicatorLamp(room('light', studio), metal(alloy, 'light'), 1.25, ground('light')), `${alloy} in ${studio}`).toEqual(NO_LAMP);
    }
  });

  const nightTop = (alloy: string, studio: string, ceil: number) => {
    const R = room('dark', studio), m = metal(alloy, 'dark'), lamp = indicatorLamp(R, m, ceil, ground('dark'));
    const L = lighting(R, ceil, m.finish, lamp), g = rgba(color('ground', 'dark'));
    return { lamp, worst: Math.min(...SAMPLE_ROTATIONS.map((rot) => contrast([...flatTop(L, m.f0, m.film, rot), 1], g))) };
  };

  it(`brings every alloy in every studio but the loft to ${INDICATOR_CONTRAST}:1 against the Night ground at every sampled room turn`, () => {
    for (const studio of STUDIOS.filter((s) => s !== 'loft')) for (const alloy of ALLOYS) for (const ceil of [SMALL_AT_NIGHT, THIN]) {
      expect(nightTop(alloy, studio, ceil).worst, `${alloy} in ${studio}, ceiling ${ceil}`).toBeGreaterThanOrEqual(INDICATOR_CONTRAST - 0.01);
    }
  });

  it('lights only the dark alloy in the loft, where the bright ones stand out as the default does', () => {
    for (const ceil of [SMALL_AT_NIGHT, THIN]) {
      const bar = Math.min(nightTop('gallium', 'loft', ceil).worst, nightTop('gilt', 'loft', ceil).worst);
      for (const alloy of ALLOYS) {
        const top = nightTop(alloy, 'loft', ceil);
        if (alloy === 'obsidian') { expect(top.worst, `obsidian, ceiling ${ceil}`).toBeGreaterThanOrEqual(INDICATOR_CONTRAST - 0.01); continue; }
        expect(top.lamp, alloy).toEqual(NO_LAMP);
        expect(top.worst, `${alloy}, ceiling ${ceil}`).toBeGreaterThanOrEqual(bar - 0.01);
      }
    }
  });
});
