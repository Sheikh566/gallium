import * as React from 'react';
import { h, useConst, useMetal, metalCanvas, useIsoLayoutEffect } from '../renderer/hooks';
import { cx, nextSeed, omit } from '../renderer/util';
import { useGallium } from '../provider';
import type { AvatarProps } from '../types';

const R = React;

const SIZES: Record<string, number> = { sm: 28, md: 40, lg: 56 };

/** Up to two initials: the first letters of the first and last words. */
export function initials(name: string | undefined): string {
  const words = (name || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  const first = Array.from(words[0])[0] || '', last = words.length > 1 ? Array.from(words[words.length - 1])[0] || '' : '';
  return (first + last).toLocaleUpperCase();
}

// The status dot: a small gallium bead that reflects the oxide wash around it, like Badge's bead. Its own component, so
// the surface registers when the status appears and unregisters when it goes.
function StatusBead(p: { status: string; label: string }) {
  const host = R.useRef<HTMLSpanElement>(null), cvs = R.useRef<HTMLCanvasElement>(null);
  const M = useConst(() => {
    const M: any = {
      bleed: 8, seed: (nextSeed() * 3.9) % 53, status: p.status,
      floorEl: () => host.current && host.current.parentElement,
      scene: (w: number, hh: number, B: number) => {
        const x = B + w / 2, y = B + hh / 2, r = w / 2;
        return { prims: [[1, x, y, x, y, r, 1, r, 0, 0, 0, 0]], k: 1, center: [x, y], shadow: 0.6, small: true, tint: 0.6, alpha: M.status === 'offline' ? 0.55 : 1 };
      }
    };
    return M;
  });
  useIsoLayoutEffect(() => { M.status = p.status; });
  const live = useMetal(host, cvs, M, [p.status], true);
  return h('span', { className: 'ga-avatar__status', 'data-status': p.status },
    h('span', { ref: host, className: cx('ga-avatar__bead', !live && 'ga-flat'), 'aria-hidden': true }, metalCanvas(cvs)),
    h('span', { className: 'ga-avatar__sr' }, p.label));
}

/** A matte portrait: the image, or initials when there is none or it fails to load. An optional status bead. */
export const Avatar = R.forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(p, ref) {
  const g = useGallium();
  // Remember which src failed, so a new src gets a fresh try.
  const [failedSrc, setFailedSrc] = R.useState<string | null>(null);
  const failed = !!p.src && failedSrc === p.src;
  // An image that failed while the page was server-rendered, before React attached onError, is caught on mount.
  const img = R.useRef<HTMLImageElement>(null);
  R.useEffect(() => { const el = img.current; if (el && p.src && el.complete && el.naturalWidth === 0) setFailedSrc(p.src); }, [p.src]);
  const size = p.size == null ? (g.size || 'md') : p.size;
  const px = typeof size === 'number' ? size : SIZES[size] || SIZES.md;
  const shape = p.shape || 'circle', showImg = !!p.src && !failed;
  const decorative = p.alt === '';
  const style: React.CSSProperties = Object.assign({ width: px, height: px, fontSize: Math.max(10, Math.round(px * 0.38)) }, p.style);
  const rest = omit(p, ['src', 'alt', 'name', 'size', 'shape', 'status', 'statusLabel', 'className', 'style', 'children', 'imgProps']);
  const face = showImg
    ? h('img', Object.assign({}, p.imgProps, {
      key: p.src, ref: img, src: p.src, alt: p.alt, className: 'ga-avatar__img', draggable: false,
      onError: (e: React.SyntheticEvent<HTMLImageElement>) => { setFailedSrc(p.src || null); p.imgProps && p.imgProps.onError && p.imgProps.onError(e); }
    }))
    : h('span', decorative ? { className: 'ga-avatar__initials', 'aria-hidden': true } : { className: 'ga-avatar__initials', role: 'img', 'aria-label': p.alt },
      initials(p.name || p.alt));
  return h('span', Object.assign(rest, {
    ref, style,
    className: cx('ga-avatar', 'ga-avatar--' + shape, typeof size === 'string' && 'ga-avatar--' + size, p.className),
    'data-shape': shape, 'data-status': p.status, 'data-state': showImg ? 'image' : 'fallback'
  }), face, p.status ? h(StatusBead, { status: p.status, label: p.statusLabel || (g.strings as any)[p.status] || p.status }) : null);
});
