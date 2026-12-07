import * as React from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { h } from '../renderer/domHooks';
import { cx, omit } from '../renderer/util';

const R = React;

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** Decorative; hidden from assistive technology. */
  icon?: ReactNode;
  /** The primary call to action, e.g. a Button. */
  action?: ReactNode;
  secondaryAction?: ReactNode;
  /** Default 'neutral'. 'rust' marks an error and makes the block an alert, so it is announced when it appears. */
  tone?: 'neutral' | 'rust' | 'brass' | 'patina';
  /** Tighter spacing, for a table body or a card. */
  compact?: boolean;
  /** Default 3. */
  headingLevel?: 2 | 3 | 4;
}

/**
 * EmptyState: a matte placeholder for no data yet, no results, or a failed load with a retry. A heading, an optional
 * description and icon, and up to two actions. ref reaches the root element.
 */
export const EmptyState = R.forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(p, ref) {
  const tone = p.tone || 'neutral', level = p.headingLevel || 3;
  const hasAction = p.action != null && p.action !== false, hasSecondary = p.secondaryAction != null && p.secondaryAction !== false;
  const rest = omit(p, ['title', 'description', 'icon', 'action', 'secondaryAction', 'tone', 'compact', 'headingLevel', 'className']);
  return h('div', Object.assign({ role: tone === 'rust' ? 'alert' : undefined }, rest, {
    ref,
    className: cx('ga-empty', p.compact && 'ga-empty--compact', p.className),
    'data-tone': tone
  }),
    p.icon != null ? h('div', { className: 'ga-empty__icon', 'aria-hidden': true }, p.icon) : null,
    h('h' + level, { className: 'ga-empty__title' }, p.title),
    p.description != null && p.description !== false ? h('div', { className: 'ga-empty__desc' }, p.description) : null,
    hasAction || hasSecondary ? h('div', { className: 'ga-empty__actions' },
      hasAction ? p.action : null, hasSecondary ? p.secondaryAction : null) : null);
});
