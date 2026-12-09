import { test, expect, type Page } from '@playwright/test';

const HARNESS = '/test/browser/harness.html';
const MIN_LABEL_CONTRAST = 7;

async function load(page: Page, fixture: string, theme: 'light' | 'dark' = 'light'): Promise<boolean> {
  await page.goto(HARNESS + '?fixture=' + fixture + '&theme=' + theme);
  await page.waitForFunction(() => (window as any).__ready === true && (window as any).__inkReady === true);
  return page.evaluate(() => (window as any).Gallium.supported());
}

async function painted(page: Page, selector: string) {
  await expect(page.locator(selector).first()).toHaveAttribute('data-ga-painted', '', { timeout: 15_000 });
}

function token(page: Page, scope: string, name: string, property: 'color' | 'background-color' = 'color'): Promise<string> {
  return page.evaluate(({ scope, name, property }) => {
    const probe = document.createElement('i');
    probe.style.setProperty(property, 'var(--' + name + ')');
    document.querySelector('[data-testid="' + scope + '"]')!.appendChild(probe);
    const v = getComputedStyle(probe).getPropertyValue(property);
    probe.remove();
    return v;
  }, { scope, name, property });
}

function style(page: Page, selector: string, property: string): Promise<string> {
  return page.evaluate(({ selector, property }) => {
    const el = document.querySelector(selector);
    if (!el) throw new Error('no element for ' + selector);
    return getComputedStyle(el).getPropertyValue(property);
  }, { selector, property });
}

function marked(page: Page): Promise<number> {
  return page.evaluate(() => document.querySelectorAll('[data-ga-ink], [style*="--ga-on-metal"], [style*="--ga-metal-fill"]').length);
}

async function openMenu(page: Page, testId: string) {
  await page.locator('[data-testid="' + testId + '"] .ga-btn').click();
  const item = page.locator('[data-testid="' + testId + '"] .ga-menu__item').first();
  await item.hover();
  await expect(item).toHaveClass(/is-active/);
}

interface Contrast { median: number; p10: number; coverage: number; ink: string }

function renderedContrast(page: Page, testId: string): Promise<Contrast> {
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
    const ink = getComputedStyle(label).color;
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
    return { median: at(0.5), p10: at(0.1), coverage: covered / ratios.length, ink };
  }, testId);
}

test('a liquid Button on obsidian in Daylight takes the light ink, at 7:1 against the rendered metal', async ({ page }) => {
  test.skip(!(await load(page, 'ink-obsidian')), 'needs WebGL2');
  await painted(page, '[data-testid="btn-obsidian"]');
  const light = await token(page, 'scope-obsidian', 'ink-on-dark');
  await expect(page.getByTestId('btn-obsidian')).toHaveAttribute('data-ga-ink', 'light');
  expect(await style(page, '[data-testid="btn-obsidian"] .ga-btn__label', 'color')).toBe(light);
  expect(await style(page, '[data-testid="btn-obsidian-icon"]', 'color'), 'the icon follows through currentColor').toBe(light);
  expect(await style(page, '[data-testid="btn-obsidian"] .ga-btn__label', 'text-shadow')).toContain(await token(page, 'scope-obsidian', 'halo-on-dark'));
  const c = await renderedContrast(page, 'btn-obsidian');
  test.info().annotations.push({ type: 'contrast', description: `ink ${c.ink}, median ${c.median.toFixed(2)}:1, p10 ${c.p10.toFixed(2)}:1` });
  expect(c.coverage).toBeGreaterThan(0.95);
  expect(c.median).toBeGreaterThanOrEqual(MIN_LABEL_CONTRAST);
  expect(c.p10).toBeGreaterThanOrEqual(4.5);
});

test('in the noir look only the text on metal turns light; matte text in the same hosts keeps the theme ink', async ({ page }) => {
  test.skip(!(await load(page, 'ink-noir')), 'needs WebGL2');
  const s = 'scope-noir';
  for (const id of ['noir-seg', 'noir-nav', 'noir-pool', 'noir-btn']) await painted(page, `[data-testid="${id}"]`);
  await openMenu(page, 'noir-menu');
  await painted(page, '[data-testid="noir-menu"] .ga-menu__panel');
  await painted(page, `[data-testid="${s}"] .ga-tip`);
  const [light, ink, muted] = [await token(page, s, 'ink-on-dark'), await token(page, s, 'ink'), await token(page, s, 'ink-muted')];
  const onMetal: Array<[string, string]> = [
    ['Segmented selected option', '[data-testid="noir-seg"] .ga-seg__opt.is-selected'],
    ['NavList current link', '[data-testid="noir-nav"] .ga-nav__link.is-current'],
    ['Menu active item', '[data-testid="noir-menu"] .ga-menu__item.is-active'],
    ['Tooltip text', `[data-testid="${s}"] .ga-tip__text`],
    ['Pool text', '[data-testid="noir-pool"] p'],
    ['Button label', '[data-testid="noir-btn"] .ga-btn__label']
  ];
  for (const [what, sel] of onMetal) expect(await style(page, sel, 'color'), what).toBe(light);
  const matte: Array<[string, string, string]> = [
    ['Segmented other option', '[data-testid="noir-seg"] .ga-seg__opt:not(.is-selected)', muted],
    ['NavList other link', '[data-testid="noir-nav"] .ga-nav__link:not(.is-current)', muted],
    ['Menu other item', '[data-testid="noir-menu"] .ga-menu__item:not(.is-active)', ink],
    ['Menu other hint', '[data-testid="noir-menu"] .ga-menu__item:not(.is-active) .ga-menu__hint', muted]
  ];
  for (const [what, sel, want] of matte) expect(await style(page, sel, 'color'), what).toBe(want);
});

