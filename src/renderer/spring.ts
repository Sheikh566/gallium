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

/** Stiffness and damping for the leading and trailing edge of a moving bead, and for a press. */
export const LEAD: [number, number] = [420, 0.52];
export const TRAIL: [number, number] = [150, 0.42];
export const PRESS: [number, number] = [300, 0.36];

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
