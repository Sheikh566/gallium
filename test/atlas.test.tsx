import { describe, it, expect } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import * as React from 'react';
import { useMetal, useModel, metalCanvas } from '../src/renderer/hooks';
import type { Model } from '../src/renderer/types';
import { opaquePixel } from './gl';

type Rect = [number, number, number, number];
const log: Array<{ op: 'paint' | 'snapshot' | 'copy'; rect: Rect }> = [];
let shared: HTMLCanvasElement | null = null;

function recorder(handlers: Record<string, (...a: any[]) => unknown>): any {
  return new Proxy({} as Record<string, unknown>, {
    get(t, k: string) {
      if (k === 'then') return undefined;
      if (k in handlers) return handlers[k];
      if (k in t) return t[k];
      return () => ({});
    },
    set(t, k: string, v) { t[k] = v; return true; }
  });
}

(HTMLCanvasElement.prototype as any).getContext = function (this: HTMLCanvasElement, type: string) {
  if (type === 'webgl2') {
    shared = this;
    let viewport: Rect = [0, 0, 0, 0];
    return recorder({
      getShaderParameter: () => true, getProgramParameter: () => true, getAttribLocation: () => 0,
      viewport: (x: number, y: number, w: number, h: number) => { viewport = [x, y, w, h]; },
      drawArrays: () => { log.push({ op: 'paint', rect: viewport }); }
    });
  }
  if (type === '2d') {
    return recorder({
      getImageData: opaquePixel,
      drawImage: (src: HTMLCanvasElement, sx: number, sy: number, sw?: number, sh?: number) => {
        if (sw === undefined || sh === undefined) return;
        if (src === shared) { log.push({ op: 'snapshot', rect: [sx, shared.height - sy - sh, sw, sh] }); return; }
        const taken = log.filter((e) => e.op === 'snapshot').pop()!.rect;
        log.push({ op: 'copy', rect: [sx, taken[1] + taken[3] - sy - sh, sw, sh] });
      }
    });
  }
  return null;
};

function Surface(p: { w: number; h: number }) {
  const host = React.useRef<HTMLDivElement>(null), cvs = React.useRef<HTMLCanvasElement>(null);
  const M = useModel<Model>(() => ({ scene: () => ({ prims: [[0, 10, 10, 5, 5, 2, 0.9, 8, 0, 0, 0, 0]] }) }));
  React.useLayoutEffect(() => {
    Object.defineProperty(host.current, 'offsetWidth', { value: p.w, configurable: true });
    Object.defineProperty(host.current, 'offsetHeight', { value: p.h, configurable: true });
  }, []);
  useMetal(host, cvs, M);
  return <div ref={host}>{metalCanvas(cvs)}</div>;
}

const overlap = (a: Rect, b: Rect) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

describe('surface atlas', () => {
  it('paints every surface of a frame, reads the WebGL canvas once, then copies each surface out', async () => {
    const sizes = [[80, 40], [200, 60], [48, 48], [900, 300], [1600, 80], [120, 36]];
    render(<>{sizes.map(([w, h], i) => <Surface key={i} w={w} h={h} />)}</>);
    await waitFor(() => { expect(log.filter((e) => e.op === 'copy').length).toBe(sizes.length); });
    expect(log.map((e) => e.op)).toEqual([...sizes.map(() => 'paint'), 'snapshot', ...sizes.map(() => 'copy')]);
    const painted = log.filter((e) => e.op === 'paint').map((e) => e.rect);
    const copied = log.filter((e) => e.op === 'copy').map((e) => e.rect);
    expect(copied).toEqual(painted);
    const taken = log.find((e) => e.op === 'snapshot')!.rect;
    painted.forEach((r) => {
      expect(r[0] + r[2]).toBeLessThanOrEqual(taken[0] + taken[2]);
      expect(r[1] + r[3]).toBeLessThanOrEqual(taken[1] + taken[3]);
    });
    painted.forEach((a, i) => {
      expect([a[2], a[3]]).toEqual([sizes[i][0] + 40, sizes[i][1] + 40]);
      expect(a[0] + a[2]).toBeLessThanOrEqual(shared!.width);
      expect(a[1] + a[3]).toBeLessThanOrEqual(shared!.height);
      painted.slice(i + 1).forEach((b) => { expect(overlap(a, b)).toBe(false); });
    });
  });
});
