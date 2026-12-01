import type { Prim } from '../renderer/types';

// Glyph shapes. Each returns { prims, k }: primitives relative to the glyph centre, joined by a smooth union of radius k.
// A primitive is [type, x, y, a, b, c, height, meniscus, rotation, lumps, subtract, round]; a negative meniscus inflates.

export interface ShapeOptions { rotate?: number; points?: number }
export interface ShapeResult { prims: Prim[]; k: number }
export type ShapeBuilder = (size: number, q: ShapeOptions) => ShapeResult;

function dirOf(a: number): [number, number] { return [-Math.sin(a), Math.cos(a)]; }
function one(pr: Prim, k?: number): ShapeResult { return { prims: [pr], k: k || 4 }; }
function vesica(L: number, W: number): [number, number] { const r = (W + L * L / W) / 2; return [r, r - W]; }

export const SHAPES: Record<string, ShapeBuilder> = {
  sparkle: (s, q) => one([2, 0, 0, s * 0.47, 4, 2.25, 0.85, -s * 0.5, q.rotate || 0, 0, 0, s * 0.02]),
  star: (s, q) => { const n = q.points || 6; return one([2, 0, 0, s * 0.47, n, n > 5 ? 2.7 : 2.4, 0.85, -s * 0.5, q.rotate || 0, 0, 0, s * 0.02]); },
  burst: (s, q) => one([2, 0, 0, s * 0.48, 8, 3.1, 0.85, -s * 0.5, (q.rotate || 0) + Math.PI / 8, 0, 0, s * 0.012]),
  heart: (s, q) => one([3, 0, 0, s * 0.62, 0, 0, 0.85, -s * 0.42, q.rotate || 0, 0, 0, s * 0.01]),
  blob: (s, q) => one([5, 0, 0, s * 0.34, 0, 0, 1.1, -s * 0.6, q.rotate || 0, 0.3, 0, 0]),
  ring: (s, q) => one([4, 0, 0, s * 0.3, s * 0.12, 0, 0.85, -s * 0.3, q.rotate || 0, 0.2, 0, 0]),
  drop: (s, q) => one([6, 0, 0, s * 0.25, s * 0.07, s * 0.46, 0.85, -s * 0.4, q.rotate || 0, 0, 0, 0]),
  twinkle: (s, q) => {
    const r = q.rotate || 0, prims: Prim[] = [];
    for (let i = 0; i < 4; i++) prims.push([9, 0, 0, s * 0.1, s * 0.012, s * 0.45, 0.85, -s * 0.32, r + i * Math.PI / 2, 0, 0, 0]);
    return { prims, k: s * 0.11 };
  },
  petals: (s, q) => {
    const r = (q.rotate || 0) + Math.PI / 4, prims: Prim[] = [];
    for (let i = 0; i < 4; i++) { const a = r + i * Math.PI / 2, d = dirOf(a); prims.push([7, d[0] * s * 0.21, d[1] * s * 0.21, s * 0.15, s * 0.24, 0, 0.85, -s * 0.34, a, 0, 0, 0]); }
    return { prims, k: s * 0.05 };
  },
  trefoil: (s, q) => {
    const r = (q.rotate || 0) + Math.PI, v = vesica(s * 0.25, s * 0.125), prims: Prim[] = [];
    for (let i = 0; i < 3; i++) { const a = r + i * 2 * Math.PI / 3, d = dirOf(a); prims.push([8, d[0] * s * 0.2, d[1] * s * 0.2, v[0], v[1], 0, 0.85, -s * 0.34, a, 0, 0, 0]); }
    return { prims, k: s * 0.07 };
  },
  chevron: (s, q) => {
    const r = q.rotate || 0, j = dirOf(r), jx = j[0] * s * 0.12, jy = j[1] * s * 0.12;
    return { prims: [
      [9, jx, jy, s * 0.15, s * 0.09, s * 0.44, 0.85, -s * 0.36, r + 2.29, 0, 0, 0],
      [9, jx, jy, s * 0.15, s * 0.09, s * 0.44, 0.85, -s * 0.36, r - 2.29, 0, 0, 0]
    ], k: s * 0.06 };
  },
  knot: (s, q) => {
    const r = q.rotate || 0, c = Math.cos(r), sn = Math.sin(r), hx = s * 0.07, hy = -s * 0.05;
    return { prims: [
      [5, 0, 0, s * 0.36, 0, 0, 0.85, -s * 0.36, r, 0.25, 0, 0],
      [7, c * hx - sn * hy, sn * hx + c * hy, s * 0.1, s * 0.15, 0, 0.85, -s * 0.36, r + 0.5, 0, 1, 0]
    ], k: s * 0.07 };
  }
};
