import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useIsoLayoutEffect, hoverPointer, useForkRef } from '../renderer/hooks';
import { Spring, LEAD, TRAIL, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, localPoint, nextSeed, omit } from '../renderer/util';
import { useGallium } from '../provider';
import type { NavListItem, NavListLinkProps, NavListProps } from '../types';

const R = React;
// The thread's resting radius; its centre's inset from the item's edge; how far its ends stop short of the item's
// ends along it (in a column, then in a row); and how far it leans toward a hovered item.
const TH = 2.6, INSET = 5, PAD_COL = 10, PAD_ROW = 14, LEAN = 10;

const itemKey = (it: NavListItem) => (it.value != null ? it.value : it.href);

// The current item sits in a matte well, and a short thread of gallium lies in that well: along its start edge in a
// column, along its bottom in a row. The thread's ends ride lead and trail springs, so it stretches (and thins) as it
// runs to the next current item, and leans toward a hovered one. Labels, icons and counts stay on matte.
/**
 * NavList: a navigation landmark around a list of links, for a sidebar, a drawer or a tab bar. The current page's item
 * gets aria-current="page". Links keep their native behaviour (Tab order, open in a new tab); there is no roving focus.
 */
export const NavList = R.forwardRef<HTMLElement, NavListProps>(function NavList(p, ref) {
  const g = useGallium();
  const items = p.items || [];
  const sel = p.value == null ? -1 : items.findIndex((it) => itemKey(it) === p.value);
  const alloy = p.alloy || g.alloy;
  const vertical = p.orientation !== 'horizontal';
  const stacked = !vertical && p.layout === 'stacked';
  const host = R.useRef<HTMLElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), lis = R.useRef<Array<HTMLLIElement | null>>([]);
  const setHost = useForkRef(host, ref);
  const pr = useLatest({ alloy, vertical });
  const M = useConst(() => {
    const M: any = {
      bleed: 16, rip: [], seed: (nextSeed() * 5.3) % 61, idx: -2, lean: -1, on: false, row: false, rest: 1, rk: '',
      // The thread's two ends, each a point: a (top or start) and b (bottom or end).
      ax: new Spring(0, LEAD[0], LEAD[1]), ay: new Spring(0, LEAD[0], LEAD[1]),
      bx: new Spring(0, TRAIL[0], TRAIL[1]), by: new Spring(0, TRAIL[0], TRAIL[1]),
      box: (i: number): number[] | null => {
        const li = lis.current[i]; if (!li || !li.offsetWidth) return null;
        return [li.offsetLeft, li.offsetTop, li.offsetWidth, li.offsetHeight];
      },
      // Laid out in a row? Read from the items themselves, so a stylesheet that turns the list at a breakpoint is followed.
      isRow: (): boolean => {
        const a = M.box(0), b = M.box(1);
        return a && b ? Math.abs(a[1] - b[1]) < 1 : !pr.current.vertical;
      },
      // The thread's end-cap centres for item i: [ax, ay, bx, by] in the host's own pixels.
      ends: (i: number): number[] | null => {
        const r = M.box(i); if (!r) return null;
        const [x, y, w, hh] = r;
        if (M.row) {
          const cy = y + hh - INSET, l = x + PAD_ROW + TH;
          return [l, cy, Math.max(l, x + w - PAD_ROW - TH), cy];
        }
        const cx0 = M.rtl ? x + w - INSET : x + INSET, t = y + PAD_COL + TH;
        return [cx0, t, cx0, Math.max(t, y + hh - PAD_COL - TH)];
      },
      measure: (snap: boolean) => {
        const el = host.current;
        if (el) { M.rtl = getComputedStyle(el).direction === 'rtl'; M.row = M.isRow(); el.setAttribute('data-axis', M.row ? 'row' : 'column'); }
        const e = M.idx >= 0 ? M.ends(M.idx) : null;
        M.on = !!(e && el);
        if (!e) { M.wake && M.wake(); return; }
        let [ax, ay, bx, by] = e;
        const main = M.row ? 0 : 1; // the coordinate along the thread
        M.rest = M.row ? bx - ax : by - ay;
        const t = M.lean >= 0 && M.lean !== M.idx ? M.ends(M.lean) : null;
        if (t) {
          const a = main ? ay : ax, b = main ? by : bx, ta = main ? t[1] : t[0], tb = main ? t[3] : t[2];
          // Lean along the thread only when the hovered item lies along it (the next row in a column, say).
          if (ta > b) { const d = Math.min(LEAN, ta - b); if (main) by += d; else bx += d; }
          else if (tb < a) { const d = Math.min(LEAN, a - tb); if (main) ay -= d; else ax -= d; }
        }
        if (snap) { M.ax.snap(ax); M.ay.snap(ay); M.bx.snap(bx); M.by.snap(by); }
        else {
          // The end facing the direction of travel leads; the other trails, which is the stretch.
          const fwd = main ? ay + by > M.ay.t + M.by.t : ax + bx > M.ax.t + M.bx.t;
          const lead = fwd ? [M.bx, M.by] : [M.ax, M.ay], trail = fwd ? [M.ax, M.ay] : [M.bx, M.by];
          for (const s of lead) s.set(LEAD[0], LEAD[1]);
          for (const s of trail) s.set(TRAIL[0], TRAIL[1]);
          M.ax.t = ax; M.ay.t = ay; M.bx.t = bx; M.by.t = by;
        }
        M.wake && M.wake();
      },
      setLean: (i: number) => { if (M.lean !== i) { M.lean = i; M.measure(false); } },
      onResize: () => { M.measure(true); },
      step: (dt: number, now: number) => {
        let moving = false;
        for (const s of [M.ax, M.ay, M.bx, M.by]) moving = s.step(dt) || moving;
        return ripplesAlive(M.rip, now) || moving;
      },
      scene: (w: number, hh: number, B: number) => {
        if (!M.on) return { prims: [] };
        const ax = M.ax.x, ay = M.ay.x, bx = M.bx.x, by = M.by.x;
        const len = Math.hypot(bx - ax, by - ay);
        // Stretched, the thread thins to keep its volume, but never below about half its resting width.
        const thin = Math.sqrt(Math.min(1, (M.rest + 2 * TH) / Math.max(len + 2 * TH, 1))), rad = TH * Math.max(0.55, thin);
        return {
          prims: [[1, B + ax, B + ay, B + bx, B + by, rad, 0.9, rad, 0, 0, 0, 0]],
          k: 4, ripples: M.rip, wobble: 0.3, seed: M.seed, shadow: 0.5, small: true, tint: 0.4,
          center: [B + (ax + bx) / 2, B + (ay + by) / 2], alloy: pr.current.alloy
        };
      }
    };
    return M;
  });
  useIsoLayoutEffect(() => {
    if (M.idx !== sel || M.idx === -2) { const first = M.idx === -2 || !M.on; M.idx = sel; M.measure(first); M.rk = ''; }
    // The current item moved or changed size without the list resizing (a count grew from 9 to 10): follow it.
    const r = M.idx >= 0 ? M.box(M.idx) : null, rk = r ? r.join(',') : '';
    if (M.rk && rk !== M.rk) M.measure(false);
    M.rk = rk;
  });
  const live = useMetal(host, cvs, M, [alloy]);

  function ripple(e: React.PointerEvent<HTMLElement>) {
    if (!host.current) return;
    const l = localPoint(host.current, e); addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, 0.6); M.wake && M.wake();
  }

  function item(it: NavListItem, i: number) {
    const on = i === sel, off = !!it.disabled;
    const hasCount = it.count != null && it.count !== '';
    // The space sits outside the hidden span: a name calculation trims the ends of each element's text.
    const said = hasCount && it.countLabel ? h(R.Fragment, null, ' ', h('span', { className: 'ga-vh' }, it.countLabel)) : null;
    // Stacked, the count sits on the icon's corner, so it stays with the icon at any width. It is drawn there but read
    // after the label, so the name is "Batches 13 active" either way.
    const onIcon = stacked && it.icon != null;
    const count = hasCount ? h('span', { className: 'ga-nav__count', 'aria-hidden': onIcon ? true : undefined }, it.count, onIcon ? null : said) : null;
    const icon = it.icon != null ? h('span', { className: 'ga-nav__icon' },
      h('span', { className: 'ga-nav__glyph', 'aria-hidden': true }, it.icon), onIcon ? count : null) : null;
    // The space keeps the label and the count apart in the accessible name; a flex container does not draw it.
    const children = [icon, h('span', { className: 'ga-nav__label' }, it.label), hasCount ? ' ' : null,
      onIcon ? (hasCount ? h('span', { className: 'ga-vh' }, String(it.count), said) : null) : count];
    const common = {
      className: cx('ga-nav__link', on && 'is-current'),
      'data-state': (on ? 'active' : 'inactive') as 'active' | 'inactive',
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => { if (!off) ripple(e); },
      onPointerEnter: (e: React.PointerEvent<HTMLElement>) => { if (hoverPointer(e) && !off) M.setLean(i); },
      onPointerLeave: () => { M.setLean(-1); }
    };
    let el: React.ReactElement;
    if (off) {
      // A disabled item is a link without an href: not followed, not in the Tab order, and announced as disabled.
      el = h('a', Object.assign({}, common, {
        role: 'link', 'aria-disabled': true, 'data-disabled': '', 'aria-current': on ? 'page' : undefined
      }), ...children);
    } else if (it.href != null) {
      const props: NavListLinkProps = Object.assign({}, common, {
        href: it.href, 'aria-current': on ? ('page' as const) : undefined, onClick: it.onClick, children: h(R.Fragment, null, ...children)
      });
      el = p.renderLink ? p.renderLink(it, props) : h('a', omit(props, ['children']), props.children);
    } else {
      el = h('button', Object.assign({}, common, { type: 'button', onClick: it.onClick, 'aria-current': on ? 'page' : undefined }), ...children);
    }
    return h('li', { key: itemKey(it) != null ? itemKey(it) : i, className: 'ga-nav__item', ref: (n: HTMLLIElement | null): void => { lis.current[i] = n; } }, el);
  }

  const rest = omit(p, ['items', 'value', 'orientation', 'layout', 'renderLink', 'alloy', 'className']);
  lis.current.length = items.length;
  return h('nav', Object.assign(rest, {
    ref: setHost,
    className: cx('ga-nav', vertical ? 'ga-nav--vertical' : 'ga-nav--horizontal', stacked && 'ga-nav--stacked', !live && 'ga-flat', p.className),
    'data-orientation': vertical ? 'vertical' : 'horizontal'
  }), metalCanvas(cvs), h('ul', { className: 'ga-nav__list' }, items.map(item)));
});
