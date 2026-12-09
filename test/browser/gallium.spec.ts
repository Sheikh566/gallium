import { test, expect, type Page, type Locator } from '@playwright/test';

const HARNESS = '/test/browser/harness.html';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const d = { frames: [] as number[][], gaps: [] as number[][], long: [] as number[][], closes: [] as number[][] };
    (window as any).__d = d;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf((t) => {
      const a = performance.now(); cb(t);
      d.frames.push([Math.round(a), Math.round(performance.now() - a)]);
    });
    let last = performance.now();
    setInterval(() => { const n = performance.now(); if (n - last > 150) d.gaps.push([Math.round(last), Math.round(n - last)]); last = n; }, 25);
    try {
      new PerformanceObserver((l) => l.getEntries().forEach((e) => d.long.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ entryTypes: ['longtask'] });
    } catch (e) {}
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') d.closes.push([Math.round(performance.now()), 0]); }, true);
    document.addEventListener('click', () => { d.closes.push([Math.round(performance.now()), 1]); }, true);
  });
});

test.afterEach(async ({ page }, info) => {
  const d = await page.evaluate(() => {
    const d = (window as any).__d;
    if (!d) return null;
    const top = (a: number[][]) => [...a].sort((x, y) => y[1] - x[1]).slice(0, 6);
    const sum = (a: number[][]) => a.reduce((n, x) => n + x[1], 0);
    return {
      cores: navigator.hardwareConcurrency, now: Math.round(performance.now()),
      frames: d.frames.length, frameMs: sum(d.frames), slowFrames: top(d.frames),
      gaps: d.gaps.length, gapMs: sum(d.gaps), worstGaps: top(d.gaps),
      long: d.long.length, longMs: sum(d.long), worstLong: top(d.long),
      inputs: d.closes, lastFrames: d.frames.slice(-12)
    };
  }).catch(() => null);
  console.log('DIAG ' + JSON.stringify({ test: info.titlePath.slice(1).join(' > '), status: info.status, retry: info.retry, ms: info.duration, d }));
});


async function load(page: Page, fixture: string, theme?: 'light' | 'dark') {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(HARNESS + '?fixture=' + fixture + (theme ? '&theme=' + theme : ''));
  await page.waitForFunction(() => (window as any).__ready === true);
  return errors;
}

function metalSupported(page: Page): Promise<boolean> {
  return page.evaluate(() => (window as any).Gallium.supported());
}

async function settle(page: Page, host: Locator) {
  if (await metalSupported(page)) await expect(host).toHaveAttribute('data-ga-painted', '', { timeout: 10_000 });
  else await expect(host).toHaveClass(/ga-flat/);
}

interface Contrast { mode: 'metal' | 'flat'; median: number; p10: number; min: number; coverage: number; meanLuma: number; text: number[] }

