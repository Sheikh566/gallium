import * as React from 'react';
import { E, init, wake, add, remove, onStatus } from './engine';
import { RM, onMotionChange } from './motion';
import { readSprings } from './spring';
import type { Item, Model } from './types';

const R = React;
export const h = React.createElement;

/** useLayoutEffect in the browser, useEffect on the server (where neither runs, but useLayoutEffect warns). */
export const useIsoLayoutEffect = typeof window !== 'undefined' ? R.useLayoutEffect : R.useEffect;

// Components build their springs in a useConst factory, so the spring tokens are read before the first one exists.
export function useConst<T>(fn: () => T): T { return R.useState(() => { readSprings(); return fn(); })[0]; }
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
    if (!init() && !E.lost) { setLive(false); return; }
    if (!E.ok) setLive(false); // mounted during a lost context: flat until it is restored
    const it: Item = { host: hostRef.current!, canvas: canvasRef.current!, model };
    model.wake = (rf) => { if (rf) it.floor = null; it.dirty = true; wake(); };
    add(it);
    // While the context is lost the component shows its flat fallback, and exits waiting on a drain finish at once.
    const off = onStatus(() => { setLive(!!E.ok); });
    return () => { remove(it); off(); model.wake = null; };
  }, []);
  const first = R.useRef(true);
  R.useEffect(() => {
    if (first.current) { first.current = false; return; }
    model.wake && model.wake(refloor);
  }, deps || []);
  return live;
}

/**
 * The reduced-motion preference for rendering: false on the server and in the first client render (so hydration
 * matches), then the live value, re-rendering when it changes.
 */
export function useReducedMotion(): boolean {
  const [rm, setRm] = R.useState(false);
  R.useEffect(() => { setRm(RM); return onMotionChange((v) => { setRm(v); }); }, []);
  return rm;
}

/**
 * Calls fn after the form that owns el is reset (the reset event fires before the controls reset, so fn runs on the next
 * tick), unless a listener cancels the reset. For controls whose value lives in React state. The form is el's own form
 * when el is a native control; for any other element, the form named by formId, else the nearest <form> around it.
 */
export function useFormReset(el: { current: Element | null }, fn: () => void, deps: unknown[], formId?: string): void {
  const cb = useLatest(fn);
  R.useEffect(() => {
    const n = el.current as (Element & { form?: HTMLFormElement | null }) | null; if (!n) return;
    let f: HTMLFormElement | null;
    if (n.form !== undefined) f = n.form;
    else if (formId) {
      // A form attribute that names no form means no form at all, as for a native control; look it up in the element's
      // own tree, so a control inside a shadow root finds a form in that root.
      const root = n.getRootNode() as Document | ShadowRoot, named = root.getElementById ? root.getElementById(formId) : null;
      f = named && named.tagName === 'FORM' ? named as HTMLFormElement : null;
    } else f = n.closest('form');
    if (!f) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    function onReset(e: Event) { if (t) clearTimeout(t); t = setTimeout(() => { if (!e.defaultPrevented) cb.current(); }, 0); }
    f.addEventListener('reset', onReset);
    return () => { f.removeEventListener('reset', onReset); if (t) clearTimeout(t); };
  }, deps);
}

/** True while the renderer can animate this component (false in the flat fallback and during a lost context). */
export function animating(live: boolean): boolean { return live && !!E.ok; }

export function metalCanvas(ref: { current: HTMLCanvasElement | null }) {
  return h('canvas', { ref: ref as React.Ref<HTMLCanvasElement>, className: 'ga-metal', 'aria-hidden': true });
}

/** One callback ref that sets every given ref: a component's own ref object and the ref its user forwarded. */
export function useForkRef<T>(...refs: Array<((el: T | null) => void) | { current: T | null } | null | undefined>): (el: T | null) => void {
  return R.useCallback((el: T | null) => {
    for (const r of refs) { if (typeof r === 'function') r(el); else if (r) (r as { current: T | null }).current = el; }
  }, refs);
}

/** True for a mouse or pen; false for touch, where hover effects would flash on every tap. */
export function hoverPointer(e: { pointerType?: string }): boolean { return e.pointerType !== 'touch'; }
