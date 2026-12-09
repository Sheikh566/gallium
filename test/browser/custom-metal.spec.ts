import { test, expect, type Page } from '@playwright/test';
import { flatTop, type Lighting, type Vec3 } from '../../src/renderer/metal';
import { lin, parseColor } from '../../src/renderer/color';
import { parseNumber, parseStudio } from '../../src/renderer/theme';

const HARNESS = '/test/browser/harness.html';
const ALLOYS = ['gallium', 'gilt', 'copper', 'rose', 'obsidian', 'bismuth', 'pearl'].map((a) => 'alloy-' + a);
const STUDIOS = ['noir', 'horizon', 'aurora', 'neon'].map((s) => 'studio-' + s);
const LOOKS = ['noir', 'holo', 'pearl', 'forge', 'mercury'].map((l) => 'look-' + l);
const REST_ROTATION: [number, number] = [0.42, -0.18];
const FLAT_TOP_TOLERANCE = 3;
const FACE_POINTS: Array<[number, number]> = [[0, 0], [-40, -15], [40, 15]];

async function loadMetals(page: Page, theme: 'light' | 'dark', ids: string[]) {
  await page.goto(HARNESS + '?fixture=metals&theme=' + theme + '&metals=' + ids.join(','));
  await page.waitForFunction(() => (window as any).__ready === true);
  if (!(await page.evaluate(() => (window as any).Gallium.supported()))) return false;
  for (const id of ids) {
    for (const kind of ['btn', 'pool']) await expect(page.getByTestId(kind + '-' + id)).toHaveAttribute('data-ga-painted', '', { timeout: 15_000 });
    await expect(page.getByTestId('toggle-' + id).locator('.ga-toggle__track')).toHaveAttribute('data-ga-painted', '', { timeout: 15_000 });
  }
  return true;
}

interface Contrast { median: number; p10: number; coverage: number; ink: string; side: string | null }

function contractContrast(page: Page, testId: string): Promise<Contrast> {
  return page.evaluate((id) => {
    const rgba = (css: string): number[] => {
      const c = document.createElement('canvas'); c.width = c.height = 1;
      const x = c.getContext('2d')!; x.fillStyle = '#000'; x.fillStyle = css; x.fillRect(0, 0, 1, 1);
      const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255];
    };
    const over = (top: number[], bottom: number[]) => [0, 1, 2].map((i) => top[i] * top[3] + bottom[i] * (1 - top[3]));
    const lum = (c: number[]) => {
      const f = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    };
    const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const btn = document.querySelector('[data-testid="' + id + '"]') as HTMLElement;
    const label = btn.querySelector('.ga-btn__label') as HTMLElement, canvas = btn.querySelector('canvas.ga-metal') as HTMLCanvasElement;
    const cs = getComputedStyle(btn), tok = (n: string) => cs.getPropertyValue('--' + n).trim() || cs.getPropertyValue('--ga-' + n).trim();
    const side = btn.getAttribute('data-ga-ink'), on = btn.style.getPropertyValue('--ga-on-metal').trim();
    const ink = on || (side === 'light' ? tok('ink-on-dark') : side === 'dark' ? tok('ink-on-light') : getComputedStyle(label).color);
    let behind = [255, 255, 255];
    for (let n = btn.parentElement; n; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c[3] > 0.99) { behind = c; break; } }
    const tl = lum(over(rgba(ink), behind));
    const cr = canvas.getBoundingClientRect(), lr = label.getBoundingClientRect(), sx = canvas.width / cr.width, sy = canvas.height / cr.height;
    const x0 = Math.max(0, Math.floor((lr.left - cr.left) * sx)), y0 = Math.max(0, Math.floor((lr.top - cr.top) * sy));
    const w = Math.max(1, Math.min(canvas.width - x0, Math.ceil(lr.width * sx))), hgt = Math.max(1, Math.min(canvas.height - y0, Math.ceil(lr.height * sy)));
    const data = canvas.getContext('2d')!.getImageData(x0, y0, w, hgt).data;
    const ratios: number[] = []; let covered = 0;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3] / 255; if (a > 0.9) covered++;
      ratios.push(ratio(lum(over([data[i], data[i + 1], data[i + 2], a], behind)), tl));
    }
    ratios.sort((a, b) => a - b);
    const at = (q: number) => ratios[Math.min(ratios.length - 1, Math.floor(q * ratios.length))];
    return { median: at(0.5), p10: at(0.1), coverage: covered / ratios.length, ink, side };
  }, testId);
}

function centre(page: Page, selector: string, at?: (w: number, h: number, dpr: number) => [number, number], offset: [number, number] = [0, 0]): Promise<number[]> {
  return page.evaluate(({ sel, fx, off }) => {
    const canvas = document.querySelector(sel + ' canvas.ga-metal') as HTMLCanvasElement;
    const dpr = canvas.width / canvas.getBoundingClientRect().width;
    const [x, y] = fx ? (new Function('return ' + fx)() as (w: number, h: number, d: number) => [number, number])(canvas.width, canvas.height, dpr) : [canvas.width / 2, canvas.height / 2];
    const d = canvas.getContext('2d')!.getImageData(Math.round(x + off[0] * dpr) - 2, Math.round(y + off[1] * dpr) - 2, 5, 5).data, sum = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += d[i + k];
    return sum.map((v) => v / 25);
  }, { sel: selector, fx: at ? at.toString() : null, off: offset });
}

