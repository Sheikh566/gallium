import { describe, it, expect, beforeAll } from 'vitest';
import { parseColor, lin, luma } from '../src/renderer/color';

const FB = [9, 9, 9, 9];
const close = (a: unknown, b: number[]) => {
  expect(Array.isArray(a)).toBe(true);
  (a as number[]).forEach((v, i) => expect(v).toBeCloseTo(b[i], 4));
  expect((a as number[]).length).toBe(b.length);
};

// A stand-in for the 1px canvas that resolves other CSS colours: it knows "rebeccapurple" and hsl(0 100% 50%).
beforeAll(() => {
  const known: Record<string, number[]> = { rebeccapurple: [102, 51, 153, 255], 'hsl(0 100% 50%)': [255, 0, 0, 255] };
  (HTMLCanvasElement.prototype as any).getContext = function (type: string) {
    if (type !== '2d') return null;
    let style = '#000000', painted = [0, 0, 0, 0];
    return {
      get fillStyle() { return style; },
      set fillStyle(v: string) { if (v in known || v.startsWith('rgba(')) style = v; },
      clearRect() { painted = [0, 0, 0, 0]; },
      fillRect() { painted = known[style] || painted; },
      getImageData() { return { data: painted }; }
    };
  };
});

describe('parseColor', () => {
  it('reads 3, 4, 6 and 8 digit hex', () => {
    close(parseColor('#fff', FB), [1, 1, 1, 1]);
    close(parseColor('#0f08', FB), [0, 1, 0, 0x88 / 255]);
    close(parseColor('#336699', FB), [0x33 / 255, 0x66 / 255, 0x99 / 255, 1]);
    close(parseColor('#33669980', FB), [0x33 / 255, 0x66 / 255, 0x99 / 255, 0x80 / 255]);
    close(parseColor('  #ABCDEF  ', FB), [0xab / 255, 0xcd / 255, 0xef / 255, 1]);
  });

  it('reads rgb() and rgba() in comma, space and slash forms', () => {
    close(parseColor('rgb(255, 0, 51)', FB), [1, 0, 0.2, 1]);
    close(parseColor('rgba(0, 0, 0, 0.25)', FB), [0, 0, 0, 0.25]);
    close(parseColor('rgb(255 128 0 / 0.5)', FB), [1, 128 / 255, 0, 0.5]);
    close(parseColor('rgb(100% 50% 0% / 40%)', FB), [1, 0.5, 0, 0.4]);
  });

  it('returns the fallback for empty or unreadable input', () => {
    expect(parseColor('', FB)).toBe(FB);
    expect(parseColor(null, FB)).toBe(FB);
    expect(parseColor(undefined, null)).toBe(null);
    expect(parseColor('rgb(a, b, c)', FB)).toBe(FB);
    expect(parseColor('#12', FB)).toBe(FB);
    expect(parseColor('not-a-colour', FB)).toBe(FB);
  });

  it('resolves other CSS colours through a canvas', () => {
    close(parseColor('rebeccapurple', FB), [0.4, 0.2, 0.6, 1]);
    close(parseColor('hsl(0 100% 50%)', FB), [1, 0, 0, 1]);
  });
});

describe('lin and luma', () => {
  it('convert sRGB to linear light and drop alpha', () => {
    close(lin([0, 1, 0.5, 0.3]), [0, 1, 0.21404]);
    close(lin([0.04, 0.04045, 0.0405]), [0.04 / 12.92, 0.04045 / 12.92, Math.pow((0.0405 + 0.055) / 1.055, 2.4)]);
  });

  it('give the relative luminance', () => {
    expect(luma([1, 1, 1, 1])).toBeCloseTo(1, 6);
    expect(luma([0, 0, 0, 1])).toBe(0);
    expect(luma([0, 1, 0, 1])).toBeCloseTo(0.7152, 6);
  });
});
