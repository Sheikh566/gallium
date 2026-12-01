import type { ReactElement } from 'react';
import * as React from 'react';
import { h, useConst, useMetal, metalCanvas, useIdSafe } from '../renderer/hooks';
import { Spring } from '../renderer/spring';
import { cx, nextSeed } from '../renderer/util';
import type { TooltipProps } from '../types';

const R = React;

// A small puddle that grows out of a drop next to its anchor, with a satellite bead joined to it by a neck.
/** Describes exactly one focusable child; shows on hover and focus, hides on Escape. */
export function Tooltip(p: TooltipProps): ReactElement {
  const st = R.useState(false), open = p.open != null ? !!p.open : st[0], setOpen = st[1];
  const id = useIdSafe('ga-tip') + '-tip';
  const host = R.useRef<HTMLSpanElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), timer = R.useRef<any>(0);
  const M = useConst(() => {
    const M: any = {
      bleed: 16, seed: (nextSeed() * 1.9) % 37, spread: new Spring(0, 220, 0.5), open: false,
      step: (dt: number) => M.spread.step(dt),
      scene: (w: number, hh: number, B: number) => {
        const e = Math.max(0, M.spread.x), e1 = Math.min(e, 1), r0 = 5 * Math.min(1, e * 6);
        if (r0 < 0.3) return { prims: [] };
        const cx0 = B + w / 2, by = B + hh, cy0 = by - r0 - (hh / 2 - r0) * e1;
        const hx = r0 + (w / 2 - r0) * e, hy = r0 + (hh / 2 - r0) * Math.min(e, 1.05);
        const tail = 3.4 * e1;
        const prims = [[0, cx0, cy0, hx, hy, hy, 0.9, 8, 0, 0, 0, 0]];
        if (tail > 0.5) prims.push([1, cx0, by + 6, cx0, by + 6, tail, 1, tail, 0, 0, 0, 0]);
        return { prims, k: 5, seed: M.seed, center: [cx0, cy0], shadow: 0.7 };
      }
    };
    return M;
  });
  if (M.open !== open) { M.open = open; M.spread.t = open ? 1 : 0; M.wake && M.wake(); }
  const live = useMetal(host, cvs, M);
  function show() { clearTimeout(timer.current); timer.current = setTimeout(() => { setOpen(true); }, p.delay == null ? 350 : p.delay); }
  function hide() { clearTimeout(timer.current); setOpen(false); }
  R.useEffect(() => () => { clearTimeout(timer.current); }, []);
  const child = R.Children.only(p.children) as ReactElement<any>;
  const own = child.props && child.props['aria-describedby'];
  const anchor = R.cloneElement(child, { 'aria-describedby': own ? own + ' ' + id : id });
  return h('span', {
    className: cx('ga-tipwrap', p.className),
    onPointerEnter: show, onPointerLeave: hide, onFocus: show, onBlur: hide,
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Escape') hide(); }
  }, anchor,
    h('span', { ref: host, id, role: 'tooltip', className: cx('ga-tip', open && 'is-open', !live && 'ga-flat') },
      metalCanvas(cvs), h('span', { className: 'ga-tip__text' }, p.content)));
}
