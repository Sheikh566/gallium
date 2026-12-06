import type { ReactElement } from 'react';
import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useIdSafe, useForkRef, useIsoLayoutEffect, hoverPointer } from '../renderer/hooks';
import { Spring } from '../renderer/spring';
import { usePlacement, type Side } from '../renderer/place';
import { cx, nextSeed, omit, chain } from '../renderer/util';
import type { TooltipProps } from '../types';

const R = React;

// Shared warm-up: once a tooltip has shown, the next one opens at once if the pointer reaches it while one is open or
// within WARM_MS of the last one closing, so scanning a toolbar does not wait at every button. Only one shows at a time.
const WARM_MS = 500;
const warmth = { open: 0, closedAt: -Infinity, current: null as null | { close: () => void } };
function warm(): boolean { return warmth.open > 0 || Date.now() - warmth.closedAt < WARM_MS; }

/** Px between the anchor and the tip. The tail bead hangs in this gap and the CSS bridge covers it. */
const GAP = 14;

// A small puddle that grows out of a drop on the edge facing its anchor, with a satellite bead joined to it by a neck.
// The drop and the bead sit at the arrow offset, so after a shift along the edge the tail still points at the anchor.
/** Describes exactly one focusable child; shows on hover and keyboard focus, hides on leave, blur, a press or Escape. */
export const Tooltip = R.forwardRef<HTMLSpanElement, TooltipProps>(function Tooltip(p, ref) {
  const st = R.useState(false);
  const open = !p.disabled && (p.open != null ? !!p.open : st[0]);
  const pr = useLatest(p), openRef = useLatest(open);
  const id = useIdSafe('ga-tip') + '-tip';
  const wrap = R.useRef<HTMLSpanElement>(null), host = R.useRef<HTMLSpanElement>(null), cvs = R.useRef<HTMLCanvasElement>(null);
  const arrowEl = R.useRef<HTMLSpanElement>(null), timer = R.useRef<any>(0);
  // byUser: opened by hover or focus (counts toward warm-up); counted: holds a place in warmth.open; pressed: focus came from a press.
  const byUser = R.useRef(false), counted = R.useRef(false), pressed = R.useRef(false);
  const fork = useForkRef(wrap, ref);
  const placed = usePlacement(open, wrap, host, { side: p.side || 'top', align: p.align || 'center', gap: GAP, arrow: arrowEl });
  const M = useConst(() => {
    const M: any = {
      bleed: 16, seed: (nextSeed() * 1.9) % 37, spread: new Spring(0, 220, 0.5), side: 'top' as Side, arrow: null as number | null,
      step: (dt: number) => M.spread.step(dt),
      scene: (w: number, hh: number, B: number) => {
        const e = Math.max(0, M.spread.x), e1 = Math.min(e, 1), r0 = 5 * Math.min(1, e * 6);
        if (r0 < 0.3) return { prims: [] };
        const s: Side = M.side, along = s === 'top' || s === 'bottom', len = along ? w : hh;
        const lo = Math.min(len / 2, 16), a = M.arrow == null ? len / 2 : Math.max(lo, Math.min(len - lo, M.arrow));
        // The drop starts on the anchor-facing edge, at the arrow, and its centre travels to the middle as it spreads.
        const sx = along ? a : s === 'left' ? w - r0 : r0, sy = along ? (s === 'top' ? hh - r0 : r0) : a;
        const cx0 = B + sx + (w / 2 - sx) * e1, cy0 = B + sy + (hh / 2 - sy) * e1;
        const hx = r0 + (w / 2 - r0) * e, hy = r0 + (hh / 2 - r0) * Math.min(e, 1.05);
        const prims = [[0, cx0, cy0, hx, hy, hy, 0.9, 8, 0, 0, 0, 0]];
        const tail = 3.4 * e1;
        if (tail > 0.5) {
          const tx = B + (along ? a : s === 'left' ? w + 6 : -6), ty = B + (along ? (s === 'top' ? hh + 6 : -6) : a);
          prims.push([1, tx, ty, tx, ty, tail, 1, tail, 0, 0, 0, 0]);
        }
        return { prims, k: 5, seed: M.seed, center: [cx0, cy0], shadow: 0.7 };
      }
    };
    return M;
  });
  const live = useMetal(host, cvs, M);
  const me = useConst(() => ({ close: () => {} }));

  function request(v: boolean) {
    clearTimeout(timer.current);
    if (v === openRef.current) return;
    if (pr.current.open == null) { st[1](v); openRef.current = v; }
    pr.current.onOpenChange && pr.current.onOpenChange(v);
  }
  me.close = () => { request(false); };
  function showNow() { if (pr.current.disabled) return; byUser.current = true; request(true); }
  function showSoon() {
    if (pr.current.disabled) return;
    clearTimeout(timer.current);
    const d = pr.current.delay == null ? 350 : pr.current.delay;
    if (d <= 0 || warm()) showNow();
    else timer.current = setTimeout(showNow, d);
  }
  function hideSoon() {
    clearTimeout(timer.current);
    const d = pr.current.closeDelay || 0;
    if (d > 0 && openRef.current) timer.current = setTimeout(() => { request(false); }, d);
    else request(false);
  }

  useIsoLayoutEffect(() => {
    M.spread.t = open ? 1 : 0;
    M.wake && M.wake();
    if (open && byUser.current && !counted.current) {
      counted.current = true; warmth.open++;
      if (warmth.current && warmth.current !== me) warmth.current.close();
      warmth.current = me;
    }
    if (!open) {
      byUser.current = false;
      if (counted.current) { counted.current = false; warmth.open--; warmth.closedAt = Date.now(); }
      if (warmth.current === me) warmth.current = null;
    }
  }, [open]);
  useIsoLayoutEffect(() => { M.side = placed.side; M.arrow = placed.arrow == null ? null : placed.arrow; M.wake && M.wake(); }, [placed.side, placed.arrow]);
  R.useEffect(() => () => {
    clearTimeout(timer.current);
    if (counted.current) { warmth.open--; warmth.closedAt = Date.now(); }
    if (warmth.current === me) warmth.current = null;
  }, []);
  // Escape dismisses it wherever focus is (WCAG 1.4.13), not only from the anchor.
  R.useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') request(false); }
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); };
  }, [open]);
  R.useEffect(() => { if (p.disabled) clearTimeout(timer.current); }, [p.disabled]);

  const child = R.Children.only(p.children) as ReactElement<any>;
  const own = child.props && child.props['aria-describedby'];
  const anchor = p.disabled ? child : R.cloneElement(child, { 'aria-describedby': own ? own + ' ' + id : id });
  const state = open ? 'open' : 'closed';
  const rest = omit(p, ['content', 'children', 'delay', 'closeDelay', 'open', 'onOpenChange', 'disabled', 'side', 'align', 'className',
    'onPointerEnter', 'onPointerLeave', 'onPointerDown', 'onFocus', 'onBlur']);
  return h('span', Object.assign(rest, {
    ref: fork, className: cx('ga-tipwrap', p.className), 'data-state': state, 'data-disabled': p.disabled ? '' : undefined,
    onPointerEnter: chain((e: React.PointerEvent) => { if (hoverPointer(e)) showSoon(); }, p.onPointerEnter),
    onPointerLeave: chain((e: React.PointerEvent) => { if (hoverPointer(e)) hideSoon(); }, p.onPointerLeave),
    // A press on the anchor hides the tip, and the focus that follows it does not reopen it (keyboard focus does).
    onPointerDown: chain((e: React.PointerEvent) => {
      if (host.current && host.current.contains(e.target as Node)) return;
      pressed.current = true; request(false);
      // Clear it once the press ends: where a click does not focus the button (Safari) or the press is dragged away,
      // no blur would ever come to clear it, and keyboard focus would never show the tip again.
      const end = () => { setTimeout(() => { pressed.current = false; }, 0); document.removeEventListener('pointerup', end, true); document.removeEventListener('pointercancel', end, true); };
      document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true);
    }, p.onPointerDown),
    onFocus: chain(() => { if (!pressed.current) showNow(); }, p.onFocus),
    onBlur: chain(() => { pressed.current = false; request(false); }, p.onBlur)
  }), anchor,
    h('span', {
      ref: host, id, role: 'tooltip', className: cx('ga-tip', open && 'is-open', !live && 'ga-flat'),
      'data-state': state, 'data-side': placed.side, 'data-align': placed.align
    },
      metalCanvas(cvs),
      h('span', { ref: arrowEl, className: 'ga-tip__arrow', 'aria-hidden': true }),
      h('span', { className: 'ga-tip__text' }, p.content)));
});
