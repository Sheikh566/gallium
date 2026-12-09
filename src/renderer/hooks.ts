import * as React from 'react';
import { E, PAINTED, init, wake, touch, settle, add, remove, onStatus } from './engine';
import { RM, onMotionChange } from './motion';
import { readSprings } from './spring';
import { trackStandIn } from './ink';
import type { Item, Model } from './types';
import { useGallium } from '../provider';
import { h, useIsoLayoutEffect, useLatest } from './domHooks';

export { h, useIsoLayoutEffect, useLatest, useFormReset, useForkRef, hoverPointer } from './domHooks';

const R = React;

export function useConst<T>(fn: () => T): T { return R.useState(fn)[0]; }

export function useModel<T extends Model>(fn: () => T): T { return R.useState(() => { readSprings(); return fn(); })[0]; }

export function useMetal(
  hostRef: { current: HTMLElement | null },
  canvasRef: { current: HTMLCanvasElement | null },
  model: Model,
  deps?: unknown[],
  refloor?: boolean,
  flatOverride?: boolean
): boolean {
  const g = useGallium();
  const isFlat = !!(flatOverride || g.mode === 'flat');
  const [live, setLive] = R.useState(true);
  const track = useLatest(g.roomTracking);
  const item = R.useRef<Item | null>(null);
  const bind = (host: HTMLElement, canvas: HTMLCanvasElement) => {
    const it: Item = { host, canvas, model, roomTracking: track.current };
    model.wake = (rf) => { touch(it, rf); };
    add(it);
    item.current = it;
    return it;
  };
  const wasFlat = R.useRef(false);
  R.useEffect(() => {
    if (isFlat) { wasFlat.current = true; return; }
    if (!init() && !E.lost) { setLive(false); return; }
    setLive(!!E.ok);
    if (wasFlat.current) { wasFlat.current = false; settle(model); }
    const host = hostRef.current, canvas = canvasRef.current;
    if (host && canvas) bind(host, canvas);
    const off = onStatus(() => { setLive(!!E.ok); });
    return () => {
      if (item.current) { remove(item.current); item.current = null; }
      off();
      model.wake = null;
    };
  }, [isFlat]);
  R.useEffect(() => {
    if (isFlat || !E.ok) return;
    const host = hostRef.current, canvas = canvasRef.current;
    if (item.current && item.current.host === host && item.current.canvas === canvas) return;
    if (item.current) { remove(item.current); item.current = null; model.wake = null; }
    if (host && canvas) bind(host, canvas);
  });
  const matte = isFlat || (!live && !E.lost);
  useIsoLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (matte) return trackStandIn(host, model.alloy, null);
    if (init()) return trackStandIn(host, model.alloy, () => !!E.ok && !host.hasAttribute(PAINTED));
  }, [matte, model.alloy]);
  R.useEffect(() => {
    const it = item.current;
    if (it && it.roomTracking !== g.roomTracking) { it.roomTracking = g.roomTracking; it.dirty = true; wake(); }
  }, [g.roomTracking]);
  const first = R.useRef(true);
  R.useEffect(() => {
    if (first.current) { first.current = false; return; }
    model.wake && model.wake(refloor);
  }, deps || []);
  return !isFlat && live;
}

export function useReducedMotion(): boolean {
  const [rm, setRm] = R.useState(false);
  R.useEffect(() => { setRm(RM); return onMotionChange((v) => { setRm(v); }); }, []);
  return rm;
}

export function animating(live: boolean): boolean { return live && !!E.ok; }

export function metalCanvas(ref: { current: HTMLCanvasElement | null }) {
  return h('canvas', { ref: ref as React.Ref<HTMLCanvasElement>, className: 'ga-metal', 'aria-hidden': true });
}