function labelContrast(page: Page, testId: string): Promise<Contrast> {
  return page.evaluate((id) => {
    const rgba = (css: string): number[] => {
      const c = document.createElement('canvas'); c.width = c.height = 1;
      const x = c.getContext('2d')!; x.clearRect(0, 0, 1, 1); x.fillStyle = '#000'; x.fillStyle = css; x.fillRect(0, 0, 1, 1);
      const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255];
    };
    const over = (top: number[], bottom: number[]) => [0, 1, 2].map((i) => top[i] * top[3] + bottom[i] * (1 - top[3]));
    const lum = (c: number[]) => {
      const f = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    };
    const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

    const btn = document.querySelector('[data-testid="' + id + '"]') as HTMLElement;
    const label = btn.querySelector('.ga-btn__label') as HTMLElement;
    const canvas = btn.querySelector('canvas.ga-metal') as HTMLCanvasElement | null;
    let behind = [255, 255, 255];
    for (let n = btn.parentElement; n; n = n.parentElement) {
      const c = rgba(getComputedStyle(n).backgroundColor);
      if (c[3] > 0.99) { behind = c; break; }
    }
    const text = over(rgba(getComputedStyle(label).color), behind);
    const tl = lum(text);
    const flat = btn.classList.contains('ga-flat') || !btn.hasAttribute('data-ga-painted') || !canvas || getComputedStyle(canvas).display === 'none';
    if (flat) {
      const fill = over(rgba(getComputedStyle(btn).backgroundColor), behind);
      const r = ratio(lum(fill), tl);
      return { mode: 'flat', median: r, p10: r, min: r, coverage: 1, meanLuma: lum(fill), text };
    }
    const cr = canvas.getBoundingClientRect(), lr = label.getBoundingClientRect();
    const sx = canvas.width / cr.width, sy = canvas.height / cr.height;
    const x0 = Math.max(0, Math.floor((lr.left - cr.left) * sx)), y0 = Math.max(0, Math.floor((lr.top - cr.top) * sy));
    const w = Math.max(1, Math.min(canvas.width - x0, Math.ceil(lr.width * sx))), hgt = Math.max(1, Math.min(canvas.height - y0, Math.ceil(lr.height * sy)));
    const data = canvas.getContext('2d')!.getImageData(x0, y0, w, hgt).data;
    const ratios: number[] = []; let covered = 0, sumL = 0;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3] / 255; if (a > 0.9) covered++;
      const px = over([data[i], data[i + 1], data[i + 2], a], behind), l = lum(px);
      sumL += l; ratios.push(ratio(l, tl));
    }
    ratios.sort((a, b) => a - b);
    const at = (q: number) => ratios[Math.min(ratios.length - 1, Math.floor(q * ratios.length))];
    return { mode: 'metal', median: at(0.5), p10: at(0.1), min: ratios[0], coverage: covered / ratios.length, meanLuma: sumL / ratios.length, text };
  }, testId);
}

function expectReadable(c: Contrast) {
  if (c.mode === 'metal') expect(c.coverage, 'the label sits on metal, not on a gap in the canvas').toBeGreaterThan(0.95);
  expect(c.median, 'median contrast under the label').toBeGreaterThanOrEqual(7);
  expect(c.p10, 'contrast under the darkest/lightest tenth of the label box').toBeGreaterThanOrEqual(4.5);
}

async function scenarioContrast(page: Page, theme?: 'light' | 'dark') {
  await load(page, 'buttons', theme);
  for (const id of ['btn-light', 'btn-dark', 'btn-nested', 'btn-auto']) {
    const btn = page.getByTestId(id);
    await settle(page, btn);
    const c = await labelContrast(page, id);
    test.info().annotations.push({ type: 'contrast', description: id + ' (' + c.mode + '): median ' + c.median.toFixed(2) + ':1, p10 ' + c.p10.toFixed(2) + ':1, min ' + c.min.toFixed(2) + ':1' });
    expectReadable(c);
  }
}

async function scenarioNestedOverlays(page: Page) {
  await load(page, 'overlays');
  const opener = page.getByTestId('open-settings');
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Batch settings' });
  await expect(dialog).toBeVisible();

  const select = page.getByRole('combobox', { name: 'Crucible' });
  await select.click();
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('listbox')).toBeHidden();
  await expect(dialog).toBeVisible();
  await expect(select).toBeFocused();

  const details = page.getByTestId('show-details');
  await details.click();
  const pop = page.getByRole('dialog', { name: 'Pour details' });
  await expect(pop).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(pop).toBeHidden();
  await expect(dialog).toBeVisible();
  await expect(details).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
}

