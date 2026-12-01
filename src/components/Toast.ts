import type { ReactElement } from 'react';
import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, animating } from '../renderer/hooks';
import { Spring, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, nextSeed } from '../renderer/util';
import type { ToastProps } from '../types';

const R = React;

// A drop lands at the leading end, splashes and spreads into a pill; dismissing drains it back to a drop.
/** A one-line polite status notice. open={false} drains it, then calls onClosed. */
export function Toast(p: ToastProps): ReactElement {
  const open = p.open !== false;
  const [shown, setShown] = R.useState(open);
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const M = useConst(() => {
    const M: any = {
      bleed: 26, open, rip: [], seed: (nextSeed() * 3.3) % 47, fired: !open,
      spread: new Spring(0, 150, 0.5),
      pending: () => !M.open && !M.fired,
      land: () => {
        const el = host.current;
        if (el) addRipple(M.rip, M.bleed + el.offsetHeight / 2, M.bleed + el.offsetHeight / 2, 2.2);
      },
      step: (dt: number, now: number) => {
        const a = M.spread.step(dt), b = ripplesAlive(M.rip, now);
        if (!M.open && !a && !M.fired && M.spread.x <= 0.001) {
          M.fired = true;
          setTimeout(() => { setShown(false); pr.current.onClosed && pr.current.onClosed(); }, 0);
        }
        return a || b;
      },
      scene: (w: number, hh: number, B: number) => {
        const e = Math.max(0, M.spread.x), e1 = Math.min(e, 1), y = B + hh / 2, r0 = 8 * Math.min(1, e * 6);
        const x0 = B + hh / 2, cx0 = x0 + (B + w / 2 - x0) * e1;
        const hx = r0 + (w / 2 - r0) * e, hy = r0 + (hh / 2 - r0) * Math.min(e, 1.06);
        if (r0 < 0.3) return { prims: [] };
        return {
          prims: [[0, cx0, y, hx, hy, hy, 0.95, 12, 0, 0.12, 0, 0]], k: 6, ripples: M.rip, wobble: 0.8, seed: M.seed,
          sag: 0.0002, center: [B + w / 2, y], alloy: pr.current.alloy
        };
      }
    };
    return M;
  });
  if (M.open !== open) {
    M.open = open;
    if (open) { M.fired = false; if (!shown) setShown(true); M.land(); }
    M.spread.t = open ? 1 : 0;
    M.wake && M.wake();
  }
  R.useEffect(() => {
    if (open) { M.spread.t = 1; M.land(); M.wake && M.wake(); }
  }, []);
  const live = useMetal(host, cvs, M, [p.alloy]);
  // Without a running renderer there is no drain to wait for: close at once.
  R.useEffect(() => {
    if (!open && !M.fired && !animating(live)) { M.fired = true; M.spread.snap(0); setShown(false); pr.current.onClosed && pr.current.onClosed(); }
  }, [open, live]);
  return h('div', {
    ref: host, role: 'status', 'aria-live': 'polite',
    className: cx('ga-toast', open && 'is-open', !open && !shown && 'is-closed', !live && 'ga-flat', p.className), style: p.style
  }, metalCanvas(cvs),
    h('div', { className: 'ga-toast__body' },
      h('span', { className: 'ga-toast__msg' }, p.children),
      p.action || null,
      p.onDismiss ? h('button', { type: 'button', className: 'ga-toast__close', 'aria-label': 'Dismiss', onClick: p.onDismiss },
        h('svg', { viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': true },
          h('path', { d: 'M4 4l8 8M12 4l-8 8', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', fill: 'none' }))) : null));
}
