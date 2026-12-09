import { useModel } from '../renderer/hooks';
import { Spring, LEAD, TRAIL, addRipple, ripplesAlive, type Ripple } from '../renderer/spring';
import { nextSeed } from '../renderer/util';
import type { Model } from '../renderer/types';

type ElRef = { current: HTMLElement | null };
type RowKey = string | number;

export interface RowBead extends Model {
  alloy?: string;
  follow: (key: RowKey | null, row: HTMLElement | null) => void;
  refresh: () => void;
  ripple: () => void;
  hide: () => void;
}

export function offsetWithin(el: HTMLElement, host: HTMLElement): { top: number; left: number } {
  let top = 0, left = 0;
  for (let n: HTMLElement | null = el; n && n !== host; n = n.offsetParent as HTMLElement | null) { top += n.offsetTop; left += n.offsetLeft; }
  return { top, left };
}

export function useRowBead(host: ElRef, list: ElRef): RowBead {
  return useModel(() => {
    const top = new Spring(0, LEAD[0], LEAD[1]), bot = new Spring(0, TRAIL[0], TRAIL[1]), grow = new Spring(0, 300, 0.45);
    const rip: Ripple[] = [], seed = (nextSeed() * 2.9) % 47, bleed = 12;
    let key: RowKey | null = null, row: HTMLElement | null = null;
    let x0 = 0, x1 = 0, clipTop = 0, clipBottom = 1e5, rest = 19;
    const M: RowBead = {
      bleed,
      floorEl: () => host.current,
      follow: (nextKey, nextRow) => {
        const hs = host.current, sc = list.current;
        if (nextKey == null || !nextRow || !hs || !sc) { key = null; row = null; grow.t = 0; M.wake && M.wake(); return; }
        const at = offsetWithin(nextRow, hs), box = offsetWithin(sc, hs);
        const t = at.top - sc.scrollTop, b = t + nextRow.offsetHeight;
        const sameRow = nextKey === key;
        key = nextKey; row = nextRow;
        clipTop = box.top; clipBottom = box.top + (sc.clientHeight || 1e5);
        x0 = at.left; x1 = at.left + nextRow.offsetWidth; rest = nextRow.offsetHeight / 2;
        grow.t = 1;
        if (sameRow && t === top.t && b === bot.t) { M.wake && M.wake(); return; }
        if (sameRow || grow.x < 0.05) { top.snap(t); bot.snap(b); }
        else {
          const down = t > top.t;
          top.set(...(down ? TRAIL : LEAD)); bot.set(...(down ? LEAD : TRAIL));
          top.t = t; bot.t = b;
        }
        M.wake && M.wake();
      },
      refresh: () => { if (key != null) M.follow(key, row); },
      ripple: () => { addRipple(rip, bleed + (x0 + x1) / 2, bleed + (top.t + bot.t) / 2, 1.6); M.wake && M.wake(); },
      hide: () => { key = null; row = null; grow.snap(0); },
      onResize: () => { M.refresh(); },
      step: (dt, now) => { const a = top.step(dt), b = bot.step(dt), c = grow.step(dt), d = ripplesAlive(rip, now); return a || b || c || d; },
      scene: (w, _h, B) => {
        const gr = Math.max(0, grow.x);
        const t = Math.max(clipTop, Math.min(top.x, bot.x)), b = Math.min(clipBottom, Math.max(top.x, bot.x));
        if (gr < 0.02 || b - t < 4) return { prims: [] };
        const cy = B + (t + b) / 2, hy = (b - t) / 2 * Math.min(gr, 1.1), hx = (x1 - x0) / 2 * Math.min(1, 0.6 + 0.4 * gr);
        const thin = Math.sqrt(Math.min(1, rest / Math.max(hy, 1)));
        return {
          prims: [[0, B + (x0 + x1) / 2, cy, hx, hy, Math.min(hy, 14), 0.9 * Math.max(0.6, thin), 10, 0, 0, 0, 0]],
          k: 4, ripples: rip, seed, center: [B + w / 2, cy], shadow: 0.7, alloy: M.alloy
        };
      }
    };
    return M;
  });
}
