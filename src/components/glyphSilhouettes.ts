import type { ShapeOptions } from './glyphShapes';

export interface Silhouette { d: string; evenodd?: boolean }
type Outline = (q: ShapeOptions) => Silhouette;

const n2 = (v: number): string => String(Math.round(v * 100) / 100);
const at = (r: number, a: number): string => n2(-Math.sin(a) * r) + ' ' + n2(-Math.cos(a) * r);

function star(points: number, outer: number, inner: number, join: 'Q' | 'L', turn = 0): string {
  const step = Math.PI / points;
  let d = 'M' + at(outer, turn);
  for (let i = 0; i < points; i++) d += join + at(inner, turn + (2 * i + 1) * step) + (join === 'Q' ? ' ' : 'L') + at(outer, turn + (2 * i + 2) * step);
  return d + 'Z';
}

function ellipse(cx: number, cy: number, rx: number, ry: number, a: number): string {
  const ux = Math.cos(a) * rx, uy = Math.sin(a) * rx, deg = n2(a * 180 / Math.PI), arc = 'A' + n2(rx) + ' ' + n2(ry) + ' ' + deg + ' 1 0 ';
  return 'M' + n2(cx - ux) + ' ' + n2(cy - uy) + arc + n2(cx + ux) + ' ' + n2(cy + uy) + arc + n2(cx - ux) + ' ' + n2(cy - uy) + 'Z';
}

function capsule(x0: number, y0: number, x1: number, y1: number, half: number): string {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / len * half, ny = (x1 - x0) / len * half;
  const arc = 'A' + n2(half) + ' ' + n2(half) + ' 0 0 0 ';
  return 'M' + n2(x0 + nx) + ' ' + n2(y0 + ny) + 'L' + n2(x1 + nx) + ' ' + n2(y1 + ny) + arc + n2(x1 - nx) + ' ' + n2(y1 - ny)
    + 'L' + n2(x0 - nx) + ' ' + n2(y0 - ny) + arc + n2(x0 + nx) + ' ' + n2(y0 + ny) + 'Z';
}

function lens(cx: number, cy: number, half: number, wide: number, a: number): string {
  const tx = -Math.sin(a) * half, ty = -Math.cos(a) * half, sx = Math.cos(a) * wide * 2, sy = -Math.sin(a) * wide * 2;
  return 'M' + n2(cx + tx) + ' ' + n2(cy + ty) + 'Q' + n2(cx + sx) + ' ' + n2(cy + sy) + ' ' + n2(cx - tx) + ' ' + n2(cy - ty)
    + 'Q' + n2(cx - sx) + ' ' + n2(cy - sy) + ' ' + n2(cx + tx) + ' ' + n2(cy + ty) + 'Z';
}

const around = (count: number, turn: number, each: (a: number, x: number, y: number) => string, reach: number): string => {
  let d = '';
  for (let i = 0; i < count; i++) { const a = turn + i * 2 * Math.PI / count; d += each(a, -Math.sin(a) * reach, -Math.cos(a) * reach); }
  return d;
};

/** Outlines in a 100 by 100 box centred on the origin, drawn in place of the metal when a Glyph is flat. */
export const SILHOUETTES: Record<string, Outline> = {
  sparkle: () => ({ d: star(4, 47, 13, 'Q') }),
  star: (q) => { const n = q.points || 6; return { d: star(n, 47, n > 5 ? 27 : 21, 'L') }; },
  burst: () => ({ d: star(8, 48, 30, 'L', Math.PI / 8) }),
  heart: () => ({ d: 'M0 36C-14 24-40 8-40-12C-40-28-28-36-18-36C-9-36-3-31 0-24C3-31 9-36 18-36C28-36 40-28 40-12C40 8 14 24 0 36Z' }),
  blob: () => ({ d: 'M2-37C22-38 39-22 37 0C36 22 20 38-2 36C-24 35-38 20-37-2C-36-22-18-36 2-37Z' }),
  ring: () => ({ d: ellipse(0, 0, 42, 42, 0) + ellipse(0, 0, 18, 18, 0), evenodd: true }),
  drop: () => ({ d: 'M0-46C6-28 25-8 25 14A25 25 0 0 1-25 14C-25-8-6-28 0-46Z' }),
  twinkle: () => ({ d: star(4, 45, 4, 'Q') }),
  petals: () => ({ d: around(4, Math.PI / 4, (a, x, y) => ellipse(x, y, 15, 24, -a), 21) }),
  trefoil: () => ({ d: around(3, 0, (a, x, y) => lens(x, y, 25, 12.5, a), 20) }),
  chevron: () => ({ d: capsule(0, 12, -33, -17, 10) + capsule(0, 12, 33, -17, 10) }),
  knot: () => ({ d: ellipse(0, 0, 36, 36, 0) + ellipse(7, -5, 10, 15, 0.5), evenodd: true })
};
