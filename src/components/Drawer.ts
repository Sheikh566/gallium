import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, animating } from '../renderer/hooks';
import { Spring, LEAD, TRAIL, addRipple, ripplesAlive } from '../renderer/spring';
import { RM } from '../renderer/motion';
import { cx, nextSeed } from '../renderer/util';
import { useGallium } from '../provider';
import { useModalShell, withTrigger } from './modal';
import type { DrawerProps } from '../types';

const R = React;

// A matte panel that slides in from an edge, on the same native <dialog> shell as Dialog. Once the panel has arrived,
// a thread of gallium pours along its inner edge (a short grab handle on a top or bottom drawer); closing drains the
// thread back to a drop first, then the panel slides away. Only the matte panel moves with a CSS transform: the metal
// lives in a frame that never moves, so the renderer's springs are the only thing that move it.

const SLIDE_MS = 260, POUR_DELAY_MS = 180;

/** A modal panel that slides in from an edge. Controlled with open, or uncontrolled with trigger and defaultOpen. */
export const Drawer = R.forwardRef<HTMLDialogElement, DrawerProps>(function Drawer(p, ref) {
  const g = useGallium();
  const side = p.side || 'end', across = side === 'start' || side === 'end';
  const shell = useModalShell(p, ref, true);
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), panel = R.useRef<HTMLDivElement>(null);
  const pr = useLatest(p), fin = useLatest(shell.finish), openRef = useLatest(shell.open);
  const [entered, setEntered] = R.useState(false);
  const timers = R.useRef<Array<ReturnType<typeof setTimeout>>>([]);
  function later(fn: () => void, ms: number) { timers.current.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.current.forEach(clearTimeout); timers.current = []; }
  function slideOut() {
    if (openRef.current) return;
    setEntered(false);
    later(() => { fin.current(); }, RM ? 0 : SLIDE_MS);
  }
  const slideRef = useLatest(slideOut);
  const M = useConst(() => {
    const M: any = {
      bleed: 26, rip: [], seed: (nextSeed() * 6.7) % 53, closing: false, across,
      a: new Spring(0, LEAD[0], LEAD[1]), b: new Spring(0, TRAIL[0], TRAIL[1]),
      floorEl: () => panel.current,
      pending: () => M.closing,
      step: (dt: number, now: number) => {
        const x = M.a.step(dt), y = M.b.step(dt), r = ripplesAlive(M.rip, now);
        if (M.closing && !x && !y && Math.max(M.a.x, M.b.x) <= 0.001) { M.closing = false; later(() => { slideRef.current(); }, 0); }
        return x || y || r;
      },
      scene: (w: number, hh: number, B: number) => {
        const e = Math.max(0, M.a.x, M.b.x);
        if (e < 0.01) return { prims: [] };
        // A capsule along the host's long axis: both ends leave the centre on different springs, so the thread stretches.
        const len = M.across ? hh : w, thick = M.across ? w : hh, r = thick / 2 * Math.min(1, e * 5), half = Math.max(0, len / 2 - thick / 2);
        const c = B + len / 2, o = B + thick / 2, p0 = c - half * Math.max(0, M.a.x), p1 = c + half * Math.max(0, M.b.x);
        const prim = M.across ? [1, o, p0, o, p1, r, 0.95, r, 0, 0.03, 0, 0] : [1, p0, o, p1, o, r, 0.95, r, 0, 0.03, 0, 0];
        return {
          prims: [prim], k: 4, ripples: M.rip, wobble: 0.25, seed: M.seed, center: [B + w / 2, B + hh / 2],
          shadow: 0.7, small: true, tint: 0.5, alloy: pr.current.alloy || M.alloy
        };
      }
    };
    return M;
  });
  M.alloy = g.alloy;
  M.across = across;
  const live = useMetal(host, cvs, M, [p.alloy || g.alloy, side, p.size], true);
  const liveRef = useLatest(live);
  function pour() {
    if (!openRef.current) return;
    const el = host.current;
    if (el) addRipple(M.rip, M.bleed + el.offsetWidth / 2, M.bleed + el.offsetHeight / 2, 1.4);
    M.a.t = M.b.t = 1;
    M.wake && M.wake();
  }
  // Declared after useMetal, so the renderer has started (or failed to) before this decides whether to wait for a drain.
  R.useEffect(() => {
    clearTimers();
    if (shell.open) {
      M.closing = false;
      // The element was just shown: lay it out in its closed position so the slide in has somewhere to start from.
      const d = shell.ref.current; if (d) void d.offsetWidth;
      setEntered(true);
      if (animating(liveRef.current)) later(pour, RM ? 0 : POUR_DELAY_MS);
    } else if (shell.mounted) {
      if (animating(liveRef.current) && Math.max(M.a.x, M.b.x, M.a.t, M.b.t) > 0.001) { M.closing = true; M.a.t = M.b.t = 0; M.wake && M.wake(); }
      else { M.closing = false; M.a.snap(0); M.b.snap(0); M.wake && M.wake(); slideOut(); }
    }
  }, [shell.open]);
  // Without a running renderer (or after losing it mid-drain) there is no drain to wait for.
  R.useEffect(() => {
    if (!shell.open && M.closing && !animating(live)) { M.closing = false; M.a.snap(0); M.b.snap(0); slideOut(); }
  }, [live]);
  R.useEffect(() => () => { clearTimers(); }, []);

  const ids = shell.ids;
  const frameStyle = p.size != null ? (across ? { width: p.size } : { height: p.size }) : undefined;
  const kids = p.children != null && p.children !== false;
  return withTrigger(shell, h('dialog', shell.attrs({
    className: cx('ga-drawer', 'ga-drawer--' + side, entered && 'is-open', p.className), 'data-side': side
  }),
    h('div', { className: 'ga-drawer__frame', style: frameStyle },
      h('div', { ref: panel, className: 'ga-drawer__panel' },
        h('div', { className: 'ga-drawer__head' },
          p.title ? h('h2', { id: ids.title, className: 'ga-drawer__title' }, p.title) : null,
          h('button', { type: 'button', className: 'ga-drawer__close', 'aria-label': g.strings.close, onClick: shell.close },
            h('svg', { viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': true, focusable: 'false' },
              h('path', { d: 'M4 4l8 8M12 4l-8 8', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', fill: 'none' })))),
        p.description ? h('p', { id: ids.desc, className: 'ga-drawer__desc' }, p.description) : null,
        kids ? h('div', {
          id: ids.content, className: 'ga-drawer__content',
          // A hairline under the head once the content scrolls under it. Set on the element, so scrolling never re-renders.
          onScroll: (e: React.UIEvent<HTMLDivElement>) => e.currentTarget.toggleAttribute('data-scrolled', e.currentTarget.scrollTop > 0)
        }, shell.slot(p.children)) : null,
        p.actions ? h('div', { className: 'ga-drawer__actions' }, shell.slot(p.actions)) : null),
      h('div', { ref: host, className: cx('ga-drawer__edge', !live && 'ga-flat'), 'aria-hidden': true }, metalCanvas(cvs)))));
});
