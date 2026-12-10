import { test, expect, type Page } from '@playwright/test';
import { atRest, trackFrames } from './frames';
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
const LETTER_RISE_EM = 0.74;
const LETTER_DROP_EM = 0.2;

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

interface Contrast { median: number; p10: number; lowest: number; coverage: number; ink: string; side: string | null }

function labelContrast(page: Page, testId: string, labelSelector = '.ga-btn__label'): Promise<Contrast> {
  return page.evaluate(({ id, labelSelector, rise, drop }) => {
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
    const label = btn.querySelector(labelSelector) as HTMLElement, canvas = btn.querySelector('canvas.ga-metal') as HTMLCanvasElement;
    const side = btn.getAttribute('data-ga-ink'), ink = getComputedStyle(label).color;
    let behind = [255, 255, 255];
    for (let n = btn.parentElement; n; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c[3] > 0.99) { behind = c; break; } }
    const tl = lum(over(rgba(ink), behind));
    const letters = document.createRange(); letters.selectNodeContents(label);
    const cr = canvas.getBoundingClientRect(), lr = letters.getBoundingClientRect(), sx = canvas.width / cr.width, sy = canvas.height / cr.height;
    const x0 = Math.max(0, Math.floor((lr.left - cr.left) * sx)), y0 = Math.max(0, Math.floor((lr.top - cr.top) * sy));
    const w = Math.max(1, Math.min(canvas.width - x0, Math.ceil(lr.width * sx))), hgt = Math.max(1, Math.min(canvas.height - y0, Math.ceil(lr.height * sy)));
    const pixels = canvas.getContext('2d')!;
    const against = (d: Uint8ClampedArray, i: number) => ratio(lum(over([d[i], d[i + 1], d[i + 2], d[i + 3] / 255], behind)), tl);
    const data = pixels.getImageData(x0, y0, w, hgt).data;
    const ratios: number[] = []; let covered = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] / 255 > 0.9) covered++;
      ratios.push(against(data, i));
    }
    ratios.sort((a, b) => a - b);
    const at = (q: number) => ratios[Math.min(ratios.length - 1, Math.floor(q * ratios.length))];
    const words = document.createTreeWalker(label, NodeFilter.SHOW_TEXT).nextNode() as Text;
    const line = document.createElement('span'), onBaseline = document.createElement('span');
    onBaseline.style.cssText = 'display:inline-block;width:0;height:0';
    words.replaceWith(line); line.append(onBaseline, words);
    const baseline = (onBaseline.getBoundingClientRect().bottom - cr.top) * sy, em = parseFloat(getComputedStyle(label).fontSize) * sy;
    line.replaceWith(words);
    const bandTop = Math.max(0, Math.floor(baseline - rise * em)), bandBottom = Math.min(canvas.height, Math.ceil(baseline + drop * em));
    const band = pixels.getImageData(x0, bandTop, w, bandBottom - bandTop).data;
    let lowest = Infinity;
    for (let i = 0; i < band.length; i += 4) lowest = Math.min(lowest, against(band, i));
    return { median: at(0.5), p10: at(0.1), lowest, coverage: covered / ratios.length, ink, side };
  }, { id: testId, labelSelector, rise: LETTER_RISE_EM, drop: LETTER_DROP_EM });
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
        const c = await labelContrast(page, 'btn-' + id);
        test.info().annotations.push({ type: 'contrast', description: `${id}: ink ${c.ink} (${c.side || 'natural'}), median ${c.median.toFixed(2)}:1, p10 ${c.p10.toFixed(2)}:1` });
        expect(c.coverage, id).toBeGreaterThan(0.95);
        expect(c.median, id + ' median').toBeGreaterThanOrEqual(7);
        expect(c.p10, id + ' p10').toBeGreaterThanOrEqual(4.5);
      }
    });

    test('every look keeps its labels at 7:1 on rendered metal, and its rim highlight clear of the letters', async ({ page }) => {
      test.skip(!(await loadMetals(page, theme, LOOKS)), 'needs WebGL2');
      for (const id of LOOKS) {
        const c = await labelContrast(page, 'btn-' + id);
        test.info().annotations.push({ type: 'contrast', description: `${id}: ink ${c.ink} (${c.side || 'natural'}), median ${c.median.toFixed(2)}:1, p10 ${c.p10.toFixed(2)}:1, lowest in the letters' band ${c.lowest.toFixed(2)}:1` });
        expect(c.coverage, id).toBeGreaterThan(0.95);
        expect(c.median, id + ' median').toBeGreaterThanOrEqual(7);
        expect(c.p10, id + ' p10').toBeGreaterThanOrEqual(4.5);
        expect(c.lowest, id + ' lowest in the band its letters fill').toBeGreaterThanOrEqual(7);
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

const INDICATORS = ['check', 'slider', 'tabs'] as const;
const VISIBLE_CONTRAST = 1.5;
const VISIBLE_SHARE = 0.35;

async function loadIndicators(page: Page, theme: 'light' | 'dark', ids: string[]) {
  await trackFrames(page);
  await page.goto(HARNESS + '?fixture=metals&kit=indicators&theme=' + theme + '&metals=' + ids.join(','));
  await page.waitForFunction(() => (window as any).__ready === true);
  if (!(await page.evaluate(() => (window as any).Gallium.supported()))) return false;
  for (const id of ids) for (const kind of INDICATORS) {
    await expect(page.getByTestId(kind + '-' + id).locator('[data-ga-painted]').first()).toBeAttached({ timeout: 15_000 });
  }
  await atRest(page);
  return true;
}

async function visibleShares(page: Page, testIds: string[]): Promise<Record<string, number>> {
  const showMetal = (visibility: string) => page.evaluate((v) => document.querySelectorAll<HTMLElement>('canvas.ga-metal').forEach((c) => { c.style.visibility = v; }), visibility);
  const shoot = async () => (await page.screenshot({ fullPage: true })).toString('base64');
  const lit = await shoot();
  await showMetal('hidden');
  const bare = await shoot();
  await showMetal('');
  return page.evaluate(async ({ shots, ids, bar }) => {
    const decode = async (b64: string) => {
      const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob());
      const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
      const x = c.getContext('2d')!; x.drawImage(bmp, 0, 0); return x.getImageData(0, 0, c.width, c.height);
    };
    const [a, b] = [await decode(shots[0]), await decode(shots[1])];
    const lum = (d: Uint8ClampedArray, i: number) => {
      const f = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(d[i]) + 0.7152 * f(d[i + 1]) + 0.0722 * f(d[i + 2]);
    };
    const s = devicePixelRatio, shares: Record<string, number> = {};
    for (const id of ids) {
      const n = document.querySelector('[data-testid="' + id + '"]')!, box = n.getBoundingClientRect();
      let seen = 0, visible = 0;
      n.querySelectorAll('canvas.ga-metal').forEach((cv) => {
        const canvas = cv as HTMLCanvasElement, cr = canvas.getBoundingClientRect(), k = canvas.width / cr.width;
        const px = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
        for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
          if (px[(y * canvas.width + x) * 4 + 3] < 230) continue;
          const cx = cr.left + (x + 0.5) / k, cy = cr.top + (y + 0.5) / k;
          if (cx < box.left || cy < box.top || cx >= box.right || cy >= box.bottom) continue;
          const sx = Math.floor((cx + scrollX) * s), sy = Math.floor((cy + scrollY) * s);
          if (sx >= a.width || sy >= a.height) continue;
          const i = (sy * a.width + sx) * 4, la = lum(a.data, i), lb = lum(b.data, i);
          seen++;
          if ((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05) >= bar) visible++;
        }
      });
      shares[id] = seen ? visible / seen : 0;
    }
    return shares;
  }, { shots: [lit, bare], ids: testIds, bar: VISIBLE_CONTRAST });
}

for (const theme of ['light', 'dark'] as const) {
  test(`${theme === 'light' ? 'Daylight' : 'Night'}: a checked tick, a Slider fill and a Tabs thread differ from what is behind them by ${VISIBLE_CONTRAST}:1 over ${VISIBLE_SHARE * 100}% of their area in every look`, async ({ page }) => {
    const ids = ['default', ...LOOKS], indicators = ids.flatMap((id) => INDICATORS.map((kind) => kind + '-' + id));
    test.skip(!(await loadIndicators(page, theme, ids)), 'needs WebGL2');
    const shares = await visibleShares(page, indicators);
    for (const indicator of indicators) {
      test.info().annotations.push({ type: 'visible', description: `${indicator}: ${(shares[indicator] * 100).toFixed(0)}% at ${VISIBLE_CONTRAST}:1 or more` });
      expect(shares[indicator], indicator).toBeGreaterThanOrEqual(VISIBLE_SHARE);
    }
  });
}

for (const theme of ['light', 'dark'] as const) {
  test(`${theme === 'light' ? 'Daylight' : 'Night'}: a Slider and a Toggle take no label ink, a Stepper marker keeps 7:1, and no look warns about contrast`, async ({ page }) => {
    const warnings: string[] = [];
    page.on('console', (m) => { if (m.type() === 'warning' && m.text().includes('labels on alloy')) warnings.push(m.text()); });
    const ids = ['default', ...LOOKS];
    await trackFrames(page);
    await page.goto(HARNESS + '?fixture=metals&kit=beads&theme=' + theme + '&metals=' + ids.join(','));
    await page.waitForFunction(() => (window as any).__ready === true);
    test.skip(!(await page.evaluate(() => (window as any).Gallium.supported())), 'needs WebGL2');
    for (const id of ids) await expect(page.locator(`[data-testid="stepper-${id}"][data-ga-painted]`)).toBeAttached({ timeout: 15_000 });
    await atRest(page);
    for (const id of ids) {
      for (const kind of ['slider', 'toggle']) {
        const marked = await page.getByTestId(kind + '-' + id).evaluate((n) => n.matches('[data-ga-ink]') || !!n.querySelector('[data-ga-ink]'));
        expect(marked, kind + '-' + id + ' is marked').toBe(false);
      }
      const c = await labelContrast(page, 'stepper-' + id, '.is-current .ga-stepper__marker');
      test.info().annotations.push({ type: 'contrast', description: `stepper-${id}: ink ${c.ink} (${c.side || 'natural'}), median ${c.median.toFixed(2)}:1` });
      expect(c.median, 'stepper-' + id + ' median').toBeGreaterThanOrEqual(7);
    }
    expect(warnings).toEqual([]);
  });
}

async function holdFrames(page: Page) {
  await page.addInitScript(() => {
    const run = window.requestAnimationFrame.bind(window), held: FrameRequestCallback[] = [];
    let holding = true;
    (window as any).__releaseFrames = () => { holding = false; held.splice(0).forEach((cb) => run(cb)); };
    window.requestAnimationFrame = (cb) => { if (!holding) return run(cb); held.push(cb); return 0; };
  });
}

interface StandIn { painted: boolean; side: string | null; on: string; fill: string; background: string; ink: string }

function standIn(page: Page, testId: string): Promise<StandIn> {
  return page.getByTestId(testId).evaluate((el) => {
    const label = el.querySelector('.ga-btn__label') || el;
    return {
      painted: el.hasAttribute('data-ga-painted'), side: el.getAttribute('data-ga-ink'),
      on: (el as HTMLElement).style.getPropertyValue('--ga-on-metal'), fill: (el as HTMLElement).style.getPropertyValue('--ga-metal-fill'),
      background: getComputedStyle(el).backgroundColor, ink: getComputedStyle(label).color
    };
  });
}

const rgbOf = (css: string) => (css.match(/[\d.]+/g) || []).slice(0, 3).map(Number);

test('while a surface waits for its first metal frame it shows that frame\'s top and ink, so the frame changes neither', async ({ page }) => {
  await holdFrames(page);
  const ids = ['look-holo', 'look-forge'];
  await page.goto(HARNESS + '?fixture=metals&theme=light&metals=' + ids.join(','));
  await page.waitForFunction(() => (window as any).__ready === true);
  test.skip(!(await page.evaluate(() => (window as any).Gallium.supported())), 'needs WebGL2');
  const before: Record<string, StandIn> = {};
  for (const id of ids) {
    before[id] = await standIn(page, 'btn-' + id);
    expect(before[id].painted, id).toBe(false);
    expect(before[id].side, id + ' ink side before the first frame').toBe('light');
    expect(before[id].fill, id + ' stand-in fill').not.toBe('');
  }
  await page.evaluate(() => (window as any).__releaseFrames());
  for (const id of ids) await expect(page.getByTestId('btn-' + id)).toHaveAttribute('data-ga-painted', '', { timeout: 15_000 });
  for (const id of ids) {
    const after = await standIn(page, 'btn-' + id), want = rgbOf(before[id].background), got = await centre(page, '[data-testid="btn-' + id + '"]');
    const diff = Math.max(...got.map((g, i) => Math.abs(g - want[i])));
    test.info().annotations.push({ type: 'stand-in', description: `${id}: stand-in ${before[id].background}, first frame ${got.map((g) => g.toFixed(0)).join(',')} (max ${diff.toFixed(1)}), ink ${before[id].ink} then ${after.ink}` });
    expect(after.ink, id + ' ink').toBe(before[id].ink);
    expect(after.side, id + ' ink side').toBe(before[id].side);
    expect(diff, id + ' stand-in against the painted top').toBeLessThanOrEqual(FLAT_TOP_TOLERANCE);
  }
});

test('flat mode and a browser without WebGL2 keep the alloy\'s -flat colour as the fill', async ({ page }) => {
  await page.goto(HARNESS + '?fixture=metals&theme=light&mode=flat&metals=look-holo');
  await page.waitForFunction(() => (window as any).__ready === true);
  const flat = await standIn(page, 'btn-look-holo');
  const bismuthFlat = await page.getByTestId('scope-look-holo').evaluate((el) => getComputedStyle(el).getPropertyValue('--bismuth-flat').trim());
  expect(flat.fill).toBe(bismuthFlat);

  const plain = await page.context().newPage();
  await plain.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind === 'webgl2' ? null : (get as (...a: unknown[]) => RenderingContext | null).call(this, kind, ...rest);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await plain.goto(HARNESS + '?fixture=metals&theme=light&metals=look-holo');
  await plain.waitForFunction(() => (window as any).__ready === true);
  expect(await plain.evaluate(() => (window as any).Gallium.supported())).toBe(false);
  await expect(plain.getByTestId('btn-look-holo')).toHaveClass(/ga-flat/);
  expect((await standIn(plain, 'btn-look-holo')).fill).toBe(bismuthFlat);
});

for (const theme of ['light', 'dark'] as const) {
  test(`the default alloys write nothing on their hosts before or after the first frame (${theme === 'light' ? 'Daylight' : 'Night'})`, async ({ page }) => {
    await holdFrames(page);
    const ids = ['default', 'alloy-gilt'];
    await page.goto(HARNESS + '?fixture=metals&theme=' + theme + '&metals=' + ids.join(','));
    await page.waitForFunction(() => (window as any).__ready === true);
    test.skip(!(await page.evaluate(() => (window as any).Gallium.supported())), 'needs WebGL2');
    const marks = () => page.evaluate(() => [...document.querySelectorAll('[data-testid^="btn-"], [data-testid^="pool-"]')]
      .filter((el) => el.hasAttribute('data-ga-ink') || /--ga-(on-metal|metal-fill)/.test(el.getAttribute('style') || '')).map((el) => el.getAttribute('data-testid')));
    expect(await marks(), 'before the first frame').toEqual([]);
    await page.evaluate(() => (window as any).__releaseFrames());
    for (const id of ids) await expect(page.getByTestId('btn-' + id)).toHaveAttribute('data-ga-painted', '', { timeout: 15_000 });
    expect(await marks(), 'after the first frame').toEqual([]);
  });
}

test('a metal host nested in a marked host has its own ink before its first frame', async ({ page }) => {
  await holdFrames(page);
  await page.goto(HARNESS + '?fixture=ink-nested');
  await page.waitForFunction(() => (window as any).__inkReady === true);
  test.skip(!(await page.evaluate(() => (window as any).Gallium.supported())), 'needs WebGL2');
  const btn = page.getByTestId('nested-gallium-btn');
  await expect(btn).toBeAttached();
  await expect(page.locator('.ga-dialog__surface--liquid')).toHaveAttribute('data-ga-ink', 'light');
  expect(await btn.getAttribute('data-ga-painted')).toBeNull();
  const ink = await page.getByTestId('scope-nested').evaluate((el) => getComputedStyle(el).getPropertyValue('--ink').trim());
  const label = await btn.locator('.ga-btn__label').evaluate((el) => getComputedStyle(el).color);
  const want = await page.evaluate((c) => { const d = document.createElement('div'); d.style.color = c; document.body.appendChild(d); const v = getComputedStyle(d).color; d.remove(); return v; }, ink);
  expect(label).toBe(want);
});
