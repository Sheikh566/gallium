import type { ReactElement } from 'react';
import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useIsoLayoutEffect, useIdSafe } from '../renderer/hooks';
import { Spring, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, localPoint, nextSeed } from '../renderer/util';
import type { SliderProps } from '../types';

const R = React;

/** A bead trailing a thread of gallium, over a native range input. */
export function Slider(p: SliderProps): ReactElement {
  const min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max, step = p.step == null ? 1 : p.step;
  const ctrl = p.value !== undefined;
  const st = R.useState(p.defaultValue == null ? min : p.defaultValue);
  const v = ctrl ? p.value! : st[0];
  const frac = max > min ? Math.max(0, Math.min(1, (v - min) / (max - min))) : 0;
  const id = useIdSafe('ga-sl');
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const M = useConst(() => {
    const M: any = {
      bleed: 18, rip: [], seed: (nextSeed() * 3.9) % 83, r: 11, frac, first: true,
      lead: new Spring(0, 560, 0.55), trail: new Spring(0, 170, 0.44),
      target: (w: number) => M.r + (w - 2 * M.r) * M.frac,
      aim: () => {
        const el = host.current; if (!el) return;
        const x = M.target(el.offsetWidth);
        if (M.first) { M.lead.snap(x); M.trail.snap(x); M.first = false; } else { M.lead.t = x; M.trail.t = x; }
        M.wake && M.wake();
      },
      onResize: () => { M.first = true; M.aim(); },
      step: (dt: number, now: number) => { const a = M.lead.step(dt), b = M.trail.step(dt), c = ripplesAlive(M.rip, now); return a || b || c; },
      scene: (w: number, hh: number, B: number) => {
        const y = B + hh / 2, a = Math.min(M.lead.x, M.trail.x), b = Math.max(M.lead.x, M.trail.x);
        const thin = 1 / (1 + (b - a) / 22 * 0.5);
        const prims = [[1, B + a, y, B + b, y, M.r, 1.0 * thin, M.r, 0, 0, 0, 0]];
        if (a > M.r + 1) prims.push([1, B + M.r * 0.6, y, B + a, y, 3.2, 0.95, 3.2, 0, 0, 0, 0]);
        return { prims, k: 7, ripples: M.rip, wobble: 0.15, seed: M.seed, center: [B + (a + b) / 2, y], shadow: 0.9, alpha: pr.current.disabled ? 0.45 : 1 };
      }
    };
    return M;
  });
  useIsoLayoutEffect(() => { if (M.first || M.frac !== frac) { M.frac = frac; M.aim(); } }, [frac]);
  const live = useMetal(host, cvs, M, [p.disabled]);
  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const nv = parseFloat(e.target.value);
    if (!ctrl) st[1](nv);
    p.onChange && p.onChange(nv);
  }
  const shown = p.format ? p.format(v) : String(v);
  return h('div', { className: cx('ga-slider', p.className) },
    p.label ? h('div', { className: 'ga-slider__head' },
      h('label', { htmlFor: id, className: 'ga-slider__label' }, p.label),
      h('output', { htmlFor: id, className: 'ga-slider__value' }, shown)) : null,
    h('div', { ref: host, className: cx('ga-slider__rail', !live && 'ga-flat'), style: { '--ga-p': frac } as React.CSSProperties },
      h('div', { className: 'ga-slider__groove' }),
      metalCanvas(cvs),
      h('input', {
        id, type: 'range', min, max, step, value: v, disabled: p.disabled,
        'aria-label': p.label ? undefined : p['aria-label'], 'aria-valuetext': p.format ? shown : undefined,
        className: 'ga-slider__input', onChange,
        onPointerDown: (e: React.PointerEvent) => {
          const el = host.current!, l = localPoint(el, e);
          addRipple(M.rip, M.bleed + Math.max(M.r, Math.min(el.offsetWidth - M.r, l[0])), M.bleed + el.offsetHeight / 2, 1.3); M.wake && M.wake();
        }
      }),
      h('span', { className: 'ga-slider__ring', 'aria-hidden': true })
    )
  );
}