async function scenarioToastInModal(page: Page) {
  await load(page, 'toast-modal');
  await page.getByTestId('open-discard').click();
  const dialog = page.getByRole('dialog', { name: 'Discard batch?' });
  await expect(dialog).toBeVisible();
  await page.getByTestId('trigger-toast').click();
  const undo = page.getByRole('button', { name: 'Undo' });
  await expect(undo).toBeVisible();
  expect(await page.evaluate(() => {
    const d = document.querySelector('dialog[open]'), t = document.querySelector('.ga-toaster');
    return !!d && !!t && d.contains(t);
  })).toBe(true);
  await undo.click();
  await expect(page.getByTestId('undo-count')).toHaveText('1');
  await expect(dialog).toBeVisible();
  await expect(undo).toBeHidden();
}

async function scenarioFieldset(page: Page) {
  await load(page, 'fieldset');
  const btn = page.getByTestId('fs-button'), check = page.getByTestId('fs-check');
  const box = check.locator('input[type="checkbox"]');
  await expect(btn).toBeDisabled();
  await expect(btn).toHaveAttribute('data-disabled', '');
  await expect(box).toBeDisabled();
  await expect(check).toHaveAttribute('data-disabled', '');
  const dim = await btn.locator('.ga-btn__label').evaluate((el) => Number(getComputedStyle(el).opacity));
  expect(dim).toBeLessThan(1);
  await btn.click({ force: true });
  await check.click({ force: true });
  await expect(page.getByTestId('fs-clicks')).toHaveText('0');
  await expect(box).not.toBeChecked();

  await page.getByTestId('toggle-fieldset').click();
  await expect(btn).toBeEnabled();
  await expect(btn).not.toHaveAttribute('data-disabled', '');
  await expect(check).not.toHaveAttribute('data-disabled', '');
  await btn.click();
  await expect(page.getByTestId('fs-clicks')).toHaveText('1');
  await check.click();
  await expect(box).toBeChecked();
}

const ENVIRONMENTS: Array<{ name: string; use: Record<string, unknown> }> = [
  { name: 'default viewport', use: {} },
  { name: 'mobile 375px', use: { viewport: { width: 375, height: 812 } } },
  { name: 'forced colors', use: { forcedColors: 'active' } },
  { name: 'reduced motion', use: { reducedMotion: 'reduce' } },
  { name: 'dark color scheme', use: { colorScheme: 'dark' } },
  { name: 'light color scheme', use: { colorScheme: 'light' } }
];

for (const env of ENVIRONMENTS) {
  test.describe(env.name, () => {
    test.use(env.use);

    test('liquid Button labels reach 7:1 on rendered metal (Daylight, Night, nested, page scheme)', async ({ page }) => {
      await scenarioContrast(page);
    });
    test('nested overlays: Select and Popover inside a Dialog close one layer per Escape and restore focus', async ({ page }) => {
      await scenarioNestedOverlays(page);
    });
    test('a toast raised inside an open modal Dialog stays clickable', async ({ page }) => {
      await scenarioToastInModal(page);
    });
    test('<fieldset disabled> disables and dims metal Button and Checkbox', async ({ page }) => {
      await scenarioFieldset(page);
    });
  });
}

test.describe('color scheme follows the system without data-theme', () => {
  for (const scheme of ['light', 'dark'] as const) {
    test.describe(scheme, () => {
      test.use({ colorScheme: scheme });
      test('tokens and the renderer pick the matching studio', async ({ page }) => {
        await load(page, 'buttons');
        const groundLuma = await page.evaluate(() => {
          const c = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g)!.map(Number);
          return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
        });
        if (scheme === 'dark') expect(groundLuma).toBeLessThan(0.2); else expect(groundLuma).toBeGreaterThan(0.6);
        for (const id of ['btn-auto', 'btn-light', 'btn-dark']) await settle(page, page.getByTestId(id));
        const auto = await labelContrast(page, 'btn-auto');
        const pinned = await labelContrast(page, scheme === 'dark' ? 'btn-dark' : 'btn-light');
        expectReadable(auto);
        expect(Math.abs(auto.meanLuma - pinned.meanLuma)).toBeLessThan(0.05);
      });
    });
  }
});