async function estimate(page: Page, id: string, at: [number, number] = [0, 0]): Promise<number[]> {
  const raw = await page.getByTestId('scope-' + id).evaluate((el) => {
    const cs = getComputedStyle(el), read = (n: string) => cs.getPropertyValue('--' + n).trim() || cs.getPropertyValue('--ga-' + n).trim();
    const alloy = read('alloy') || 'gallium';
    const out: Record<string, string> = { alloy };
    for (const n of ['env-zenith', 'env-wall', 'env-key', 'env-window', 'env-shade', 'env-accent', 'env-accent-2', 'studio']) out[n] = read(n);
    for (const n of ['f0', 'finish', 'film']) out[n] = read(alloy + '-' + n);
    return out;
  });
  const v = (n: string) => lin(parseColor(raw[n], [0, 0, 0, 1])) as Vec3;
  const finish = parseNumber(raw.finish, 0, 0, 1);
  const L: Lighting = {
    zen: v('env-zenith'), wall: v('env-wall'), key: v('env-key'), win: v('env-window'), shade: v('env-shade'), floor: v('env-shade'),
    accent: v('env-accent'), accent2: v('env-accent-2'), studio: parseStudio(raw.studio), ceil: 1, finish
  };
  return flatTop(L, v('f0'), parseNumber(raw.film, 0, 0, 1), REST_ROTATION, at).map((c) => c * 255);
}

for (const theme of ['light', 'dark'] as const) {
  test.describe(theme === 'light' ? 'Daylight' : 'Night', () => {
    test('every built-in alloy keeps its labels at 7:1 on rendered metal in the loft', async ({ page }) => {
      test.skip(!(await loadMetals(page, theme, ALLOYS)), 'needs WebGL2');
      for (const id of ALLOYS) {
        const c = await contractContrast(page, 'btn-' + id);
        test.info().annotations.push({ type: 'contrast', description: `${id}: ink ${c.ink} (${c.side || 'natural'}), median ${c.median.toFixed(2)}:1, p10 ${c.p10.toFixed(2)}:1` });
        expect(c.coverage, id).toBeGreaterThan(0.95);
        expect(c.median, id + ' median').toBeGreaterThanOrEqual(7);
        expect(c.p10, id + ' p10').toBeGreaterThanOrEqual(4.5);
      }
    });

    test('every look keeps its labels at 7:1 on rendered metal', async ({ page }) => {
      test.skip(!(await loadMetals(page, theme, LOOKS)), 'needs WebGL2');
      for (const id of LOOKS) {
        const c = await contractContrast(page, 'btn-' + id);
        test.info().annotations.push({ type: 'contrast', description: `${id}: ink ${c.ink} (${c.side || 'natural'}), median ${c.median.toFixed(2)}:1, p10 ${c.p10.toFixed(2)}:1` });
        expect(c.coverage, id).toBeGreaterThan(0.95);
        expect(c.median, id + ' median').toBeGreaterThanOrEqual(7);
        expect(c.p10, id + ' p10').toBeGreaterThanOrEqual(4.5);
      }
    });

    test(`the JS flat-top estimate matches the rendered flat top within ${FLAT_TOP_TOLERANCE}/255 per channel, at the centre and across the face`, async ({ page }) => {
      const ids = [...ALLOYS, ...STUDIOS, ...LOOKS];
      test.skip(!(await loadMetals(page, theme, ids)), 'needs WebGL2');
      for (const id of ids) {
        for (const at of FACE_POINTS) {
          const want = await estimate(page, id, at), got = await centre(page, '[data-testid="pool-' + id + '"]', undefined, at);
          const diff = Math.max(...got.map((g, i) => Math.abs(g - want[i])));
          test.info().annotations.push({ type: 'flat top', description: `${id} at ${at}: rendered ${got.map((g) => g.toFixed(1)).join(',')} estimated ${want.map((g) => g.toFixed(1)).join(',')} (max ${diff.toFixed(1)})` });
          expect(diff, id + ' at ' + at).toBeLessThanOrEqual(FLAT_TOP_TOLERANCE);
        }
      }
    });
  });
}

test('--alloy on a scope recolours a Toggle bead, which passes no alloy', async ({ page }) => {
  test.skip(!(await loadMetals(page, 'light', ['alloy-gallium', 'alloy-copper'])), 'needs WebGL2');
  const bead = (w: number, h: number, d: number): [number, number] => [(18 + 40) * d, h / 2];
  const warmth = (c: number[]) => c[0] - c[2];
  const gallium = await centre(page, '[data-testid="toggle-alloy-gallium"] .ga-toggle__track', bead);
  const copper = await centre(page, '[data-testid="toggle-alloy-copper"] .ga-toggle__track', bead);
  test.info().annotations.push({ type: 'bead', description: `gallium ${gallium.map(Math.round)}, copper ${copper.map(Math.round)}` });
  expect(warmth(copper)).toBeGreaterThan(warmth(gallium) + 25);
});

test('a [data-theme] region inside a look keeps the look\'s accents, alloy and studio', async ({ page }) => {
  await page.goto(HARNESS + '?fixture=flat-only');
  await page.waitForFunction(() => (window as any).__ready === true);
  const read = await page.evaluate(() => {
    const look = document.createElement('div'), inner = document.createElement('div');
    look.setAttribute('data-look', 'holo'); inner.setAttribute('data-theme', 'dark');
    look.appendChild(inner); document.body.appendChild(look);
    const cs = getComputedStyle(inner);
    return ['env-accent', 'env-accent-2', 'alloy', 'studio'].flatMap((n) => [cs.getPropertyValue('--' + n).trim(), cs.getPropertyValue('--ga-' + n).trim()]);
  });
  expect(read).toEqual(['#b04dff', '#b04dff', '#3d8bff', '#3d8bff', 'bismuth', 'bismuth', 'neon', 'neon']);
});
