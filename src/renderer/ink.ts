import { luma, type RGBA } from './color';
import { lampHue, flatTop, type Lighting, type Vec3 } from './metal';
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
export const INDICATOR_CONTRAST = 4.5;
export const NO_LAMP: Vec3 = [0, 0, 0];

const DARK_GROUND = 0.06;
const LIT_ALLOY = 0.5;
const MAX_LAMP = 64;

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

/** The parts of a theme that light the room. */
export type Room = Pick<Theme, 'zen' | 'wall' | 'key' | 'win' | 'shade' | 'accent' | 'accent2' | 'studio'>;

export function lighting(T: Room, ceil: number, finish: number, lamp: Vec3 = NO_LAMP): Lighting {
  return { zen: T.zen, wall: T.wall, key: T.key, win: T.win, shade: T.shade, floor: T.shade, accent: T.accent, accent2: T.accent2, studio: T.studio, ceil, finish, lamp };
}

/** The display colour of a surface's flat top at each sampled room turn and each sampled point across the face. */
export function metalTops(T: Theme, m: Material, ceil: number, lamp: Vec3 = NO_LAMP): RGBA[] {
  const L = lighting(T, ceil, m.finish, lamp);
  return SAMPLE_ROTATIONS.flatMap((rot) => SAMPLE_OFFSETS.map((at) => [...flatTop(L, m.f0 as Vec3, m.film, rot, at), 1]));
}

const memo = new WeakMap<object, Map<string, unknown>>();

function remember<V>(scope: object, key: string, make: () => V): V {
  let m = memo.get(scope);
  if (!m) memo.set(scope, (m = new Map()));
  if (!m.has(key)) m.set(key, make());
  return m.get(key) as V;
}

