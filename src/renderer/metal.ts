export type Vec3 = [number, number, number];

export const STUDIOS = ['loft', 'noir', 'horizon', 'aurora', 'neon'] as const;
export type StudioName = typeof STUDIOS[number];

export interface Lighting {
  zen: Vec3; wall: Vec3; key: Vec3; win: Vec3; shade: Vec3; floor: Vec3; accent: Vec3; accent2: Vec3;
  studio: number;
  ceil: number;
  finish: number;
}

export const SATIN_WIDTH = 0.12;
export const SATIN_SPREAD = 0.35;

type Edge = (a: number, b: number, x: number) => number;

const PI = Math.PI;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const ss: Edge = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap = (a: number) => { const x = a + PI; return x - 2 * PI * Math.floor(x / (2 * PI)) - PI; };
const fract = (x: number) => x - Math.floor(x);
const step = (edge: number, x: number) => (x < edge ? 0 : 1);
const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: Vec3, b: Vec3): Vec3 => [a[0] * b[0], a[1] * b[1], a[2] * b[2]];
const tone = (x: number) => clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1);

function widen(blur: number): Edge {
  return (a, b, x) => { const s = Math.sign(a - b) * blur; return ss(a + s, b - s, x); };
}

function ground(L: Lighting, el: number, e: Edge): Vec3 {
  const f = mix(scale(L.floor, 0.42), L.shade, 0.85 * e(-0.12, -0.75, el));
  return mix(L.shade, f, e(0, -0.08, el));
}

function loft(L: Lighting, r: Vec3, e: Edge): Vec3 {
  const el = r[2], az = Math.atan2(r[1], r[0] + 1e-7);
  if (el < 0) return ground(L, el, e);
  let c = mix(L.shade, scale(L.wall, 0.7), e(0.02, 0.34, el));
  const bands = Math.pow(0.5 + 0.5 * Math.sin(az * 3 + 0.7), 6);
  c = mix(c, scale(L.wall, 2.3), bands * e(0.06, 0.3, el) * e(0.8, 0.55, el));
  c = mix(c, scale(L.key, 1.5), e(0.08, 0, Math.abs(wrap(az + 2.6)) - 0.3) * e(0.04, 0, Math.abs(el - 0.2) - 0.09));
  let fl = e(0.08, 0, Math.abs(az - 0.95) - 0.26) * e(0.64, 0.5, el);
  fl += e(0.08, 0, Math.abs(az + 2.35) - 0.34) * e(0.56, 0.42, el);
  fl += e(0.06, 0, Math.abs(az - 2.9) - 0.12) * e(0.4, 0.3, el);
  c = mix(c, L.shade, clamp(fl, 0, 1));
  const wa = az + 0.55, win = e(0.03, 0, Math.abs(wa) - 0.42) * e(0.02, 0, Math.abs(el - 0.28) - 0.17);
  const u = (wa + 0.42) / 0.84;
  let mull = 1 - step(0.045, Math.abs(fract(u * 3 + 0.5) - 0.5));
  mull = Math.max(mull, 1 - step(0.012, Math.abs(el - 0.31))) * (1 - L.finish);
  c = mix(c, scale(L.win, 2.4), win * (1 - mull));
  const zf = 0.92 + 0.3 * r[0] - 0.12 * r[1] + 0.22 * ss(0.32, 0, Math.hypot(r[0] - 0.16, r[1] - 0.12)) - 0.1 * ss(0.15, 0.45, Math.hypot(r[0], r[1]));
  c = mix(c, scale(L.zen, L.ceil * zf), ss(0.62, 0.9, el));
  c = mix(c, scale(L.key, 3.5), e(0.06, 0, Math.abs(wrap(az - 2.1)) - 0.36) * e(0.05, 0, Math.abs(el - 0.58) - 0.13));
  return mix(c, scale(L.key, 2.2), e(0.03, 0, Math.abs(az + 1.75) - 0.045) * e(0.05, 0, Math.abs(el - 0.24) - 0.19));
}

function noir(L: Lighting, r: Vec3, e: Edge): Vec3 {
  const el = r[2], az = Math.atan2(r[1], r[0] + 1e-7);
  if (el < 0) return ground(L, el, e);
  let c = scale(L.shade, 1 + 0.8 * e(0.45, 0.05, el));
  const band = e(0.07, 0, Math.abs(el - 0.2) - 0.07);
  const strip = Math.max(e(0.05, 0, Math.abs(wrap(az - 2.1)) - 0.1) * e(0.06, 0, Math.abs(el - 0.35) - 0.25), e(0.05, 0, Math.abs(wrap(az + 0.9)) - 0.06) * e(0.06, 0, Math.abs(el - 0.3) - 0.2));
  c = mix(c, scale(L.key, 6), band);
  c = mix(c, scale(L.key, 8), strip);
  return mix(c, scale(L.shade, L.ceil * (1.3 + 0.5 * r[0])), ss(0.62, 0.9, el));
}

