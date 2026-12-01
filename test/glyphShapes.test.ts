import { describe, it, expect } from 'vitest';
import { SHAPES } from '../src/components/glyphShapes';

const NAMES = ['sparkle', 'twinkle', 'star', 'burst', 'heart', 'petals', 'trefoil', 'chevron', 'blob', 'knot', 'ring', 'drop'];

describe('Glyph SHAPES', () => {
  it('has exactly the twelve documented shapes', () => {
    expect(Object.keys(SHAPES).sort()).toEqual([...NAMES].sort());
  });

  describe.each(NAMES)('%s', (name) => {
    const build = SHAPES[name];

    it('builds 1 to 8 finite 12-number primitives of a known type, with a positive blend radius', () => {
      for (const q of [{}, { rotate: 1.3 }, { rotate: -2, points: 5 }]) {
        const g = build(64, q);
        expect(g.prims.length).toBeGreaterThanOrEqual(1);
        expect(g.prims.length).toBeLessThanOrEqual(8);
        expect(g.k).toBeGreaterThan(0);
        for (const p of g.prims) {
          expect(p).toHaveLength(12);
          p.forEach((v) => expect(Number.isFinite(v)).toBe(true));
          expect(Number.isInteger(p[0]) && p[0] >= 0 && p[0] <= 9).toBe(true);
          expect(p[7]).toBeLessThan(0); // glyphs are inflated, never flat-topped puddles
          expect(p[6]).toBeGreaterThan(0);
        }
      }
    });

    it('stays centred near the origin, within half its size', () => {
      for (const p of build(100, {}).prims) expect(Math.hypot(p[1], p[2])).toBeLessThan(50);
    });

    it('scales with size (except the star point count and blend shape)', () => {
      const a = build(50, { rotate: 0.4 }), b = build(100, { rotate: 0.4 });
      expect(b.prims).toHaveLength(a.prims.length);
      if (a.k !== 4) expect(b.k).toBeCloseTo(a.k * 2, 6);
      a.prims.forEach((p, i) => {
        const q = b.prims[i];
        expect(q[1]).toBeCloseTo(p[1] * 2, 6);
        expect(q[2]).toBeCloseTo(p[2] * 2, 6);
        expect(q[3]).toBeCloseTo(p[3] * 2, 6);
        expect(q[7]).toBeCloseTo(p[7] * 2, 6);
        expect(q[8]).toBeCloseTo(p[8], 9); // rotation is independent of size
      });
    });

    it('rotates as a whole', () => {
      const a = build(64, { rotate: 0 }), b = build(64, { rotate: 0.7 });
      a.prims.forEach((p, i) => {
        const q = b.prims[i];
        expect(q[8] - p[8]).toBeCloseTo(0.7, 9);
        expect(Math.hypot(q[1], q[2])).toBeCloseTo(Math.hypot(p[1], p[2]), 9);
      });
    });
  });

  it('star takes its arm count from points, defaulting to six', () => {
    expect(SHAPES.star(64, {}).prims[0].slice(4, 6)).toEqual([6, 2.7]);
    expect(SHAPES.star(64, { points: 5 }).prims[0].slice(4, 6)).toEqual([5, 2.4]);
    expect(SHAPES.star(64, { points: 8 }).prims[0][4]).toBe(8);
  });

  it('twinkle has four arms a quarter turn apart; trefoil three lobes a third apart', () => {
    const tw = SHAPES.twinkle(64, {}).prims.map((p) => p[8]);
    expect(tw).toHaveLength(4);
    tw.forEach((a, i) => expect(a).toBeCloseTo(i * Math.PI / 2, 9));
    const tr = SHAPES.trefoil(64, {}).prims;
    expect(tr).toHaveLength(3);
    tr.forEach((p, i) => expect(p[8]).toBeCloseTo(Math.PI + i * 2 * Math.PI / 3, 9));
  });

  it('knot subtracts its hole; nothing else subtracts', () => {
    for (const name of NAMES) {
      const subtracts = SHAPES[name](64, {}).prims.map((p) => p[10]);
      if (name === 'knot') expect(subtracts).toEqual([0, 1]);
      else subtracts.forEach((s) => expect(s).toBe(0));
    }
  });

  it('chevron arms are mirrored about the rotation', () => {
    const [a, b] = SHAPES.chevron(64, { rotate: 0.5 }).prims;
    expect(a[8] - 0.5).toBeCloseTo(-(b[8] - 0.5), 9);
    expect([a[1], a[2]]).toEqual([b[1], b[2]]);
  });
});
