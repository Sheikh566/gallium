import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useIsoLayoutEffect, useForkRef } from '../renderer/hooks';
import { Spring, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, nextSeed, omit } from '../renderer/util';
import { useGallium } from '../provider';
import type { StepperProps } from '../types';

const R = React;

/** el's offset inside host, summed over the positioned ancestors in between. */
function offsetIn(el: HTMLElement, host: HTMLElement): [number, number] {
  let x = 0, y = 0, n: HTMLElement | null = el;
  while (n && n !== host) {
    x += n.offsetLeft; y += n.offsetTop;
    const next = n.offsetParent as HTMLElement | null;
    if (next && next !== host && !host.contains(next)) break;
    n = next;
  }
  return [x, y];
}

// The liquid is one surface with two primitives, whatever the number of steps: a thread that pours along the
// connectors from the first marker to the current one, and a bead on the current marker riding the thread's end.
// Completed markers are matte discs resting on the thread; connectors past the current step are empty matte grooves.
/** Progress through a known sequence of steps. With onStepClick, completed steps become buttons. */
export const Stepper = R.forwardRef<HTMLDivElement, StepperProps>(function Stepper(p, ref) {
  const g = useGallium();
  const steps = p.steps || [];
  const n = steps.length;
  const current = Math.max(0, Math.min(n, Math.floor(p.current || 0)));
  const vertical = p.orientation === 'vertical';
  const done = current >= n; // every step complete: the thread reaches the last marker and no bead sits on it
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), marks = R.useRef<Array<HTMLElement | null>>([]), pr = useLatest(p);
  const M = useConst(() => {
    const M: any = {
      bleed: 20, rip: [], seed: (nextSeed() * 4.7) % 61, cur: -1, has: false, sx: 0, sy: 0, r: 16, bead: true,
      ex: new Spring(0, 110, 0.78), ey: new Spring(0, 110, 0.78), grow: new Spring(0, 300, 0.45),
      measure: (snap: boolean) => {
        const hs = host.current, a = marks.current[0], idx = Math.min(M.cur, marks.current.length - 1), b = idx >= 0 ? marks.current[idx] : null;
        if (!hs || !a || !b) { M.has = false; M.wake && M.wake(); return; }
        const pa = offsetIn(a, hs), pb = offsetIn(b, hs);
        M.r = b.offsetHeight / 2;
        M.sx = pa[0] + a.offsetWidth / 2; M.sy = pa[1] + a.offsetHeight / 2;
        const tx = pb[0] + b.offsetWidth / 2, ty = pb[1] + b.offsetHeight / 2;
        if (snap || !M.has) { M.ex.snap(tx); M.ey.snap(ty); } else { M.ex.t = tx; M.ey.t = ty; }
        M.grow.t = M.bead ? 1 : 0;
        if (snap || !M.has) M.grow.snap(M.grow.t);
        M.has = true;
        M.wake && M.wake();
      },
      onResize: () => { M.measure(true); },
      step: (dt: number, now: number) => {
        const a = M.ex.step(dt), b = M.ey.step(dt), c = M.grow.step(dt), d = ripplesAlive(M.rip, now);
        return a || b || c || d;
      },
      scene: (w: number, hh: number, B: number) => {
        if (!M.has || !M.r) return { prims: [] };
        const ex = B + M.ex.x, ey = B + M.ey.x, sx = B + M.sx, sy = B + M.sy, tr = Math.max(2.5, M.r * 0.2);
        const prims: number[][] = [[1, sx, sy, ex, ey, tr, 0.8, tr, 0, 0, 0, 0]];
        const gr = Math.max(0, M.grow.x);
        if (gr > 0.02) { const r = M.r * Math.min(1.08, gr); prims.push([1, ex, ey, ex, ey, r, 0.95, Math.min(10, r * 0.42), 0, 0.15, 0, 0]); }
        return {
          prims, k: 7, ripples: M.rip, wobble: 0.4, seed: M.seed, center: [ex, ey], shadow: 0.75,
          alpha: 1, alloy: pr.current.alloy || M.alloy
        };
      }
    };
    return M;
  });
  M.alloy = g.alloy;
  useIsoLayoutEffect(() => {
    const first = M.cur < 0;
    const target = done ? n - 1 : current, bead = !done;
    const moved = M.cur !== target || M.bead !== bead;
    if (moved || first) {
      M.cur = target; M.bead = bead; M.measure(first);
      if (!first && M.has && bead) addRipple(M.rip, M.bleed + M.ex.t, M.bleed + M.ey.t, 1.1);
    }
  });
  // A change of orientation moves every marker.
  useIsoLayoutEffect(() => { if (M.cur >= 0) M.measure(true); }, [vertical, n]);
  const live = useMetal(host, cvs, M, [p.alloy || g.alloy]);
  const completedLabel = p.completedLabel || g.strings.completed;
  const check = h('svg', { className: 'ga-stepper__check', width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true, focusable: 'false' },
    h('path', { d: 'M3.5 8.5 6.5 11.5 12.5 4.5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' }));
  const fork = useForkRef(host, ref);
  marks.current.length = n;
  const rest = omit(p, ['steps', 'current', 'orientation', 'onStepClick', 'alloy', 'completedLabel', 'className', 'aria-label', 'aria-labelledby']);
  return h('div', Object.assign(rest, {
    ref: fork, 'data-orientation': vertical ? 'vertical' : 'horizontal',
    className: cx('ga-stepper', vertical ? 'ga-stepper--vertical' : 'ga-stepper--horizontal', !live && 'ga-flat', p.className)
  }), metalCanvas(cvs),
    h('ol', { className: 'ga-stepper__list', 'aria-label': p['aria-label'], 'aria-labelledby': p['aria-labelledby'] }, steps.map((s, i) => {
      const state = i < current ? 'complete' : i === current ? 'current' : 'upcoming';
      const marker = h('span', {
        ref: (el: HTMLElement | null): void => { marks.current[i] = el; }, className: 'ga-stepper__marker', 'aria-hidden': true
      }, state === 'complete' ? check : String(i + 1));
      const text = h('span', { className: 'ga-stepper__text' },
        h('span', { className: 'ga-stepper__label' }, s.label),
        state === 'complete' ? h('span', { className: 'ga-stepper__sr' }, ', ' + completedLabel) : null,
        s.description ? h('span', { className: 'ga-stepper__desc' }, s.description) : null);
      const body = state === 'complete' && p.onStepClick
        ? h('button', { type: 'button', className: 'ga-stepper__hit', onClick: () => { p.onStepClick!(i); } }, marker, text)
        : h('span', { className: 'ga-stepper__hit' }, marker, text);
      return h('li', {
        key: i, className: cx('ga-stepper__step', 'is-' + state), 'data-state': state,
        'aria-current': state === 'current' ? 'step' : undefined
      }, body);
    })));
});
