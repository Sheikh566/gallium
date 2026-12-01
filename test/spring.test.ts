import { describe, it, expect, vi, afterEach } from 'vitest';
import { Spring, addRipple, ripplesAlive, LEAD, TRAIL, PRESS, type Ripple } from '../src/renderer/spring';

function settle(s: Spring, dt = 1 / 60, max = 2000) {
  let frames = 0;
  while (s.step(dt)) { if (++frames > max) throw new Error('spring never settled'); }
  return frames;
}

describe('Spring', () => {
  it('starts at rest on its value, with default stiffness and damping', () => {
    const s = new Spring(3);
    expect(s).toMatchObject({ x: 3, t: 3, v: 0, k: 300, z: 0.45 });
    expect(new Spring(0, 120, 0).z).toBe(0);
  });

  it('is at rest when already on target', () => {
    const s = new Spring(5, 200, 0.5);
    expect(s.step(1 / 60)).toBe(false);
    expect(s.x).toBe(5);
  });

  it('moves toward its target and settles exactly on it', () => {
    const s = new Spring(0, 300, 0.7);
    s.t = 10;
    expect(s.step(1 / 60)).toBe(true);
    expect(s.x).toBeGreaterThan(0);
    expect(s.x).toBeLessThan(10);
    const frames = settle(s);
    expect(frames).toBeGreaterThan(5);
    expect(s.x).toBe(10);
    expect(s.v).toBe(0);
  });

  it('overshoots when underdamped and not when well damped', () => {
    const peak = (z: number) => {
      const s = new Spring(0, 300, z);
      s.t = 1;
      let max = 0;
      for (let i = 0; i < 300; i++) { s.step(1 / 60); max = Math.max(max, s.x); }
      return max;
    };
    expect(peak(0.3)).toBeGreaterThan(1.2);
    expect(peak(1)).toBeLessThanOrEqual(1.005);
  });

  it('stays stable for the longest frame the renderer allows (50 ms)', () => {
    const s = new Spring(0, LEAD[0], LEAD[1]);
    s.t = 100;
    for (let i = 0; i < 200; i++) { s.step(0.05); expect(Number.isFinite(s.x)).toBe(true); expect(Math.abs(s.x)).toBeLessThan(200); }
    expect(s.x).toBe(100);
  });

  it('snap() jumps to a value at rest; set() changes stiffness and chains', () => {
    const s = new Spring(0);
    s.t = 4; s.step(1 / 60);
    s.snap(-2);
    expect(s).toMatchObject({ x: -2, t: -2, v: 0 });
    expect(s.set(90, 0.2)).toBe(s);
    expect(s).toMatchObject({ k: 90, z: 0.2 });
  });

  it('leading edges are stiffer than trailing ones', () => {
    expect(LEAD[0]).toBeGreaterThan(TRAIL[0]);
    expect(PRESS).toHaveLength(2);
  });
});

describe('ripples', () => {
  it('keeps the newest six', () => {
    const list: Ripple[] = [];
    for (let i = 0; i < 9; i++) addRipple(list, i, i, 1);
    expect(list).toHaveLength(6);
    expect(list[0].x).toBe(3);
    expect(list[5].x).toBe(8);
  });

  it('expire after 1.7 s', () => {
    const now = performance.now();
    const list: Ripple[] = [{ x: 0, y: 0, born: now - 2000, amp: 1 }, { x: 1, y: 1, born: now - 100, amp: 1 }];
    expect(ripplesAlive(list, now)).toBe(true);
    expect(list.map((r) => r.x)).toEqual([1]);
    expect(ripplesAlive(list, now + 5000)).toBe(false);
    expect(list).toHaveLength(0);
  });
});

describe('with prefers-reduced-motion', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  it('springs snap to their target and ripples are skipped', async () => {
    vi.resetModules();
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), addEventListener() {}, removeEventListener() {} }));
    const m = await import('../src/renderer/spring');
    const s = new m.Spring(0, 50, 0.1);
    s.t = 7;
    expect(s.step(1 / 60)).toBe(true);
    expect(s.x).toBe(7);
    expect(s.step(1 / 60)).toBe(false);
    const list: Ripple[] = [];
    m.addRipple(list, 1, 1, 1);
    expect(list).toHaveLength(0);
  });
});
