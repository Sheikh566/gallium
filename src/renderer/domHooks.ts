import * as React from 'react';

const R = React;
export const h = React.createElement;

export const useIsoLayoutEffect = typeof window !== 'undefined' ? R.useLayoutEffect : R.useEffect;

export function useLatest<T>(v: T): { current: T } { const r = R.useRef(v); r.current = v; return r; }


export function useFormReset(el: { current: Element | null }, fn: () => void, deps: unknown[], formId?: string): void {
  const cb = useLatest(fn);
  R.useEffect(() => {
    const n = el.current as (Element & { form?: HTMLFormElement | null }) | null; if (!n) return;
    let f: HTMLFormElement | null;
    if (n.form !== undefined) f = n.form;
    else if (formId) {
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

export function useForkRef<T>(...refs: Array<((el: T | null) => void) | { current: T | null } | null | undefined>): (el: T | null) => void {
  return R.useCallback((el: T | null) => {
    for (const r of refs) { if (typeof r === 'function') r(el); else if (r) (r as { current: T | null }).current = el; }
  }, refs);
}

export function hoverPointer(e: { pointerType?: string }): boolean { return e.pointerType !== 'touch'; }
