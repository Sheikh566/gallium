import { RM, onMotionChange } from './motion';
import { RoomSpring, ROOM, readSprings, readViscosity } from './spring';
import { VS, FS } from './shaders';
import { lin, floorColor } from './color';
import { readThemeFor, scopeRoot, watch, invalidateThemes, onThemeChange, materialOf, type Theme } from './theme';
import { applyLabel, forgetLabel, indicatorLamp, metalLabel, NO_LAMP } from './ink';
import type { Item, Model } from './types';
import type { GalliumDiagnostics, GalliumFrameStats } from '../types';

export { readThemeFor };
export type { Theme };

export const PAINTED = 'data-ga-painted';

export const E = {
  ok: null as boolean | null,
  lost: false,
  still: false,
  gl: null as WebGL2RenderingContext | null,
  cv: null as HTMLCanvasElement | null,
  U: {} as Record<string, WebGLUniformLocation | null>,
  items: [] as Item[],
  raf: 0,
  last: 0,
  yaw: new RoomSpring(RM ? 0 : 0.42, ROOM[0], ROOM[1]),
  pitch: new RoomSpring(RM ? 0 : -0.18, ROOM[0], ROOM[1]),
  pointer: { x: -1e4, y: -1e4 },
  theme: null as Theme | null,
  io: null as IntersectionObserver | null,
  ro: null as ResizeObserver | null,
  bufA: new Float32Array(32), bufB: new Float32Array(32), bufC: new Float32Array(32), bufR: new Float32Array(24)
};

onMotionChange((reduced) => {
  if (reduced) { E.yaw.snap(0); E.pitch.snap(0); }
  E.items.forEach((it) => { it.dirty = true; });
  wake();
});

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { shaderLog = String(gl.getShaderInfoLog(s) || 'compile failed'); console.warn('Gallium shader:', shaderLog); return null; }
  return s;
}
function build(gl: WebGL2RenderingContext): boolean {
  const vs = compile(gl, gl.VERTEX_SHADER, VS), fs = compile(gl, gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return false;
  const pr = gl.createProgram()!; gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { shaderLog = String(gl.getProgramInfoLog(pr) || 'link failed'); console.warn('Gallium link:', shaderLog); return false; }
  gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'aP'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  ['uRes', 'uDpr', 'uN', 'uA', 'uB', 'uC', 'uK', 'uR', 'uRot', 'uZen', 'uWall', 'uKey', 'uWin', 'uShade', 'uFloor', 'uF0', 'uMisc', 'uCtr', 'uAlpha', 'uCeil', 'uOrg', 'uLook', 'uAcc', 'uAcc2', 'uLamp']
    .forEach((n) => { E.U[n] = gl.getUniformLocation(pr, n); });
  gl.enable(gl.SCISSOR_TEST);
  return true;
}

const statusFns = new Set<() => void>();
export function onStatus(fn: () => void): () => void { statusFns.add(fn); return () => { statusFns.delete(fn); }; }
function status(): void { statusFns.forEach((fn) => fn()); }

export function init(): boolean {
  if (E.ok !== null) return !!E.ok;
  E.ok = false;
  if (typeof document === 'undefined') { offReason = 'no-dom'; return false; }
  try {
    const cv = document.createElement('canvas');
    const gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) { offReason = 'no-webgl2'; return false; }
    if (!build(gl)) { offReason = 'shader'; return false; }
    readsBack = !copiesTo2d(gl);
    cv.addEventListener('webglcontextlost', (e) => {
      e.preventDefault(); E.ok = false; E.lost = true; contextLosses++;
      E.items.forEach((it) => { it.host.removeAttribute(PAINTED); });
      status();
    });
    cv.addEventListener('webglcontextrestored', () => {
      if (build(E.gl!)) { E.ok = true; E.lost = false; E.items.forEach((it) => { it.dirty = true; }); wake(); status(); }
    });
    E.gl = gl; E.cv = cv; E.ok = true;
    setupGlobal();
  } catch (err) { console.warn('Gallium: WebGL2 unavailable', err); E.ok = false; offReason = 'error'; }
  return E.ok;
}