const linearLuma = (c: number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/**
 * The lamp (linear RGB, in the studio's hue) that lights an indicator, a small or thin surface such as a tick, bead or
 * thread, so it stands out from the ground behind it. On a dark ground its flat top reaches INDICATOR_CONTRAST against
 * that ground at every sampled room turn; the lamp fades out as the ground lightens towards DARK_GROUND, so a ground
 * that changes colour (a Toggle's track) dims it smoothly. A light ground needs no lamp, and neither does a bright alloy
 * in the loft, which the loft's lifted ceiling already lights; so the default looks never get one.
 */
export function indicatorLamp(T: Room, m: Pick<Material, 'f0' | 'finish' | 'film'>, ceil: number, ground: number[]): Vec3 {
  return remember(T, 'lamp|' + m.f0.join() + '|' + m.finish + '|' + m.film + '|' + ceil + '|' + ground.map((v) => v.toFixed(4)).join(), () => lampFor(T, m, ceil, ground));
}

function lampFor(T: Room, m: Pick<Material, 'f0' | 'finish' | 'film'>, ceil: number, ground: number[]): Vec3 {
  const g = linearLuma(ground), fade = smooth(DARK_GROUND, DARK_GROUND * 0.6, g);
  if (fade <= 0 || (T.studio === 0 && linearLuma(m.f0) >= LIT_ALLOY)) return NO_LAMP;
  const want = INDICATOR_CONTRAST * (g + 0.05) - 0.05, hue = lampHue(lighting(T, ceil, m.finish));
  const at = (s: number): Vec3 => [hue[0] * s, hue[1] * s, hue[2] * s];
  const dimmest = (s: number) => {
    const L = lighting(T, ceil, m.finish, at(s));
    return Math.min(...SAMPLE_ROTATIONS.map((rot) => luma([...flatTop(L, m.f0 as Vec3, m.film, rot), 1])));
  };
  if (dimmest(0) >= want) return NO_LAMP;
  let lo = 0, hi = 0.25;
  while (hi < MAX_LAMP && dimmest(hi) < want) { lo = hi; hi *= 2; }
  for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (dimmest(mid) < want) lo = mid; else hi = mid; }
  return at(hi * fade);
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

interface Written { side: string | null; on: string | null; fill: string | null }
interface Entry { label: MetalLabel; owner: object; written: Written }

const labels = new Map<HTMLElement, Entry>();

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

function write(host: HTMLElement, e: Entry): boolean {
  const parent = host.parentElement, nested = !!(parent && parent.closest(MARKED));
  const ink = e.label.ink;
  const side = ink ? ink.side || (nested ? polarity(ink.color) : null) : null;
  const on = ink ? ink.override || (nested ? ink.color : null) : null;
  e.written = { side, on: on ? hex(on) : null, fill: e.label.fill ? hex(e.label.fill) : nested ? 'initial' : null };
  let changed = setAttr(host, INK_ATTR, side);
  changed = setProp(host, ON_METAL, e.written.on) || changed;
  return setProp(host, METAL_FILL, e.written.fill) || changed;
}

function rewriteInside(host: HTMLElement): void {
  labels.forEach((inner, el) => { if (el !== host && host.contains(el)) write(el, inner); });
}

/**
 * Writes a surface's label ink and flat fill to its host on behalf of owner (the engine's item, or a stand-in tracker),
 * then refreshes surfaces nested inside it. The latest writer owns the host until it forgets it.
 */
export function applyLabel(host: HTMLElement, l: MetalLabel, owner: object = host): void {
  const e: Entry = { label: l, owner, written: { side: null, on: null, fill: null } };
  labels.set(host, e);
  if (write(host, e)) rewriteInside(host);
}

/** Removes what owner wrote to host, unless another writer has taken the host over since. */
export function forgetLabel(host: HTMLElement, owner: object = host): void {
  const e = labels.get(host);
  if (!e || e.owner !== owner) return;
  labels.delete(host);
  const w = e.written;
  let changed = false;
  if (w.side != null && host.getAttribute(INK_ATTR) === w.side) { host.removeAttribute(INK_ATTR); changed = true; }
  if (w.on != null && host.style.getPropertyValue(ON_METAL).trim() === w.on) { host.style.removeProperty(ON_METAL); changed = true; }
  if (w.fill != null && host.style.getPropertyValue(METAL_FILL).trim() === w.fill) { host.style.removeProperty(METAL_FILL); changed = true; }
  if (changed) rewriteInside(host);
}

/**
 * The label ink and fill of a surface painted as metal. labelled is false for small beads and glyphs, which carry no
 * text. The fill is the alloy's flat colour, unless the chosen ink does not hold on the colour the surface shows before
 * metal paints (that flat colour, else env-zenith); then it is the metal's own top at rest, as in a dark studio by day.
 */
export function metalLabel(T: Theme, m: Material, ceil: number, labelled: boolean, lamp: Vec3 = NO_LAMP): MetalLabel {
  if (!labelled) return { ink: null, fill: m.flat };
  return remember(T, 'label|' + m.name + '|' + ceil + '|' + lamp.join(), () => labelFor(T, m, ceil, lamp));
}

function labelFor(T: Theme, m: Material, ceil: number, lamp: Vec3): MetalLabel {
  const ink = chooseInk(T, m, metalTops(T, m, ceil, lamp));
  if (contrast(ink.color, m.flat || T.zenith) >= LABEL_CONTRAST) return { ink, fill: m.flat };
  return { ink, fill: [...flatTop(lighting(T, ceil, m.finish, lamp), m.f0 as Vec3, m.film, REST_ROTATION), 1] };
}

/** The label ink and fill of a flat surface: the label sits on the alloy's flat colour, else env-zenith. */
export function flatLabel(T: Theme, m: Material): MetalLabel {
  return { ink: chooseInk(T, m, [m.flat || T.zenith]), fill: m.flat };
}

/**
 * Keeps the stand-in ink and fill of a surface that is not showing metal in step with its scope's tokens, until the
 * returned function is called. awaiting is null for a matte surface (flat mode, no WebGL2), which gets its alloy's flat
 * colour. For a surface waiting for its first metal frame, awaiting says whether it still waits; meanwhile it gets the
 * ink and fill that frame will bring, so the frame does not change them, and after it the engine owns them.
 */
export function trackStandIn(host: HTMLElement, alloy: string | undefined, awaiting: (() => boolean) | null): () => void {
  const owner = {};
  const apply = () => {
    if (awaiting && !awaiting()) return;
    const root = scopeRoot(host);
    watch(root);
    const T = readThemeFor(root), m = materialOf(T, alloy || T.alloy);
    applyLabel(host, awaiting ? metalLabel(T, m, 1, true) : flatLabel(T, m), owner);
  };
  apply();
  const off = onThemeChange(apply);
  return () => { off(); forgetLabel(host, owner); };
}
