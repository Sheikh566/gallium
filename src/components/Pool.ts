import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useForkRef } from '../renderer/hooks';
import { Spring, addRipple, ripplesAlive } from '../renderer/spring';
import { RM } from '../renderer/motion';
import { E } from '../renderer/engine';
import { cx, localPoint, omit, rnd, nextSeed } from '../renderer/util';
import { useGallium } from '../provider';
import type { PoolProps } from '../types';

const R = React;
const PULL = 9; // how far a droplet leans toward the pointer, in px

/** A hero surface: a lumpy-rimmed puddle with stray droplets that lean toward the pointer. */
const PoolSurface = R.forwardRef<HTMLElement, PoolProps>(function Pool(p, ref) {
  const g = useGallium();
  const host = R.useRef<HTMLElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const M = useConst(() => {
    const auto = nextSeed() * 101 + 7;
    const M: any = {
      bleed: 34, rip: [], seed: 0, drops: null, w: 0, h: 0,
      specs: () => {
        const seed = pr.current.seed != null ? pr.current.seed : auto;
        const rand = rnd(seed * 9301 + 49297), n = Math.max(0, Math.min(6, pr.current.droplets == null ? 3 : pr.current.droplets));
        const out = [];
        for (let i = 0; i < n; i++) {
          const side = Math.floor(rand() * 4), t = 0.15 + rand() * 0.7, r = 4 + rand() * 9, gap = rand() < 0.45 ? -r * 0.35 : 3 + rand() * 9;
          out.push({ side, t, r, gap });
        }
        return { seed, drops: out };
      },
      // The canvas reaches past the farthest droplet (plus its lean toward the pointer) far enough for its shadow to fade.
      fit: () => {
        let reach = 0;
        M.specs().drops.forEach((d: any) => { reach = Math.max(reach, d.gap + 2 * d.r + PULL); });
        M.bleed = Math.max(34, Math.ceil(reach + 28));
      },
      layout: (w: number, hh: number) => {
        const sp = M.specs();
        M.seed = sp.seed % 97;
        M.drops = [];
        for (const { side, t, r, gap } of sp.drops) {
          let x: number, y: number;
          if (side === 0) { x = t * w; y = -gap - r; } else if (side === 1) { x = w + gap + r; y = t * hh; }
          else if (side === 2) { x = t * w; y = hh + gap + r; } else { x = -gap - r; y = t * hh; }
          M.drops.push({ x, y, r, dx: new Spring(0, 90, 0.35), dy: new Spring(0, 90, 0.35) });
        }
        M.w = w; M.h = hh;
      },
      onResize: () => { M.drops = null; },
      step: (dt: number, now: number) => {
        let act = ripplesAlive(M.rip, now);
        if (M.drops && host.current && !RM) {
          const rc = M.rect && now - M.rectAt < 250 ? M.rect : (M.rect = host.current.getBoundingClientRect(), M.rectAt = now, M.rect);
          for (let i = 0; i < M.drops.length; i++) {
            const d = M.drops[i], px = E.pointer.x - rc.left - d.x, py = E.pointer.y - rc.top - d.y, dist = Math.hypot(px, py);
            const pull = dist < 90 ? (1 - dist / 90) * PULL : 0;
            d.dx.t = dist > 0 ? px / dist * pull : 0; d.dy.t = dist > 0 ? py / dist * pull : 0;
            act = d.dx.step(dt) || act; act = d.dy.step(dt) || act;
          }
        }
        return act;
      },
      scene: (w: number, hh: number, B: number) => {
        if (!M.drops || M.w !== w || M.h !== hh) M.layout(w, hh);
        const q = pr.current;
        const prims = [[0, B + w / 2, B + hh / 2, w / 2, hh / 2, 28, 0.85, 16, 0, 0.16, 0, 0]];
        M.drops.forEach((d: any) => {
          const x = B + d.x + d.dx.x, y = B + d.y + d.dy.x;
          prims.push([1, x, y, x, y, d.r, 1.0, d.r, 0, 0, 0, 0]);
        });
        return { prims, k: 10, ripples: M.rip, wobble: 1.5, seed: M.seed, sag: 0.00006, center: [B + w / 2, B + hh / 2], alloy: q.alloy || M.alloy };
      }
    };
    M.fit();
    return M;
  });
  R.useEffect(() => { M.drops = null; M.fit(); }, [p.seed, p.droplets]);
  M.alloy = g.alloy;
  const live = useMetal(host, cvs, M, [p.alloy || g.alloy, p.seed, p.droplets]);
  const fork = useForkRef(host, ref);
  const rest = omit(p, ['children', 'className', 'droplets', 'alloy', 'seed', 'as', 'onPointerDown']);
  return h(p.as || 'div', Object.assign(rest, {
    ref: fork, className: cx('ga-pool', !live && 'ga-flat', p.className),
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => { const l = localPoint(host.current!, e); addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, 1.6); M.wake && M.wake(); p.onPointerDown && p.onPointerDown(e); }
  }), metalCanvas(cvs), h('div', { className: 'ga-pool__content' }, p.children));
});

/** A hero surface: a lumpy-rimmed puddle with stray droplets that lean toward the pointer. */
// The metal registers its host once, on mount: a new `as` replaces that host, so remount.
export const Pool = R.forwardRef<HTMLElement, PoolProps>(function Pool(p, ref) {
  return h(PoolSurface, Object.assign({}, p, { ref, key: typeof p.as === 'string' ? p.as : p.as ? 'custom' : 'div' }));
});
