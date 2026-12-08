import * as React from 'react';
import { h, useModel, useLatest, useMetal, metalCanvas, useIsoLayoutEffect, hoverPointer, useForkRef } from '../renderer/hooks';
import { Spring, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, localPoint, nextSeed, omit } from '../renderer/util';
import { useGallium } from '../provider';
import type { NavListItem, NavListLinkProps, NavListProps } from '../types';

const R = React;
const LEAN = 6, RADIUS = 14;
const LEAD: [number, number] = [420, 0.82], TRAIL: [number, number] = [230, 0.78];

const itemKey = (it: NavListItem) => (it.value != null ? it.value : it.href);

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
  const M = useModel(() => {
    const M: any = {
      bleed: 16, rip: [], seed: (nextSeed() * 5.3) % 61, idx: -2, lean: -1, on: false, row: false, rest: 1, rk: '',
      near: 0, far: 0, rad: RADIUS,
      a: new Spring(0, LEAD[0], LEAD[1]), b: new Spring(0, TRAIL[0], TRAIL[1]),
      box: (i: number): number[] | null => {
        const li = lis.current[i]; if (!li || !li.offsetWidth) return null;
        return [li.offsetLeft, li.offsetTop, li.offsetWidth, li.offsetHeight];
      },
      isRow: (): boolean => {
        const a = M.box(0), b = M.box(1);
        return a && b ? Math.abs(a[1] - b[1]) < 1 : !pr.current.vertical;
      },
      span: (i: number): number[] | null => {
        const r = M.box(i); if (!r) return null;
        return M.row ? [r[0], r[0] + r[2], r[1], r[1] + r[3]] : [r[1], r[1] + r[3], r[0], r[0] + r[2]];
      },
      radius: (i: number): number => {
        const li = lis.current[i], link = li && li.firstElementChild;
        const r = link ? parseFloat(getComputedStyle(link).borderTopLeftRadius) : NaN;
        return r >= 0 ? r : RADIUS;
      },
      measure: (snap: boolean) => {
        const el = host.current, was = M.row;
        if (el) { M.row = M.isRow(); el.setAttribute('data-axis', M.row ? 'row' : 'column'); }
        const s = M.idx >= 0 ? M.span(M.idx) : null;
        M.on = !!(s && el);
        if (!s) { M.wake && M.wake(); return; }
        let [a, b] = s;
        const turned = was !== M.row || !M.far;
        M.rest = b - a; M.near = s[2]; M.far = s[3]; M.rad = M.radius(M.idx);
        const t = M.lean >= 0 && M.lean !== M.idx ? M.span(M.lean) : null;
        if (t && t[2] < s[3] && t[3] > s[2]) {
          if (t[0] >= b) b += Math.min(LEAN, t[0] - b);
          else if (t[1] <= a) a -= Math.min(LEAN, a - t[1]);
        }
        if (snap || turned) { M.a.snap(a); M.b.snap(b); }
        else {
          const fwd = a + b > M.a.t + M.b.t;
          (fwd ? M.b : M.a).set(LEAD[0], LEAD[1]); (fwd ? M.a : M.b).set(TRAIL[0], TRAIL[1]);
          M.a.t = a; M.b.t = b;
        }
        M.wake && M.wake();
      },
      setLean: (i: number) => { if (M.lean !== i) { M.lean = i; M.measure(false); } },
      onResize: () => { M.measure(true); },
      step: (dt: number, now: number) => {
        const a = M.a.step(dt), b = M.b.step(dt);
        return ripplesAlive(M.rip, now) || a || b;
      },
      scene: (w: number, hh: number, B: number) => {
        if (!M.on) return { prims: [] };
        const a = M.a.x, b = Math.max(M.b.x, a + 2), len = b - a, half = len / 2, cross = (M.far - M.near) / 2;
        const thin = Math.sqrt(Math.min(1, M.rest / Math.max(len, 1)));
        const main = B + a + half, mid = B + M.near + cross, rad = Math.min(M.rad, half, cross);
        const x = M.row ? main : mid, y = M.row ? mid : main;
        return {
          prims: [[0, x, y, M.row ? half : cross, M.row ? cross : half, rad, 0.9 * Math.max(0.6, thin), 12, 0, 0.14, 0, 0]],
          k: 6, ripples: M.rip, wobble: 0.35, seed: M.seed, sag: 0.0002, shadow: 0.7, center: [x, y], alloy: pr.current.alloy
        };
      }
    };
    return M;
  });
  useIsoLayoutEffect(() => {
    if (M.idx !== sel || M.idx === -2) { const first = M.idx === -2 || !M.on; M.idx = sel; M.measure(first); M.rk = ''; }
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
    const said = hasCount && it.countLabel ? h(R.Fragment, null, ' ', h('span', { className: 'ga-vh' }, it.countLabel)) : null;
    const onIcon = stacked && it.icon != null;
    const count = hasCount ? h('span', { className: 'ga-nav__count', 'aria-hidden': onIcon ? true : undefined }, it.count, onIcon ? null : said) : null;
    const icon = it.icon != null ? h('span', { className: 'ga-nav__icon' },
      h('span', { className: 'ga-nav__glyph', 'aria-hidden': true }, it.icon), onIcon ? count : null) : null;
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
