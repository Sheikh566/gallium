import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas } from '../renderer/hooks';
import { cx, nextSeed, omit } from '../renderer/util';
import { useGallium } from '../provider';
import type { CardProps } from '../types';

const R = React;

// The accent drop is its own small component so a card without one registers no metal surface at all.
function Accent(p: { alloy?: string }): React.ReactElement {
  const host = R.useRef<HTMLSpanElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const M = useConst(() => ({
    bleed: 12, seed: (nextSeed() * 8.3) % 59,
    floorEl: () => host.current && host.current.parentElement,
    scene: (w: number, hh: number, B: number) => {
      const s = Math.min(w, hh), x = B + w / 2, y = B + hh / 2;
      return {
        prims: [[6, x, y + s * 0.08, s * 0.25, s * 0.07, s * 0.46, 0.85, -s * 0.4, 0, 0, 0, 0]], k: 2, center: [x, y] as [number, number],
        shadow: 0.7, small: true, tint: 0.5, alloy: pr.current.alloy
      };
    }
  } as any));
  const live = useMetal(host, cvs, M, [p.alloy], true);
  return h('span', { ref: host, className: cx('ga-card__accent', !live && 'ga-flat'), 'aria-hidden': true }, metalCanvas(cvs));
}

/**
 * A matte container: optional media, a title, a description, content and a footer of actions. With href the title is a
 * link whose hit area stretches over the whole card, while buttons in actions stay separately clickable.
 * ref reaches the root element.
 */
export const Card = R.forwardRef<HTMLElement, CardProps>(function Card(p, ref) {
  const g = useGallium();
  const titled = p.title != null && p.title !== false;
  const Root = p.as || (titled ? 'section' : 'div');
  const level = p.headingLevel || 3;
  // A link card needs a title: the title is the link. Without one, href does nothing rather than show a dead pointer.
  const link = !!p.href && titled;
  const interactive = !!(p.interactive || link);
  const rest = omit(p, ['title', 'headingLevel', 'description', 'media', 'actions', 'children', 'as', 'href', 'interactive', 'accent', 'alloy', 'className']);
  const title = titled ? h('h' + level, { className: 'ga-card__title' },
    p.href ? h('a', { href: p.href, className: 'ga-card__link' }, p.title) : p.title) : null;
  return h(Root, Object.assign(rest, {
    ref, className: cx('ga-card', interactive && 'ga-card--interactive', link && 'ga-card--link', p.media && 'ga-card--media', p.className)
  }),
    p.accent ? h(Accent, { alloy: p.alloy || g.alloy }) : null,
    p.media ? h('div', { className: 'ga-card__media' }, p.media) : null,
    titled || p.description || p.children != null ? h('div', { className: 'ga-card__body' },
      title,
      p.description ? h('p', { className: 'ga-card__desc' }, p.description) : null,
      p.children != null && p.children !== false ? h('div', { className: 'ga-card__content' }, p.children) : null) : null,
    p.actions ? h('div', { className: 'ga-card__actions' }, p.actions) : null);
});
