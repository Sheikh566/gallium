import type { ReactElement } from 'react';
import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas } from '../renderer/hooks';
import { Spring, PRESS, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, localPoint, omit, nextSeed } from '../renderer/util';
import type { ButtonProps } from '../types';

const R = React;

function QuietButton(p: ButtonProps): ReactElement {
  return h('button', Object.assign(omit(p, ['variant', 'size', 'alloy', 'shape', 'className', 'children']), {
    type: p.type || 'button', className: cx('ga-btn', 'ga-btn--quiet', 'ga-btn--' + (p.size || 'md'), p.className)
  }), h('span', { className: 'ga-btn__label' }, p.children));
}

function MetalButton(p: ButtonProps): ReactElement {
  const host = R.useRef<HTMLButtonElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const M = useConst(() => {
    const M: any = {
      bleed: 22, spread: new Spring(0, PRESS[0], PRESS[1]), swell: new Spring(1, 220, 0.5), rip: [], seed: (nextSeed() * 13.7) % 97,
      step: (dt: number, now: number) => { const a = M.spread.step(dt), b = M.swell.step(dt), c = ripplesAlive(M.rip, now); return a || b || c; },
      scene: (w: number, hh: number, B: number) => {
        const q = pr.current, s = M.spread.x, x = B + w / 2, y = B + hh / 2, r = q.shape === 'rect' ? 14 : hh / 2;
        return {
          prims: [[0, x, y, w / 2 + s, hh / 2 + s * 0.5, r + s * 0.5, 0.95 * M.swell.x, 12, 0, 0.18, 0, 0]],
          k: 8, ripples: M.rip, wobble: 0.9, seed: M.seed, sag: 0.00022, center: [x, y], alpha: q.disabled ? 0.45 : 1, alloy: q.alloy
        };
      }
    };
    return M;
  });
  const live = useMetal(host, cvs, M, [p.disabled, p.alloy, p.shape]);
  function local(e: { clientX: number; clientY: number }) { const l = localPoint(host.current!, e); return [l[0] + M.bleed, l[1] + M.bleed]; }
  function press(x: number, y: number) { addRipple(M.rip, x, y, 2.4); M.spread.t = 2.6; M.wake && M.wake(); }
  function release() { M.spread.t = 0; M.wake && M.wake(); }
  const rest = omit(p, ['variant', 'size', 'alloy', 'shape', 'className', 'children', 'onPointerDown', 'onPointerUp', 'onPointerLeave', 'onPointerEnter', 'onPointerCancel', 'onKeyDown', 'onKeyUp', 'onBlur']);
  return h('button', Object.assign(rest, {
    ref: host, type: p.type || 'button',
    className: cx('ga-btn', 'ga-btn--liquid', 'ga-btn--' + (p.size || 'md'), p.shape === 'rect' && 'ga-btn--rect', p.shape === 'circle' && 'ga-btn--circle', !live && 'ga-flat', p.className),
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => { if (!p.disabled) { const l = local(e); press(l[0], l[1]); } p.onPointerDown && p.onPointerDown(e); },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => { release(); p.onPointerUp && p.onPointerUp(e); },
    onPointerCancel: (e: React.PointerEvent<HTMLButtonElement>) => { release(); M.swell.t = 1; p.onPointerCancel && p.onPointerCancel(e); },
    onPointerLeave: (e: React.PointerEvent<HTMLButtonElement>) => { release(); M.swell.t = 1; M.wake && M.wake(); p.onPointerLeave && p.onPointerLeave(e); },
    onBlur: (e: React.FocusEvent<HTMLButtonElement>) => { release(); p.onBlur && p.onBlur(e); },
    onPointerEnter: (e: React.PointerEvent<HTMLButtonElement>) => { if (!p.disabled) { M.swell.t = 1.14; M.wake && M.wake(); } p.onPointerEnter && p.onPointerEnter(e); },
    onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => { if (!p.disabled && !e.repeat && (e.key === 'Enter' || e.key === ' ')) { const el = host.current!; press(M.bleed + el.offsetWidth / 2, M.bleed + el.offsetHeight / 2); } p.onKeyDown && p.onKeyDown(e); },
    onKeyUp: (e: React.KeyboardEvent<HTMLButtonElement>) => { release(); p.onKeyUp && p.onKeyUp(e); }
  }), metalCanvas(cvs), h('span', { className: 'ga-btn__label' }, p.children));
}

/** A gallium puddle that spreads under the press, or a matte text button with variant="quiet". */
export function Button(p: ButtonProps): ReactElement {
  return (p.variant === 'quiet') ? h(QuietButton, p) : h(MetalButton, p);
}
