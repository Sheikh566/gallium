import { test, expect, type Page } from '@playwright/test';
import { atRest, trackFrames } from './frames';

const HARNESS = '/test/browser/harness.html';
const IDS = ['default', 'look-noir', 'look-holo'];
const SURFACES = IDS.flatMap((id) => ['btn-' + id, 'pool-' + id]);
const CENTRE_TOLERANCE = 3;
const COVERAGE_TOLERANCE = 0.02;
const SHADOW_TOLERANCE = 0.15;

interface Reading { centre: number[]; coverage: number; top: number; bottom: number }

async function blankEveryWebGLCopy(page: Page) {
  await page.addInitScript(() => {
    const webgl = new WeakSet<object>();
    const getContext = HTMLCanvasElement.prototype.getContext as (this: HTMLCanvasElement, ...args: unknown[]) => unknown;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
      const context = getContext.apply(this, args);
      if (context && args[0] === 'webgl2') webgl.add(this);
      return context;
    } as typeof HTMLCanvasElement.prototype.getContext;
    const drawImage = CanvasRenderingContext2D.prototype.drawImage as (this: CanvasRenderingContext2D, ...args: unknown[]) => void;
    CanvasRenderingContext2D.prototype.drawImage = function (this: CanvasRenderingContext2D, ...args: unknown[]) {
      if (!webgl.has(args[0] as object)) drawImage.apply(this, args);
    } as typeof CanvasRenderingContext2D.prototype.drawImage;
  });
}

async function load(page: Page): Promise<boolean> {
  await trackFrames(page);
  await page.goto(HARNESS + '?fixture=metals&theme=light&metals=' + IDS.join(','));
  await page.waitForFunction(() => (window as any).__ready === true);
  if (!(await page.evaluate(() => (window as any).Gallium.supported()))) return false;
  for (const id of SURFACES) await expect(page.getByTestId(id)).toHaveAttribute('data-ga-painted', '', { timeout: 15_000 });
  await atRest(page);
  return true;
}

function read(page: Page, testId: string): Promise<Reading> {
  return page.getByTestId(testId).evaluate((host) => {
    const canvas = host.querySelector('canvas.ga-metal') as HTMLCanvasElement, w = canvas.width, h = canvas.height;
    const d = canvas.getContext('2d')!.getImageData(0, 0, w, h).data;
    const mid = ((h >> 1) * w + (w >> 1)) * 4, band = Math.round(h * 0.2);
    const alpha = (from: number, to: number) => { let sum = 0; for (let y = from; y < to; y++) for (let x = 0; x < w; x++) sum += d[(y * w + x) * 4 + 3]; return sum / ((to - from) * w * 255); };
    let opaque = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 250) opaque++;
    return { centre: [d[mid], d[mid + 1], d[mid + 2], d[mid + 3]], coverage: opaque / (w * h), top: alpha(0, band), bottom: alpha(h - band, h) };
  });
}

async function readAll(page: Page): Promise<Record<string, Reading>> {
  const out: Record<string, Reading> = {};
  for (const id of SURFACES) out[id] = await read(page, id);
  return out;
}

test('metal paints the same picture where a 2D canvas gets a blank image from every copy of a WebGL canvas', async ({ page, browser }) => {
  test.skip(!(await load(page)), 'needs WebGL2');
  const copied = await readAll(page);

  const broken = await browser.newPage();
  await blankEveryWebGLCopy(broken);
  expect(await load(broken)).toBe(true);
  const readBack = await readAll(broken);
  await broken.close();

  for (const id of SURFACES) {
    const want = copied[id], got = readBack[id];
    test.info().annotations.push({ type: 'surface', description: `${id}: copied ${want.centre} cover ${want.coverage.toFixed(3)} shadow ${want.top.toFixed(3)}/${want.bottom.toFixed(3)}, read back ${got.centre} cover ${got.coverage.toFixed(3)} shadow ${got.top.toFixed(3)}/${got.bottom.toFixed(3)}` });
    expect(want.centre[3], id + ' is opaque at its centre').toBe(255);
    for (let k = 0; k < 4; k++) expect(Math.abs(got.centre[k] - want.centre[k]), id + ' centre channel ' + k).toBeLessThanOrEqual(CENTRE_TOLERANCE);
    expect(Math.abs(got.coverage - want.coverage), id + ' coverage').toBeLessThanOrEqual(COVERAGE_TOLERANCE);
    expect(want.bottom, id + ' casts its shadow downward').toBeGreaterThan(want.top);
    expect(Math.abs(got.top - want.top), id + ' top band').toBeLessThanOrEqual(SHADOW_TOLERANCE * want.bottom);
    expect(Math.abs(got.bottom - want.bottom), id + ' bottom band').toBeLessThanOrEqual(SHADOW_TOLERANCE * want.bottom);
  }
});
