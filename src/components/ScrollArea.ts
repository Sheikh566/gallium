import * as React from 'react';
import { h, useModel, useLatest, useMetal, metalCanvas, useIsoLayoutEffect, useForkRef, hoverPointer } from '../renderer/hooks';
import { Spring, LEAD, TRAIL, addRipple, ripplesAlive } from '../renderer/spring';
import { RM } from '../renderer/motion';
import { cx, nextSeed, omit, chain, localPoint } from '../renderer/util';
import { useGallium } from '../provider';
import type { Alloy, ScrollAreaProps } from '../types';
import { useSurfaceAlloy } from './surfaceAlloy';

const R = React;
type Axis = 'x' | 'y';

const MIN = 24;
const PAD = 2;

interface Geo {
  track: number; len: number; start: number;
  max: number; raw: number; size: number;
}

interface Dims { size: number; total: number; track: number }

function dims(vp: HTMLElement, bar: HTMLElement, axis: Axis): Dims {
  const y = axis === 'y';
  return {
    size: y ? vp.clientHeight : vp.clientWidth, total: y ? vp.scrollHeight : vp.scrollWidth,
    track: Math.max(0, (y ? bar.clientHeight : bar.clientWidth) - 2 * PAD)
  };
}

function measure(vp: HTMLElement, bar: HTMLElement, axis: Axis, rtl: boolean, d: Dims = dims(vp, bar, axis)): Geo {
  const { size, total, track } = d;
  const max = Math.max(0, total - size), raw = axis === 'y' ? vp.scrollTop : vp.scrollLeft;
  const len = max > 0 && total > 0 ? Math.min(track, Math.max(MIN, track * size / total)) : track;
  const f = max > 0 ? Math.min(1, Math.max(0, Math.abs(raw) / max)) : 0;
  return { track, len, start: PAD + (rtl ? 1 - f : f) * (track - len), max, raw, size };
}

interface BarProps { axis: Axis; vp: { current: HTMLDivElement | null }; shown: boolean; alloy?: Alloy; onDrag: (on: boolean) => void }

