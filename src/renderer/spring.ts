import { RM } from './motion';

const VISCOSITY_RANGE: [number, number] = [0.5, 2];
let viscosity = 1;

export function readViscosity(): number { return viscosity; }

function thickDamping(z: number, v: number): number {
  return v > 1 ? 1 - (1 - z) / (v * v) : z * Math.pow(v, 0.75);
}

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
  protected thickness(): number {
    return viscosity;
  }
  step(dt: number): boolean {
    if (RM) { const moving = this.x !== this.t; this.x = this.t; this.v = 0; return moving; }
    const visc = this.thickness();
    let k = this.k, z = this.z;
    if (visc !== 1) { k /= visc * visc; z = thickDamping(z, visc); }
    const w = Math.sqrt(k), c = 2 * z * w, n = Math.max(1, Math.ceil(dt / 0.006)), s = dt / n;
    for (let i = 0; i < n; i++) { const a = k * (this.t - this.x) - c * this.v; this.v += a * s; this.x += this.v * s; }
    if (Math.abs(this.t - this.x) < 0.005 && Math.abs(this.v) < 0.01) { this.x = this.t; this.v = 0; return false; }
    return true;
  }
}

export class RoomSpring extends Spring {
  protected thickness(): number {
    return 1;
  }
}

export const LEAD: [number, number] = [420, 0.52];
export const TRAIL: [number, number] = [150, 0.42];
export const PRESS: [number, number] = [300, 0.36];
export const ROOM: [number, number] = [28, 0.9];

const SPRING_TOKENS: Array<[string, [number, number], [number, number]]> = [
  ['--spring-lead', LEAD, [420, 0.52]], ['--spring-trail', TRAIL, [150, 0.42]],
  ['--spring-press', PRESS, [300, 0.36]], ['--spring-room', ROOM, [28, 0.9]]
];
let springsRead = false;

export function readSprings(force?: boolean): void {
  if (typeof document === 'undefined' || (springsRead && !force)) return;
  springsRead = true;
  const cs = getComputedStyle(document.documentElement);
  for (const [name, out, def] of SPRING_TOKENS) {
    const raw = cs.getPropertyValue('--ga-' + name.slice(2)).trim() || cs.getPropertyValue(name).trim();
    const v = raw.split(/\s+/).map(Number);
    const ok = v.length === 2 && v[0] > 0 && v[1] > 0 && isFinite(v[0]) && isFinite(v[1]);
    out[0] = ok ? Math.min(5000, Math.max(1, v[0])) : def[0];
    out[1] = ok ? Math.min(2, Math.max(0.05, v[1])) : def[1];
  }
  viscosity = parseViscosity(cs.getPropertyValue('--viscosity').trim() || cs.getPropertyValue('--ga-viscosity').trim());
}

export function parseViscosity(raw: string): number {
  const v = raw ? Number(raw) : NaN;
  return isFinite(v) ? Math.min(VISCOSITY_RANGE[1], Math.max(VISCOSITY_RANGE[0], v)) : 1;
}

export interface Ripple { x: number; y: number; born: number; amp: number }

export function addRipple(list: Ripple[], x: number, y: number, amp: number): void {
  if (RM) return;
  list.push({ x, y, born: performance.now(), amp });
  if (list.length > 6) list.shift();
}

export function ripplesAlive(list: Ripple[], now: number): boolean {
  for (let i = list.length - 1; i >= 0; i--) if (now - list[i].born > 1700) list.splice(i, 1);
  return list.length > 0;
}