test('a gallium Button inside an obsidian liquid Dialog keeps its own ink', async ({ page }) => {
  test.skip(!(await load(page, 'ink-nested')), 'needs WebGL2');
  await painted(page, '.ga-dialog__surface--liquid');
  await painted(page, '[data-testid="nested-gallium-btn"]');
  const s = 'scope-nested';
  await expect(page.locator('.ga-dialog__surface--liquid')).toHaveAttribute('data-ga-ink', 'light');
  const light = await token(page, s, 'ink-on-dark'), ink = await token(page, s, 'ink');
  expect(await style(page, '.ga-dialog__title', 'color'), 'dialog title').toBe(light);
  expect(await style(page, '.ga-dialog__desc', 'color'), 'dialog description').toBe(light);
  expect(await style(page, '[data-testid="nested-check"]', 'color'), 'matte Checkbox label resting on the dialog').toBe(light);
  expect(await style(page, '[data-testid="nested-radios"] .ga-radio', 'color'), 'RadioGroup label resting on the dialog').toBe(light);
  expect(await style(page, '[data-testid="nested-gallium-btn"] .ga-btn__label', 'color'), 'nested gallium Button').toBe(ink);
  expect(await style(page, '[data-testid="nested-gallium-btn"] .ga-btn__label', 'text-shadow')).toContain(await token(page, s, 'liquid-halo'));
});

test('an --on-<alloy> override colours the label', async ({ page }) => {
  test.skip(!(await load(page, 'ink-override')), 'needs WebGL2');
  await painted(page, '[data-testid="btn-override"]');
  expect(await style(page, '[data-testid="btn-override"] .ga-btn__label', 'color')).toBe(await token(page, 'scope-override', 'on-teal'));
});

test('flat mode fills each surface with its alloy\'s -flat colour, else env-zenith, and inks the label for that fill', async ({ page }) => {
  await load(page, 'ink-flat');
  const s = 'scope-flat';
  await expect(page.getByTestId('flat-copper')).toHaveClass(/ga-flat/);
  await expect(page.getByTestId('flat-obsidian')).toHaveAttribute('data-ga-ink', 'light');
  expect(await style(page, '[data-testid="flat-copper"]', 'background-color')).toBe(await token(page, s, 'copper-flat', 'background-color'));
  expect(await style(page, '[data-testid="flat-gallium"]', 'background-color')).toBe(await token(page, s, 'env-zenith', 'background-color'));
  expect(await style(page, '[data-testid="flat-obsidian"]', 'background-color')).toBe(await token(page, s, 'obsidian-flat', 'background-color'));
  expect(await style(page, '[data-testid="flat-obsidian"] .ga-btn__label', 'color')).toBe(await token(page, s, 'ink-on-dark'));
  expect(await style(page, '[data-testid="flat-gallium"] .ga-btn__label', 'color')).toBe(await token(page, s, 'ink'));
});

for (const theme of ['light', 'dark'] as const) {
  test(`with no look and no alloy, labels keep the theme ink and halo and flat fills stay env-zenith (${theme === 'light' ? 'Daylight' : 'Night'})`, async ({ page }) => {
    const metal = await load(page, 'ink-default', theme);
    const s = 'scope-default', f = 'scope-default-flat';
    if (metal) for (const id of ['default-seg', 'default-nav', 'default-pool', 'default-btn']) await painted(page, `[data-testid="${id}"]`);
    const ink = await token(page, s, 'ink'), halo = await token(page, s, 'liquid-halo'), zenith = await token(page, f, 'env-zenith', 'background-color');
    for (const prefix of ['default', 'flat']) {
      await openMenu(page, prefix + '-menu');
      if (metal && prefix === 'default') await painted(page, '[data-testid="default-menu"] .ga-menu__panel');
      expect(await marked(page), 'no host carries data-ga-ink, --ga-on-metal or --ga-metal-fill').toBe(0);
      const labels: Array<[string, string]> = [
        ['Button label', `[data-testid="${prefix}-btn"] .ga-btn__label`],
        ['Segmented selected option', `[data-testid="${prefix}-seg"] .ga-seg__opt.is-selected`],
        ['NavList current link', `[data-testid="${prefix}-nav"] .ga-nav__link.is-current`],
        ['Menu active item', `[data-testid="${prefix}-menu"] .ga-menu__item.is-active`],
        ['Tooltip text', `[data-testid="scope-${prefix === 'flat' ? 'default-flat' : 'default'}"] .ga-tip__text`]
      ];
      for (const [what, sel] of labels) {
        expect(await style(page, sel, 'color'), `${prefix} ${what}`).toBe(ink);
        expect(await style(page, sel, 'text-shadow'), `${prefix} ${what} halo`).toContain(halo);
      }
      expect(await style(page, `[data-testid="${prefix}-pool"] p`, 'color'), `${prefix} Pool text`).toBe(ink);
    }
    const fills: Array<[string, string]> = [
      ['Button', '[data-testid="flat-btn"]'],
      ['Pool', '[data-testid="flat-pool"]'],
      ['Segmented selected option', '[data-testid="flat-seg"] .ga-seg__opt.is-selected'],
      ['NavList current link', '[data-testid="flat-nav"] .ga-nav__link.is-current'],
      ['Menu active item', '[data-testid="flat-menu"] .ga-menu__item.is-active'],
      ['Tooltip', `[data-testid="${f}"] .ga-tip`]
    ];
    for (const [what, sel] of fills) expect(await style(page, sel, 'background-color'), 'flat ' + what).toBe(zenith);
  });
}
