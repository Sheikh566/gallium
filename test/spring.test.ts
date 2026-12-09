import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Spring, RoomSpring, addRipple, ripplesAlive, readSprings, readViscosity, parseViscosity, LEAD, TRAIL, PRESS, ROOM, type Ripple } from '../src/renderer/spring';
import { settle as settleModel } from '../src/renderer/engine';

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

interface Reference { k: number; z: number; x: number; t: number; dt: number; n: number; xs: number[]; vs: number[]; moving: boolean[] }
const REFERENCE: Reference[] = JSON.parse(readFileSync(resolve(__dirname, 'fixtures/spring-reference.json'), 'utf8'));

function trajectory(make: (x: number, k: number, z: number) => Spring, c: Reference) {
  const s = make(c.x, c.k, c.z);
  s.t = c.t;
  const xs: number[] = [], vs: number[] = [], moving: boolean[] = [];
  for (let i = 0; i < c.n; i++) { moving.push(s.step(c.dt)); xs.push(s.x); vs.push(s.v); }
  return { xs, vs, moving };
}

function withViscosity(v: string, fn: () => void) {
  const root = document.documentElement;
  root.style.setProperty('--viscosity', v);
  readSprings(true);
  try { fn(); } finally { root.style.removeProperty('--viscosity'); readSprings(true); }
}

function travel(make: (x: number, k: number, z: number) => Spring, k: number, z: number) {
  const s = make(0, k, z);
  s.t = 1;
  let peak = 0, frames = 0;
  while (s.step(1 / 60)) { peak = Math.max(peak, s.x); if (++frames > 5000) throw new Error('never settled'); }
  return { peak, frames };
}

describe('viscosity', () => {
  it('parses --viscosity, clamps it to 0.5–2, and reads junk as 1', () => {
    expect(['1', '0.6', '0.1', '7', 'thick', ''].map(parseViscosity)).toEqual([1, 0.6, 0.5, 2, 1, 1]);
  });

  it('at 1, every step matches the trajectories captured before viscosity existed, bit for bit', () => {
    expect(readViscosity()).toBe(1);
    for (const c of REFERENCE) {
      const got = trajectory((x, k, z) => new Spring(x, k, z), c);
      expect(got.xs, `k ${c.k} z ${c.z} dt ${c.dt}`).toEqual(c.xs);
      expect(got.vs).toEqual(c.vs);
      expect(got.moving).toEqual(c.moving);
    }
  });

  it('below 1 the liquid moves faster and bounces more; above 1 it is slower and settles without overshoot', () => {
    const base = travel((x, k, z) => new Spring(x, k, z), LEAD[0], LEAD[1]);
    let thin = base, thick = base;
    withViscosity('0.5', () => { thin = travel((x, k, z) => new Spring(x, k, z), LEAD[0], LEAD[1]); });
    withViscosity('2', () => { thick = travel((x, k, z) => new Spring(x, k, z), LEAD[0], LEAD[1]); });
    expect(thin.peak).toBeGreaterThan(base.peak);
    expect(thick.peak).toBeLessThan(1.03);
    expect(thick.frames).toBeGreaterThan(base.frames);
  });

  it('leaves the room-tracking springs alone', () => {
    const room = (x: number, k: number, z: number) => new RoomSpring(x, k, z);
    const plain = travel(room, ROOM[0], ROOM[1]);
    withViscosity('2', () => { expect(travel(room, ROOM[0], ROOM[1])).toEqual(plain); });
  });

  it('stays stable at 0.5 for the longest frame the renderer allows', () => {
    withViscosity('0.5', () => {
      const s = new Spring(0, 5000, 0.05);
      s.t = 100;
      for (let i = 0; i < 400; i++) { s.step(0.05); expect(Math.abs(s.x)).toBeLessThan(400); }
    });
  });

  it('at 2, offscreen settle() still brings every component spring to rest', () => {
    const kinds: Array<[number, number]> = [LEAD, TRAIL, PRESS, [90, 0.35], [110, 0.78], [140, 0.5], [150, 0.7], [190, 0.34], [260, 0.3], [560, 0.55], [300, 0.28]];
    withViscosity('2', () => {
      for (const [k, z] of kinds) {
        const s = new Spring(0, k, z);
        s.t = 120;
        settleModel({ step: (dt) => s.step(dt), scene: () => ({ prims: [] }) });
        expect([k, z, s.x, s.v]).toEqual([k, z, 120, 0]);
      }
    });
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
