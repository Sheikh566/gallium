import * as React from 'react';
import { h, useModel, useLatest, useMetal, metalCanvas, useForkRef, hoverPointer } from '../renderer/hooks';
import { Spring, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, localPoint, nextSeed, omit, chain } from '../renderer/util';
import { useGallium } from '../provider';
import { SHAPES } from './glyphShapes';
import { SILHOUETTES } from './glyphSilhouettes';
import type { GlyphProps } from '../types';

const R = React;

/** An inflated chrome shape. Decorative unless it has a label. */
export const Glyph = R.forwardRef<HTMLSpanElement, GlyphProps>(function Glyph(p, ref) {
  const gal = useGallium();
  const host = R.useRef<HTMLSpanElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const size = p.size || 64;
  const M = useModel(() => {
    const M: any = {
      bleed: 16, rip: [], seed: p.seed != null ? p.seed : (nextSeed() * 17.3) % 79, squash: new Spring(1, 260, 0.3),
      step: (dt: number, now: number) => { const a = M.squash.step(dt), b = ripplesAlive(M.rip, now); return a || b; },
      scene: (w: number, hh: number, B: number) => {
        const q = pr.current, f = SHAPES[q.shape] || SHAPES.sparkle, s = Math.min(w, hh) * M.squash.x;
        const g = f(s, q), cx0 = B + w / 2, cy0 = B + hh / 2;
        const prims = g.prims.map((pp) => { const c = pp.slice(); c[1] += cx0; c[2] += cy0; return c; });
        return { prims, k: g.k, ripples: M.rip, wobble: 0, seed: q.seed != null ? q.seed : M.seed, center: [B + w / 2, B + hh / 2], alloy: q.alloy || M.alloy, shadow: 0.8, ceiling: [1.1, 3.4], studio: true };
      }
    };
    return M;
  });
  M.alloy = gal.alloy;
  const live = useMetal(host, cvs, M, [p.shape, p.points, p.rotate, p.alloy || gal.alloy, p.seed]);
  const fork = useForkRef(host, ref);
  const rest = omit(p, ['shape', 'size', 'points', 'rotate', 'alloy', 'seed', 'label', 'className', 'style', 'onPointerEnter', 'onPointerLeave', 'onPointerDown']);
  const label = p.label;
  const outline = live ? null : (SILHOUETTES[p.shape] || SILHOUETTES.sparkle)(p);
  const flat = outline ? h('svg', { className: 'ga-glyph__flat', viewBox: '-50 -50 100 100', 'aria-hidden': true, focusable: false },
    h('path', { d: outline.d, fillRule: outline.evenodd ? 'evenodd' : undefined, transform: p.rotate ? 'rotate(' + p.rotate * 180 / Math.PI + ')' : undefined })) : null;
  return h('span', Object.assign(rest, {
    ref: fork, className: cx('ga-glyph', !live && 'ga-flat', p.className),
    role: label ? 'img' : undefined, 'aria-label': label || undefined, 'aria-hidden': label ? undefined : true,
    style: Object.assign({ width: size, height: size }, p.style),
    onPointerEnter: chain((e: React.PointerEvent<HTMLSpanElement>) => { if (hoverPointer(e)) { M.squash.t = 1.06; M.wake && M.wake(); } }, p.onPointerEnter),
    onPointerLeave: chain(() => { M.squash.t = 1; M.wake && M.wake(); }, p.onPointerLeave),
    onPointerDown: chain((e: React.PointerEvent<HTMLSpanElement>) => { const l = localPoint(host.current!, e); addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, 1.2); M.squash.v -= 1.2; M.wake && M.wake(); }, p.onPointerDown)
  }), metalCanvas(cvs), flat);
});
