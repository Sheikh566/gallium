/** An sRGB colour as [r, g, b, a], each 0 to 1. */
export type RGBA = number[];

/**
 * Parses a CSS colour to [r, g, b, a] in 0 to 1. Hex and rgb()/rgba() (including percentages and the slash syntax)
 * are parsed directly; anything else (hsl, oklch, color(), names) is resolved by a 1px canvas. Returns fb when it
 * cannot be read.
 */
export function parseColor<T>(s: string | null | undefined, fb: T): RGBA | T {
  s = (s || '').trim();
  let m: RegExpMatchArray | null;
  if (s[0] === '#') {
    let x = s.slice(1);
    if (x.length === 3 || x.length === 4) x = x.split('').map((c) => c + c).join('');
    if (x.length >= 6) return [parseInt(x.slice(0, 2), 16) / 255, parseInt(x.slice(2, 4), 16) / 255, parseInt(x.slice(4, 6), 16) / 255, x.length === 8 ? parseInt(x.slice(6, 8), 16) / 255 : 1];
  }
  if ((m = s.match(/^rgba?\(([^)]+)\)$/))) {
    const p = m[1].split(/[\s,\/]+/).filter(Boolean).map((t, i) => {
      const v = parseFloat(t), pc = t.slice(-1) === '%';
      return i < 3 ? (pc ? v / 100 : v / 255) : (pc ? v / 100 : v);
    });
    if (p.length >= 3 && !p.some(isNaN)) return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  }
  return s ? (cssColor(s) || fb) : fb;
}

// Any other CSS colour (hsl, oklch, color(), names): let a 1px canvas resolve it to sRGB.
let probe: CanvasRenderingContext2D | null = null;
function cssColor(s: string): RGBA | null {
  try {
    if (!probe) { const c = document.createElement('canvas'); c.width = c.height = 1; probe = c.getContext('2d', { willReadFrequently: true }); }
    const ctx = probe!;
    const sentinel = 'rgba(1, 2, 3, 0.5)';
    ctx.fillStyle = sentinel; ctx.fillStyle = s;
    if (ctx.fillStyle === sentinel) return null;
    ctx.clearRect(0, 0, 1, 1); ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255];
  } catch (e) { return null; }
}

/** sRGB to linear, dropping alpha. */
export function lin(c: RGBA): number[] {
  return c.slice(0, 3).map((v) => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
}
export function luma(c: RGBA): number {
  const l = lin(c);
  return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
}

/** The first mostly opaque background at or above el, else the --ground token. */
export function floorColor(el: Element | null): RGBA {
  let n: Element | null = el;
  while (n && n.nodeType === 1) {
    const c = parseColor(getComputedStyle(n).backgroundColor, null);
    if (c && c[3] > 0.5) return c;
    n = n.parentElement;
  }
  const root = getComputedStyle(document.documentElement).getPropertyValue('--ground');
  return parseColor(root, [0.9, 0.9, 0.88, 1]);
}
