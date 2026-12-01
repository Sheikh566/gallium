import type { ReactElement } from 'react';
import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas } from '../renderer/hooks';
import { RM } from '../renderer/motion';
import { cx, nextSeed } from '../renderer/util';
import type { SpinnerProps } from '../types';

const R = React;

// Three droplets orbit at varying radii; when they pass close enough they merge with a neck, then pull apart.
/** A loading indicator: three orbiting droplets that merge and pull apart. */
export function Spinner(p: SpinnerProps): ReactElement {
  const size = p.size || 40;
  const host = R.useRef<HTMLSpanElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const M = useConst(() => ({
    bleed: 10, seed: (nextSeed() * 9.1) % 53,
    step: () => !RM,
    scene: (w: number, hh: number, B: number, now: number) => {
      const t = RM ? 0.8 : now / 1000, s = w / 40, c = B + w / 2, d = B + hh / 2, prims: number[][] = [];
      for (let i = 0; i < 3; i++) {
        const a = t * 2.3 + i * 2.094 + 0.7 * Math.sin(t * 1.3 + i * 1.7);
        const orb = s * (8.5 + 4 * Math.sin(t * 1.9 + i * 2.3)), r = s * (6.6 + 1.4 * Math.sin(t * 2.7 + i));
        const x = c + Math.cos(a) * orb, y = d + Math.sin(a) * orb;
        prims.push([1, x, y, x, y, r, 1, r, 0, 0, 0, 0]);
      }
      return { prims, k: 5.5 * s, seed: 0, center: [c, d] as [number, number], shadow: 0.6, alloy: pr.current.alloy, small: true };
    }
  } as any));
  const live = useMetal(host, cvs, M, [p.alloy]);
  return h('span', {
    ref: host, role: 'status', 'aria-label': p.label || 'Loading',
    className: cx('ga-spinner', !live && 'ga-flat', p.className), style: Object.assign({ width: size, height: size }, p.style)
  }, metalCanvas(cvs));
}
