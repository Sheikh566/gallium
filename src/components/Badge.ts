import * as React from 'react';
import { h, useConst, useMetal, metalCanvas } from '../renderer/hooks';
import { cx, nextSeed, omit } from '../renderer/util';
import type { BadgeProps } from '../types';

const R = React;

/** A matte status chip with a gallium bead for its dot. */
export const Badge = R.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(p, ref) {
  const host = R.useRef<HTMLSpanElement>(null), cvs = R.useRef<HTMLCanvasElement>(null);
  const M = useConst(() => ({
    bleed: 8, seed: (nextSeed() * 2.7) % 71,
    floorEl: () => host.current && host.current.parentElement,
    scene: (w: number, hh: number, B: number) => { const x = B + w / 2, y = B + hh / 2; return { prims: [[1, x, y, x, y, w / 2, 1, w / 2, 0, 0, 0, 0]], k: 1, center: [x, y] as [number, number], shadow: 0.7, small: true, tint: 0.6 }; }
  } as any));
  const tone = p.tone || 'neutral';
  const live = useMetal(host, cvs, M, [tone], true);
  return h('span', Object.assign(omit(p, ['tone', 'children', 'className']), { ref, className: cx('ga-badge', 'ga-badge--' + tone, p.className), 'data-tone': tone }),
    h('span', { ref: host, className: cx('ga-badge__bead', !live && 'ga-flat'), 'aria-hidden': true }, metalCanvas(cvs)),
    p.children);
});