function Bar(p: BarProps) {
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), thumb = R.useRef<HTMLDivElement>(null);
  const pr = useLatest(p), y = p.axis === 'y';
  const M = useModel(() => {
    const M: any = {
      bleed: 10, rip: [], seed: (nextSeed() * 5.3) % 71, ready: false, dir: 0, hot: false, drag: false, rtl: false,
      A: new Spring(0, TRAIL[0], TRAIL[1]), Z: new Spring(0, LEAD[0], LEAD[1]),
      O: new Spring(0, 260, 0.9), W: new Spring(0, 320, 0.7),
      la: -1, ll: -1,
      sync: (g: Geo) => {
        const a = g.start, z = g.start + g.len;
        if (a === M.la && g.len === M.ll && M.ready) return;
        M.la = a; M.ll = g.len;
        if (!M.ready) { M.A.snap(a); M.Z.snap(z); M.ready = g.track > 0; }
        else {
          const d = Math.sign(a - M.A.t);
          if (d && d !== M.dir) {
            M.dir = d;
            if (d > 0) { M.Z.set(LEAD[0], LEAD[1]); M.A.set(TRAIL[0], TRAIL[1]); } else { M.A.set(LEAD[0], LEAD[1]); M.Z.set(TRAIL[0], TRAIL[1]); }
          }
          M.A.t = a; M.Z.t = z;
        }
        const t = thumb.current;
        if (t) {
          t.style.transform = y ? `translateY(${a}px)` : `translateX(${a}px)`;
          t.style[y ? 'height' : 'width'] = g.len + 'px';
        }
        M.wake && M.wake();
      },
      heat: () => { M.W.t = M.hot || M.drag ? 1 : 0; M.wake && M.wake(); },
      step: (dt: number, now: number) => {
        const a = M.A.step(dt), b = M.Z.step(dt), c = M.O.step(dt), d = M.W.step(dt), e = ripplesAlive(M.rip, now);
        return a || b || c || d || e;
      },
      scene: (w: number, hh: number, B: number) => {
        if (M.O.x < 0.01) return { prims: [] };
        const r = 3 + 1.5 * M.W.x;
        const L = y ? hh : w, clamp = (v: number) => Math.min(L - PAD, Math.max(PAD, v));
        const lo = clamp(Math.min(M.A.x, M.Z.x)), hi = clamp(Math.max(M.A.x, M.Z.x));
        const thin = 1 / (1 + Math.max(0, (hi - lo) - (M.Z.t - M.A.t)) / 40 * 0.5);
        const a = Math.min(lo + r, (lo + hi) / 2), b = Math.max(hi - r, (lo + hi) / 2), c = (y ? w : hh) / 2;
        const prim = y ? [1, B + c, B + a, B + c, B + b, r, 0.9 * thin, r, 0, 0, 0, 0] : [1, B + a, B + c, B + b, B + c, r, 0.9 * thin, r, 0, 0, 0, 0];
        return {
          prims: [prim], k: 4, ripples: M.rip, wobble: 0.2, seed: M.seed, shadow: 0.6, small: true, alpha: M.O.x,
          center: (y ? [B + c, B + (lo + hi) / 2] : [B + (lo + hi) / 2, B + c]) as [number, number]
        };
      }
    };
    return M;
  });
  const alloy = useSurfaceAlloy(p.alloy, M);
  const live = useMetal(host, cvs, M, [alloy]);

  useIsoLayoutEffect(() => {
    const vp = p.vp.current, bar = host.current; if (!vp || !bar) return;
    let d = dims(vp, bar, p.axis);
    const sync = () => { M.sync(measure(vp, bar, p.axis, M.rtl, d)); };
    const resize = () => {
      M.rtl = !y && getComputedStyle(vp).direction === 'rtl';
      d = dims(vp, bar, p.axis);
      M.ready = false; sync();
    };
    resize();
    vp.addEventListener('scroll', sync, { passive: true });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(resize);
      ro.observe(vp); ro.observe(bar);
      if (vp.firstElementChild) ro.observe(vp.firstElementChild);
    }
    return () => { vp.removeEventListener('scroll', sync); ro && ro.disconnect(); };
  }, [p.axis]);
  useIsoLayoutEffect(() => {
    if (!p.shown) M.hot = false;
    M.O.t = p.shown ? 1 : 0; M.heat();
  }, [p.shown]);

  const drag = R.useRef<{ id: number; from: number; raw: number; per: number } | null>(null);
  R.useEffect(() => () => { if (drag.current) pr.current.onDrag(false); }, []);
  const at = (e: { clientX: number; clientY: number }) => localPoint(host.current!, e)[y ? 1 : 0];
  const scale = () => {
    const b = host.current!, r = b.getBoundingClientRect(), o = y ? b.offsetHeight : b.offsetWidth;
    return o ? (y ? r.height : r.width) / o || 1 : 1;
  };
  const to = (vp: HTMLElement, v: number) => {
    if (vp.scrollTo) vp.scrollTo(y ? { top: v, behavior: 'instant' as ScrollBehavior } : { left: v, behavior: 'instant' as ScrollBehavior });
    else if (y) vp.scrollTop = v; else vp.scrollLeft = v;
  };
  function onDown(e: React.PointerEvent<HTMLDivElement>) {
    const vp = p.vp.current, bar = host.current;
    if (!vp || !bar || e.button !== 0) return;
    e.preventDefault();
    const g = measure(vp, bar, p.axis, M.rtl), pos = at(e);
    if (pos >= g.start && pos <= g.start + g.len) {
      if (bar.setPointerCapture) bar.setPointerCapture(e.pointerId);
      drag.current = { id: e.pointerId, from: y ? e.clientY : e.clientX, raw: g.raw, per: g.max / Math.max(1, g.track - g.len) / scale() };
      M.drag = true; M.heat(); pr.current.onDrag(true);
      const cross = (y ? bar.clientWidth : bar.clientHeight) / 2;
      addRipple(M.rip, M.bleed + (y ? cross : pos), M.bleed + (y ? pos : cross), 0.8);
    } else {
      const by = (pos < g.start ? -1 : 1) * g.size * 0.9;
      const behavior = (RM ? 'instant' : 'smooth') as ScrollBehavior;
      if (vp.scrollBy) vp.scrollBy(y ? { top: by, behavior } : { left: by, behavior });
      else if (y) vp.scrollTop += by; else vp.scrollLeft += by;
    }
  }
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current, vp = p.vp.current;
    if (!d || d.id !== e.pointerId || !vp) return;
    to(vp, d.raw + ((y ? e.clientY : e.clientX) - d.from) * d.per);
  }
  function onEnd(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    drag.current = null; M.drag = false; M.heat(); pr.current.onDrag(false);
  }
  return h('div', {
    ref: host, className: cx('ga-scroll__bar', 'ga-scroll__bar--' + p.axis, !live && 'ga-flat'), 'data-state': p.shown ? 'visible' : 'hidden', 'aria-hidden': true,
    onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onEnd, onPointerCancel: onEnd, onLostPointerCapture: onEnd,
    onPointerEnter: (e: React.PointerEvent) => { if (hoverPointer(e)) { M.hot = true; M.heat(); } },
    onPointerLeave: () => { M.hot = false; M.heat(); }
  }, metalCanvas(cvs), h('div', { ref: thumb, className: 'ga-scroll__thumb' }));
}

