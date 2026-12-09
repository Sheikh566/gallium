import { luma, type RGBA } from './color';
import { flatTop, type Lighting, type Vec3 } from './metal';
import { materialOf, onThemeChange, readThemeFor, scopeRoot, watch, warnOnce, type Material, type Theme } from './theme';

export type InkSide = 'light' | 'dark';

export interface InkChoice {
  side: InkSide | null;
  color: RGBA;
  override: RGBA | null;
  best: number;
}

export interface MetalLabel {
  ink: InkChoice | null;
  fill: RGBA | null;
}

export const INK_ATTR = 'data-ga-ink';
export const ON_METAL = '--ga-on-metal';
export const METAL_FILL = '--ga-metal-fill';
export const LABEL_CONTRAST = 7;
export const MIN_CONTRAST = 4.5;

const REST_ROTATION: [number, number] = [0.42, -0.18];

export const SAMPLE_ROTATIONS: Array<[number, number]> = [[0, 0], REST_ROTATION, [-0.32, -0.24], [0.32, -0.24], [-0.32, 0.24], [0.32, 0.24]];

export const SAMPLE_OFFSETS: Array<[number, number]> = [[0, 0], [-120, 0], [120, 0], [0, -50], [0, 50], [-120, -50], [120, -50], [-120, 50], [120, 50]];

const MARKED = '[' + INK_ATTR + '], [style*="' + ON_METAL + '"], [style*="' + METAL_FILL + '"]';

export function contrast(a: RGBA, b: RGBA): number {
  const la = luma(a), lb = luma(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function polarity(c: RGBA): InkSide {
  return luma(c) > 0.179 ? 'light' : 'dark';
}

function sameColor(a: RGBA, b: RGBA): boolean {
  return Math.round(a[0] * 255) === Math.round(b[0] * 255) && Math.round(a[1] * 255) === Math.round(b[1] * 255) && Math.round(a[2] * 255) === Math.round(b[2] * 255);
}

function hex(c: RGBA): string {
  const b = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0');
  return '#' + b(c[0]) + b(c[1]) + b(c[2]) + (c[3] != null && c[3] < 1 ? b(c[3]) : '');
}

export function lighting(T: Theme, ceil: number, finish: number): Lighting {
  return { zen: T.zen, wall: T.wall, key: T.key, win: T.win, shade: T.shade, floor: T.shade, accent: T.accent, accent2: T.accent2, studio: T.studio, ceil, finish };
}

/** The display colour of a surface's flat top at each sampled room turn and each sampled point across the face. */
export function metalTops(T: Theme, m: Material, ceil: number): RGBA[] {
  const L = lighting(T, ceil, m.finish);
  return SAMPLE_ROTATIONS.flatMap((rot) => SAMPLE_OFFSETS.map((at) => [...flatTop(L, m.f0 as Vec3, m.film, rot, at), 1]));
}

/** Picks the label ink for tops (the colours under the label), following the 7:1 rule. */
export function chooseInk(T: Theme, m: Material, tops: RGBA[]): InkChoice {
  const worst = (ink: RGBA) => Math.min(...tops.map((t) => contrast(ink, t)));
  if (m.on) return { side: polarity(m.on), color: m.on, override: m.on, best: worst(m.on) };
  const natural = worst(T.ink);
  if (natural >= LABEL_CONTRAST) return { side: null, color: T.ink, override: null, best: natural };
  const onDark = worst(T.inkOnDark), onLight = worst(T.inkOnLight);
  const light = onDark >= onLight, best = Math.max(onDark, onLight), color = light ? T.inkOnDark : T.inkOnLight;
  if (best < MIN_CONTRAST) warnOnce('ink:' + m.name, 'Gallium: labels on alloy "' + m.name + '" reach only ' + best.toFixed(1) + ':1. Set --on-' + m.name + ' or adjust its tokens.');
  return { side: sameColor(color, T.ink) ? null : light ? 'light' : 'dark', color, override: null, best };
}

function setAttr(el: HTMLElement, name: string, v: string | null): boolean {
  if (el.getAttribute(name) === v) return false;
  if (v == null) el.removeAttribute(name); else el.setAttribute(name, v);
  return true;
}

function setProp(el: HTMLElement, name: string, v: string | null): boolean {
  const now = el.style.getPropertyValue(name).trim();
  if (now === (v || '')) return false;
  if (v == null) el.style.removeProperty(name); else el.style.setProperty(name, v);
  return true;
}

const labels = new Map<HTMLElement, MetalLabel>();

function write(host: HTMLElement, l: MetalLabel): boolean {
  const parent = host.parentElement, nested = !!(parent && parent.closest(MARKED));
  const ink = l.ink;
  const side = ink ? ink.side || (nested ? polarity(ink.color) : null) : null;
  const on = ink ? ink.override || (nested ? ink.color : null) : null;
  let changed = setAttr(host, INK_ATTR, side);
  changed = setProp(host, ON_METAL, on ? hex(on) : null) || changed;
  return setProp(host, METAL_FILL, l.fill ? hex(l.fill) : nested ? 'initial' : null) || changed;
}

/** Writes a surface's label ink and flat fill to its host, then refreshes surfaces nested inside it. */
export function applyLabel(host: HTMLElement, l: MetalLabel): void {
  labels.set(host, l);
  if (!write(host, l)) return;
  labels.forEach((inner, el) => { if (el !== host && host.contains(el)) write(el, inner); });
}

export function forgetLabel(host: HTMLElement): void {
  labels.delete(host);
}

/**
 * The label ink and fill of a surface painted as metal. labelled is false for small beads and glyphs, which carry no
 * text. The fill is the alloy's flat colour, unless the chosen ink does not hold on the colour the surface shows before
 * metal paints (that flat colour, else env-zenith); then it is the metal's own top at rest, as in a dark studio by day.
 */
export function metalLabel(T: Theme, m: Material, ceil: number, labelled: boolean): MetalLabel {
  if (!labelled) return { ink: null, fill: m.flat };
  const ink = chooseInk(T, m, metalTops(T, m, ceil));
  if (contrast(ink.color, m.flat || T.zenith) >= LABEL_CONTRAST) return { ink, fill: m.flat };
  return { ink, fill: [...flatTop(lighting(T, ceil, m.finish), m.f0 as Vec3, m.film, REST_ROTATION), 1] };
}

/** The label ink and fill of a flat surface: the label sits on the alloy's flat colour, else env-zenith. */
export function flatLabel(T: Theme, m: Material): MetalLabel {
  return { ink: chooseInk(T, m, [m.flat || T.zenith]), fill: m.flat };
}

/** Keeps a flat surface's ink and fill in step with its scope's tokens until the returned function is called. */
export function trackFlat(host: HTMLElement, alloy: string | undefined): () => void {
  const apply = () => {
    const root = scopeRoot(host);
    watch(root);
    const T = readThemeFor(root);
    applyLabel(host, flatLabel(T, materialOf(T, alloy || T.alloy)));
  };
  apply();
  const off = onThemeChange(apply);
  return () => { off(); forgetLabel(host); };
}
