import * as React from 'react';
import { h, useIsoLayoutEffect } from '../renderer/hooks';
import { cx, omit } from '../renderer/util';
import { useGallium, fill } from '../provider';
import type { BreadcrumbItem, BreadcrumbsProps } from '../types';

const R = React;

/**
 * A matte trail of links to the current page, following the breadcrumb pattern: a navigation landmark around an ordered
 * list, the last item marked aria-current="page". With maxItems, the middle collapses into a button that expands it.
 */
export const Breadcrumbs = R.forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(p, ref) {
  const g = useGallium();
  const items: BreadcrumbItem[] = p.items || [];
  const [expanded, setExpanded] = R.useState(false);
  const links = R.useRef<Array<HTMLElement | null>>([]), focusTo = R.useRef(-1);
  const max = p.maxItems == null ? Infinity : Math.max(2, Math.floor(p.maxItems));
  const collapse = !expanded && items.length > max;
  // Keep the first item and the last (max - 1), so the current page and its parents stay visible.
  const tail = collapse ? max - 1 : 0;
  const hiddenFrom = 1, hiddenTo = items.length - tail; // [hiddenFrom, hiddenTo) is collapsed
  useIsoLayoutEffect(() => {
    // After expanding, focus the first item that was hidden, so keyboard users land where the ellipsis was.
    if (focusTo.current >= 0) { const el = links.current[focusTo.current]; focusTo.current = -1; if (el) el.focus(); }
  });
  function crumb(it: BreadcrumbItem, i: number) {
    const last = i === items.length - 1;
    const setRef = (el: HTMLElement | null): void => { links.current[i] = el; };
    let inner: React.ReactNode;
    if (last) inner = h('span', { ref: setRef, className: 'ga-crumbs__current', 'aria-current': 'page' }, it.label);
    else if (it.href != null) inner = h('a', { ref: setRef, href: it.href, onClick: it.onClick, className: 'ga-crumbs__link' }, it.label);
    else if (it.onClick) inner = h('button', { ref: setRef, type: 'button', onClick: it.onClick, className: 'ga-crumbs__link ga-crumbs__link--button' }, it.label);
    else inner = h('span', { ref: setRef, className: 'ga-crumbs__text', tabIndex: -1 }, it.label);
    return h('li', { key: i, className: 'ga-crumbs__item', 'data-state': last ? 'current' : undefined }, inner);
  }
  const list: React.ReactNode[] = [];
  items.forEach((it, i) => {
    if (collapse && i >= hiddenFrom && i < hiddenTo) {
      if (i === hiddenFrom) {
        const n = hiddenTo - hiddenFrom;
        list.push(h('li', { key: 'more', className: 'ga-crumbs__item ga-crumbs__item--more' },
          h('button', {
            type: 'button', className: 'ga-crumbs__more', 'aria-expanded': false,
            'aria-label': p.expandLabel ? p.expandLabel : fill(g.strings.showMore, n),
            onClick: () => { focusTo.current = hiddenFrom; setExpanded(true); }
          }, h('span', { 'aria-hidden': true }, '…'))));
      }
      return;
    }
    list.push(crumb(it, i));
  });
  const rest = omit(p, ['items', 'maxItems', 'expandLabel', 'className', 'aria-label']);
  return h('nav', Object.assign(rest, { ref, 'aria-label': p['aria-label'] || g.strings.breadcrumb, className: cx('ga-crumbs', p.className) }),
    h('ol', { className: 'ga-crumbs__list' }, list));
});
