import type { ReactElement } from 'react';
import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas } from '../renderer/hooks';
import { Spring, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, localPoint, nextSeed } from '../renderer/util';
import { SHAPES } from './glyphShapes';
import type { GlyphProps } from '../types';

const R = React;

/** An inflated chrome shape. Decorative unless it has a label. */
export function Glyph(p: GlyphProps): ReactElement {
  const host = R.useRef<HTMLSpanElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const size = p.size || 64;
  const M = useConst(() => {
    const M: any = {
      bleed: 16, rip: [], seed: p.seed != null ? p.seed : (nextSeed() * 17.3) % 79, squash: new Spring(1, 260, 0.3),
      step: (dt: number, now: number) => { const a = M.squash.step(dt), b = ripplesAlive(M.rip, now); return a || b; },
      scene: (w: number, hh: number, B: number) => {
        const q = pr.current, f = SHAPES[q.shape] || SHAPES.sparkle, s = Math.min(w, hh) * M.squash.x;
        const g = f(s, q), cx0 = B + w / 2, cy0 = B + hh / 2;
        const prims = g.prims.map((pp) => { const c = pp.slice(); c[1] += cx0; c[2] += cy0; return c; });
        return { prims, k: g.k, ripples: M.rip, wobble: 0, seed: q.seed != null ? q.seed : M.seed, center: [B + w / 2, B + hh / 2], alloy: q.alloy, shadow: 0.8, ceiling: [1.1, 3.4], studio: true };
      }
    };
    return M;
  });
  const live = useMetal(host, cvs, M, [p.shape, p.points, p.rotate, p.alloy, p.seed]);
  const label = p.label;
  return h('span', {
    ref: host, className: cx('ga-glyph', !live && 'ga-flat', p.className),
    role: label ? 'img' : undefined, 'aria-label': label || undefined, 'aria-hidden': label ? undefined : true,
    style: Object.assign({ width: size, height: size }, p.style),
    onPointerEnter: () => { M.squash.t = 1.06; M.wake && M.wake(); },
    onPointerLeave: () => { M.squash.t = 1; M.wake && M.wake(); },
    onPointerDown: (e: React.PointerEvent) => { const l = localPoint(host.current!, e); addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, 1.2); M.squash.v -= 1.2; M.wake && M.wake(); }
  }, metalCanvas(cvs));
}