function themeOf(it: Item): Theme {
  if (!it.themeEl) {
    it.themeEl = scopeRoot(it.host);
    watch(it.themeEl);
  }
  return readThemeFor(it.themeEl);
}

function themeChanged(): void {
  E.items.forEach((it) => { it.themeEl = null; });
  E.theme = readThemeFor(document.documentElement);
  readSprings(true);
  E.yaw.set(ROOM[0], ROOM[1]); E.pitch.set(ROOM[0], ROOM[1]);
  E.items.forEach((it) => { it.floor = null; it.dirty = true; });
  wake();
}

function setupGlobal(): void {
  onThemeChange(themeChanged);
  watch(document.documentElement);
  invalidateThemes();
  window.addEventListener('pointermove', (e) => {
    E.pointer.x = e.clientX; E.pointer.y = e.clientY;
    if (RM || E.still || !E.items.some((it) => it.roomTracking !== false)) return;
    const w = Math.max(1, window.innerWidth), hh = Math.max(1, window.innerHeight);
    E.yaw.t = (e.clientX / w - 0.5) * 0.64;
    E.pitch.t = (e.clientY / hh - 0.5) * 0.48;
    wake();
  }, { passive: true });
  (function watchDpr() {
    try {
      const mq = window.matchMedia('(resolution: ' + (window.devicePixelRatio || 1) + 'dppx)');
      mq.addEventListener('change', () => { E.items.forEach((it) => { it.dirty = true; }); wake(); watchDpr(); }, { once: true });
    } catch (e) {}
  })();
  E.io = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      const it = (en.target as Item['host']).__gaItem; if (!it) return;
      it.visible = en.isIntersecting;
      const asked = it.probing;
      it.probing = false;
      if (!it.visible) { if (asked) { it.behind = true; wake(); } return; }
      if (it.behind) { settle(it.model); it.behind = false; }
      it.dirty = true; wake();
    });
  });
  E.ro = new ResizeObserver((ents) => {
    ents.forEach((en) => {
      const it = (en.target as Item['host']).__gaItem; if (!it) return;
      const b = en.borderBoxSize && en.borderBoxSize[0];
      if (b) { it.w = Math.round(b.inlineSize); it.h = Math.round(b.blockSize); }
      else { it.w = it.host.offsetWidth; it.h = it.host.offsetHeight; }
      it.dirty = true; if (it.model.onResize) it.model.onResize();
    });
    wake();
  });
}

export function wake(): void {
  if (!E.raf && E.ok) E.raf = requestAnimationFrame(frame);
}

export function touch(it: Item, refloor?: boolean): void {
  if (refloor) it.floor = null;
  it.dirty = true;
  if (!it.visible) confirmHidden(it);
  wake();
}

function confirmHidden(it: Item): void {
  it.behind = false;
  if (it.probing) return;
  it.probing = true;
  E.io!.unobserve(it.host); E.io!.observe(it.host);
}

const SETTLE_STEPS = 240;

export function settle(model: Model): void {
  if (!model.step) return;
  const now = performance.now(), steps = Math.ceil(SETTLE_STEPS * Math.max(1, readViscosity()));
  for (let i = 0; i < steps && model.step(1 / 60, now); i++);
}

const HIDDEN_DRAWS_PER_FRAME = 4;

const MAX_STEP = 0.05, MAX_EXIT_STEP = 1;

function frame(now: number): void {
  E.raf = 0;
  if (!E.ok) { E.last = 0; return; }
  const started = performance.now(), interval = E.last ? now - E.last : 0;
  const elapsed = E.last ? (now - E.last) / 1000 : 1 / 60;
  const dt = Math.min(MAX_STEP, elapsed), exitDt = Math.min(MAX_EXIT_STEP, elapsed);
  E.last = now;
  let room = E.yaw.step(dt); room = E.pitch.step(dt) || room;
  let any = room, spare = HIDDEN_DRAWS_PER_FRAME;
  for (let i = 0; i < E.items.length; i++) {
    const it = E.items[i];
    const leaving = !!(it.model.pending && it.model.pending());
    if (!it.visible && !leaving) {
      if (!it.behind) continue;
      if (spare > 0) { spare--; settle(it.model); queue.push(it); it.behind = false; }
      else any = true;
      continue;
    }
    const act = it.model.step ? it.model.step(leaving ? exitDt : dt, now) : false;
    if (it.visible && (act || it.dirty || (room && it.roomTracking !== false))) { queue.push(it); it.dirty = false; }
    any = any || act;
  }
  const surfaces = queue.length;
  render(now);
  recordFrame(performance.now() - started, interval, surfaces);
  if (any) wake(); else E.last = 0;
}