/**
 * A scrolling area with Gallium bars over native scrolling: the wheel, touch, keys and scroll snapping stay the
 * browser's. The native bar is hidden; each Gallium bar is a bead that follows the scroll and can be dragged.
 */
export const ScrollArea = R.forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(p, ref) {
  const g = useGallium();
  const type = p.type || 'hover', bars = p.scrollbars || 'vertical', delay = p.hideDelay == null ? 600 : Math.max(0, p.hideDelay);
  const alloy = p.alloy || g.alloy;
  const vp = R.useRef<HTMLDivElement>(null), forkVp = useForkRef(vp, p.viewportRef as any);
  const [over, setOver] = R.useState({ x: false, y: false });
  const [hover, setHover] = R.useState(false);
  const [moving, setMoving] = R.useState(false);
  const [dragging, setDragging] = R.useState(false);
  const [focus, setFocus] = R.useState(false);
  const moveT = R.useRef<any>(0), hoverT = R.useRef<any>(0);

  useIsoLayoutEffect(() => {
    const el = vp.current; if (!el) return;
    const check = () => {
      const x = el.scrollWidth > el.clientWidth + 1, y = el.scrollHeight > el.clientHeight + 1;
      setOver((o) => (o.x === x && o.y === y ? o : { x, y }));
    };
    check();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => { ro.disconnect(); };
  }, []);
  R.useEffect(() => () => { clearTimeout(moveT.current); clearTimeout(hoverT.current); }, []);

  function onScroll(e: React.UIEvent<HTMLDivElement>) {
    if (type === 'hover' || type === 'scroll') {
      setMoving(true);
      clearTimeout(moveT.current);
      moveT.current = setTimeout(() => { setMoving(false); }, delay);
    }
    p.onScroll && p.onScroll(e);
  }
  const busy = moving || dragging;
  const wanted = type === 'always' || type === 'auto' || busy || (type === 'hover' && (hover || focus));
  const wantY = bars !== 'horizontal', wantX = bars !== 'vertical';
  const hasY = wantY && (over.y || type === 'always'), hasX = wantX && (over.x || type === 'always');
  const scrolls = (wantY && over.y) || (wantX && over.x);
  const label = typeof p['aria-label'] === 'string' && p['aria-label'].trim() ? p['aria-label'] : undefined;
  const labelledBy = typeof p['aria-labelledby'] === 'string' && p['aria-labelledby'].trim() ? p['aria-labelledby'] : undefined;
  const named = !!(label || labelledBy);

  const rest = omit(p, ['children', 'type', 'scrollbars', 'hideDelay', 'viewportRef', 'alloy', 'onScroll', 'aria-label', 'aria-labelledby',
    'aria-describedby', 'role', 'className', 'onPointerEnter', 'onPointerLeave']);
  return h('div', Object.assign(rest, {
    ref, className: cx('ga-scroll', hasX && hasY && 'ga-scroll--both', p.className),
    onPointerEnter: chain((e: React.PointerEvent<HTMLDivElement>) => {
      if (!hoverPointer(e)) return;
      clearTimeout(hoverT.current); setHover(true);
    }, p.onPointerEnter),
    onPointerLeave: chain(() => {
      clearTimeout(hoverT.current);
      hoverT.current = setTimeout(() => { setHover(false); }, delay);
    }, p.onPointerLeave)
  }),
  h('div', {
    ref: forkVp, className: cx('ga-scroll__viewport', 'ga-scroll__viewport--' + bars),
    tabIndex: scrolls ? 0 : undefined, role: p.role || (named ? 'region' : undefined),
    'aria-label': label, 'aria-labelledby': labelledBy, 'aria-describedby': p['aria-describedby'],
    onScroll, onFocus: () => { setFocus(true); },
    onBlur: (e: React.FocusEvent<HTMLDivElement>) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocus(false); }
  }, h('div', { className: 'ga-scroll__content' }, p.children)),
  hasY ? h(Bar, { axis: 'y', vp, shown: wanted, alloy, onDrag: setDragging }) : null,
  hasX ? h(Bar, { axis: 'x', vp, shown: wanted, alloy, onDrag: setDragging }) : null);
});
