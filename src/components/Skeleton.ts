import * as React from 'react';
import { h } from '../renderer/domHooks';
import { cx, omit } from '../renderer/util';
import type { SkeletonProps } from '../types';

const R = React;

function len(v: number | string | undefined): string | undefined {
  return v == null ? undefined : typeof v === 'number' ? v + 'px' : v;
}

/**
 * A matte loading placeholder. It is hidden from assistive technology: set aria-busy on the region that is loading.
 * Never metal: a page of metal placeholders would make metal the rule instead of the exception.
 */
export const Skeleton = R.forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(p, ref) {
  const variant = p.variant || 'text', animate = p.animate !== false;
  const lines = variant === 'text' ? Math.max(1, Math.floor(p.lines || 1)) : 0;
  const w = len(p.width), hh = len(p.height);
  const style: React.CSSProperties = Object.assign({}, p.style);
  if (variant === 'text') {
    if (w) style.width = w;
    if (hh) (style as any)['--ga-sk-line'] = hh;
  } else {
    const side = variant === 'circle' ? (w || hh) : undefined;
    style.width = side || w;
    style.height = side || hh;
  }
  const rest = omit(p, ['variant', 'width', 'height', 'lines', 'animate', 'className', 'style']);
  return h('div', Object.assign({ 'aria-hidden': true }, rest, {
    ref, style,
    className: cx('ga-skeleton', 'ga-skeleton--' + variant, p.className),
    'data-variant': variant, 'data-animate': animate ? '' : undefined
  }), lines ? Array.from({ length: lines }, (_, i) => h('span', { key: i, className: 'ga-skeleton__line' })) : null);
});
