/** Joins the truthy class names. */
export function cx(...names: unknown[]): string {
  return names.filter(Boolean).join(' ');
}

/** A pointer position in the element's own CSS pixels, correct under ancestor transforms such as scale(). */
export function localPoint(el: HTMLElement, e: { clientX: number; clientY: number }): [number, number] {
  const r = el.getBoundingClientRect(), sx = el.offsetWidth ? r.width / el.offsetWidth : 1, sy = el.offsetHeight ? r.height / el.offsetHeight : 1;
  return [(e.clientX - r.left) / (sx || 1), (e.clientY - r.top) / (sy || 1)];
}

export function omit<T extends object>(o: T, keys: string[]): Record<string, any> {
  const r: Record<string, any> = {};
  for (const k in o) if (keys.indexOf(k) < 0) r[k] = (o as any)[k];
  return r;
}

/** A seeded Park–Miller generator returning numbers in [0, 1). */
export function rnd(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

let seedCounter = 1;
/** A page-wide counter (1, 2, 3, ...) so each surface's noise differs from its neighbours'. */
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

/** Runs the component's own handler, then the user's, so both see the event. */
export function chain<E>(own: (e: E) => void, theirs?: ((e: E) => void) | null): (e: E) => void {
  return (e: E) => { own(e); if (theirs) theirs(e); };
}
