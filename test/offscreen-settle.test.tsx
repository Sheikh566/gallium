import { describe, it, expect } from 'vitest';
import { render, waitFor, act } from '@testing-library/react';
import * as React from 'react';
import { installWebGL } from './gl';
import { GalliumProvider } from '../src';
import { useMetal, useModel, metalCanvas } from '../src/renderer/hooks';
import { Spring } from '../src/renderer/spring';
import type { Model } from '../src/renderer/types';

installWebGL(true);

const onScreen = new Map<Element, boolean>();
const observers: FakeObserver[] = [];
class FakeObserver {
  targets = new Set<Element>();
  constructor(public cb: IntersectionObserverCallback) { observers.push(this); }
  observe(t: Element) { this.targets.add(t); setTimeout(() => { if (this.targets.has(t)) this.report(t); }, 0); }
  unobserve(t: Element) { this.targets.delete(t); }
  disconnect() {}
  takeRecords() { return []; }
  report(t: Element) {
    this.cb([{ target: t, isIntersecting: onScreen.get(t) !== false } as unknown as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
}
(globalThis as any).IntersectionObserver = FakeObserver;

function moveOnScreen(el: Element, on: boolean) {
  onScreen.set(el, on);
  act(() => { for (const o of observers) if (o.targets.has(el)) o.report(el); });
}

interface Probe extends Model { x: Spring; drawn: Array<{ x: number; frame: number }> }

function Surface(p: { to: number; probe: (m: Probe) => void }) {
  const host = React.useRef<HTMLDivElement>(null), cvs = React.useRef<HTMLCanvasElement>(null);
  const M = useModel<Probe>(() => {
    const M: Probe = {
      x: new Spring(0, 150, 0.5), drawn: [],
      step: (dt) => M.x.step(dt),
      scene: (_w, _h, _b, now) => { M.drawn.push({ x: M.x.x, frame: now }); return { prims: [[0, 10, 10, 5, 5, 2, 0.9, 8, 0, 0, 0, 0]] }; }
    };
    return M;
  });
  p.probe(M);
  React.useLayoutEffect(() => {
    Object.defineProperty(host.current, 'offsetWidth', { value: 80, configurable: true });
    Object.defineProperty(host.current, 'offsetHeight', { value: 40, configurable: true });
  }, []);
  React.useEffect(() => { M.x.t = p.to; M.wake && M.wake(); }, [p.to]);
  useMetal(host, cvs, M);
  return <div ref={host} data-testid="surface">{metalCanvas(cvs)}</div>;
}

function mount(to: number, mode: 'metal' | 'flat' = 'metal') {
  let model!: Probe;
  const ui = (v: number, m: 'metal' | 'flat') => <GalliumProvider mode={m}><Surface to={v} probe={(M) => { model = M; }} /></GalliumProvider>;
  const r = render(ui(to, mode));
  return { model: () => model, host: r.container.querySelector('[data-testid="surface"]') as HTMLElement, set: (v: number, m: 'metal' | 'flat' = 'metal') => r.rerender(ui(v, m)) };
}

const frames = (n: number) => new Promise((r) => setTimeout(r, n * 17));

describe('a surface that changes while off screen', () => {
  it('comes to rest and is redrawn without waiting to be seen', async () => {
    const s = mount(0);
    await frames(6);
    moveOnScreen(s.host, false);
    const before = s.model().drawn.length;
    s.set(100);
    await waitFor(() => expect(s.model().x.x).toBe(100));
    const after = s.model().drawn.slice(before);
    expect(after.map((d) => d.x)).toEqual([100]);
  });

  it('shows no leftover motion when it scrolls back into view', async () => {
    const s = mount(0);
    await frames(6);
    moveOnScreen(s.host, false);
    s.set(100);
    await waitFor(() => expect(s.model().x.x).toBe(100));
    const before = s.model().drawn.length;
    moveOnScreen(s.host, true);
    await frames(6);
    const after = s.model().drawn.slice(before);
    expect(after.length).toBeGreaterThan(0);
    expect(after.every((d) => d.x === 100)).toBe(true);
  });

  it('still animates when the observer says it is on screen after all', async () => {
    const s = mount(0);
    await frames(6);
    moveOnScreen(s.host, false);
    onScreen.set(s.host, true);
    const before = s.model().drawn.length;
    s.set(100);
    await waitFor(() => expect(s.model().x.x).toBe(100), { timeout: 4000 });
    const seen = s.model().drawn.slice(before).map((d) => d.x);
    expect(seen.some((x) => x > 0 && x < 100)).toBe(true);
  });

  it('spreads the redraws of many hidden surfaces over several frames', async () => {
    const all = Array.from({ length: 10 }, () => mount(0));
    await frames(6);
    all.forEach((s) => moveOnScreen(s.host, false));
    const before = all.map((s) => s.model().drawn.length);
    all.forEach((s) => s.set(100));
    await waitFor(() => all.forEach((s, i) => expect(s.model().drawn.length).toBe(before[i] + 1)));
    const perFrame = new Map<number, number>();
    all.forEach((s, i) => { const f = s.model().drawn[before[i]].frame; perFrame.set(f, (perFrame.get(f) || 0) + 1); });
    expect(Math.max(...perFrame.values())).toBeLessThanOrEqual(4);
  });
});

describe('a surface switched from flat to metal', () => {
  it('is first drawn at rest when its value changed while flat', async () => {
    const s = mount(0, 'flat');
    await frames(3);
    s.set(100, 'flat');
    await frames(3);
    expect(s.model().drawn).toEqual([]);
    s.set(100, 'metal');
    await waitFor(() => expect(s.model().drawn.length).toBeGreaterThan(0));
    expect(s.model().drawn[0].x).toBe(100);
  });
});