const RECENT_FRAMES = 120;
const frameWork = new Float32Array(RECENT_FRAMES), frameInterval = new Float32Array(RECENT_FRAMES), frameSurfaces = new Uint16Array(RECENT_FRAMES);
let framesSeen = 0;

function recordFrame(work: number, interval: number, surfaces: number): void {
  const at = framesSeen % RECENT_FRAMES;
  frameWork[at] = work; frameInterval[at] = interval; frameSurfaces[at] = surfaces;
  framesSeen++;
}

function percentile(sorted: number[], q: number): number {
  return sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] : 0;
}

function round1(v: number): number { return Math.round(v * 10) / 10; }

function frameStats(): GalliumFrameStats | null {
  const n = Math.min(framesSeen, RECENT_FRAMES);
  if (!n) return null;
  const work: number[] = [], gaps: number[] = [];
  let surfaces = 0;
  for (let i = 0; i < n; i++) {
    work.push(frameWork[i]);
    if (frameInterval[i] > 0) gaps.push(frameInterval[i]);
    surfaces = Math.max(surfaces, frameSurfaces[i]);
  }
  work.sort((a, b) => a - b); gaps.sort((a, b) => a - b);
  return {
    frames: n,
    workMs: { mean: round1(work.reduce((a, b) => a + b, 0) / n), p95: round1(percentile(work, 0.95)), worst: round1(work[n - 1]) },
    intervalMs: gaps.length ? { median: round1(percentile(gaps, 0.5)), p95: round1(percentile(gaps, 0.95)), worst: round1(gaps[gaps.length - 1]) } : null,
    mostSurfaces: surfaces
  };
}

interface Slot { it: Item; x: number; y: number; w: number; h: number; W: number; H: number; dpr: number; drawn: boolean }

const ATLAS_WIDTH = 2048, ATLAS_PIXELS = 8000000, SURFACE_PIXELS = 1800000;
const queue: Item[] = [];

function paintedGround(it: Item): number[] {
  const host = it.host, m = it.model, el = (m.floorEl ? m.floorEl() : host.parentElement || host) || null;
  if (host.hasAttribute(PAINTED)) return floorColor(el);
  host.setAttribute(PAINTED, '');
  const c = floorColor(el);
  host.removeAttribute(PAINTED);
  return c;
}

function measure(it: Item): Slot | null {
  const m = it.model, host = it.host;
  let w = it.w || 0, hh = it.h || 0;
  if (!w || !hh) {
    w = host.offsetWidth; hh = host.offsetHeight;
    if (!w || !hh) return null;
    it.w = w; it.h = hh;
  }
  if (!it.floor || m.liveFloor) it.floor = lin(paintedGround(it));
  themeOf(it);
  const B = m.bleed || 20, W = w + 2 * B, H = hh + 2 * B;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (W * H * dpr * dpr > SURFACE_PIXELS) dpr = Math.max(1, Math.sqrt(SURFACE_PIXELS / (W * H)));
  return { it, x: 0, y: 0, w: Math.round(W * dpr), h: Math.round(H * dpr), W, H, dpr, drawn: false };
}

function fit(s: Slot): boolean {
  const it = s.it, cv = it.canvas, B = it.model.bleed || 20;
  if (cv.width !== s.w || cv.height !== s.h) {
    cv.width = s.w; cv.height = s.h;
    cv.style.width = s.W + 'px'; cv.style.height = s.H + 'px';
    cv.style.left = cv.style.top = -B + 'px';
  }
  return !!(it.ctx || (it.ctx = cv.getContext('2d', { willReadFrequently: readsBack })));
}

