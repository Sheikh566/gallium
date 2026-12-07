import { RM } from './motion';

/** A damped spring toward target t, with stiffness k and damping ratio z. step() returns true while it still moves. */
export class Spring {
  x: number;
  v = 0;
  t: number;
  k: number;
  z: number;
  constructor(x: number, k?: number, z?: number) {
    this.x = x;
    this.t = x;
    this.k = k || 300;
    this.z = z == null ? 0.45 : z;
  }
  set(k: number, z: number): this {
    this.k = k;
    this.z = z;
    return this;
  }
  snap(x: number): void {
    this.x = this.t = x;
    this.v = 0;
  }
  step(dt: number): boolean {
    if (RM) { const moving = this.x !== this.t; this.x = this.t; this.v = 0; return moving; }
    const w = Math.sqrt(this.k), c = 2 * this.z * w, n = Math.max(1, Math.ceil(dt / 0.006)), s = dt / n;
    for (let i = 0; i < n; i++) { const a = this.k * (this.t - this.x) - c * this.v; this.v += a * s; this.x += this.v * s; }
    if (Math.abs(this.t - this.x) < 0.005 && Math.abs(this.v) < 0.01) { this.x = this.t; this.v = 0; return false; }
    return true;
  }
}

/** Stiffness and damping for the leading and trailing edge of a moving bead, for a press, and for the reflected room.
 * They start at these defaults and take the --spring-* tokens from the root element (see readSprings). */
export const LEAD: [number, number] = [420, 0.52];
export const TRAIL: [number, number] = [150, 0.42];
export const PRESS: [number, number] = [300, 0.36];
export const ROOM: [number, number] = [28, 0.9];

const SPRING_TOKENS: Array<[string, [number, number], [number, number]]> = [
  ['--spring-lead', LEAD, [420, 0.52]], ['--spring-trail', TRAIL, [150, 0.42]],
  ['--spring-press', PRESS, [300, 0.36]], ['--spring-room', ROOM, [28, 0.9]]
];
let springsRead = false;

/** Reads the --spring-* tokens ("stiffness damping", e.g. "420 0.52") from the root element: once, when the first
 * component renders in the browser, and again when forced (theme changes, refreshTheme). A missing or malformed value
 * falls back to the default. Springs already built keep their values; new ones and later retargets use the new ones. */
export function readSprings(force?: boolean): void {
  if (typeof document === 'undefined' || (springsRead && !force)) return;
  springsRead = true;
  const cs = getComputedStyle(document.documentElement);
  for (const [name, out, def] of SPRING_TOKENS) {
    const v = cs.getPropertyValue(name).trim().split(/\s+/).map(Number);
    const ok = v.length === 2 && v[0] > 0 && v[1] > 0 && isFinite(v[0]) && isFinite(v[1]);
    out[0] = ok ? Math.min(5000, Math.max(1, v[0])) : def[0];
    out[1] = ok ? Math.min(2, Math.max(0.05, v[1])) : def[1];
  }
}

export interface Ripple { x: number; y: number; born: number; amp: number }

export function addRipple(list: Ripple[], x: number, y: number, amp: number): void {
  if (RM) return;
  list.push({ x, y, born: performance.now(), amp });
  if (list.length > 6) list.shift();
}

/** Drops ripples older than 1.7 s; true while any remain. */
export function ripplesAlive(list: Ripple[], now: number): boolean {
  for (let i = list.length - 1; i >= 0; i--) if (now - list[i].born > 1700) list.splice(i, 1);
  return list.length > 0;
}
