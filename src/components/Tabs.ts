import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useIsoLayoutEffect, useIdSafe, hoverPointer } from '../renderer/hooks';
import { Spring, LEAD, TRAIL, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, localPoint, nextSeed, omit } from '../renderer/util';
import { useGallium } from '../provider';
import type { TabsProps } from '../types';

const R = React;
// Inset of the thread from each side of the tab, its resting radius, and how far it leans toward a hovered tab.
const PAD = 14, TH = 2.6, LEAN = 14;

// A thin thread of gallium rests on the hairline under the selected tab. Its two ends ride lead and trail springs, so
// it stretches (and thins, keeping its volume) as it runs to the next tab, then pulls its tail in. Hovering a tab, or
// focusing one in manual activation, tugs the near end a little toward it. Labels stay on matte ground.
/** Tabs: a tab list over one visible panel (WAI-ARIA Tabs pattern). Arrow keys, Home and End skip disabled tabs and wrap. */
export const Tabs = R.forwardRef<HTMLDivElement, TabsProps>(function Tabs(p, ref) {
  const g = useGallium();
  const tabs = p.tabs || [];
  const manual = p.activation === 'manual';
  const firstOn = tabs.findIndex((t) => !t.disabled);
  const ctrl = p.value !== undefined;
  const st = R.useState<string | undefined>(p.defaultValue !== undefined ? p.defaultValue : firstOn >= 0 ? tabs[firstOn].value : undefined);
  const val = ctrl ? p.value : st[0];
  const sel = tabs.findIndex((t) => t.value === val);
  // The single tab stop: the selected tab, or the first enabled one when the selection is missing or disabled.
  const stop = sel >= 0 && !tabs[sel].disabled ? sel : firstOn;
  const alloy = p.alloy || g.alloy;
  const base = useIdSafe('ga-tabs');
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), btns = R.useRef<Array<HTMLButtonElement | null>>([]);
  const pr = useLatest({ alloy });
  const M = useConst(() => {
    const M: any = {
      bleed: 16, rip: [], seed: (nextSeed() * 3.7) % 53, idx: -2, lean: -1, cy: 40, rest: 1, on: false,
      L: new Spring(0, LEAD[0], LEAD[1]), Rr: new Spring(0, TRAIL[0], TRAIL[1]),
      // The thread's end-cap centres under tab i, in the list's own pixels.
      span: (i: number): number[] | null => {
        const b = btns.current[i]; if (!b) return null;
        const l = b.offsetLeft + PAD + TH;
        return [l, Math.max(l, b.offsetLeft + b.offsetWidth - PAD - TH)];
      },
      measure: (snap: boolean) => {
        const el = host.current, s = M.idx >= 0 ? M.span(M.idx) : null;
        M.on = !!(s && el);
        if (!s || !el) { M.wake && M.wake(); return; }
        // The thread rests 5px below its tab (in the list's bottom padding, or between wrapped rows).
        const b = btns.current[M.idx]!;
        M.cy = b.offsetTop + b.offsetHeight + 5;
        let l = s[0], r = s[1];
        M.rest = r - l;
        const t = M.lean >= 0 && M.lean !== M.idx ? M.span(M.lean) : null;
        if (t) { if (t[0] > r) r += Math.min(LEAN, t[0] - r); else if (t[1] < l) l -= Math.min(LEAN, l - t[1]); }
        if (snap) { M.L.snap(l); M.Rr.snap(r); }
        else {
          // The end facing the direction of travel leads; the other trails, which is the stretch.
          if (l + r > M.L.t + M.Rr.t) { M.Rr.set(LEAD[0], LEAD[1]); M.L.set(TRAIL[0], TRAIL[1]); } else { M.L.set(LEAD[0], LEAD[1]); M.Rr.set(TRAIL[0], TRAIL[1]); }
          M.L.t = l; M.Rr.t = r;
        }
        M.wake && M.wake();
      },
      setLean: (i: number) => { if (M.lean !== i) { M.lean = i; M.measure(false); } },
      onResize: () => { M.measure(true); },
      step: (dt: number, now: number) => { const a = M.L.step(dt), b = M.Rr.step(dt), c = ripplesAlive(M.rip, now); return a || b || c; },
      scene: (w: number, hh: number, B: number) => {
        if (!M.on) return { prims: [] };
        const l = Math.min(M.L.x, M.Rr.x), r = Math.max(M.L.x, M.Rr.x), y = B + M.cy;
        const thin = Math.sqrt(Math.min(1, (M.rest + 2 * TH) / Math.max(r - l + 2 * TH, 1))), rad = TH * Math.max(0.55, thin);
        return {
          prims: [[1, B + l, y, B + r, y, rad, 0.9, rad, 0, 0, 0, 0]],
          k: 4, ripples: M.rip, wobble: 0.3, seed: M.seed, shadow: 0.5, small: true, tint: 0.4,
          center: [B + (l + r) / 2, y], alloy: pr.current.alloy
        };
      }
    };
    return M;
  });
  useIsoLayoutEffect(() => {
    if (M.idx !== sel || M.idx === -2) { const first = M.idx === -2 || !M.on; M.idx = sel; M.measure(first); M.rk = ''; }
    // The selected tab moved or changed width without the list resizing (a label grew to "Inbox (12)"): follow it.
    const b = M.idx >= 0 ? btns.current[M.idx] : null, rk = b ? b.offsetLeft + ',' + b.offsetTop + ',' + b.offsetWidth : '';
    if (M.rk && rk !== M.rk) M.measure(false);
    M.rk = rk;
  });
  const live = useMetal(host, cvs, M, [alloy]);

  function choose(i: number) {
    const t = tabs[i]; if (!t || t.disabled || i === sel) return;
    if (!ctrl) st[1](t.value);
    p.onChange && p.onChange(t.value);
  }
  // The next enabled tab from `from` in direction d, wrapping; -1 when none is enabled.
  function next(from: number, d: number) {
    const n = tabs.length;
    for (let k = 1; k <= n; k++) { const i = ((from + d * k) % n + n) % n; if (!tabs[i].disabled) return i; }
    return -1;
  }
  function onKey(e: React.KeyboardEvent) {
    const i = btns.current.indexOf(e.target as HTMLButtonElement);
    if (i < 0) return;
    const rtl = !!host.current && getComputedStyle(host.current).direction === 'rtl';
    const fwd = rtl ? 'ArrowLeft' : 'ArrowRight', back = rtl ? 'ArrowRight' : 'ArrowLeft';
    let to: number;
    if (e.key === fwd) to = next(i, 1);
    else if (e.key === back) to = next(i, -1);
    else if (e.key === 'Home') to = next(-1, 1);
    else if (e.key === 'End') to = next(tabs.length, -1);
    else return;
    e.preventDefault();
    if (to < 0) return;
    btns.current[to] && btns.current[to]!.focus();
    if (!manual) choose(to);
  }

  const size = (p.size || g.size) === 'sm' ? 'sm' : 'md';
  const tabId = (i: number) => base + '-tab-' + i, panelId = (i: number) => base + '-panel-' + i;
  const rest = omit(p, ['tabs', 'value', 'defaultValue', 'onChange', 'activation', 'aria-label', 'aria-labelledby', 'size', 'keepMounted', 'alloy', 'className']);
  return h('div', Object.assign(rest, { ref, className: cx('ga-tabs', size === 'sm' && 'ga-tabs--sm', p.className) }),
    h('div', {
      ref: host, role: 'tablist', 'aria-label': p['aria-label'], 'aria-labelledby': p['aria-labelledby'], onKeyDown: onKey,
      className: cx('ga-tabs__list', !live && 'ga-flat')
    }, metalCanvas(cvs), tabs.map((t, i) => {
      const on = i === sel;
      return h('button', {
        key: t.value, id: tabId(i), type: 'button', role: 'tab', 'aria-selected': on, 'aria-controls': panelId(i),
        tabIndex: i === stop ? 0 : -1, disabled: t.disabled, 'data-state': on ? 'active' : 'inactive', 'data-disabled': t.disabled ? '' : undefined,
        ref: (el: HTMLButtonElement | null): void => { btns.current[i] = el; },
        className: cx('ga-tabs__tab', on && 'is-selected'),
        onClick: () => { choose(i); },
        onPointerDown: (e: React.PointerEvent) => {
          if (!host.current) return;
          const l = localPoint(host.current, e); addRipple(M.rip, l[0] + M.bleed, M.cy + M.bleed, 0.8); M.wake && M.wake();
        },
        onPointerEnter: (e: React.PointerEvent) => { if (hoverPointer(e) && !t.disabled) M.setLean(i); },
        onPointerLeave: () => { M.setLean(-1); },
        onFocus: () => { if (manual) M.setLean(i); },
        onBlur: () => { if (manual) M.setLean(-1); }
      }, t.label);
    })),
    // Every panel element exists, so each tab's aria-controls resolves; only the selected one is shown (and, unless
    // keepMounted, only it renders its content).
    tabs.map((t, i) => {
      const on = i === sel;
      return h('div', {
        key: t.value, id: panelId(i), role: 'tabpanel', 'aria-labelledby': tabId(i), tabIndex: 0, hidden: !on,
        'data-state': on ? 'active' : 'inactive', className: 'ga-tabs__panel'
      }, on || p.keepMounted ? t.content : null);
    }));
});