const SHRINK_AFTER = 30;
let roomy = 0;

function pack(slots: Slot[], from: number): number {
  const G = E.cv!, across = Math.max(ATLAS_WIDTH, slots[from].w);
  let x = 0, y = 0, row = 0, wide = 0, i = from;
  for (; i < slots.length; i++) {
    const s = slots[i];
    if (x > 0 && x + s.w > across) { x = 0; y += row; row = 0; }
    if (i > from && (s.w > across || (y + s.h) * across > ATLAS_PIXELS)) break;
    s.x = x; s.y = y;
    x += s.w; row = Math.max(row, s.h); wide = Math.max(wide, x);
  }
  const tall = y + row;
  roomy = 2 * wide * tall < G.width * G.height ? roomy + 1 : 0;
  if (G.width < wide || G.height < tall || roomy > SHRINK_AFTER) { G.width = Math.max(wide, roomy > SHRINK_AFTER ? 0 : G.width); G.height = Math.max(tall, roomy > SHRINK_AFTER ? 0 : G.height); roomy = 0; }
  return i;
}

let stage: CanvasRenderingContext2D | null = null;
let readsBack = false;
let offReason: GalliumDiagnostics['off'] = null, shaderLog = '', contextLosses = 0;
let gpuName: string | null | undefined, softwareRenderer: boolean | null | undefined;
let atlasPixels = new Uint8Array(0);

/* Chrome on the Android emulator hands a 2D canvas a blank image for every copy of a WebGL canvas; readPixels still returns the picture. */
function copiesTo2d(gl: WebGL2RenderingContext): boolean {
  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) return true;
  gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  probe.drawImage(gl.canvas, 0, 0);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  return probe.getImageData(0, 0, 1, 1).data[3] > 0;
}

function snapshot(G: HTMLCanvasElement, wide: number, tall: number): HTMLCanvasElement | null {
  if (!stage) stage = document.createElement('canvas').getContext('2d');
  if (!stage) return null;
  const cv = stage.canvas;
  if (cv.width < wide) cv.width = wide;
  if (cv.height < tall) cv.height = tall;
  stage.globalCompositeOperation = 'copy';
  stage.drawImage(G, 0, G.height - tall, wide, tall, 0, 0, wide, tall);
  return cv;
}

function copy(slots: Slot[], from: number, to: number, wide: number, tall: number): void {
  const still = snapshot(E.cv!, wide, tall);
  if (!still) return;
  for (let i = from; i < to; i++) {
    const s = slots[i], ctx = s.it.ctx!;
    if (!s.drawn) continue;
    ctx.clearRect(0, 0, s.w, s.h);
    ctx.drawImage(still, s.x, tall - s.y - s.h, s.w, s.h, 0, 0, s.w, s.h);
  }
}

function readBack(slots: Slot[], from: number, to: number, wide: number, tall: number): void {
  const gl = E.gl!;
  if (atlasPixels.length < wide * tall * 4) atlasPixels = new Uint8Array(wide * tall * 4);
  gl.readPixels(0, 0, wide, tall, gl.RGBA, gl.UNSIGNED_BYTE, atlasPixels);
  for (let i = from; i < to; i++) {
    const s = slots[i];
    if (s.drawn) s.it.ctx!.putImageData(straightAlpha(atlasPixels, wide, s), 0, 0);
  }
}

function straightAlpha(premultiplied: Uint8Array, wide: number, s: Slot): ImageData {
  const image = new ImageData(s.w, s.h), out = image.data;
  for (let y = 0; y < s.h; y++) {
    let at = ((s.y + s.h - 1 - y) * wide + s.x) * 4, to = y * s.w * 4;
    for (let x = 0; x < s.w; x++, at += 4, to += 4) {
      const alpha = premultiplied[at + 3], k = alpha ? 255 / alpha : 0;
      out[to] = premultiplied[at] * k; out[to + 1] = premultiplied[at + 1] * k; out[to + 2] = premultiplied[at + 2] * k; out[to + 3] = alpha;
    }
  }
  return image;
}

