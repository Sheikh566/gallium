import { useGallium } from '../provider';
import type { ReactElement } from 'react';
import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useIsoLayoutEffect, useIdSafe, useForkRef, useFormReset } from '../renderer/hooks';
import { Spring, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, localPoint, nextSeed, omit } from '../renderer/util';
import type { SliderMark, SliderProps, SliderRangeProps, SliderSingleProps } from '../types';

const R = React;
type Val = number | [number, number];

const OWN = ['value', 'defaultValue', 'onChange', 'onChangeEnd', 'min', 'max', 'step', 'label', 'format', 'disabled', 'marks', 'snapToMarks',
  'thumbLabels', 'name', 'form', 'required', 'invalid', 'className', 'id', 'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-invalid'];

function same(a: Val, b: Val): boolean {
  return Array.isArray(a) && Array.isArray(b) ? a[0] === b[0] && a[1] === b[1] : a === b;
}

function bead() {
  return { lead: new Spring(0, 560, 0.55), trail: new Spring(0, 170, 0.44) };
}

// One bead trailing a thread back to the start, or (a range) two beads joined by a thread. A native range input (two
// for a range, overlapping) sits on top, so keyboard, screen-reader and touch behaviour are the platform's own.
function SliderImpl(p: SliderProps, ref: React.ForwardedRef<HTMLInputElement>): ReactElement {
  const g = useGallium();
  const min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max, step = p.step == null ? 1 : p.step;
  const range = Array.isArray(p.value !== undefined ? p.value : p.defaultValue);
  const ctrl = p.value !== undefined;
  const st = R.useState<Val>(() => p.defaultValue != null ? p.defaultValue : min);
  const cur: Val = ctrl ? p.value! : st[0];
  const vals: number[] = range ? (Array.isArray(cur) ? [cur[0], cur[1]] : [cur, cur]) : [Array.isArray(cur) ? cur[0] : cur];
  const fracOf = (v: number) => max > min ? Math.max(0, Math.min(1, (v - min) / (max - min))) : 0;
  const fracs = vals.map(fracOf);
  const auto = useIdSafe('ga-sl');
  const id = p.id || auto, ids = range ? [id, id + '-2'] : [id], labelId = id + '-label';
  const marks: SliderMark[] = (p.marks || []).map((m) => typeof m === 'number' ? { value: m } : m).filter((m) => m.value >= min && m.value <= max);
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const inputs = R.useRef<Array<HTMLInputElement | null>>([]);
  const dflt = useLatest<Val>(p.defaultValue != null ? p.defaultValue : min), bump = R.useState(0)[1];
  // The first native range input: its .form is the browser's own answer, form attribute and all.
  const first = R.useMemo(() => ({ get current() { return inputs.current[0]; } }), []);
  useFormReset(first, () => { if (!ctrl) st[1](dflt.current); bump((n) => n + 1); }, [p.form, p.name]);
  const M = useConst(() => {
    const M: any = {
      bleed: 18, rip: [], seed: (nextSeed() * 3.9) % 83, r: 11, fracs, n: fracs.length, first: true,
      beads: [bead(), bead()],
      target: (w: number, f: number) => M.r + (w - 2 * M.r) * f,
      aim: () => {
        const el = host.current; if (!el) return;
        for (let i = 0; i < M.n; i++) {
          const x = M.target(el.offsetWidth, M.fracs[i]), b = M.beads[i];
          if (M.first) { b.lead.snap(x); b.trail.snap(x); } else { b.lead.t = x; b.trail.t = x; }
        }
        M.first = false;
        M.wake && M.wake();
      },
      onResize: () => { M.first = true; M.aim(); },
      step: (dt: number, now: number) => {
        let moving = ripplesAlive(M.rip, now);
        for (let i = 0; i < M.n; i++) { const b = M.beads[i], a = b.lead.step(dt), c = b.trail.step(dt); moving = moving || a || c; }
        return moving;
      },
      scene: (w: number, hh: number, B: number) => {
        const y = B + hh / 2, prims: number[][] = [], ends: number[][] = [];
        for (let i = 0; i < M.n; i++) {
          const b = M.beads[i], a = Math.min(b.lead.x, b.trail.x), c = Math.max(b.lead.x, b.trail.x);
          const thin = 1 / (1 + (c - a) / 22 * 0.5);
          prims.push([1, B + a, y, B + c, y, M.r, 1.0 * thin, M.r, 0, 0, 0, 0]);
          ends.push([a, c]);
        }
        if (M.n === 1) {
          const a = ends[0][0];
          if (a > M.r + 1) prims.push([1, B + M.r * 0.6, y, B + a, y, 3.2, 0.95, 3.2, 0, 0, 0, 0]);
        } else {
          // The thread between the two beads.
          const a = Math.min(ends[0][1], ends[1][0]), c = Math.max(ends[0][1], ends[1][0]);
          if (c - a > 1) prims.push([1, B + a, y, B + c, y, 3.2, 0.95, 3.2, 0, 0, 0, 0]);
        }
        const lo = ends[0][0], hi = ends[M.n - 1][1];
        return { prims, k: 7, ripples: M.rip, wobble: 0.15, seed: M.seed, center: [B + (lo + hi) / 2, y], shadow: 0.9, alpha: pr.current.disabled ? 0.45 : 1 };
      }
    };
    return M;
  });
  const fkey = fracs.join(',');
  useIsoLayoutEffect(() => {
    if (M.n !== fracs.length) { M.n = fracs.length; M.first = true; }
    if (M.first || M.fracs.join(',') !== fkey) { M.fracs = fracs; M.aim(); }
  }, [fkey]);
  const live = useMetal(host, cvs, M, [p.disabled]);

  // Commit tracking for onChangeEnd: the last value emitted, and the last one reported as committed.
  const latest = R.useRef<Val>(cur), committed = R.useRef<Val>(cur), kbd = R.useRef(false), timer = R.useRef<any>(0);
  latest.current = cur;
  // A value set from outside (a reset button, say) rather than by this input is the new baseline: a later drag back to
  // the old committed value still reports, and a press that changes nothing does not.
  const emitted = R.useRef<Val>(cur);
  // (While a change is still waiting to be committed, a value the parent normalized, by clamping say, is not "outside".)
  if (!same(cur, emitted.current)) { if (same(emitted.current, committed.current)) committed.current = cur; emitted.current = cur; }
  function commit() {
    const v = latest.current, q = pr.current;
    if (same(v, committed.current)) return;
    committed.current = v;
    q.onChangeEnd && (q.onChangeEnd as (v: Val) => void)(v);
  }
  // The input's native change event fires when a change is committed (release, key, assistive tech). React's onChange
  // follows input events instead, so listen for it directly, and report after React has handled the same event.
  R.useEffect(() => {
    const els = inputs.current.slice(0, range ? 2 : 1);
    const on = () => { clearTimeout(timer.current); timer.current = setTimeout(commit, 0); };
    els.forEach((el) => el && el.addEventListener('change', on));
    return () => { els.forEach((el) => el && el.removeEventListener('change', on)); };
  }, [range]);
  R.useEffect(() => () => { clearTimeout(timer.current); }, []);

  // Snapping: a drag lands on the nearest mark; a key steps to the next mark in its direction, so it never sticks.
  function snap(nv: number, from: number): number {
    if (!p.snapToMarks || !marks.length) return nv;
    let pool = marks.map((m) => m.value);
    if (kbd.current && nv !== from) pool = pool.filter((v) => nv > from ? v > from : v < from);
    if (!pool.length) return from;
    return pool.reduce((best, v) => Math.abs(v - nv) < Math.abs(best - nv) ? v : best, pool[0]);
  }
  function onChange(i: number, e: React.ChangeEvent<HTMLInputElement>) {
    const nv = snap(parseFloat(e.target.value), vals[i]);
    let next: Val;
    if (!range) next = nv;
    else next = i === 0 ? [Math.min(nv, vals[1]), vals[1]] : [vals[0], Math.max(nv, vals[0])];
    // Thumbs cannot cross: a clamped move that changes nothing is dropped (React puts the input back).
    if (same(next, cur)) return;
    latest.current = next; emitted.current = next;
    if (!ctrl) st[1](next);
    p.onChange && (p.onChange as (v: Val) => void)(next);
  }
  function ripple(e: React.PointerEvent) {
    const el = host.current!, l = localPoint(el, e);
    addRipple(M.rip, M.bleed + Math.max(M.r, Math.min(el.offsetWidth - M.r, l[0])), M.bleed + el.offsetHeight / 2, 1.3); M.wake && M.wake();
  }
  const valueText = (v: number) => {
    if (p.format) return p.format(v);
    const m = marks.find((k) => k.value === v && typeof k.label === 'string');
    return m ? (m.label as string) : undefined;
  };
  const fmt = (v: number) => p.format ? p.format(v) : String(v);
  const shown = range ? fmt(vals[0]) + ' – ' + fmt(vals[1]) : fmt(vals[0]);
  const thumbs = (p as SliderRangeProps).thumbLabels || [g.strings.minimum, g.strings.maximum];
  const ai = p['aria-invalid'], bad = !!p.invalid || ai === true || ai === 'true';
  const setFirst = R.useCallback((el: HTMLInputElement | null) => { inputs.current[0] = el; }, []);
  const fork = useForkRef<HTMLInputElement>(setFirst, ref);
  // With both thumbs together, the one that can still move goes on top.
  const loOnTop = range && fracs[0] > 0.5;

  const input = (i: number) => h('input', {
    key: i, ref: i === 0 ? fork : (el: HTMLInputElement | null): void => { inputs.current[1] = el; },
    id: ids[i], type: 'range', min, max, step, value: vals[i], disabled: p.disabled, name: p.name, form: p.form,
    required: p.required, 'aria-invalid': bad || undefined,
    'aria-label': range ? thumbs[i] : p.label ? undefined : p['aria-label'],
    'aria-labelledby': range ? undefined : p['aria-labelledby'],
    'aria-describedby': p['aria-describedby'],
    'aria-valuetext': valueText(vals[i]),
    className: 'ga-slider__input', style: range ? { zIndex: (i === 0) === loOnTop ? 3 : 2 } : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(i, e),
    onPointerDown: (e: React.PointerEvent) => { kbd.current = false; ripple(e); },
    onPointerUp: commit,
    onKeyDown: () => { kbd.current = true; },
    onKeyUp: commit
  });
  const ring = (i: number) => h('span', { key: 'r' + i, className: 'ga-slider__ring', 'aria-hidden': true, style: range ? { '--ga-p': fracs[i] } as React.CSSProperties : undefined });

  const rest = omit(p, OWN);
  const groupLabel: Record<string, unknown> = range ? (p.label ? { 'aria-labelledby': cx(labelId, p['aria-labelledby']) } : { 'aria-label': p['aria-label'], 'aria-labelledby': p['aria-labelledby'] }) : {};
  return h('div', Object.assign(rest, range ? { role: 'group' } : {} as Record<string, unknown>, groupLabel, {
    className: cx('ga-slider', range && 'ga-slider--range', marks.some((m) => m.label != null) && 'ga-slider--scaled', bad && 'is-invalid', p.className),
    'data-disabled': p.disabled ? '' : undefined
  }),
    p.label ? h('div', { className: 'ga-slider__head' },
      range ? h('span', { id: labelId, className: 'ga-slider__label' }, p.label) : h('label', { htmlFor: id, className: 'ga-slider__label' }, p.label),
      h('output', { htmlFor: ids.join(' '), className: 'ga-slider__value' }, shown)) : null,
    h('div', { ref: host, className: cx('ga-slider__rail', !live && 'ga-flat'), style: { '--ga-p': fracs[fracs.length - 1] } as React.CSSProperties },
      h('div', { className: 'ga-slider__groove' }),
      marks.length ? h('div', { className: 'ga-slider__marks', 'aria-hidden': true },
        marks.map((m) => h('span', { key: m.value, className: 'ga-slider__tick', style: { '--ga-m': fracOf(m.value) } as React.CSSProperties }))) : null,
      metalCanvas(cvs),
      range ? [input(0), ring(0), input(1), ring(1)] : [input(0), ring(0)]
    ),
    marks.some((m) => m.label != null) ? h('div', { className: 'ga-slider__scale', 'aria-hidden': true },
      marks.map((m) => m.label == null ? null : h('span', { key: m.value, className: 'ga-slider__mark-label', style: { '--ga-m': fracOf(m.value) } as React.CSSProperties }, m.label))) : null
  );
}

type SliderComponent = {
  (p: SliderSingleProps & React.RefAttributes<HTMLInputElement>): ReactElement | null;
  (p: SliderRangeProps & React.RefAttributes<HTMLInputElement>): ReactElement | null;
  displayName?: string;
};

/**
 * A bead trailing a thread of gallium, over a native range input; with a [low, high] value, two beads joined by a
 * thread, over two inputs. ref reaches the (first) input.
 */
export const Slider = R.forwardRef<HTMLInputElement, SliderProps>(SliderImpl) as unknown as SliderComponent;
