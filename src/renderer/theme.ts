import { parseColor, lin, luma, type RGBA } from './color';
import { STUDIOS, type Vec3 } from './metal';

export interface Material {
  name: string;
  f0: Vec3;
  finish: number;
  film: number;
  flat: RGBA | null;
  on: RGBA | null;
}

export interface Theme {
  zen: Vec3; wall: Vec3; key: Vec3; win: Vec3; shade: Vec3; accent: Vec3; accent2: Vec3;
  zenith: RGBA;
  studio: number;
  meniscus: number;
  alloy: string;
  dark: boolean;
  ink: RGBA;
  inkOnDark: RGBA;
  inkOnLight: RGBA;
  materials: Map<string, Material>;
  read: (name: string) => string;
}

export const MENISCUS_RANGE: [number, number] = [0.6, 1.5];

const BUILT_IN_F0: Record<string, RGBA> = { gallium: [0.89, 0.89, 0.9, 1], gilt: [0.94, 0.79, 0.48, 1] };
const ON_TOKEN_TAKEN = new Set(['gilt']);
const INK_ON_DARK: RGBA = [0xee / 255, 0xf0 / 255, 0xf2 / 255, 1];
const INK_ON_LIGHT: RGBA = [0x15 / 255, 0x17 / 255, 0x1a / 255, 1];

const warned = new Set<string>();

export function warnOnce(key: string, message: string): void {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(message);
}

export function parseNumber(raw: string, fallback: number, lo: number, hi: number): number {
  const v = raw ? Number(raw) : NaN;
  return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;
}

export function parseStudio(raw: string): number {
  return Math.max(0, STUDIOS.indexOf(raw as typeof STUDIOS[number]));
}

function unquote(raw: string): string {
  return raw.replace(/^(["'])(.*)\1$/, '$2').trim();
}

const vec = (c: RGBA): Vec3 => lin(c) as Vec3;

let themes = new WeakMap<Element, Theme>();
const watched = new WeakSet<Element>();
const listeners = new Set<() => void>();
let observer: MutationObserver | null = null;
const SCOPE_ATTRS = ['data-theme', 'data-look'];

export function onThemeChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function invalidateThemes(): void {
  themes = new WeakMap();
  listeners.forEach((fn) => fn());
}

function ensureObserver(): MutationObserver | null {
  if (observer || typeof MutationObserver === 'undefined') return observer;
  observer = new MutationObserver(invalidateThemes);
  new MutationObserver(invalidateThemes).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: SCOPE_ATTRS });
  try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', invalidateThemes); } catch (e) {}
  return observer;
}

export function watch(el: Element): void {
  const mo = ensureObserver();
  if (!mo || watched.has(el)) return;
  watched.add(el);
  mo.observe(el, { attributes: true, attributeFilter: ['class', 'style'] });
}

/** The element whose tokens light a surface: the nearest [data-theme] or [data-look], else <html>. */
export function scopeRoot(host: Element): Element {
  return host.closest('[data-theme], [data-look]') || document.documentElement;
}

export function readThemeFor(el: Element): Theme {
  const hit = themes.get(el);
  if (hit) return hit;
  const cs = getComputedStyle(el);
  const read = (n: string) => cs.getPropertyValue('--' + n).trim() || cs.getPropertyValue('--ga-' + n).trim();
  const color = (n: string, fb: RGBA) => parseColor(read(n), fb);
  const tok = (n: string, fb: RGBA) => vec(color(n, fb));
  const ground = color('ground', [0.9, 0.9, 0.88, 1]);
  const dark = luma(ground) < 0.2;
  const zenith = color('env-zenith', [0.79, 0.79, 0.79, 1]);
  const T: Theme = {
    zen: vec(zenith), wall: tok('env-wall', [0.45, 0.46, 0.48, 1]),
    key: tok('env-key', [1, 0.97, 0.93, 1]), win: tok('env-window', [0.9, 0.94, 1, 1]),
    shade: tok('env-shade', [0.11, 0.12, 0.13, 1]),
    accent: tok('env-accent', [1, 0.48, 0.27, 1]), accent2: tok('env-accent-2', [0.42, 0.36, 1, 1]),
    zenith,
    studio: parseStudio(unquote(read('studio'))),
    meniscus: parseNumber(read('meniscus-scale'), 1, MENISCUS_RANGE[0], MENISCUS_RANGE[1]),
    alloy: unquote(read('alloy')) || 'gallium',
    dark,
    ink: color('ink', dark ? INK_ON_DARK : INK_ON_LIGHT),
    inkOnDark: color('ink-on-dark', INK_ON_DARK),
    inkOnLight: color('ink-on-light', INK_ON_LIGHT),
    materials: new Map(),
    read
  };
  themes.set(el, T);
  return T;
}

/** The alloy called name in theme T. An alloy with no f0 token falls back to gallium, with one warning per name. */
export function materialOf(T: Theme, name: string): Material {
  const hit = T.materials.get(name);
  if (hit) return hit;
  const f0 = parseColor(T.read(name + '-f0'), BUILT_IN_F0[name] || null);
  let m: Material;
  if (!f0) {
    warnOnce('alloy:' + name, 'Gallium: no --' + name + '-f0 is defined for alloy "' + name + '", so it renders as gallium.');
    m = materialOf(T, 'gallium');
  } else {
    m = {
      name, f0: vec(f0),
      finish: parseNumber(T.read(name + '-finish'), 0, 0, 1),
      film: parseNumber(T.read(name + '-film'), 0, 0, 1),
      flat: parseColor(T.read(name + '-flat'), null),
      on: ON_TOKEN_TAKEN.has(name) ? null : parseColor(T.read('on-' + name), null)
    };
  }
  T.materials.set(name, m);
  return m;
}
