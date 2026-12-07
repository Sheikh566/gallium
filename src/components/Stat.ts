import * as React from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { h } from '../renderer/domHooks';
import { cx, omit } from '../renderer/util';
import { Skeleton } from './Skeleton';

const R = React;

export type StatTone = 'neutral' | 'patina' | 'brass' | 'rust';
export type StatDirection = 'up' | 'down' | 'flat';

export interface StatProps extends HTMLAttributes<HTMLDivElement> {
  /** What is measured; also the tile's accessible name. */
  label: ReactNode;
  /** The figure, set in tabular monospace. */
  value: ReactNode;
  /** The change, e.g. "+4.2%" or "-12 ms". Write the sign into the text: the arrow is not read. */
  delta?: ReactNode;
  /** Default 'neutral'. Colour is never the only signal: the delta's text carries the meaning. */
  deltaTone?: StatTone;
  /** Draws an arrow beside the delta (hidden from assistive technology). */
  deltaDirection?: StatDirection;
  /** Context for the delta, e.g. "vs. previous 7 days". */
  hint?: ReactNode;
  icon?: ReactNode;
  /** A slot for an inline sparkline. */
  chart?: ReactNode;
  /** Shows matte placeholders for the value, delta and hint, and sets aria-busy. */
  loading?: boolean;
  /** Default 'md'. */
  size?: 'sm' | 'md' | 'lg';
}

const ARROWS: Record<StatDirection, string> = {
  up: 'M3.5 9.5 8 5l4.5 4.5',
  down: 'M3.5 6.5 8 11l4.5-4.5',
  flat: 'M3.5 8h9'
};

/**
 * Stat: a matte KPI tile with a label, a figure, an optional delta and hint, an icon and a sparkline slot. It is a group
 * named by its label, so "Throughput, group" leads into the figure. ref reaches the root element.
 */
export const Stat = R.forwardRef<HTMLDivElement, StatProps>(function Stat(p, ref) {
  const size = p.size || 'md', tone = p.deltaTone || 'neutral', loading = !!p.loading;
  const labelId = R.useId() + 'label';
  const hasDelta = p.delta != null && p.delta !== false;
  const hasHint = p.hint != null && p.hint !== false;
  const rest = omit(p, ['label', 'value', 'delta', 'deltaTone', 'deltaDirection', 'hint', 'icon', 'chart', 'loading', 'size', 'className']);

  const arrow = p.deltaDirection ? h('svg', {
    className: 'ga-stat__arrow', width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true, focusable: 'false'
  }, h('path', { d: ARROWS[p.deltaDirection], stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' })) : null;

  const foot = loading
    ? (hasDelta || hasHint ? h('div', { className: 'ga-stat__foot' }, h(Skeleton, { width: '60%' })) : null)
    : (hasDelta || hasHint ? h('div', { className: 'ga-stat__foot' },
      hasDelta ? h('span', { className: 'ga-stat__delta', 'data-tone': tone, 'data-direction': p.deltaDirection }, arrow, h('span', null, p.delta)) : null,
      hasDelta && hasHint ? ' ' : null,
      hasHint ? h('span', { className: 'ga-stat__hint' }, p.hint) : null) : null);

  return h('div', Object.assign({ role: 'group', 'aria-labelledby': labelId }, rest, {
    ref,
    className: cx('ga-stat', 'ga-stat--' + size, p.className),
    'data-size': size,
    'aria-busy': loading ? true : rest['aria-busy']
  }),
    h('div', { className: 'ga-stat__head' },
      h('span', { id: labelId, className: 'ga-stat__label' }, p.label),
      p.icon != null ? h('span', { className: 'ga-stat__icon', 'aria-hidden': true }, p.icon) : null),
    loading
      ? h('div', { className: 'ga-stat__value' }, h(Skeleton, { variant: 'rect', className: 'ga-stat__skeleton', width: '50%' }))
      : h('div', { className: 'ga-stat__value' }, p.value),
    foot,
    p.chart != null && p.chart !== false ? h('div', { className: 'ga-stat__chart' }, p.chart) : null);
});
