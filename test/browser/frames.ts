import type { Page } from '@playwright/test';

const QUIET_FRAMES = 3;

export async function trackFrames(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window), cancel = window.cancelAnimationFrame.bind(window);
    const pending = new Set<number>();
    window.requestAnimationFrame = (callback) => {
      const id = request((time) => { pending.delete(id); callback(time); });
      pending.add(id);
      return id;
    };
    window.cancelAnimationFrame = (id) => { pending.delete(id); cancel(id); };
    (window as any).__frames = { pending, request };
  });
}

export function atRest(page: Page): Promise<void> {
  return page.evaluate((quietFrames) => new Promise<void>((resolve) => {
    const { pending, request } = (window as any).__frames as { pending: Set<number>; request: typeof requestAnimationFrame };
    let quiet = 0;
    const look = () => {
      quiet = pending.size ? 0 : quiet + 1;
      if (quiet >= quietFrames) resolve(); else request(look);
    };
    request(look);
  }), QUIET_FRAMES);
}
