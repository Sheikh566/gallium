import * as React from 'react';
import { E, init, wake, add, remove } from './engine';
import type { Item, Model } from './types';

const R = React;
export const h = React.createElement;

/** useLayoutEffect in the browser, useEffect on the server (where neither runs, but useLayoutEffect warns). */
export const useIsoLayoutEffect = typeof window !== 'undefined' ? R.useLayoutEffect : R.useEffect;

export function useConst<T>(fn: () => T): T { return R.useState(fn)[0]; }
export function useLatest<T>(v: T): { current: T } { const r = R.useRef(v); r.current = v; return r; }

/** React.useId where it exists (React 18+), else a fixed fallback. */
export function useIdSafe(fallback: string): string {
  return (R as any).useId ? (R as any).useId() : fallback;
}

// Registers a component's model with the renderer. deps are the props that change how it looks: when one changes,
// the surface redraws even if nothing is animating (refloor also re-reads the floor colour).
export function useMetal(
  hostRef: { current: HTMLElement | null },
  canvasRef: { current: HTMLCanvasElement | null },
  model: Model,
  deps?: unknown[],
  refloor?: boolean
): boolean {
  const [live, setLive] = R.useState(true);
  R.useEffect(() => {
    if (!init()) { setLive(false); return; }
    const it: Item = { host: hostRef.current!, canvas: canvasRef.current!, model };
    model.wake = (rf) => { if (rf) it.floor = null; it.dirty = true; wake(); };
    add(it);
    return () => { remove(it); model.wake = null; };
  }, []);
  const first = R.useRef(true);
  R.useEffect(() => {
    if (first.current) { first.current = false; return; }
    model.wake && model.wake(refloor);
  }, deps || []);
  return live;
}

/** True while the renderer can animate this component (false in the flat fallback and during a lost context). */
export function animating(live: boolean): boolean { return live && !!E.ok; }

export function metalCanvas(ref: { current: HTMLCanvasElement | null }) {
  return h('canvas', { ref: ref as React.Ref<HTMLCanvasElement>, className: 'ga-metal', 'aria-hidden': true });
}
