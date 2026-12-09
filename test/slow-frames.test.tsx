import { describe, it, expect, vi } from 'vitest';
import { render, act } from '@testing-library/react';
import * as React from 'react';
import { installWebGL } from './gl';
import { GalliumProvider } from '../src';
import { useMetal, useModel, metalCanvas } from '../src/renderer/hooks';
import { Spring } from '../src/renderer/spring';
import type { Model } from '../src/renderer/types';

installWebGL(true);

const SLOW_FRAME_MS = 200;

let queued: FrameRequestCallback[] = [];
let clock = 1000;
vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { queued.push(cb); return queued.length; });

function slowFrame() {
  clock += SLOW_FRAME_MS;
  const run = queued;
  queued = [];
  act(() => { run.forEach((cb) => cb(clock)); });
}

interface Probe extends Model { x: Spring; leaving: boolean }

function Surface(p: { leaving: boolean; probe: (m: Probe) => void }) {
  const host = React.useRef<HTMLDivElement>(null), cvs = React.useRef<HTMLCanvasElement>(null);
  const M = useModel<Probe>(() => {
    const M: Probe = {
      x: new Spring(1, 140, 0.5), leaving: p.leaving,
      pending: () => M.leaving,
      step: (dt) => M.x.step(dt),
      scene: () => ({ prims: [[0, 10, 10, 5, 5, 2, 0.9, 8, 0, 0, 0, 0]] })
    };
    return M;
  });
  p.probe(M);
  React.useLayoutEffect(() => {
    Object.defineProperty(host.current, 'offsetWidth', { value: 80, configurable: true });
    Object.defineProperty(host.current, 'offsetHeight', { value: 40, configurable: true });
  }, []);
  React.useEffect(() => { M.x.t = 0; M.wake && M.wake(); }, []);
  useMetal(host, cvs, M);
  return <div ref={host}>{metalCanvas(cvs)}</div>;
}

function mount(leaving: boolean): Probe {
  let model!: Probe;
  render(<GalliumProvider><Surface leaving={leaving} probe={(M) => { model = M; }} /></GalliumProvider>);
  return model;
}

describe('frames that take 200 ms each', () => {
  it('a leaving surface keeps real time and is gone within two seconds', () => {
    const leaving = mount(true);
    for (let i = 0; i < 10; i++) slowFrame();
    expect(leaving.x.x).toBe(0);
  });

  it('other motion slows down and keeps every step small', () => {
    const staying = mount(false);
    for (let i = 0; i < 10; i++) slowFrame();
    expect(staying.x.x).not.toBe(0);
    expect(Math.abs(staying.x.x)).toBeLessThan(1);
  });
});
