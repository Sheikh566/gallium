import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useIsoLayoutEffect, useForkRef } from '../renderer/hooks';
import { Spring, LEAD, TRAIL, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, localPoint, nextSeed, omit } from '../renderer/util';
import { useGallium, fill } from '../provider';
import type { PaginationProps } from '../types';

const R = React;

function range(a: number, b: number): number[] { const r: number[] = []; for (let i = a; i <= b; i++) r.push(i); return r; }

/**
 * The pages to show: the first and last `boundaries` pages, `siblings` pages either side of the current one, and an
 * ellipsis for each gap of two or more (a gap of one shows that page instead). The list keeps the same length as the
 * current page moves, so the controls do not jump.
 */
export function pageItems(page: number, count: number, siblings = 1, boundaries = 1): Array<number | 'start-ellipsis' | 'end-ellipsis'> {
  if (count < 1) return [];
  const start = range(1, Math.min(boundaries, count));
  const end = range(Math.max(count - boundaries + 1, boundaries + 1), count);
  const sibStart = Math.max(Math.min(page - siblings, count - boundaries - siblings * 2 - 1), boundaries + 2);
  const sibEnd = Math.min(Math.max(page + siblings, boundaries + siblings * 2 + 2), end.length > 0 ? end[0] - 2 : count - 1);
  const out: Array<number | 'start-ellipsis' | 'end-ellipsis'> = start.slice();
  if (sibStart > boundaries + 2) out.push('start-ellipsis');
  else if (boundaries + 1 < count - boundaries) out.push(boundaries + 1);
  out.push(...range(sibStart, sibEnd));
  if (sibEnd < count - boundaries - 1) out.push('end-ellipsis');
  else if (count - boundaries > boundaries) out.push(count - boundaries);
  out.push(...end);
  // Small counts can repeat a page across the parts; keep the first of each.
  const seen: Record<string, boolean> = {};
  return out.filter((x) => (seen[x] ? false : (seen[x] = true)));
}

