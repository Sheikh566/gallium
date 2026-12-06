import type { ReactElement, ReactNode } from 'react';
import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useForkRef, hoverPointer, useReducedMotion } from '../renderer/hooks';
import { Spring, PRESS, addRipple, ripplesAlive } from '../renderer/spring';
import { RM } from '../renderer/motion';
import { cx, localPoint, omit, nextSeed, chain } from '../renderer/util';
import { useGallium } from '../provider';
import { Spinner } from './Spinner';
import type { ButtonProps } from '../types';

const R = React;
type El = HTMLButtonElement | HTMLAnchorElement;

const OWN = ['variant', 'size', 'alloy', 'shape', 'className', 'children', 'loading', 'loadingText', 'iconStart', 'iconEnd', 'disabled', 'type', 'href', 'onClick'];
const HANDLED = ['onPointerDown', 'onPointerUp', 'onPointerLeave', 'onPointerEnter', 'onPointerCancel', 'onKeyDown', 'onKeyUp', 'onBlur'];

// The parts both variants share: the element (button or link), its state attributes, the click guard and the label row.
function useShell(p: ButtonProps, liquidPulse: boolean) {
  const g = useGallium();
  const link = p.href != null;
  const busy = !!p.loading;
  const off = !!p.disabled;
  // A busy button stays focusable (aria-disabled, not disabled) so focus is not lost while it works.
  const inert = off || busy;
  function onClick(e: React.MouseEvent<El>) {
    // Blocks the click (and with it a form submit or a link's navigation) while disabled or loading.
    if (inert) { e.preventDefault(); return; }
    p.onClick && p.onClick(e as React.MouseEvent<HTMLButtonElement>);
  }
  const attrs: Record<string, unknown> = {
    'aria-busy': busy || undefined,
    'data-loading': busy ? '' : undefined, 'data-disabled': off ? '' : undefined,
    onClick
  };
  if (link) {
    // A disabled link loses its href, so it cannot navigate; role keeps it announced as a (dimmed) link.
    attrs.href = off ? undefined : p.href;
    attrs.role = off ? 'link' : undefined;
    attrs['aria-disabled'] = inert || undefined;
  } else {
    attrs.type = p.type || 'button';
    attrs.disabled = off;
    attrs['aria-disabled'] = busy && !off ? true : undefined;
  }
  const spin = busy && !liquidPulse ? h('span', { className: 'ga-btn__icon ga-btn__spinner', 'aria-hidden': true }, h(Spinner, { size: 18, alloy: p.alloy })) : null;
  const icon = (n: ReactNode, end?: boolean) => n == null || n === false ? null : h('span', { className: cx('ga-btn__icon', end && 'ga-btn__icon--end'), 'aria-hidden': true }, n);
  const label = h('span', { className: 'ga-btn__label' },
    spin || icon(p.iconStart),
    p.children,
    icon(p.iconEnd, true),
    busy ? h('span', { className: 'ga-vh' }, ', ' + (p.loadingText || g.strings.loading)) : null);
  const tag = link ? 'a' : 'button';
  const size = p.size || g.size || 'md';
  return { g, link, busy, off, inert, attrs, label, tag, size, alloy: p.alloy || g.alloy };
}

function QuietButton({ p, fref }: { p: ButtonProps; fref: React.Ref<El> }): ReactElement {
  const s = useShell(p, false);
  return h(s.tag, Object.assign(omit(p, OWN), s.attrs, {
    ref: fref,
    className: cx('ga-btn', 'ga-btn--quiet', 'ga-btn--' + s.size, p.shape === 'circle' && 'ga-btn--circle', p.className)
  }), s.label);
}

