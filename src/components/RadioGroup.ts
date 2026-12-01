import type { ReactElement } from 'react';
import * as React from 'react';
import { h, useConst, useMetal, metalCanvas, useIsoLayoutEffect, useIdSafe } from '../renderer/hooks';
import { Spring, LEAD, TRAIL, ripplesAlive } from '../renderer/spring';
import { cx, nextSeed, normOpts } from '../renderer/util';
import type { RadioGroupProps, RadioOption } from '../types';

const R = React;

// One bead for the whole group. Its two ends are on lead and trail springs, so it stretches as it rolls from well to well.
/** Native radios in round wells, with one bead that rolls between them. */
export function RadioGroup(p: RadioGroupProps): ReactElement {
  const opts = normOpts<RadioOption>(p.options);
  const ctrl = p.value !== undefined;
  const st = R.useState(p.defaultValue);
  const val = ctrl ? p.value : st[0];
  const idx = opts.findIndex((o) => o.value === val);
  const autoName = useIdSafe('ga-rg');
  const name = p.name || autoName;
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), wells = R.useRef<Array<HTMLSpanElement | null>>([]);
  const M = useConst(() => {
    const M: any = {
      bleed: 14, idx: -2, r: 6.5, rip: [], seed: (nextSeed() * 6.7) % 61,
      lx: new Spring(0, LEAD[0], LEAD[1]), ly: new Spring(0, LEAD[0], LEAD[1]),
      tx: new Spring(0, TRAIL[0], TRAIL[1]), ty: new Spring(0, TRAIL[0], TRAIL[1]),
      grow: new Spring(0, 260, 0.4),
      floorEl: () => wells.current[0] || host.current,
      measure: (snap: boolean) => {
        const el = wells.current[M.idx], hostEl = host.current;
        if (!el || !hostEl) { M.grow.t = 0; M.wake && M.wake(); return; }
        const hr = hostEl.getBoundingClientRect(), wr = el.getBoundingClientRect();
        let sc = hostEl.offsetWidth ? hr.width / hostEl.offsetWidth : 1; sc = sc || 1;
        const x = (wr.left - hr.left + wr.width / 2) / sc, y = (wr.top - hr.top + wr.height / 2) / sc;
        M.r = wr.width / sc / 2 - 3.5;
        if (snap || M.grow.x < 0.05) { M.lx.snap(x); M.ly.snap(y); M.tx.snap(x); M.ty.snap(y); if (snap) M.grow.snap(1); }
        else { M.lx.t = M.tx.t = x; M.ly.t = M.ty.t = y; }
        M.grow.t = 1;
        M.wake && M.wake();
      },
      onResize: () => { M.measure(true); },
      step: (dt: number, now: number) => {
        const a = M.lx.step(dt), b = M.ly.step(dt), c = M.tx.step(dt), d = M.ty.step(dt), e = M.grow.step(dt), f = ripplesAlive(M.rip, now);
        return a || b || c || d || e || f;
      },
      scene: (w: number, hh: number, B: number) => {
        const g = Math.max(0, M.grow.x), base: any = { k: 4, ripples: M.rip, seed: M.seed, shadow: 0.6, small: true, center: [B + M.lx.x, B + M.ly.x], alpha: M.dim ? 0.45 : 1 };
        if (g < 0.02) { base.prims = []; return base; }
        const len = Math.hypot(M.lx.x - M.tx.x, M.ly.x - M.ty.x), r = M.r * Math.min(g, 1.15), thin = 1 / (1 + len / (2 * M.r) * 0.5);
        base.prims = [[1, B + M.tx.x, B + M.ty.x, B + M.lx.x, B + M.ly.x, r, thin, r, 0, 0, 0, 0]];
        return base;
      }
    };
    return M;
  });
  const dim = !!(opts[idx] && opts[idx].disabled);
  useIsoLayoutEffect(() => {
    M.dim = dim;
    if (M.idx !== idx) { const first = M.idx === -2; M.idx = idx; M.measure(first); }
  });
  const live = useMetal(host, cvs, M, [dim]);
  function choose(i: number) {
    const o = opts[i]; if (!o || o.disabled) return;
    if (!ctrl) st[1](o.value);
    p.onChange && p.onChange(o.value);
  }
  return h('div', {
    ref: host, role: 'radiogroup', 'aria-label': p['aria-label'],
    className: cx('ga-radios', p.direction === 'row' && 'ga-radios--row', !live && 'ga-flat', p.className)
  }, metalCanvas(cvs), opts.map((o, i) => {
    const sel = i === idx;
    return h('label', { key: String(o.value), className: cx('ga-radio', sel && 'is-selected', o.disabled && 'is-disabled') },
      h('span', { className: 'ga-radio__well', ref: (el: HTMLSpanElement | null): void => { wells.current[i] = el; } },
        h('input', {
          type: 'radio', name, value: String(o.value), checked: sel, disabled: o.disabled, className: 'ga-radio__input',
          onChange: () => { choose(i); }
        })),
      h('span', { className: 'ga-radio__label' }, o.label),
      o.hint ? h('span', { className: 'ga-radio__hint' }, o.hint) : null);
  }));
}