function render(now: number): void {
  const slots: Slot[] = [];
  for (let i = 0; i < queue.length; i++) { const s = measure(queue[i]); if (s) slots.push(s); }
  queue.length = 0;
  for (let i = slots.length - 1; i >= 0; i--) if (!fit(slots[i])) slots.splice(i, 1);
  for (let from = 0; from < slots.length;) {
    const to = pack(slots, from);
    let wide = 0, tall = 0;
    for (let i = from; i < to; i++) {
      const s = slots[i];
      paint(s, now);
      if (s.drawn) { wide = Math.max(wide, s.x + s.w); tall = Math.max(tall, s.y + s.h); }
    }
    if (wide && tall) (readsBack ? readBack : copy)(slots, from, to, wide, tall);
    from = to;
  }
  for (let i = 0; i < slots.length; i++) {
    const host = slots[i].it.host;
    if (slots[i].drawn && !host.hasAttribute(PAINTED)) host.setAttribute(PAINTED, '');
  }
}

function paint(s: Slot, now: number): void {
  const gl = E.gl!, U = E.U, it = s.it, m = it.model, W = s.W, H = s.H;
  const B = m.bleed || 20;
  const sc = m.scene(it.w!, it.h!, B, now);
  const prims = sc.prims, n = Math.min(prims.length, 8);
  if (!n) { if (!it.empty) { it.ctx!.clearRect(0, 0, s.w, s.h); it.empty = true; } return; }
  it.empty = false;
  s.drawn = true;
  for (let i = 0; i < n; i++) {
    const p = prims[i];
    for (let j = 0; j < 4; j++) { E.bufA[i * 4 + j] = p[j] || 0; E.bufB[i * 4 + j] = p[4 + j] || 0; E.bufC[i * 4 + j] = p[8 + j] || 0; }
  }
  E.bufR.fill(0);
  const rp = sc.ripples || [];
  for (let r = 0; r < Math.min(rp.length, 6); r++) {
    E.bufR[r * 4] = rp[r].x; E.bufR[r * 4 + 1] = rp[r].y; E.bufR[r * 4 + 2] = (now - rp[r].born) / 1000; E.bufR[r * 4 + 3] = rp[r].amp;
  }
  const T = themeOf(it);
  gl.viewport(s.x, s.y, s.w, s.h);
  gl.scissor(s.x, s.y, s.w, s.h);
  gl.uniform2f(U.uOrg, s.x, s.y);
  gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDpr, s.dpr); gl.uniform1i(U.uN, n);
  gl.uniform4fv(U.uA, E.bufA); gl.uniform4fv(U.uB, E.bufB); gl.uniform4fv(U.uC, E.bufC); gl.uniform4fv(U.uR, E.bufR);
  gl.uniform1f(U.uK, sc.k || 8);
  if (it.roomTracking === false) { if (!it.rot) it.rot = [E.yaw.x, E.pitch.x]; }
  else it.rot = null;
  gl.uniform2f(U.uRot, it.rot ? it.rot[0] : E.yaw.x, it.rot ? it.rot[1] : E.pitch.x);
  gl.uniform3fv(U.uZen, T.zen); gl.uniform3fv(U.uWall, T.wall); gl.uniform3fv(U.uKey, T.key); gl.uniform3fv(U.uWin, T.win);
  gl.uniform3fv(U.uShade, T.shade);
  let fl = it.floor!;
  if (sc.small) {
    const tn = sc.tint || 0, base = it.floor!;
    fl = T.wall.map((v, k) => { const st = v * (T.dark ? 1.6 : 0.72); return st + (base[k] - st) * tn; });
  }
  else if (sc.studio && T.dark) fl = T.wall.map((v) => v * 2.2);
  gl.uniform3fv(U.uFloor, fl);
  const ceil = sc.ceiling || (sc.small ? [1.25, 3] : null), lift = ceil ? (T.dark ? ceil[1] : ceil[0]) : 1;
  const mat = materialOf(T, sc.alloy || m.alloy || T.alloy);
  const ground = sc.small || sc.indicator ? it.floor! : null;
  if (!it.look || it.look.theme !== T || it.look.material !== mat || it.look.ceil !== lift || !sameGround(it.look.ground, ground)) {
    const lamp = ground ? indicatorLamp(T, mat, lift, ground) : NO_LAMP;
    it.look = { theme: T, material: mat, ceil: lift, ground, lamp };
    applyLabel(it.host, metalLabel(T, mat, lift, !ceil && !sc.indicator, lamp), it);
  }
  gl.uniform3fv(U.uLamp, it.look.lamp);
  gl.uniform3fv(U.uF0, mat.f0);
  gl.uniform4f(U.uLook, mat.finish, mat.film, T.studio, T.meniscus);
  gl.uniform3fv(U.uAcc, T.accent); gl.uniform3fv(U.uAcc2, T.accent2);
  gl.uniform4f(U.uMisc, sc.wobble || 0, sc.seed || 0, sc.sag || 0, (sc.shadow == null ? 1 : sc.shadow) * (T.dark ? 0.62 : 0.3));
  gl.uniform2f(U.uCtr, sc.center ? sc.center[0] : W / 2, sc.center ? sc.center[1] : H / 2);
  gl.uniform1f(U.uAlpha, sc.alpha == null ? 1 : sc.alpha);
  gl.uniform1f(U.uCeil, lift);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function sameGround(a: number[] | null, b: number[] | null): boolean {
  if (!a || !b) return a === b;
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-3;
}