function horizon(L: Lighting, r: Vec3, e: Edge): Vec3 {
  const el = r[2], az = Math.atan2(r[1], r[0] + 1e-7);
  if (el < 0) return ground(L, el, e);
  let c = mix(scale(mix(L.key, L.accent, 0.85), 0.95), add(scale(L.accent2, 0.45), scale(L.zen, 0.25)), e(0.04, 0.35, el));
  c = mix(c, scale(L.zen, 1.05), e(0.35, 0.62, el));
  c = mix(c, add(scale(L.accent, 2), scale(L.key, 0.35)), e(0.05, 0, Math.abs(el - 0.1) - 0.025));
  c = mix(c, scale(L.key, 5), e(0.1, 0, Math.hypot(wrap(az + 0.6), (el - 0.16) * 1.4) - 0.08));
  c = mix(c, L.shade, e(0.025, 0, el - 0.02 - 0.06 * (0.5 + 0.5 * Math.sin(az * 2.3 + 0.4)) * (0.5 + 0.5 * Math.sin(az * 5.1))));
  return mix(c, scale(L.zen, L.ceil * (0.92 + 0.3 * r[0] - 0.12 * r[1])), ss(0.6, 0.9, el));
}

function aurora(L: Lighting, r: Vec3, e: Edge): Vec3 {
  const el = r[2], az = Math.atan2(r[1], r[0] + 1e-7);
  if (el < 0) return ground(L, el, e);
  let c = mix(L.shade, scale(L.wall, 0.8), ss(0, 0.5, el));
  const b1 = Math.pow(0.5 + 0.5 * Math.sin(az * 2 + el * 6 + 0.3), 3), b2 = Math.pow(0.5 + 0.5 * Math.sin(az * 3 - el * 5 + 2.4), 3);
  c = add(c, scale(add(scale(mix(L.accent, L.key, 0.2), b1), scale(mix(L.accent2, L.key, 0.2), b2)), 1.6 * ss(0.02, 0.35, el) * ss(0.8, 0.5, el)));
  return mix(c, scale(L.zen, L.ceil * (0.92 + 0.3 * r[0] - 0.12 * r[1])), ss(0.6, 0.9, el));
}

function neon(L: Lighting, r: Vec3, e: Edge): Vec3 {
  const el = r[2], az = Math.atan2(r[1], r[0] + 1e-7);
  if (el < 0) return ground(L, el, e);
  let c = scale(L.shade, 1 + 0.5 * ss(0, 0.5, el));
  const a1 = Math.abs(az + 0.7) - 1.1, a2 = Math.abs(wrap(az - 2.3));
  c = add(c, add(scale(L.accent, 0.6 * Math.exp(-Math.abs(el - 0.2) * 6) * e(0.5, 0, a1)), scale(L.accent2, 0.5 * Math.exp(-a2 * 4) * e(0.3, 0, Math.abs(el - 0.32) - 0.26))));
  c = mix(c, scale(L.accent, 3), e(0.05, 0, Math.abs(el - 0.2) - 0.04) * e(0.08, 0, a1));
  c = mix(c, scale(L.accent2, 3), e(0.05, 0, a2 - 0.08) * e(0.06, 0, Math.abs(el - 0.32) - 0.26));
  const top = add(scale(L.shade, 1.5), scale(mix(L.accent, L.accent2, ss(-0.8, 0.8, r[0])), 0.1));
  return mix(c, scale(top, L.ceil), ss(0.6, 0.9, el));
}

const ROOMS = [loft, noir, horizon, aurora, neon];

/** Mirrors the shader's room(): the colour the studio reflects along direction r. */
export function room(L: Lighting, r: Vec3): Vec3 {
  return (ROOMS[L.studio] || loft)(L, r, widen(L.finish * SATIN_WIDTH));
}

const norm = (v: Vec3): Vec3 => scale(v, 1 / Math.hypot(v[0], v[1], v[2]));
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Mirrors the shader's satin(): room() averaged over a ring of directions around r, wider as finish rises. */
export function satin(L: Lighting, r: Vec3): Vec3 {
  const a = norm(cross(r, Math.abs(r[2]) < 0.99 ? [0, 0, 1] : [1, 0, 0])), b = cross(r, a), q = L.finish * SATIN_SPREAD;
  let c = scale(room(L, r), 2);
  for (let i = 0; i < 8; i++) {
    const t = i * 0.785398;
    c = add(c, room(L, norm(add(r, scale(add(scale(a, Math.cos(t)), scale(b, Math.sin(t))), q)))));
  }
  return scale(c, 1 / 10);
}

/** Mirrors the shader's film(): the thin-film tint for a view cosine ct and reflected ray rv. */
export function filmTint(film: number, ct: number, rv: Vec3): Vec3 {
  const g = 1 - ct, ph = 1.32 + 1.9 * g + 0.8 * g * (rv[0] + 0.6 * rv[1]), amp = film * (0.3 + 0.7 * ss(0, 0.4, g));
  const w: Vec3 = [1, 1.19, 1.43];
  return w.map((k) => Math.max(1 + amp * Math.cos(6.2832 * ph * k), 0)) as Vec3;
}

/**
 * The display colour (0–1, as written to the canvas) of a flat top facing the viewer, with the room turned by
 * rot = [yaw, pitch]. Mirrors the shader's path for a level surface: reflection, Fresnel at normal incidence, film,
 * tone map and gamma.
 */
export function flatTop(L: Lighting, f0: Vec3, film: number, rot: [number, number]): Vec3 {
  const cy = Math.cos(rot[0]), sy = Math.sin(rot[0]), cp = Math.cos(rot[1]), sp = Math.sin(rot[1]);
  const rv: Vec3 = [sy, -sp * cy, cp * cy];
  let col = mul(L.finish > 0 ? satin(L, rv) : room(L, rv), f0);
  if (film > 0) col = mul(col, filmTint(film, 1, rv));
  return col.map((v) => Math.pow(tone(v), 1 / 2.2)) as Vec3;
}
