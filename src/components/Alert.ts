import * as React from 'react';
import { h, useModel, useMetal, metalCanvas } from '../renderer/hooks';
import { cx, nextSeed, omit } from '../renderer/util';
import { useGallium } from '../provider';
import type { AlertProps } from '../types';

const R = React;

const URGENT: Record<string, boolean> = { error: true, warning: true };

/** An inline status message on a matte (or oxide-wash) panel, with a gallium bead for its status dot. ref reaches the root. */
export const Alert = R.forwardRef<HTMLDivElement, AlertProps>(function Alert(p, ref) {
  const g = useGallium();
  const host = R.useRef<HTMLSpanElement>(null), cvs = R.useRef<HTMLCanvasElement>(null);
  const M = useModel(() => ({
    bleed: 8, seed: (nextSeed() * 3.1) % 61,
    floorEl: () => host.current && host.current.parentElement,
    scene: (w: number, hh: number, B: number) => {
      const x = B + w / 2, y = B + hh / 2;
      return { prims: [[1, x, y, x, y, w / 2, 1, w / 2, 0, 0, 0, 0]], k: 1, center: [x, y] as [number, number], shadow: 0.7, small: true, tint: 0.6 };
    }
  } as any));
  const tone = p.tone || 'info';
  const live = useMetal(host, cvs, M, [tone], true);
  const rest = omit(p, ['tone', 'title', 'children', 'action', 'onDismiss', 'className', 'role']);
  return h('div', Object.assign(rest, {
    ref, role: p.role || (URGENT[tone] ? 'alert' : 'status'), 'data-tone': tone,
    className: cx('ga-alert', 'ga-alert--' + tone, p.onDismiss && 'ga-alert--dismissible', p.className)
  }),
    h('span', { ref: host, className: cx('ga-alert__bead', !live && 'ga-flat'), 'aria-hidden': true }, metalCanvas(cvs)),
    h('div', { className: 'ga-alert__body' },
      p.title ? h('div', { className: 'ga-alert__title' }, p.title) : null,
      p.children != null && p.children !== false ? h('div', { className: 'ga-alert__desc' }, p.children) : null),
    p.action ? h('div', { className: 'ga-alert__action' }, p.action) : null,
    p.onDismiss ? h('button', { type: 'button', className: 'ga-alert__close', 'aria-label': g.strings.close, onClick: p.onDismiss },
      h('svg', { viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'M4 4l8 8M12 4l-8 8', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', fill: 'none' }))) : null);
});
