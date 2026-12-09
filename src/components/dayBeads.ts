import { useModel } from '../renderer/hooks';
import { Spring, LEAD, TRAIL, addRipple, ripplesAlive, type Ripple } from '../renderer/spring';
import { nextSeed } from '../renderer/util';
import type { Model, Prim } from '../renderer/types';
import { offsetWithin } from './rowBead';

type ElRef = { current: HTMLElement | null };

export interface DaySpan { from: HTMLElement; to: HTMLElement; continuesBefore: boolean; continuesAfter: boolean }

export interface DayBeads extends Model {
  alloy?: string;
  aim: (ends: [HTMLElement | null, HTMLElement | null], spans: DaySpan[], snap: boolean) => void;
  ripple: (day: HTMLElement) => void;
  hide: () => void;
}

interface Bead { x: Spring; y: Spring; grow: Spring; r: number }
interface Band { x0: number; x1: number; y: number }

const BAND_RADIUS = 10, MAX_BANDS = 6;

function newBead(k: [number, number]): Bead {
  return { x: new Spring(0, k[0], k[1]), y: new Spring(0, k[0], k[1]), grow: new Spring(0, 300, 0.45), r: 17 };
}

export function useDayBeads(host: ElRef): DayBeads {
  return useModel(() => {
    const beads = [newBead(LEAD), newBead(TRAIL)], flow = new Spring(0, 300, 0.6);
    const rip: Ripple[] = [], seed = (nextSeed() * 3.7) % 43, bleed = 12;
    let bands: Band[] = [];
    const M: DayBeads = {
      bleed,
      floorEl: () => host.current,
      aim: (ends, spans, snap) => {
        const hs = host.current;
        if (!hs) return;
        beads.forEach((bd, i) => {
          const el = ends[i];
          if (!el) { bd.grow.t = 0; return; }
          const at = offsetWithin(el, hs), x = at.left + el.offsetWidth / 2, y = at.top + el.offsetHeight / 2;
          bd.r = Math.min(el.offsetWidth, el.offsetHeight) / 2 - 1;
          if (snap || bd.grow.x < 0.05) { bd.x.snap(x); bd.y.snap(y); } else { bd.x.t = x; bd.y.t = y; }
          bd.grow.t = 1;
        });
        bands = spans.slice(0, MAX_BANDS).map((sp) => {
          const a = offsetWithin(sp.from, hs), b = offsetWithin(sp.to, hs), forward = a.left <= b.left;
          const edge = (at: { left: number }, el: HTMLElement, leading: boolean, open: boolean) =>
            open ? (leading ? at.left + BAND_RADIUS : at.left + el.offsetWidth - BAND_RADIUS) : at.left + el.offsetWidth / 2;
          return {
            x0: edge(a, sp.from, forward, sp.continuesBefore), x1: edge(b, sp.to, !forward, sp.continuesAfter),
            y: a.top + sp.from.offsetHeight / 2
          };
        });
        flow.t = bands.length ? 1 : 0;
        if (snap) flow.snap(flow.t);
        M.wake && M.wake();
      },
      ripple: (day) => {
        const hs = host.current;
        if (!hs) return;
        const at = offsetWithin(day, hs);
        addRipple(rip, bleed + at.left + day.offsetWidth / 2, bleed + at.top + day.offsetHeight / 2, 1.4);
        M.wake && M.wake();
      },
      hide: () => { beads.forEach((bd) => { bd.grow.snap(0); }); flow.snap(0); bands = []; },
      step: (dt, now) => {
        let moving = flow.step(dt);
        beads.forEach((bd) => { const a = bd.x.step(dt), b = bd.y.step(dt), c = bd.grow.step(dt); moving = moving || a || b || c; });
        return ripplesAlive(rip, now) || moving;
      },
      scene: (w, hh, B) => {
        const prims: Prim[] = [];
        beads.forEach((bd) => {
          const r = bd.r * Math.min(Math.max(0, bd.grow.x), 1.08);
          if (r > 1) prims.push([0, B + bd.x.x, B + bd.y.x, r, r, r, 0.9, 10, 0, 0, 0, 0]);
        });
        const br = BAND_RADIUS * Math.max(0, Math.min(flow.x, 1.1));
        if (br > 1) bands.forEach((bn) => { prims.push([1, B + bn.x0, B + bn.y, B + bn.x1, B + bn.y, br, 0.8, br, 0, 0, 0, 0]); });
        return { prims, k: 5, ripples: rip, seed, center: [B + w / 2, B + hh / 2], shadow: 0.7, alloy: M.alloy };
      }
    };
    return M;
  });
}
