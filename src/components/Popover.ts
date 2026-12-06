import type { ReactElement } from 'react';
import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, animating, useIdSafe, useForkRef, useIsoLayoutEffect } from '../renderer/hooks';
import { Spring } from '../renderer/spring';
import { usePlacement, type Side } from '../renderer/place';
import { cx, nextSeed, omit, chain } from '../renderer/util';
import { useGallium } from '../provider';
import type { PopoverProps } from '../types';

const R = React;

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

// A matte panel for interactive content. Body copy never sits on metal, so the only liquid is one bead on the edge that
// faces the trigger: a short lens clings to the rim and a bead grows out of it on a neck when the panel opens, then
// drains back into the rim on close. The panel stays mounted (hidden while closed) so the renderer can register it.
/** A non-modal dialog anchored to its trigger. Escape, a press outside or Tab out closes it. */
export const Popover = R.forwardRef<HTMLDivElement, PopoverProps>(function Popover(p, ref) {
  const g = useGallium();
  const st = R.useState(!!p.defaultOpen);
  const open = p.open !== undefined ? !!p.open : st[0];
  // shown stays true after a close while the bead drains; the panel is visible while open || shown.
  const [shown, setShown] = R.useState(open);
  const vis = open || shown;
  const pr = useLatest(p), openRef = useLatest(open), alloy = useLatest(p.alloy || g.alloy);
  const baseId = useIdSafe('ga-pop'), panelId = p.id || baseId + '-panel', titleId = baseId + '-title';
  const trig = R.useRef<HTMLElement>(null), host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null);
  const arrowEl = R.useRef<HTMLSpanElement>(null), wasOpen = R.useRef(open);
  const child = p.trigger as ReactElement<any>;
  const trigFork = useForkRef<HTMLElement>(trig, (child as any).ref);
  const fork = useForkRef<HTMLDivElement>(host, ref);
  const placed = usePlacement(vis, trig, host, { side: p.side || 'bottom', align: p.align || 'center', gap: p.gap == null ? 16 : p.gap, arrow: arrowEl });
  const M = useConst(() => {
    const M: any = {
      bleed: 30, seed: (nextSeed() * 4.7) % 53, side: 'bottom' as Side, arrow: null as number | null, closing: false,
      grow: new Spring(0, 260, 0.42),
      floorEl: () => host.current,
      pending: () => M.closing,
      step: (dt: number) => {
        const a = M.grow.step(dt);
        if (M.closing && !a && M.grow.x <= 0.001) { M.closing = false; setTimeout(() => { if (!openRef.current) setShown(false); }, 0); }
        return a;
      },
      scene: (w: number, hh: number, B: number) => {
        const gr = Math.max(0, M.grow.x), g1 = Math.min(gr, 1);
        if (gr < 0.02) return { prims: [] };
        const s: Side = M.side, along = s === 'top' || s === 'bottom', len = along ? w : hh;
        const lo = Math.min(len / 2, 26), a = M.arrow == null ? len / 2 : Math.max(lo, Math.min(len - lo, M.arrow));
        // The edge point facing the trigger and the outward direction toward it.
        const nx = s === 'left' ? 1 : s === 'right' ? -1 : 0, ny = s === 'top' ? 1 : s === 'bottom' ? -1 : 0;
        const ex = B + (along ? a : s === 'left' ? w : 0), ey = B + (along ? (s === 'top' ? hh : 0) : a);
        const run = 5 + 4 * g1, thick = 0.6 + 2.4 * g1;
        const lens = [0, ex, ey, along ? run : thick, along ? thick : run, thick, 0.6, thick, 0, 0, 0, 0];
        const out = 2.5 + 6.5 * gr, r = 5 * Math.min(1, gr * 1.3), bx = ex + nx * out, by = ey + ny * out;
        return {
          prims: [lens, [1, bx, by, bx, by, r, 1, r, 0, 0, 0, 0]], k: 6, seed: M.seed, center: [bx, by],
          shadow: 0.6, small: true, tint: 0.35, alloy: alloy.current
        };
      }
    };
    return M;
  });
  const live = useMetal(host, cvs, M, [p.alloy || g.alloy]);

  function request(v: boolean) {
    if (v === openRef.current) return;
    if (pr.current.open === undefined) { st[1](v); openRef.current = v; }
    pr.current.onOpenChange && pr.current.onOpenChange(v);
  }

  useIsoLayoutEffect(() => {
    const el = host.current;
    if (open) {
      M.closing = false;
      if (!shown) setShown(true);
      if (el) el.removeAttribute('inert');
      M.grow.t = 1;
      M.wake && M.wake();
    } else if (shown) {
      // Focus inside a closing panel goes back to the trigger (Escape, the close button, a controlled close).
      if (el && trig.current && el.contains(document.activeElement)) trig.current.focus({ preventScroll: true });
      if (el) el.setAttribute('inert', '');
      M.closing = true;
      M.grow.t = 0;
      M.wake && M.wake();
    }
  }, [open]);
  // Without a running renderer there is no drain to wait for: hide at once.
  R.useEffect(() => {
    if (!open && shown && !animating(live)) { M.closing = false; M.grow.snap(0); setShown(false); }
  }, [open, shown, live]);
  useIsoLayoutEffect(() => { M.side = placed.side; M.arrow = placed.arrow == null ? null : placed.arrow; M.wake && M.wake(); }, [placed.side, placed.arrow]);
  // Opening moves focus in: to the first focusable element, else the panel itself. Not on mount (defaultOpen).
  R.useEffect(() => {
    const was = wasOpen.current;
    wasOpen.current = open;
    const el = host.current;
    if (!open || was || !el) return;
    // The first element that actually takes focus (a hidden one refuses it), else the panel itself.
    const cands = Array.prototype.slice.call(el.querySelectorAll(FOCUSABLE)) as HTMLElement[];
    for (const c of cands) {
      if ((c as HTMLButtonElement).disabled) continue;
      c.focus({ preventScroll: true });
      if (document.activeElement === c) return;
    }
    el.focus({ preventScroll: true });
  }, [open]);
  // A press outside closes it and leaves focus where the press put it.
  R.useEffect(() => {
    if (!open) return;
    function onDown(e: PointerEvent) {
      const t = e.target as Node;
      if ((host.current && host.current.contains(t)) || (trig.current && trig.current.contains(t))) return;
      request(false);
    }
    document.addEventListener('pointerdown', onDown);
    return () => { document.removeEventListener('pointerdown', onDown); };
  }, [open]);

  function onKey(e: React.KeyboardEvent) {
    if (e.key === 'Escape' && openRef.current) { e.preventDefault(); e.stopPropagation(); request(false); }
  }
  function onBlur(e: React.FocusEvent) {
    // Focus moving out of the panel and its trigger (Tab past the end, Shift+Tab past the trigger) closes it. Focus on
    // the trigger keeps it open, so a press on the trigger toggles it once. A null target (the window lost focus) does not.
    const to = e.relatedTarget as Node | null;
    if (!to || (host.current && host.current.contains(to)) || (trig.current && trig.current.contains(to))) return;
    request(false);
  }

  const tp = (child && child.props) || {};
  const state = open ? 'open' : 'closed';
  const trigger = R.cloneElement(child, {
    ref: trigFork, 'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': panelId, 'data-state': state,
    onClick: chain(() => { request(!openRef.current); }, tp.onClick),
    onKeyDown: chain(onKey, tp.onKeyDown), onBlur: chain(onBlur, tp.onBlur)
  });
  const along = placed.side === 'top' || placed.side === 'bottom';
  const arrowStyle = placed.arrow == null ? undefined : along ? { left: placed.arrow } : { top: placed.arrow };
  const rest = omit(p, ['trigger', 'children', 'title', 'open', 'defaultOpen', 'onOpenChange', 'side', 'align', 'gap', 'showClose', 'alloy',
    'className', 'id', 'onKeyDown', 'onBlur']);
  return h(R.Fragment, null, trigger,
    h('div', Object.assign(rest, {
      ref: fork, id: panelId, role: 'dialog', tabIndex: -1, hidden: !vis,
      'aria-labelledby': p.title ? titleId : p['aria-labelledby'], 'aria-label': p.title ? undefined : p['aria-label'],
      'data-state': state, 'data-side': placed.side, 'data-align': placed.align,
      className: cx('ga-popover', !live && 'ga-flat', p.className),
      onKeyDown: chain(onKey, p.onKeyDown), onBlur: chain(onBlur, p.onBlur)
    }),
      metalCanvas(cvs),
      h('span', { ref: arrowEl, className: 'ga-popover__arrow', 'aria-hidden': true, style: arrowStyle }),
      h('div', { className: cx('ga-popover__surface', p.showClose && 'has-close') },
        p.title ? h('h2', { id: titleId, className: 'ga-popover__title' }, p.title) : null,
        h('div', { className: 'ga-popover__content' }, p.children),
        p.showClose ? h('button', { type: 'button', className: 'ga-popover__close', 'aria-label': g.strings.close, onClick: () => { request(false); } },
          h('svg', { viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': true },
            h('path', { d: 'M4 4l8 8M12 4l-8 8', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', fill: 'none' }))) : null)));
});
