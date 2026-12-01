import type { ReactElement } from 'react';
import * as React from 'react';
import { h, useConst, useMetal, metalCanvas, useIsoLayoutEffect } from '../renderer/hooks';
import { Spring, LEAD, TRAIL, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, localPoint, nextSeed, normOpts } from '../renderer/util';
import type { SegmentedOption, SegmentedProps } from '../types';

const R = React;

/** A radio group drawn as one bead that flows between options. Arrow keys, Home and End skip disabled options. */
export function Segmented(p: SegmentedProps): ReactElement {
  const opts = normOpts<SegmentedOption>(p.options);
  const ctrl = p.value !== undefined;
  const st = R.useState(p.defaultValue !== undefined ? p.defaultValue : (opts[0] && opts[0].value));
  const val = ctrl ? p.value : st[0];
  const idx = Math.max(0, opts.findIndex((o) => o.value === val));
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), btns = R.useRef<Array<HTMLButtonElement | null>>([]);
  const M = useConst(() => {
    const M: any = {
      bleed: 18, rip: [], seed: (nextSeed() * 5.3) % 89, idx: -1, cy: 22, r: 18, rest: 1,
      L: new Spring(0, LEAD[0], LEAD[1]), Rr: new Spring(0, TRAIL[0], TRAIL[1]),
      measure: (snap: boolean) => {
        const b = btns.current[M.idx]; if (!b) return;
        M.r = b.offsetHeight / 2; M.cy = b.offsetTop + M.r;
        const l = b.offsetLeft + M.r, r = b.offsetLeft + b.offsetWidth - M.r;
        M.rest = Math.max(1, r - l);
        if (snap) { M.L.snap(l); M.Rr.snap(r); }
        else {
          if (l > M.L.x) { M.Rr.set(LEAD[0], LEAD[1]); M.L.set(TRAIL[0], TRAIL[1]); } else { M.L.set(LEAD[0], LEAD[1]); M.Rr.set(TRAIL[0], TRAIL[1]); }
          M.L.t = l; M.Rr.t = r;
        }
        M.wake && M.wake();
      },
      onResize: () => { M.measure(true); },
      step: (dt: number, now: number) => { const a = M.L.step(dt), b = M.Rr.step(dt), c = ripplesAlive(M.rip, now); return a || b || c; },
      scene: (w: number, hh: number, B: number) => {
        const l = M.L.x, r = Math.max(M.Rr.x, l), len = r - l + 2 * M.r, rest = M.rest + 2 * M.r;
        const thin = Math.sqrt(Math.min(1, rest / Math.max(len, 1)));
        return {
          prims: [[1, B + l, B + M.cy, B + r, B + M.cy, M.r, 0.9 * Math.max(0.55, thin), 12, 0, 0.1, 0, 0]],
          k: 6, ripples: M.rip, wobble: 0.5, seed: M.seed, sag: 0.0002, center: [B + (l + r) / 2, B + M.cy], shadow: 0.8
        };
      }
    };
    return M;
  });
  useIsoLayoutEffect(() => {
    const first = M.idx < 0;
    if (M.idx !== idx || first) { M.idx = idx; M.measure(first); }
  });
  const live = useMetal(host, cvs, M);
  function choose(i: number, focus: boolean) {
    const o = opts[i]; if (!o || o.disabled) return;
    if (!ctrl) st[1](o.value);
    p.onChange && p.onChange(o.value);
    if (focus && btns.current[i]) btns.current[i]!.focus();
  }
  // The next enabled option from `from` in direction d, wrapping; -1 when none is enabled.
  function next(from: number, d: number) {
    const n = opts.length;
    for (let k = 1; k <= n; k++) { const i = ((from + d * k) % n + n) % n; if (!opts[i].disabled) return i; }
    return -1;
  }
  function onKey(e: React.KeyboardEvent) {
    const d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
    let to = -1;
    if (e.key === 'Home') to = next(-1, 1);
    else if (e.key === 'End') to = next(opts.length, -1);
    else if (d) to = next(idx, d);
    else return;
    e.preventDefault();
    if (to >= 0) choose(to, true);
  }
  return h('div', {
    ref: host, role: 'radiogroup', 'aria-label': p['aria-label'], onKeyDown: onKey,
    className: cx('ga-seg', !live && 'ga-flat', p.size === 'sm' && 'ga-seg--sm', p.className)
  }, metalCanvas(cvs), opts.map((o, i) => {
    const sel = i === idx;
    return h('button', {
      key: String(o.value), type: 'button', role: 'radio', 'aria-checked': sel, tabIndex: sel ? 0 : -1, disabled: o.disabled,
      ref: (el: HTMLButtonElement | null): void => { btns.current[i] = el; },
      className: cx('ga-seg__opt', sel && 'is-selected'),
      onPointerDown: (e: React.PointerEvent) => { const l = localPoint(host.current!, e); addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, sel ? 1.6 : 0.9); M.wake && M.wake(); },
      onClick: () => { choose(i, false); }
    }, o.label);
  }));
}
