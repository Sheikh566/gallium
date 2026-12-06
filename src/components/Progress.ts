import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useIdSafe } from '../renderer/hooks';
import { Spring } from '../renderer/spring';
import { RM } from '../renderer/motion';
import { cx, nextSeed, smooth01, omit } from '../renderer/util';
import { useGallium } from '../provider';
import type { ProgressProps } from '../types';

const R = React;

// A thread of gallium pours along a groove with a fatter leading meniscus. Without a value, three drops travel,
// merging and splitting as they pass each other.
/** A progress bar; leave out value for indeterminate. */
export const Progress = R.forwardRef<HTMLDivElement, ProgressProps>(function Progress(p, ref) {
  const g = useGallium();
  const max = p.max == null ? 100 : p.max;
  const indet = p.value == null;
  const frac = indet ? 0 : Math.max(0, Math.min(1, p.value! / max));
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), groove = R.useRef<HTMLDivElement>(null), pr = useLatest(p);
  const M = useConst(() => {
    const M: any = {
      bleed: 14, frac, indet, seed: (nextSeed() * 8.3) % 59,
      fill: new Spring(frac, 110, 0.78),
      floorEl: () => groove.current,
      step: (dt: number) => { const a = M.fill.step(dt); return a || (M.indet && !RM); },
      scene: (w: number, hh: number, B: number, now: number) => {
        const y = B + hh / 2, base: any = { k: 7, seed: M.seed, shadow: 0.5, small: true, center: [B + w / 2, y], alloy: pr.current.alloy || M.alloy };
        if (M.indet) {
          const t = RM ? 0.35 : now / 1000, prims: number[][] = [];
          for (let i = 0; i < 3; i++) {
            const ph = (t * 0.42 + i * 0.27) % 1, env = smooth01(0, 0.12, ph) * smooth01(1, 0.86, ph);
            const x = B + 6 + ph * (w - 12), r = (3.2 + 1.6 * Math.sin(ph * Math.PI)) * env, half = 9 * Math.sin(ph * Math.PI) * env;
            if (r > 0.3) prims.push([1, x - half, y, x + half, y, r, 0.95, r, 0, 0, 0, 0]);
          }
          base.prims = prims;
          return base;
        }
        const f = Math.max(0, Math.min(1.02, M.fill.x)), rr = 3.6, x0 = B + 6, xe = x0 + (w - 12) * f;
        if (f < 0.004) { base.prims = []; return base; }
        base.prims = [[1, x0, y, xe, y, rr, 0.9, rr, 0, 0, 0, 0], [1, xe, y, xe, y, 5, 1, 5, 0, 0, 0, 0]];
        return base;
      }
    };
    return M;
  });
  if (M.frac !== frac || M.indet !== indet) { M.frac = frac; M.indet = indet; M.fill.t = frac; M.wake && M.wake(); }
  M.alloy = g.alloy;
  const live = useMetal(host, cvs, M, [p.alloy || g.alloy]);
  const pct = Math.round(frac * 100);
  const labelId = useIdSafe('ga-pg') + '-l';
  const shown = indet ? null : (p.format ? p.format(p.value!) : pct + '%');
  const rest = omit(p, ['value', 'max', 'label', 'format', 'alloy', 'className', 'aria-label']);
  return h('div', Object.assign(rest, { ref, className: cx('ga-progress', p.className), 'data-state': indet ? 'indeterminate' : frac >= 1 ? 'complete' : 'loading' }),
    p.label ? h('div', { className: 'ga-progress__head' },
      h('span', { id: labelId, className: 'ga-progress__label' }, p.label),
      indet ? null : h('span', { className: 'ga-progress__value', 'aria-hidden': true }, shown)) : null,
    h('div', {
      ref: host, className: cx('ga-progress__rail', !live && 'ga-flat'), role: 'progressbar',
      'aria-labelledby': p.label ? labelId : undefined, 'aria-label': p.label ? undefined : p['aria-label'],
      'aria-valuemin': 0, 'aria-valuemax': indet ? undefined : max, 'aria-valuenow': indet ? undefined : p.value,
      'aria-valuetext': p.format && !indet ? shown! : undefined,
      style: { '--ga-p': frac } as React.CSSProperties
    }, h('div', { ref: groove, className: 'ga-progress__groove' }), metalCanvas(cvs)));
});