test.describe('scoped themes', () => {
  test('a light region nested in a dark one is lit by its own [data-theme]', async ({ page }) => {
    await load(page, 'buttons', 'dark');
    for (const id of ['btn-light', 'btn-dark', 'btn-nested']) await settle(page, page.getByTestId(id));
    test.skip(!(await metalSupported(page)), 'needs WebGL2 to compare rendered studios');
    const light = await labelContrast(page, 'btn-light'), dark = await labelContrast(page, 'btn-dark'), nested = await labelContrast(page, 'btn-nested');
    expect(Math.abs(nested.meanLuma - light.meanLuma)).toBeLessThan(Math.abs(nested.meanLuma - dark.meanLuma));
    expect(nested.text).toEqual(light.text);
  });
});

test.describe('forced colors', () => {
  test.use({ forcedColors: 'active' });
  test('metal controls keep a system-colour border', async ({ page }) => {
    await load(page, 'buttons');
    const active = await page.evaluate(() => matchMedia('(forced-colors: active)').matches);
    test.skip(!active, 'this browser does not emulate forced colors');
    const border = await page.getByTestId('btn-light').evaluate((el) => getComputedStyle(el).borderTopWidth);
    expect(parseFloat(border)).toBeGreaterThanOrEqual(1);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('the metal still renders and toggles settle at once', async ({ page }) => {
    await load(page, 'context-loss');
    expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
    await settle(page, page.getByTestId('ctx-btn'));
    const toggle = page.getByRole('switch', { name: 'Auto-calibrate' });
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
  });
});

test.describe('narrow viewport (375×812)', () => {
  test.use({ viewport: { width: 375, height: 812 } });
  test('the page never scrolls sideways; DataTable scrolls inside its region with the pinned column in view', async ({ page }) => {
    await load(page, 'narrow');
    const page_ = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth }));
    expect(page_.sw).toBeLessThanOrEqual(page_.w);

    const scroller = page.getByTestId('narrow-table').locator('.ga-table-scroll');
    const m = await scroller.evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth }));
    expect(m.sw).toBeGreaterThan(m.cw);
    await scroller.hover();
    await page.mouse.wheel(240, 0);
    await expect.poll(() => scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    const pinned = await scroller.evaluate((el) => {
      const r = el.getBoundingClientRect(), p = el.querySelector('tbody .ga-table__pin-end')!.getBoundingClientRect();
      return { inView: p.right <= r.right + 1 && p.left >= r.left - 1 };
    });
    expect(pinned.inView).toBe(true);
  });

  test('a horizontal NavList fits the phone width', async ({ page }) => {
    await load(page, 'narrow');
    const nav = page.getByRole('navigation', { name: 'Main' });
    const m = await nav.evaluate((el) => ({
      w: innerWidth, page: document.documentElement.scrollWidth,
      links: Array.from(el.querySelectorAll('a')).map((a) => { const r = a.getBoundingClientRect(); return [r.left, r.right]; })
    }));
    expect(m.page).toBeLessThanOrEqual(m.w);
    expect(m.links).toHaveLength(5);
    for (const [l, r] of m.links) { expect(l).toBeGreaterThanOrEqual(0); expect(r).toBeLessThanOrEqual(m.w); }
    await expect(nav.getByRole('link', { name: /Batches/ })).toHaveAttribute('aria-current', 'page');
  });
});

