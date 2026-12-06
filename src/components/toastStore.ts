// The module-level queue behind toast() and <Toaster>. Plain data and listeners: nothing here touches window, so it is
// safe to import (and even to call toast()) on the server; a Toaster shows whatever is queued once it mounts.
import type { ReactNode } from 'react';
import type { ToastOptions, ToastTone } from '../types';

export interface ToastRecord {
  id: string;
  message: ReactNode;
  tone: ToastTone;
  /** As given; undefined means the tone's default. */
  duration?: number;
  action?: ToastOptions['action'];
  onDismiss?: () => void;
  dismissible: boolean;
  /** False while draining out; the record is removed once the drain finishes. */
  open: boolean;
}

export type ToastUpdate = ToastOptions & { message?: ReactNode };

let list: ToastRecord[] = [];
let counter = 0;
const listeners = new Set<() => void>();

function emit(): void { listeners.forEach((fn) => fn()); }
function set(next: ToastRecord[]): void { list = next; emit(); }

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
export function getToasts(): ToastRecord[] { return list; }
const EMPTY: ToastRecord[] = [];
export function getServerToasts(): ToastRecord[] { return EMPTY; }

/** The countdown a toast gets when its options don't set one. */
export function durationFor(r: Pick<ToastRecord, 'tone' | 'duration'>): number {
  if (r.duration !== undefined) return r.duration;
  return r.tone === 'loading' ? Infinity : r.tone === 'error' ? 8000 : 5000;
}

function patch(r: ToastRecord, o: ToastUpdate): ToastRecord {
  const n: ToastRecord = Object.assign({}, r);
  if ('message' in o) n.message = o.message;
  if (o.tone !== undefined) n.tone = o.tone;
  if ('duration' in o) n.duration = o.duration;
  if ('action' in o) n.action = o.action;
  if ('onDismiss' in o) n.onDismiss = o.onDismiss;
  if (o.dismissible !== undefined) n.dismissible = o.dismissible;
  return n;
}

function add(message: ReactNode, o: ToastOptions = {}): string {
  const id = o.id != null ? String(o.id) : 'ga-toast-' + (++counter);
  // On the server the queue would be shared by every request and never drained: toasts are a browser-only thing.
  if (typeof document === 'undefined') return id;
  const old = list.find((r) => r.id === id);
  if (old) {
    // Same id: replace it in place (and bring it back if it was draining).
    set(list.map((r) => r.id === id ? Object.assign(patch(r, Object.assign({}, o, { message })), { open: true }) : r));
    return id;
  }
  const r: ToastRecord = {
    id, message, tone: o.tone || 'neutral', duration: o.duration, action: o.action, onDismiss: o.onDismiss,
    dismissible: o.dismissible !== false, open: true
  };
  set(list.concat(r));
  return id;
}

// How many toasts the mounted Toaster shows (0 while none is mounted). Shown toasts drain before they are removed;
// queued ones, and every toast while no Toaster is mounted, are removed at once.
let maxShown = 0;
/** Called by the Toaster on mount (its max) and unmount (0). */
export function setMaxShown(n: number): void {
  maxShown = n;
  if (n === 0 && list.some((r) => !r.open)) set(list.filter((r) => r.open));
}

export function dismiss(id?: string): void {
  const vis = Math.min(list.length, maxShown);
  const fire: Array<() => void> = [];
  const next: ToastRecord[] = [];
  list.forEach((r, i) => {
    if (id !== undefined && r.id !== id) { next.push(r); return; }
    if (!r.open) { next.push(r); return; }
    if (r.onDismiss) fire.push(r.onDismiss);
    if (i < vis) next.push(Object.assign({}, r, { open: false })); // drains, then remove() takes it out
  });
  if (fire.length || next.length !== list.length || next.some((r, i) => r !== list[i])) set(next);
  fire.forEach((fn) => fn());
}

/** Takes a drained toast out of the store (the Toaster calls it from onClosed). */
export function remove(id: string): void {
  if (list.some((r) => r.id === id)) set(list.filter((r) => r.id !== id));
}

export function update(id: string, o: ToastUpdate): void {
  if (!list.some((r) => r.id === id)) return;
  set(list.map((r) => r.id === id ? patch(r, o) : r));
}

/** Clears every toast at once, without callbacks. For tests. */
export function reset(): void { set([]); }

type Shout = (message: ReactNode, opts?: Omit<ToastOptions, 'tone'>) => string;
type Msg<T> = ReactNode | ((value: T) => ReactNode);

export interface ToastFn {
  (message: ReactNode, opts?: ToastOptions): string;
  success: Shout;
  error: Shout;
  warning: Shout;
  loading: Shout;
  /** Changes a toast in place: message, tone, duration, action. */
  update: (id: string, opts: ToastUpdate) => void;
  /** Drains one toast, or every toast when id is left out. */
  dismiss: (id?: string) => void;
  /** Shows loading, then morphs the same toast into success or error. Returns the promise. */
  promise: <T>(promise: Promise<T>, msgs: { loading: ReactNode; success: Msg<T>; error: Msg<any> }, opts?: Omit<ToastOptions, 'tone'>) => Promise<T>;
}

const tone = (t: ToastTone): Shout => (m, o) => add(m, Object.assign({}, o, { tone: t }));

/** Shows a toast in the app's <Toaster> and returns its id. */
export const toast: ToastFn = Object.assign((message: ReactNode, opts?: ToastOptions) => add(message, opts), {
  success: tone('success'),
  error: tone('error'),
  warning: tone('warning'),
  loading: tone('loading'),
  update,
  dismiss,
  promise<T>(promise: Promise<T>, msgs: { loading: ReactNode; success: Msg<T>; error: Msg<any> }, opts: Omit<ToastOptions, 'tone'> = {}): Promise<T> {
    const id = add(msgs.loading, Object.assign({}, opts, { tone: 'loading' as ToastTone, duration: undefined }));
    const say = <V>(m: Msg<V>, v: V) => typeof m === 'function' ? (m as (v: V) => ReactNode)(v) : m;
    promise.then(
      (v) => update(id, { message: say(msgs.success, v), tone: 'success', duration: opts.duration }),
      (e) => update(id, { message: say(msgs.error, e), tone: 'error', duration: opts.duration })
    );
    return promise;
  }
});