export function add(it: Item): void {
  E.items.push(it); it.host.__gaItem = it; it.visible = true; it.dirty = true;
  const w = it.host.offsetWidth, hh = it.host.offsetHeight;
  if (w > 0 && hh > 0) { it.w = w; it.h = hh; }
  E.io!.observe(it.host); E.ro!.observe(it.host, { box: 'border-box' }); wake();
}
export function remove(it: Item): void {
  const i = E.items.indexOf(it); if (i >= 0) E.items.splice(i, 1);
  E.io!.unobserve(it.host); E.ro!.unobserve(it.host); delete it.host.__gaItem;
  if (it.ctx) it.ctx.clearRect(0, 0, it.canvas.width, it.canvas.height);
  it.host.removeAttribute(PAINTED);
  forgetLabel(it.host, it);
}

/** True when the WebGL2 renderer is running; false means the flat fallback. */
export function supported(): boolean {
  return !!init();
}
function gpuOf(gl: WebGL2RenderingContext): string | null {
  if (gpuName !== undefined) return gpuName;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  return (gpuName = typeof name === 'string' ? name : null);
}

function drawsInSoftware(gpu: string | null): boolean | null {
  if (softwareRenderer !== undefined) return softwareRenderer;
  if (gpu && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu)) return (softwareRenderer = true);
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext();
  return (softwareRenderer = !gl);
}

/** A snapshot of the renderer for bug and performance reports. It reads state Gallium already keeps; the first call may open one short-lived WebGL2 context to tell a software renderer from a GPU. */
export function diagnostics(): GalliumDiagnostics {
  const metal = !!init(), gl = E.gl, gpu = gl ? gpuOf(gl) : null, size = gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : null;
  return {
    metal,
    off: metal ? null : E.lost ? 'context-lost' : offReason || 'error',
    shaderLog: shaderLog ? shaderLog.slice(0, 400) : null,
    readsBack: metal && readsBack,
    software: metal ? drawsInSoftware(gpu) : null,
    gpu,
    maxTextureSize: typeof size === 'number' ? size : null,
    contextLosses,
    surfaces: E.items.length,
    visibleSurfaces: E.items.filter((it) => it.visible).length,
    atlas: E.cv ? { width: E.cv.width, height: E.cv.height } : null,
    frames: frameStats()
  };
}

/** Stop (false) or resume (true) the reflected room following the pointer. */
export function setRoomTracking(on: boolean): void {
  E.still = !on;
  if (!on) { E.yaw.t = 0; E.pitch.t = 0; wake(); }
}
/** Re-reads the env-*, ground and spring-* tokens after a runtime change. */
export function refreshTheme(): void {
  if (E.ok) invalidateThemes();
}
