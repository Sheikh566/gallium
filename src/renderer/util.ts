import * as React from 'react';
import type { Ref } from 'react';

export function cx(...names: unknown[]): string {
  return names.filter(Boolean).join(' ');
}

export function localPoint(el: HTMLElement, e: { clientX: number; clientY: number }): [number, number] {
  const r = el.getBoundingClientRect(), sx = el.offsetWidth ? r.width / el.offsetWidth : 1, sy = el.offsetHeight ? r.height / el.offsetHeight : 1;
  return [(e.clientX - r.left) / (sx || 1), (e.clientY - r.top) / (sy || 1)];
}

export function omit<T extends object>(o: T, keys: string[]): Record<string, any> {
  const r: Record<string, any> = {};
  for (const k in o) if (keys.indexOf(k) < 0) r[k] = (o as any)[k];
  return r;
}

export function rnd(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

let seedCounter = 1;
export function nextSeed(): number {
  return seedCounter++;
}

export interface Option { value: string; label: any; disabled?: boolean; hint?: any }
export function normOpts<O extends Option>(o: Array<string | O> | undefined): O[] {
  return (o || []).map((x) => typeof x === 'string' ? ({ value: x, label: x } as O) : x);
}

export function smooth01(a: number, b: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/**
 * The ref an element was created with, without a warning on any React version. React 19 keeps it on props.ref and
 * makes element.ref a getter that logs; React 18 keeps it on element.ref and makes props.ref a getter that logs. So
 * only plain values are read, never a getter.
 */
export function getElementRef<T = any>(el: { props?: any } | null | undefined): Ref<T> | undefined {
  if (!el || typeof el !== 'object') return undefined;
  const props = el.props;
  const own = props && typeof props === 'object' ? Object.getOwnPropertyDescriptor(props, 'ref') : undefined;
  if (own && 'value' in own && own.value != null) return own.value;
  const desc = Object.getOwnPropertyDescriptor(el, 'ref');
  if (desc && 'value' in desc && desc.value != null) return desc.value;
  return undefined;
}

export function isDisabledEl(el: Element | null | undefined, propDisabled?: boolean): boolean {
  if (propDisabled) return true;
  if (!el || typeof el.closest !== 'function') return false;
  try { if (el.matches(':disabled')) return true; } catch (e) {}
  let fs: Element | null;
  try { fs = el.closest('fieldset[disabled]'); } catch (e) { return false; }
  while (fs) {
    let legend: Element | null = null;
    for (let c = fs.firstElementChild; c; c = c.nextElementSibling) if (c.tagName === 'LEGEND') { legend = c; break; }
    if (!(legend && legend.contains(el))) return true;
    fs = fs.parentElement ? fs.parentElement.closest('fieldset[disabled]') : null;
  }
  return false;
}

const useLayout = typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;

export function useInheritedDisabled(ref: { current: Element | null }): boolean {
  const [off, setOff] = React.useState(false);
  const check = () => { const v = isDisabledEl(ref.current); setOff((o) => o === v ? o : v); };
  useLayout(check);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof MutationObserver === 'undefined') return;
    const mo = new MutationObserver(check);
    for (let f = el.closest('fieldset'); f; f = f.parentElement && f.parentElement.closest('fieldset')) mo.observe(f, { attributes: true, attributeFilter: ['disabled'] });
    return () => { mo.disconnect(); };
  }, []);
  return off;
}

export function chain<E>(own: (e: E) => void, theirs?: ((e: E) => void) | null): (e: E) => void {
  return (e: E) => { own(e); if (theirs) theirs(e); };
}