function MetalButton({ p, fref }: { p: ButtonProps; fref: React.Ref<El> }): ReactElement {
  const host = R.useRef<El>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const g = useGallium();
  const M = useConst(() => {
    const M: any = {
      bleed: 22, spread: new Spring(0, PRESS[0], PRESS[1]), swell: new Spring(1, 220, 0.5), rip: [], seed: (nextSeed() * 13.7) % 97,
      busy: false, nextPulse: 0, alloy: undefined,
      // While loading, the puddle breathes and sends a slow ripple out from its centre.
      step: (dt: number, now: number) => {
        const a = M.spread.step(dt), b = M.swell.step(dt);
        let d = false;
        if (M.busy && !RM) {
          d = true;
          if (now >= M.nextPulse) {
            const el = host.current;
            if (el) addRipple(M.rip, M.bleed + el.offsetWidth / 2, M.bleed + el.offsetHeight / 2, 1.4);
            M.nextPulse = now + 900;
          }
        }
        const c = ripplesAlive(M.rip, now);
        return a || b || c || d;
      },
      scene: (w: number, hh: number, B: number, now: number) => {
        const q = pr.current, s = M.spread.x, x = B + w / 2, y = B + hh / 2, r = q.shape === 'rect' ? 14 : hh / 2;
        const breathe = M.busy && !RM ? 1 + 0.07 * Math.sin(now / 1000 * 5.2) : 1;
        const dim = q.disabled ? 0.45 : M.busy ? 0.8 : 1;
        return {
          prims: [[0, x, y, w / 2 + s, hh / 2 + s * 0.5, r + s * 0.5, 0.95 * M.swell.x * breathe, 12, 0, 0.18, 0, 0]],
          k: 8, ripples: M.rip, wobble: 0.9, seed: M.seed, sag: 0.00022, center: [x, y], alpha: dim, alloy: q.alloy || M.alloy
        };
      }
    };
    return M;
  });
  M.alloy = g.alloy;
  const busy = !!p.loading;
  if (M.busy !== busy) { M.busy = busy; M.nextPulse = 0; if (busy) { M.spread.t = 0; M.swell.t = 1; } M.wake && M.wake(); }
  const live = useMetal(host as React.RefObject<HTMLElement>, cvs, M, [p.disabled, p.alloy || g.alloy, p.shape, busy]);
  // The pulse shows the wait while the renderer runs; in the flat fallback and under reduced motion a Spinner does.
  const rm = useReducedMotion();
  const s = useShell(p, live && !rm);
  const fork = useForkRef<El>(host, fref);
  const quietPress = s.inert;
  function local(e: { clientX: number; clientY: number }) { const l = localPoint(host.current!, e); return [l[0] + M.bleed, l[1] + M.bleed]; }
  function press(x: number, y: number) { addRipple(M.rip, x, y, 2.4); M.spread.t = 2.6; M.wake && M.wake(); }
  function release() { M.spread.t = 0; M.wake && M.wake(); }
  const activates = (k: string) => k === 'Enter' || (!s.link && k === ' ');
  return h(s.tag, Object.assign(omit(p, OWN.concat(HANDLED)), s.attrs, {
    ref: fork,
    className: cx('ga-btn', 'ga-btn--liquid', 'ga-btn--' + s.size, p.shape === 'rect' && 'ga-btn--rect', p.shape === 'circle' && 'ga-btn--circle', !live && 'ga-flat', p.className),
    onPointerDown: chain((e: React.PointerEvent<El>) => { if (!quietPress) { const l = local(e); press(l[0], l[1]); } }, p.onPointerDown as any),
    onPointerUp: chain(() => { release(); }, p.onPointerUp as any),
    onPointerCancel: chain(() => { release(); M.swell.t = 1; }, p.onPointerCancel as any),
    onPointerLeave: chain(() => { release(); M.swell.t = 1; M.wake && M.wake(); }, p.onPointerLeave as any),
    onBlur: chain(() => { release(); }, p.onBlur as any),
    // Hover swell only for a mouse or pen: on touch it would flash on every tap.
    onPointerEnter: chain((e: React.PointerEvent<El>) => { if (!quietPress && hoverPointer(e)) { M.swell.t = 1.14; M.wake && M.wake(); } }, p.onPointerEnter as any),
    onKeyDown: chain((e: React.KeyboardEvent<El>) => {
      if (!quietPress && !e.repeat && activates(e.key)) { const el = host.current!; press(M.bleed + el.offsetWidth / 2, M.bleed + el.offsetHeight / 2); }
    }, p.onKeyDown as any),
    onKeyUp: chain(() => { release(); }, p.onKeyUp as any)
  }), metalCanvas(cvs), s.label);
}

/**
 * A gallium puddle that spreads under the press, or a matte text button with variant="quiet". With href it renders an
 * <a> with the same look. ref reaches the <button> (or <a>); other attributes and handlers go on it too.
 */
export const Button = R.forwardRef<El, ButtonProps>(function Button(p, ref) {
  // The metal registers its host once, on mount: switching between <button> and <a> replaces that host, so remount.
  return p.variant === 'quiet' ? h(QuietButton, { p, fref: ref }) : h(MetalButton, { key: p.href != null ? 'a' : 'button', p, fref: ref });
});