test.describe('right to left', () => {
  test('Tabs: ArrowLeft moves to the next tab', async ({ page }) => {
    await load(page, 'rtl');
    await page.getByRole('tab', { name: 'Melt' }).click();
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('tab', { name: 'Pour' })).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Melt' })).toHaveAttribute('aria-selected', 'true');
  });

  test('Select: the list opens under the field, right to left', async ({ page }) => {
    await load(page, 'rtl');
    const field = page.getByRole('combobox', { name: 'Vessel' });
    await field.click();
    const list = page.getByRole('listbox');
    await expect(list).toBeVisible();
    const m = await page.evaluate(() => {
      const t = document.querySelector('[data-testid="rtl-select"] button')!.getBoundingClientRect();
      const l = document.querySelector('[role="listbox"]')!;
      const r = (l.closest('.ga-select__panel') || l).getBoundingClientRect();
      return { dir: getComputedStyle(l).direction, tr: t.right, lr: r.right, top: r.top, bottom: t.bottom };
    });
    expect(m.dir).toBe('rtl');
    expect(Math.abs(m.lr - m.tr)).toBeLessThanOrEqual(2);
    expect(m.top).toBeGreaterThanOrEqual(m.bottom);
    await page.keyboard.press('Escape');
    await expect(list).toBeHidden();
  });

  test('DataTable: the pinned column sits at the inline end (the left)', async ({ page }) => {
    await load(page, 'rtl');
    const m = await page.getByTestId('rtl-table').evaluate((el) => {
      const ths = Array.from(el.querySelectorAll('thead th')).map((t) => t.getBoundingClientRect());
      return { first: ths[0], pinned: el.querySelector('thead .ga-table__pin-end')!.getBoundingClientRect() };
    });
    expect(m.pinned.left).toBeLessThan(m.first.left);
  });

  test('DateRangePicker: the calendar reads right to left and Escape returns focus', async ({ page }) => {
    await load(page, 'rtl');
    const trigger = page.getByRole('button', { name: /Pour dates/ });
    await trigger.click();
    const grid = page.getByRole('grid');
    await expect(grid).toBeVisible();
    const m = await grid.evaluate((el) => ({
      days: Array.from(el.querySelectorAll('tbody tr:first-child td')).map((t) => Math.round(t.getBoundingClientRect().left)),
      heads: Array.from(el.querySelectorAll('thead th')).map((t) => Math.round(t.getBoundingClientRect().left))
    }));
    expect(m.days[0]).toBeGreaterThan(m.days[6]);
    expect(m.heads).toEqual(m.days);
    await expect(page.locator('[data-date="2026-11-10"]')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(grid).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('DateRangePicker: arrow keys follow the visual direction in RTL', async ({ page }) => {
    await load(page, 'rtl');
    await page.getByRole('button', { name: /Pour dates/ }).click();
    await expect(page.locator('[data-date="2026-11-10"]')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('[data-date="2026-11-11"]')).toBeFocused();
  });
});

test.describe('WebGL2 context loss', () => {
  test('surfaces fall back to .ga-flat while the context is lost and return to metal when it is restored', async ({ page }) => {
    await load(page, 'context-loss');
    test.skip(!(await metalSupported(page)), 'needs WebGL2');
    const btn = page.getByTestId('ctx-btn');
    await expect(btn).toHaveAttribute('data-ga-painted', '', { timeout: 10_000 });
    await expect(btn).not.toHaveClass(/ga-flat/);

    const lost = await page.evaluate(() => {
      const gl = (window as any).__gaContexts[0] as WebGL2RenderingContext;
      const ext = gl && gl.getExtension('WEBGL_lose_context');
      if (!ext) return false;
      (window as any).__loseExt = ext;
      ext.loseContext();
      return true;
    });
    test.skip(!lost, 'WEBGL_lose_context is not available');
    await expect(btn).toHaveClass(/ga-flat/);
    await expect(btn).not.toHaveAttribute('data-ga-painted', '');
    const fill = await btn.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(fill).not.toBe('rgba(0, 0, 0, 0)');
    await expect(btn.locator('canvas.ga-metal')).toBeHidden();
    await btn.click();

    await page.evaluate(() => (window as any).__loseExt.restoreContext());
    await expect(btn).not.toHaveClass(/ga-flat/, { timeout: 10_000 });
    await expect(btn).toHaveAttribute('data-ga-painted', '', { timeout: 10_000 });
    await page.mouse.move(0, 0);
    await expect.poll(async () => (await labelContrast(page, 'ctx-btn')).p10, { timeout: 5_000 }).toBeGreaterThanOrEqual(4.5);
    expectReadable(await labelContrast(page, 'ctx-btn'));
  });
});

test.describe('first paint', () => {
  test('server-rendered metal shows its flat fill before the renderer paints, then hydrates cleanly', async ({ page }) => {
    const errors = await load(page, 'first-paint');
    const btn = page.getByTestId('ssr-btn');
    await expect(btn).toBeVisible();
    await expect(btn).not.toHaveAttribute('data-ga-painted', '');
    const before = await page.evaluate(() => ({
      fill: getComputedStyle(document.querySelector('[data-testid="ssr-btn"]')!).backgroundColor,
      zenith: getComputedStyle(document.querySelector('[data-testid="probe-zenith"]')!).backgroundColor
    }));
    expect(before.fill).not.toBe('rgba(0, 0, 0, 0)');
    expect(before.fill).toBe(before.zenith);
    expectReadable(await labelContrast(page, 'ssr-btn'));

    await page.evaluate(() => (window as any).__hydrate());
    await settle(page, btn);
    if (await metalSupported(page)) {
      await expect.poll(() => btn.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
    }
    expect(errors.filter((e) => /hydrat|did not match|#418|#423|#425/i.test(e))).toEqual([]);
  });
});

test.describe('flat mode and density', () => {
  test('mode="flat" keeps surfaces matte; a nested provider can switch back to metal', async ({ page }) => {
    await load(page, 'modes,nested-metal');
    await expect(page.getByTestId('flat-btn')).toHaveClass(/ga-flat/);
    await page.waitForTimeout(300);
    await expect(page.getByTestId('flat-btn')).not.toHaveAttribute('data-ga-painted', '');
    await settle(page, page.getByTestId('nested-metal-btn'));
    if (await metalSupported(page)) await expect(page.getByTestId('nested-metal-btn')).not.toHaveClass(/ga-flat/);
  });

  test('a page that is all flat never creates a WebGL2 context', async ({ page }) => {
    await load(page, 'flat-only');
    await expect(page.getByRole('switch', { name: 'Auto-calibrate' })).toBeVisible();
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    expect(await page.evaluate(() => (window as any).__gaContexts.length)).toBe(0);
  });

  test('flat controls show their state without metal: a knob that moves, a tick, a turning spinner, a filled bar', async ({ page }) => {
    await load(page, 'flat-only');
    const toggle = page.getByRole('switch', { name: 'Auto-calibrate' });
    const knob = () => toggle.locator('.ga-toggle__track').evaluate((el) => {
      const s = getComputedStyle(el, '::after');
      return { width: s.width, x: new DOMMatrix(s.transform).m41 };
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await knob()).toEqual({ width: '24px', x: 24 });
    await toggle.click();
    expect(await knob()).toEqual({ width: '24px', x: 0 });
    const tick = await page.locator('.ga-check__box').evaluate((el) => getComputedStyle(el, '::after').borderBottomWidth);
    expect(tick).toBe('2px');
    expect(await page.locator('.ga-spinner').evaluate((el) => getComputedStyle(el).animationName)).toBe('ga-spin');
    const bar = await page.locator('.ga-progress__groove').evaluate((el) => {
      const s = getComputedStyle(el, '::after'), track = getComputedStyle(el);
      return { filled: parseFloat(s.width) > 20, contrast: s.backgroundColor !== track.backgroundColor };
    });
    expect(bar).toEqual({ filled: true, contrast: true });
  });

  test('data-density="compact" shrinks controls inside it', async ({ page }) => {
    await load(page, 'modes');
    const compact = await page.getByTestId('compact-btn').evaluate((el) => el.getBoundingClientRect().height);
    const comfortable = await page.getByTestId('comfortable-btn').evaluate((el) => el.getBoundingClientRect().height);
    expect(compact).toBe(36);
    expect(comfortable).toBe(44);
  });
});