// One gallium bead sits under the current page number and flows to the next page, like Segmented's bead: its two ends
// ride lead and trail springs, so it stretches toward the new page and settles.
/** Page navigation: previous and next, page numbers with ellipses, and a bead under the current page. */
export const Pagination = R.forwardRef<HTMLElement, PaginationProps>(function Pagination(p, ref) {
  const g = useGallium();
  const count = Math.max(0, Math.floor(p.count || 0));
  const ctrl = p.page !== undefined;
  const st = R.useState(p.defaultPage || 1);
  const page = Math.max(1, Math.min(count || 1, ctrl ? p.page! : st[0]));
  const items = pageItems(page, count, p.siblings == null ? 1 : Math.max(0, p.siblings), p.boundaries == null ? 1 : Math.max(0, p.boundaries));
  const host = R.useRef<HTMLElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), cur = R.useRef<HTMLElement | null>(null), pr = useLatest(p);
  const M = useConst(() => {
    const M: any = {
      bleed: 16, rip: [], seed: (nextSeed() * 6.7) % 83, page: -1, cy: 18, r: 18, rest: 1, has: false,
      L: new Spring(0, LEAD[0], LEAD[1]), Rr: new Spring(0, TRAIL[0], TRAIL[1]),
      measure: (snap: boolean) => {
        const b = cur.current, hs = host.current;
        if (!b || !hs) { M.has = false; M.wake && M.wake(); return; }
        // Offsets relative to the host, whichever ancestors are positioned in between.
        let x = 0, y = 0, n: HTMLElement | null = b;
        while (n && n !== hs) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null; if (n && !hs.contains(n)) break; }
        M.r = b.offsetHeight / 2; M.cy = y + M.r;
        const l = x + M.r, r = x + b.offsetWidth - M.r;
        M.rest = Math.max(1, r - l);
        if (snap || !M.has) { M.L.snap(l); M.Rr.snap(r); }
        else {
          if (l > M.L.x) { M.Rr.set(LEAD[0], LEAD[1]); M.L.set(TRAIL[0], TRAIL[1]); } else { M.L.set(LEAD[0], LEAD[1]); M.Rr.set(TRAIL[0], TRAIL[1]); }
          M.L.t = l; M.Rr.t = r;
        }
        M.has = true;
        M.wake && M.wake();
      },
      onResize: () => { M.measure(true); },
      step: (dt: number, now: number) => { const a = M.L.step(dt), b = M.Rr.step(dt), c = ripplesAlive(M.rip, now); return a || b || c; },
      scene: (w: number, hh: number, B: number) => {
        if (!M.has || !M.r) return { prims: [] };
        const l = M.L.x, r = Math.max(M.Rr.x, l), len = r - l + 2 * M.r, rest = M.rest + 2 * M.r;
        const thin = Math.sqrt(Math.min(1, rest / Math.max(len, 1)));
        return {
          // A narrow meniscus leaves a wide flat top under the number, so it stays legible on a 36px bead.
          prims: [[1, B + l, B + M.cy, B + r, B + M.cy, M.r, 0.9 * Math.max(0.55, thin), Math.min(12, M.r * 0.42), 0, 0.1, 0, 0]],
          k: 6, ripples: M.rip, wobble: 0.5, seed: M.seed, sag: 0.0002, center: [B + (l + r) / 2, B + M.cy], shadow: 0.8,
          alloy: pr.current.alloy || M.alloy
        };
      }
    };
    return M;
  });
  M.alloy = g.alloy;
  useIsoLayoutEffect(() => {
    const first = M.page < 0;
    if (M.page !== page || first) { M.page = page; M.measure(first); }
  });
  const live = useMetal(host, cvs, M, [p.alloy || g.alloy]);
  function go(n: number) {
    if (n < 1 || n > count || n === page) return;
    if (!ctrl) st[1](n);
    p.onChange && p.onChange(n);
  }
  function ripple(e: React.PointerEvent) {
    if (!host.current) return;
    const l = localPoint(host.current as HTMLElement, e);
    addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, 1.2); M.wake && M.wake();
  }
  const pageLabel = p.pageLabel || ((n: number) => fill(g.strings.page, n));
  function control(n: number, key: string, content: React.ReactNode, label: string, cls: string, current: boolean, off: boolean) {
    const props: any = {
      key, className: cx('ga-pagination__btn', cls, current && 'is-current'), 'aria-label': label,
      'aria-current': current ? 'page' : undefined, 'data-state': current ? 'active' : undefined,
      onPointerDown: ripple
    };
    if (current) props.ref = (el: HTMLElement | null) => { cur.current = el; };
    if (p.href) {
      if (off) return h('a', Object.assign(props, { role: 'link', 'aria-disabled': true, 'data-disabled': '' }), content);
      return h('a', Object.assign(props, { href: p.href(n), onClick: () => { go(n); } }), content);
    }
    return h('button', Object.assign(props, { type: 'button', disabled: off || undefined, 'data-disabled': off ? '' : undefined, onClick: () => { go(n); } }), content);
  }
  const prevLabel = p.previousLabel || g.strings.previousPage, nextLabel = p.nextLabel || g.strings.nextPage;
  const chevron = (d: 'prev' | 'next') => h('svg', { className: 'ga-pagination__chevron', width: 20, height: 20, viewBox: '0 0 20 20', 'aria-hidden': true, focusable: 'false' },
    h('path', { d: d === 'prev' ? 'M12.5 4.5 7 10l5.5 5.5' : 'M7.5 4.5 13 10l-5.5 5.5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }));
  const fork = useForkRef(host, ref);
  if (!items.length) cur.current = null;
  const rest = omit(p, ['page', 'defaultPage', 'onChange', 'count', 'siblings', 'boundaries', 'href', 'previousLabel', 'nextLabel', 'pageLabel',
    'alloy', 'className', 'aria-label']);
  return h('nav', Object.assign(rest, {
    ref: fork, 'aria-label': p['aria-label'] || g.strings.pagination, className: cx('ga-pagination', !live && 'ga-flat', p.className)
  }), metalCanvas(cvs),
    h('ul', { className: 'ga-pagination__list' },
      h('li', { key: 'prev', className: 'ga-pagination__item' }, control(page - 1, 'prev', chevron('prev'), prevLabel, 'ga-pagination__btn--prev', false, page <= 1)),
      items.map((it) => typeof it === 'number'
        ? h('li', { key: it, className: 'ga-pagination__item' }, control(it, 'p' + it, it, pageLabel(it), 'ga-pagination__btn--page', it === page, false))
        : h('li', { key: it, className: 'ga-pagination__item ga-pagination__item--gap', 'aria-hidden': true }, h('span', { className: 'ga-pagination__gap' }, '…'))),
      h('li', { key: 'next', className: 'ga-pagination__item' }, control(page + 1, 'next', chevron('next'), nextLabel, 'ga-pagination__btn--next', false, page >= count))));
});
