"use client";
import {
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  h,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/renderer/motion.ts
var RM = false;
var listeners = [];
function onMotionChange(fn) {
  listeners.push(fn);
  return () => {
    const i = listeners.indexOf(fn);
    if (i >= 0) listeners.splice(i, 1);
  };
}
if (typeof window !== "undefined") {
  try {
    const rmq = window.matchMedia("(prefers-reduced-motion: reduce)");
    RM = rmq.matches;
    rmq.addEventListener("change", (e) => {
      RM = e.matches;
      listeners.forEach((fn) => fn(RM));
    });
  } catch (e) {
  }
}

// src/renderer/spring.ts
var VISCOSITY_RANGE = [0.5, 2];
var viscosity = 1;
function readViscosity() {
  return viscosity;
}
function thickDamping(z, v) {
  return v > 1 ? 1 - (1 - z) / (v * v) : z * Math.pow(v, 0.75);
}
var Spring = class {
  constructor(x, k, z) {
    this.v = 0;
    this.x = x;
    this.t = x;
    this.k = k || 300;
    this.z = z == null ? 0.45 : z;
  }
  set(k, z) {
    this.k = k;
    this.z = z;
    return this;
  }
  snap(x) {
    this.x = this.t = x;
    this.v = 0;
  }
  thickness() {
    return viscosity;
  }
  step(dt) {
    if (RM) {
      const moving = this.x !== this.t;
      this.x = this.t;
      this.v = 0;
      return moving;
    }
    const visc = this.thickness();
    let k = this.k, z = this.z;
    if (visc !== 1) {
      k /= visc * visc;
      z = thickDamping(z, visc);
    }
    const w = Math.sqrt(k), c = 2 * z * w, n = Math.max(1, Math.ceil(dt / 6e-3)), s = dt / n;
    for (let i = 0; i < n; i++) {
      const a = k * (this.t - this.x) - c * this.v;
      this.v += a * s;
      this.x += this.v * s;
    }
    if (Math.abs(this.t - this.x) < 5e-3 && Math.abs(this.v) < 0.01) {
      this.x = this.t;
      this.v = 0;
      return false;
    }
    return true;
  }
};
var RoomSpring = class extends Spring {
  thickness() {
    return 1;
  }
};
var LEAD = [420, 0.52];
var TRAIL = [150, 0.42];
var PRESS = [300, 0.36];
var ROOM = [28, 0.9];
var SPRING_TOKENS = [
  ["--spring-lead", LEAD, [420, 0.52]],
  ["--spring-trail", TRAIL, [150, 0.42]],
  ["--spring-press", PRESS, [300, 0.36]],
  ["--spring-room", ROOM, [28, 0.9]]
];
var springsRead = false;
function readSprings(force) {
  if (typeof document === "undefined" || springsRead && !force) return;
  springsRead = true;
  const cs = getComputedStyle(document.documentElement);
  for (const [name, out, def] of SPRING_TOKENS) {
    const raw = cs.getPropertyValue("--ga-" + name.slice(2)).trim() || cs.getPropertyValue(name).trim();
    const v = raw.split(/\s+/).map(Number);
    const ok = v.length === 2 && v[0] > 0 && v[1] > 0 && isFinite(v[0]) && isFinite(v[1]);
    out[0] = ok ? Math.min(5e3, Math.max(1, v[0])) : def[0];
    out[1] = ok ? Math.min(2, Math.max(0.05, v[1])) : def[1];
  }
  viscosity = parseViscosity(cs.getPropertyValue("--viscosity").trim() || cs.getPropertyValue("--ga-viscosity").trim());
}
function parseViscosity(raw) {
  const v = raw ? Number(raw) : NaN;
  return isFinite(v) ? Math.min(VISCOSITY_RANGE[1], Math.max(VISCOSITY_RANGE[0], v)) : 1;
}
function addRipple(list, x, y, amp) {
  if (RM) return;
  list.push({ x, y, born: performance.now(), amp });
  if (list.length > 6) list.shift();
}
function ripplesAlive(list, now) {
  for (let i = list.length - 1; i >= 0; i--) if (now - list[i].born > 1700) list.splice(i, 1);
  return list.length > 0;
}

// src/renderer/metal.ts
var STUDIOS = ["loft", "noir", "horizon", "aurora", "neon"];
var SATIN_WIDTH = 0.35;
var SATIN_SPREAD = 0.35;
var PI = Math.PI;
var clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
var ss = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
var wrap = (a) => {
  const x = a + PI;
  return x - 2 * PI * Math.floor(x / (2 * PI)) - PI;
};
var fract = (x) => x - Math.floor(x);
var step = (edge, x) => x < edge ? 0 : 1;
var mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
var scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
var add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
var mul = (a, b) => [a[0] * b[0], a[1] * b[1], a[2] * b[2]];
var tone = (x) => clamp(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0, 1);
function widen(blur) {
  return (a, b, x) => {
    const s = Math.sign(a - b) * blur;
    return ss(a + s, b - s, x);
  };
}
function ground(L, el, e) {
  const f = mix(scale(L.floor, 0.42), L.shade, 0.85 * e(-0.12, -0.75, el));
  return mix(L.shade, f, e(0, -0.08, el));
}
function loft(L, r, e) {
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
var luma = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
var withY = (c, y) => scale(c, y / Math.max(luma(c), 1e-3));
var ONE = [1, 1, 1];
var lerp = (a, b, t) => a + (b - a) * t;
function noir(L, r, e) {
  const el = r[2], az = Math.atan2(r[1], r[0] + 1e-7);
  if (el < 0) return ground(L, el, e);
  let c = scale(L.shade, 1 + 0.8 * e(0.45, 0.05, el));
  const band = e(0.08, 0, Math.abs(el - 0.24) - 0.19);
  const strip = Math.max(e(0.05, 0, Math.abs(wrap(az - 2.1)) - 0.1) * e(0.06, 0, Math.abs(el - 0.35) - 0.25), e(0.05, 0, Math.abs(wrap(az + 0.9)) - 0.06) * e(0.06, 0, Math.abs(el - 0.3) - 0.2));
  c = mix(c, scale(mul(L.key, mix(ONE, withY(L.accent, 1), 0.25)), 5), band);
  c = mix(c, scale(L.key, 8), strip);
  const sx = r[0] - 0.2, sy = r[1] - 0.08;
  const top = add(scale(L.shade, 1.3), scale(withY(mix(L.key, L.accent2, 0.65), 0.07), Math.exp(-(sx * sx + sy * sy) * 5)));
  return mix(c, scale(top, L.ceil), ss(0.62, 0.9, el));
}
function horizon(L, r, e) {
  const el = r[2], az = Math.atan2(r[1], r[0] + 1e-7);
  if (el < 0) return ground(L, el, e);
  const sky = mix(withY(mix(L.accent, L.accent2, 0.45), 0.022), withY(mix(L.accent, L.key, 0.3), 0.06), ss(-0.5, 0.5, r[0] * 0.83 - r[1] * 0.56));
  let c = mix(add(withY(L.accent, 0.45), scale(L.key, 0.08)), sky, e(0.1, 0.6, el));
  c = mix(c, add(scale(L.accent, 2), scale(L.key, 0.35)), e(0.05, 0, Math.abs(el - 0.1) - 0.03));
  c = mix(c, scale(L.key, 5), e(0.1, 0, Math.hypot(wrap(az + 0.6), (el - 0.16) * 1.4) - 0.08));
  c = mix(c, L.shade, e(0.025, 0, el - 0.02 - 0.06 * (0.5 + 0.5 * Math.sin(az * 2.3 + 0.4)) * (0.5 + 0.5 * Math.sin(az * 5.1))));
  return mix(c, scale(sky, L.ceil), ss(0.6, 0.9, el));
}
function aurora(L, r, e) {
  const el = r[2], az = Math.atan2(r[1], r[0] + 1e-7);
  if (el < 0) return ground(L, el, e);
  let c = mix(L.shade, scale(L.wall, 0.8), e(0, 0.5, el));
  const b1 = Math.pow(0.5 + 0.5 * Math.sin(az * 2 + el * 6 + 0.3), 3), b2 = Math.pow(0.5 + 0.5 * Math.sin(az * 3 - el * 5 + 2.4), 3);
  c = add(c, scale(add(scale(mix(L.accent, L.key, 0.2), b1), scale(mix(L.accent2, L.key, 0.2), b2)), 1.6 * ss(0.02, 0.35, el) * ss(0.8, 0.5, el)));
  const tint = mix(ONE, withY(mix(L.accent, L.accent2, ss(-0.5, 0.5, r[0] - 0.5 * r[1])), 1), lerp(0.22, 0.45, ss(0.05, 0.4, luma(L.zen))));
  return mix(c, mul(scale(L.zen, L.ceil * (0.95 + 0.2 * r[0])), tint), ss(0.6, 0.9, el));
}
function neon(L, r, e) {
  const el = r[2], az = Math.atan2(r[1], r[0] + 1e-7);
  if (el < 0) return ground(L, el, e);
  let c = scale(L.shade, 1 + 0.5 * ss(0, 0.5, el));
  const a1 = Math.abs(az + 0.7) - 1.1, a2 = Math.abs(wrap(az - 2.3));
  c = add(c, add(scale(L.accent, 0.6 * Math.exp(-Math.abs(el - 0.2) * 6) * e(0.5, 0, a1)), scale(L.accent2, 0.5 * Math.exp(-a2 * 4) * e(0.3, 0, Math.abs(el - 0.32) - 0.26))));
  c = mix(c, scale(L.accent, 3), e(0.05, 0, Math.abs(el - 0.2) - 0.04) * e(0.08, 0, a1));
  c = mix(c, scale(L.accent2, 3), e(0.05, 0, a2 - 0.08) * e(0.06, 0, Math.abs(el - 0.32) - 0.26));
  const t = r[0] + 0.45 * r[1], acc = L.accent;
  const h2 = mix(mix(L.accent2, acc, ss(-0.45, 0, t)), [acc[2], acc[1], acc[0]], ss(0, 0.45, t));
  return mix(c, scale(add(L.shade, withY(h2, 0.045)), L.ceil), ss(0.6, 0.9, el));
}
var ROOMS = [loft, noir, horizon, aurora, neon];
var LAMP_HUES = [
  (L) => L.zen,
  (L) => mix(L.key, L.accent2, 0.65),
  (L) => mix(L.accent, L.key, 0.3),
  (L) => mix(L.accent, L.accent2, 0.5),
  (L) => mix(L.accent2, L.accent, 0.5)
];
function lampHue(L) {
  return withY((LAMP_HUES[L.studio] || LAMP_HUES[0])(L), 1);
}
var LAMP_REACH = [0, 0.6];
function room(L, r) {
  const c = (ROOMS[L.studio] || loft)(L, r, widen(L.finish * SATIN_WIDTH * ss(0.85, 0.45, r[2])));
  return L.lamp ? add(c, scale(L.lamp, ss(LAMP_REACH[0], LAMP_REACH[1], r[2]))) : c;
}
var norm = (v) => scale(v, 1 / Math.hypot(v[0], v[1], v[2]));
var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function satin(L, r) {
  const a = norm(cross(r, Math.abs(r[2]) < 0.99 ? [0, 0, 1] : [1, 0, 0])), b = cross(r, a), q = L.finish * SATIN_SPREAD * (0.3 + 1.7 * ss(0.85, 0.4, r[2]));
  let c = scale(room(L, r), 2);
  for (let i = 0; i < 8; i++) {
    const t = i * 0.785398;
    c = add(c, room(L, norm(add(r, scale(add(scale(a, Math.cos(t)), scale(b, Math.sin(t))), q)))));
  }
  return scale(c, 1 / 10);
}
function filmTint(film, ct, rv) {
  const g = 1 - ct, ph = 1.32 + 1.9 * g + (0.5 + 0.8 * g) * (rv[0] + 0.6 * rv[1]), amp = film * (0.3 + 0.7 * ss(0, 0.4, g));
  const w = [1, 1.19, 1.43];
  const t = w.map((k) => Math.max(1 + amp * Math.cos(6.2832 * ph * k), 0));
  return scale(t, 1 / (luma(t) + (1 - luma(t)) * ss(0, 0.4, g)));
}
var EYE = 900;
function flatTop(L, f0, film, rot, at = [0, 0]) {
  const len = Math.hypot(at[0], at[1], EYE), ct = EYE / len;
  const r0 = [at[0] / len, -at[1] / len, ct];
  const cy = Math.cos(rot[0]), sy = Math.sin(rot[0]), cp = Math.cos(rot[1]), sp = Math.sin(rot[1]);
  const yx = cy * r0[0] + sy * r0[2], yz = -sy * r0[0] + cy * r0[2];
  const rv = [yx, cp * r0[1] - sp * yz, sp * r0[1] + cp * yz];
  const fr = Math.pow(1 - ct, 5);
  let col = mul(L.finish > 0 ? satin(L, rv) : room(L, rv), f0.map((f) => f + (1 - f) * fr));
  if (film > 0) col = mul(col, filmTint(film, ct, rv));
  return col.map((v) => Math.pow(tone(v), 1 / 2.2));
}

// src/renderer/shaders.ts
var VS = "#version 300 es\nin vec2 aP;void main(){gl_Position=vec4(aP,0.0,1.0);}";
var loft2 = (name, e, mullion) => [
  "vec3 " + name + "(vec3 r){float el=r.z;float az=atan(r.y,r.x+1e-7);",
  " if(el<0.0){vec3 f=mix(uFloor*0.42,uShade,0.85*" + e + "(-0.12,-0.75,el));return mix(uShade,f," + e + "(0.0,-0.08,el));}",
  " vec3 c=mix(uShade,uWall*0.7," + e + "(0.02,0.34,el));",
  " float bands=pow(0.5+0.5*sin(az*3.0+0.7),6.0);c=mix(c,uWall*2.3,bands*" + e + "(0.06,0.3,el)*" + e + "(0.8,0.55,el));",
  " float bc=mod(az+2.6+PI,2.0*PI)-PI;c=mix(c,uKey*1.5," + e + "(0.08,0.0,abs(bc)-0.3)*" + e + "(0.04,0.0,abs(el-0.2)-0.09));",
  " float fl=" + e + "(0.08,0.0,abs(az-0.95)-0.26)*" + e + "(0.64,0.5,el);",
  " fl+=" + e + "(0.08,0.0,abs(az+2.35)-0.34)*" + e + "(0.56,0.42,el);",
  " fl+=" + e + "(0.06,0.0,abs(az-2.9)-0.12)*" + e + "(0.4,0.3,el);",
  " c=mix(c,uShade,clamp(fl,0.0,1.0));",
  " float wa=az+0.55;float win=" + e + "(0.03,0.0,abs(wa)-0.42)*" + e + "(0.02,0.0,abs(el-0.28)-0.17);",
  " float u=(wa+0.42)/0.84;float mull=1.0-step(0.045,abs(fract(u*3.0+0.5)-0.5));mull=max(mull,1.0-step(0.012,abs(el-0.31)));" + mullion,
  " c=mix(c,uWin*2.4,win*(1.0-mull));",
  " vec3 zen=uZen*uCeil*(0.92+0.3*r.x-0.12*r.y+0.22*ss(0.32,0.0,length(r.xy-vec2(0.16,0.12)))-0.1*ss(0.15,0.45,length(r.xy)));c=mix(c,zen,ss(0.62,0.9,el));",
  " float ka=mod(az-2.1+PI,2.0*PI)-PI;float key=" + e + "(0.06,0.0,abs(ka)-0.36)*" + e + "(0.05,0.0,abs(el-0.58)-0.13);",
  " c=mix(c,uKey*3.5,key);",
  " float st=" + e + "(0.03,0.0,abs(az+1.75)-0.045)*" + e + "(0.05,0.0,abs(el-0.24)-0.19);",
  " c=mix(c,uKey*2.2,st);",
  " return c;}"
];
var FS = [
  "#version 300 es",
  "precision highp float;",
  "out vec4 o;",
  "uniform vec2 uRes; uniform float uDpr; uniform int uN;",
  "uniform vec4 uA[8]; uniform vec4 uB[8]; uniform vec4 uC[8];",
  "uniform float uK; uniform vec4 uR[6]; uniform vec2 uRot;",
  "uniform vec3 uZen, uWall, uKey, uWin, uShade, uFloor, uF0;",
  "uniform vec4 uMisc; uniform vec2 uCtr; uniform float uAlpha; uniform float uCeil; uniform vec2 uOrg;",
  "uniform vec4 uLook; uniform vec3 uAcc, uAcc2, uLamp;",
  "const float PI=3.14159265;",
  "float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.0,1.0);return t*t*(3.0-2.0*t);}",
  "float gB;",
  "float sw(float a,float b,float x){float s=sign(a-b)*gB;return ss(a+s,b-s,x);}",
  "float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}",
  /* PowerVR's shader compiler folds a float corner offset into the hash's multiply, so two cells disagree on the corner they share; integer offsets stay exact. */
  "float vnoise(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p);vec2 u=f*f*(3.0-2.0*f);",
  " return mix(mix(hash(vec2(i)),hash(vec2(i+ivec2(1,0))),u.x),mix(hash(vec2(i+ivec2(0,1))),hash(vec2(i+ivec2(1,1))),u.x),u.y);}",
  "float dot2(vec2 v){return dot(v,v);}",
  "float sdBox(vec2 p,vec2 hs,float r){r=min(r,min(hs.x,hs.y));vec2 q=abs(p)-hs+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}",
  "float sdCap(vec2 p,vec2 a,vec2 b,float r){vec2 pa=p-a,ba=b-a;float t=clamp(dot(pa,ba)/max(dot(ba,ba),1e-4),0.0,1.0);return length(pa-ba*t)-r;}",
  "float sdStar(vec2 p,float r,float n,float m){float an=PI/n;float en=PI/m;vec2 acs=vec2(cos(an),sin(an));vec2 ecs=vec2(cos(en),sin(en));",
  " float bn=mod(atan(p.x,p.y+1e-7),2.0*an)-an;p=length(p)*vec2(cos(bn),abs(sin(bn)));p-=r*acs;p+=ecs*clamp(-dot(p,ecs),0.0,r*acs.y/ecs.y);return length(p)*sign(p.x);}",
  "float sdHeart(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.0)return sqrt(dot2(p-vec2(0.25,0.75)))-sqrt(2.0)/4.0;",
  " return sqrt(min(dot2(p-vec2(0.0,1.0)),dot2(p-0.5*max(p.x+p.y,0.0))))*sign(p.x-p.y);}",
  "float sdUneven(vec2 p,float r1,float r2,float hh){p.x=abs(p.x);float b=(r1-r2)/hh;float a=sqrt(1.0-b*b);float k=dot(p,vec2(-b,a));",
  " if(k<0.0)return length(p)-r1;if(k>a*hh)return length(p-vec2(0.0,hh))-r2;return dot(p,vec2(a,b))-r1;}",
  "float blob(vec2 q,float R,float sd){float d=1e5;for(int j=0;j<5;j++){float fj=float(j);",
  " float a=fj*1.2566+sd*0.37+hash(vec2(sd,fj))*0.9;float rr=R*(0.62+0.24*hash(vec2(fj,sd+1.3)));",
  " vec2 c=R*(0.22+0.16*hash(vec2(sd+2.1,fj)))*vec2(cos(a),sin(a));float e=length(q-c)-rr;",
  " if(j==0){d=e;}else{float k=R*0.9;float t=clamp(0.5+0.5*(e-d)/k,0.0,1.0);d=mix(e,d,t)-k*t*(1.0-t);}}return d;}",
  "float sdEll(vec2 p,vec2 r){float k0=length(p/r);float k1=length(p/(r*r));if(k1<1e-5)return -min(r.x,r.y);return k0*(k0-1.0)/k1;}",
  "float sdVesica(vec2 p,float r,float d){p=abs(p);float b=sqrt(max(r*r-d*d,0.0));return((p.y-b)*d>p.x*b)?length(p-vec2(0.0,b)):length(p-vec2(-d,0.0))-r;}",
  "float prim(int i,vec2 p){vec4 A=uA[i],B=uB[i],C=uC[i];",
  " if(A.x>0.5&&A.x<1.5)return sdCap(p,A.yz,vec2(A.w,B.x),B.y);",
  " vec2 q=p-A.yz;float c=cos(C.x),s=sin(C.x);q=vec2(c*q.x+s*q.y,-s*q.x+c*q.y);",
  " float sd=uMisc.y+float(i)*7.31;",
  " if(A.x<0.5)return sdBox(q,vec2(A.w,B.x),B.y);",
  " if(A.x<2.5)return sdStar(q,A.w,B.x,B.y)-C.w;",
  " if(A.x<3.5){vec2 hp=vec2(q.x,-q.y)/A.w+vec2(0.0,0.56);return sdHeart(hp)*A.w-C.w;}",
  " if(A.x<4.5)return abs(blob(q,A.w,sd))-B.x;",
  " if(A.x<5.5)return blob(q,A.w,sd);",
  " if(A.x<6.5){vec2 dp=vec2(q.x,-q.y)+vec2(0.0,B.y*0.42);return sdUneven(dp,A.w,B.x,B.y);}",
  " if(A.x<7.5)return sdEll(q,vec2(A.w,B.x));",
  " if(A.x<8.5)return sdVesica(q,A.w,B.x);",
  " return sdUneven(q,A.w,B.x,B.y);}",
  "vec4 scene(vec2 p){vec4 acc=vec4(1e5,1.0,10.0,0.0);",
  " for(int i=0;i<8;i++){if(i>=uN)break;float d=prim(i,p);vec4 v=vec4(d,uB[i].z,uB[i].w,uC[i].y);",
  "  if(i==0){acc=v;}else if(uC[i].z>0.5){float ks=max(uK,0.01);float ts=clamp(0.5-0.5*(acc.x+d)/ks,0.0,1.0);acc.x=mix(acc.x,-d,ts)+ks*ts*(1.0-ts);}else{float k=max(uK,0.01);float t=clamp(0.5+0.5*(d-acc.x)/k,0.0,1.0);",
  "   acc=vec4(mix(d,acc.x,t)-k*t*(1.0-t),mix(v.y,acc.y,t),mix(v.z,acc.z,t),mix(v.w,acc.w,t));}}",
  " return acc;}",
  "float heightAt(vec2 p,out float dOut){vec4 s=scene(p);s.z*=uLook.w;",
  " float d=s.x;if(uMisc.x>0.0)d+=uMisc.x*((vnoise(p*0.028+uMisc.y)-0.5)*2.0+0.45*(vnoise(p*0.066+uMisc.y*1.7)-0.5));",
  " dOut=d;float depth=max(-d,0.0);float hgt;float x;",
  " if(s.z<0.0){hgt=s.y*sqrt(depth*(-s.z));x=min(depth/10.0,1.0);}",
  " else{float w=max(s.z,0.5);x=min(depth/w,1.0);hgt=sqrt(max(1.0-(1.0-x)*(1.0-x),0.0))*w*s.y;}",
  " float g=max(-s.z/80.0,1.0);float xl=g>1.0?min(depth/(10.0*g),1.0):x;",
  " float l0=xl*(1.0-xl);float lump=s.w*mix(l0,4.0*l0*l0,clamp(g-1.0,0.0,1.0));if(lump>0.0)hgt+=lump*abs(s.z)*4.0*(vnoise(p*0.07/g+uMisc.y*3.1)-0.5);",
  " if(uMisc.z>0.0){vec2 c=p-uCtr;float mh=0.45*max(abs(s.z),1.0)*max(s.y,0.05);hgt-=x*mh*tanh(uMisc.z*dot(c,c)/mh);}",
  " for(int j=0;j<6;j++){vec4 Q=uR[j];if(Q.w<=0.0)continue;float r=length(p-Q.xy);float t=Q.z;float f=t*240.0;",
  "  hgt+=Q.w*x*exp(-t*3.2)*(exp(-pow((r-f)/16.0,2.0))*cos((r-f)*0.38)-1.4*exp(-t*9.0)*exp(-r*r/260.0));}",
  " return hgt;}",
  ...loft2("loft", "ss", ""),
  ...loft2("loftSoft", "sw", "mull*=1.0-uLook.x;"),
  "vec3 ground(float el){vec3 f=mix(uFloor*0.42,uShade,0.85*sw(-0.12,-0.75,el));return mix(uShade,f,sw(0.0,-0.08,el));}",
  "float wrap(float a){return mod(a+PI,2.0*PI)-PI;}",
  "float luma(vec3 c){return dot(c,vec3(0.2126,0.7152,0.0722));}",
  "vec3 withY(vec3 c,float y){return c*(y/max(luma(c),1e-3));}",
  "vec3 noir(vec3 r){float el=r.z;float az=atan(r.y,r.x+1e-7);if(el<0.0)return ground(el);",
  " vec3 c=uShade*(1.0+0.8*sw(0.45,0.05,el));",
  " float band=sw(0.08,0.0,abs(el-0.24)-0.19);",
  " float strip=max(sw(0.05,0.0,abs(wrap(az-2.1))-0.1)*sw(0.06,0.0,abs(el-0.35)-0.25),sw(0.05,0.0,abs(wrap(az+0.9))-0.06)*sw(0.06,0.0,abs(el-0.3)-0.2));",
  " c=mix(c,uKey*mix(vec3(1.0),withY(uAcc,1.0),0.25)*5.0,band);c=mix(c,uKey*8.0,strip);",
  " vec2 s=r.xy-vec2(0.2,0.08);",
  " c=mix(c,(uShade*1.3+withY(mix(uKey,uAcc2,0.65),0.07)*exp(-dot(s,s)*5.0))*uCeil,ss(0.62,0.9,el));",
  " return c;}",
  "vec3 horizon(vec3 r){float el=r.z;float az=atan(r.y,r.x+1e-7);if(el<0.0)return ground(el);",
  " vec3 sky=mix(withY(mix(uAcc,uAcc2,0.45),0.022),withY(mix(uAcc,uKey,0.3),0.06),ss(-0.5,0.5,dot(r.xy,vec2(0.83,-0.56))));",
  " vec3 c=mix(withY(uAcc,0.45)+uKey*0.08,sky,sw(0.1,0.6,el));",
  " c=mix(c,uAcc*2.0+uKey*0.35,sw(0.05,0.0,abs(el-0.1)-0.03));",
  " c=mix(c,uKey*5.0,sw(0.1,0.0,length(vec2(wrap(az+0.6),(el-0.16)*1.4))-0.08));",
  " c=mix(c,uShade,sw(0.025,0.0,el-0.02-0.06*(0.5+0.5*sin(az*2.3+0.4))*(0.5+0.5*sin(az*5.1))));",
  " c=mix(c,sky*uCeil,ss(0.6,0.9,el));",
  " return c;}",
  "vec3 aurora(vec3 r){float el=r.z;float az=atan(r.y,r.x+1e-7);if(el<0.0)return ground(el);",
  " vec3 c=mix(uShade,uWall*0.8,sw(0.0,0.5,el));",
  " float b1=pow(0.5+0.5*sin(az*2.0+el*6.0+0.3),3.0),b2=pow(0.5+0.5*sin(az*3.0-el*5.0+2.4),3.0);",
  " c+=(mix(uAcc,uKey,0.2)*b1+mix(uAcc2,uKey,0.2)*b2)*1.6*ss(0.02,0.35,el)*ss(0.8,0.5,el);",
  " vec3 tint=mix(vec3(1.0),withY(mix(uAcc,uAcc2,ss(-0.5,0.5,r.x-0.5*r.y)),1.0),mix(0.22,0.45,ss(0.05,0.4,luma(uZen))));",
  " c=mix(c,uZen*uCeil*(0.95+0.2*r.x)*tint,ss(0.6,0.9,el));",
  " return c;}",
  "vec3 neon(vec3 r){float el=r.z;float az=atan(r.y,r.x+1e-7);if(el<0.0)return ground(el);",
  " vec3 c=uShade*(1.0+0.5*ss(0.0,0.5,el));",
  " float a1=abs(az+0.7)-1.1,a2=abs(wrap(az-2.3));",
  " c+=uAcc*0.6*exp(-abs(el-0.2)*6.0)*sw(0.5,0.0,a1)+uAcc2*0.5*exp(-a2*4.0)*sw(0.3,0.0,abs(el-0.32)-0.26);",
  " c=mix(c,uAcc*3.0,sw(0.05,0.0,abs(el-0.2)-0.04)*sw(0.08,0.0,a1));",
  " c=mix(c,uAcc2*3.0,sw(0.05,0.0,a2-0.08)*sw(0.06,0.0,abs(el-0.32)-0.26));",
  " float t=r.x+0.45*r.y;vec3 h=mix(mix(uAcc2,uAcc,ss(-0.45,0.0,t)),uAcc.zyx,ss(0.0,0.45,t));",
  " c=mix(c,(uShade+withY(h,0.045))*uCeil,ss(0.6,0.9,el));",
  " return c;}",
  "vec3 studio(vec3 r){gB=uLook.x*" + SATIN_WIDTH.toFixed(3) + "*ss(0.85,0.45,r.z);",
  " if(uLook.z<0.5)return uLook.x>0.0?loftSoft(r):loft(r);if(uLook.z<1.5)return noir(r);if(uLook.z<2.5)return horizon(r);if(uLook.z<3.5)return aurora(r);return neon(r);}",
  "vec3 room(vec3 r){return studio(r)+uLamp*ss(" + LAMP_REACH[0].toFixed(2) + "," + LAMP_REACH[1].toFixed(2) + ",r.z);}",
  "vec3 satin(vec3 r){vec3 a=normalize(cross(r,abs(r.z)<0.99?vec3(0.0,0.0,1.0):vec3(1.0,0.0,0.0)));vec3 b=cross(r,a);",
  " float q=uLook.x*" + SATIN_SPREAD.toFixed(3) + "*(0.3+1.7*ss(0.85,0.4,r.z));vec3 c=room(r)*2.0;",
  " for(int i=0;i<8;i++){float t=float(i)*0.785398;c+=room(normalize(r+q*(cos(t)*a+sin(t)*b)));}",
  " return c/10.0;}",
  "vec3 film(float ct,vec3 rv){float g=1.0-ct;float ph=1.32+1.9*g+(0.5+0.8*g)*(rv.x+0.6*rv.y);",
  " vec3 t=max(1.0+uLook.y*(0.3+0.7*ss(0.0,0.4,g))*cos(6.2832*ph*vec3(1.0,1.19,1.43)),0.0);return t/mix(luma(t),1.0,ss(0.0,0.4,g));}",
  "vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}",
  "void main(){vec2 fc=gl_FragCoord.xy-uOrg;vec2 p=vec2(fc.x/uDpr,uRes.y-fc.y/uDpr);",
  " float d;float h0=heightAt(p,d);",
  " float px=1.0/uDpr;",
  " float sh=0.0;if(d>-px&&uMisc.w>0.0){float ds=scene(p-vec2(0.0,3.0)).x;sh=uMisc.w*(0.62*exp(-max(ds,0.0)/9.0)+0.38*exp(-max(d,0.0)/1.6));}",
  " sh*=ss(0.0,16.0,min(min(p.x,p.y),min(uRes.x-p.x,uRes.y-p.y)));",
  " if(d>px){o=vec4(0.0,0.0,0.0,sh*uAlpha);return;}",
  " float e=0.6;float dd;",
  " float hx=heightAt(p+vec2(e,0.0),dd)-heightAt(p-vec2(e,0.0),dd);",
  " float hy=heightAt(p+vec2(0.0,e),dd)-heightAt(p-vec2(0.0,e),dd);",
  " vec3 n=normalize(vec3(-hx/(2.0*e),hy/(2.0*e),1.0));",
  " vec3 I=normalize(vec3((p.x-uCtr.x),-(p.y-uCtr.y),-" + EYE.toFixed(1) + "));",
  " vec3 rv=reflect(I,n);",
  " float cy=cos(uRot.x),sy=sin(uRot.x);rv=vec3(cy*rv.x+sy*rv.z,rv.y,-sy*rv.x+cy*rv.z);",
  " float cp=cos(uRot.y),sp=sin(uRot.y);rv=vec3(rv.x,cp*rv.y-sp*rv.z,sp*rv.y+cp*rv.z);",
  " float ct=clamp(dot(n,-I),0.0,1.0);vec3 F=uF0+(1.0-uF0)*pow(1.0-ct,5.0);",
  " vec3 col=(uLook.x>0.0?satin(rv):room(rv))*F;if(uLook.y>0.0)col*=film(ct,rv);",
  " col=pow(aces(col),vec3(1.0/2.2));",
  " float cov=clamp(0.5-d*uDpr,0.0,1.0);",
  " vec4 m=vec4(col*cov,cov);o=(m+(1.0-cov)*vec4(0.0,0.0,0.0,sh))*uAlpha;}"
].join("\n");

// src/renderer/color.ts
function parseColor(s, fb) {
  s = (s || "").trim();
  let m;
  if (s[0] === "#") {
    let x = s.slice(1);
    if (x.length === 3 || x.length === 4) x = x.split("").map((c) => c + c).join("");
    if (x.length >= 6) return [parseInt(x.slice(0, 2), 16) / 255, parseInt(x.slice(2, 4), 16) / 255, parseInt(x.slice(4, 6), 16) / 255, x.length === 8 ? parseInt(x.slice(6, 8), 16) / 255 : 1];
  }
  if (m = s.match(/^rgba?\(([^)]+)\)$/)) {
    const p = m[1].split(/[\s,\/]+/).filter(Boolean).map((t, i) => {
      const v = parseFloat(t), pc = t.slice(-1) === "%";
      return i < 3 ? pc ? v / 100 : v / 255 : pc ? v / 100 : v;
    });
    if (p.length >= 3 && !p.some(isNaN)) return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  }
  return s ? cssColor(s) || fb : fb;
}
var probe = null;
function cssColor(s) {
  try {
    if (!probe) {
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      probe = c.getContext("2d", { willReadFrequently: true });
    }
    const ctx = probe;
    const sentinel = "rgba(1, 2, 3, 0.5)";
    ctx.fillStyle = sentinel;
    ctx.fillStyle = s;
    if (ctx.fillStyle === sentinel) return null;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255];
  } catch (e) {
    return null;
  }
}
function lin(c) {
  return c.slice(0, 3).map((v) => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
}
function luma2(c) {
  const l = lin(c);
  return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
}
function floorColor(el) {
  let n = el;
  while (n && n.nodeType === 1) {
    const c = parseColor(getComputedStyle(n).backgroundColor, null);
    if (c && c[3] > 0.5) return c;
    n = n.parentElement;
  }
  const root = getComputedStyle(document.documentElement).getPropertyValue("--ground");
  return parseColor(root, [0.9, 0.9, 0.88, 1]);
}

// src/renderer/theme.ts
var MENISCUS_RANGE = [0.6, 1.5];
var BUILT_IN_F0 = { gallium: [0.89, 0.89, 0.9, 1], gilt: [0.94, 0.79, 0.48, 1] };
var ON_TOKEN_TAKEN = /* @__PURE__ */ new Set(["gilt"]);
var INK_ON_DARK = [238 / 255, 240 / 255, 242 / 255, 1];
var INK_ON_LIGHT = [21 / 255, 23 / 255, 26 / 255, 1];
var warned = /* @__PURE__ */ new Set();
function warnOnce(key, message) {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(message);
}
function parseNumber(raw, fallback, lo, hi) {
  const v = raw ? Number(raw) : NaN;
  return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;
}
function parseStudio(raw) {
  return Math.max(0, STUDIOS.indexOf(raw));
}
function unquote(raw) {
  return raw.replace(/^(["'])(.*)\1$/, "$2").trim();
}
var vec = (c) => lin(c);
var themes = /* @__PURE__ */ new WeakMap();
var watched = /* @__PURE__ */ new WeakSet();
var listeners2 = /* @__PURE__ */ new Set();
var observer = null;
var SCOPE_ATTRS = ["data-theme", "data-look"];
function onThemeChange(fn) {
  listeners2.add(fn);
  return () => {
    listeners2.delete(fn);
  };
}
function invalidateThemes() {
  themes = /* @__PURE__ */ new WeakMap();
  listeners2.forEach((fn) => fn());
}
function ensureObserver() {
  if (observer || typeof MutationObserver === "undefined") return observer;
  observer = new MutationObserver(invalidateThemes);
  new MutationObserver(invalidateThemes).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: SCOPE_ATTRS });
  try {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", invalidateThemes);
  } catch (e) {
  }
  return observer;
}
function watch(el) {
  const mo = ensureObserver();
  if (!mo || watched.has(el)) return;
  watched.add(el);
  mo.observe(el, { attributes: true, attributeFilter: ["class", "style"] });
}
function scopeRoot(host) {
  return host.closest("[data-theme], [data-look]") || document.documentElement;
}
function readThemeFor(el) {
  const hit = themes.get(el);
  if (hit) return hit;
  const cs = getComputedStyle(el);
  const read = (n) => cs.getPropertyValue("--" + n).trim() || cs.getPropertyValue("--ga-" + n).trim();
  const color = (n, fb) => parseColor(read(n), fb);
  const tok = (n, fb) => vec(color(n, fb));
  const ground2 = color("ground", [0.9, 0.9, 0.88, 1]);
  const dark = luma2(ground2) < 0.2;
  const zenith = color("env-zenith", [0.79, 0.79, 0.79, 1]);
  const T = {
    zen: vec(zenith),
    wall: tok("env-wall", [0.45, 0.46, 0.48, 1]),
    key: tok("env-key", [1, 0.97, 0.93, 1]),
    win: tok("env-window", [0.9, 0.94, 1, 1]),
    shade: tok("env-shade", [0.11, 0.12, 0.13, 1]),
    accent: tok("env-accent", [1, 0.48, 0.27, 1]),
    accent2: tok("env-accent-2", [0.42, 0.36, 1, 1]),
    zenith,
    studio: parseStudio(unquote(read("studio"))),
    meniscus: parseNumber(read("meniscus-scale"), 1, MENISCUS_RANGE[0], MENISCUS_RANGE[1]),
    alloy: unquote(read("alloy")) || "gallium",
    dark,
    ink: color("ink", dark ? INK_ON_DARK : INK_ON_LIGHT),
    inkOnDark: color("ink-on-dark", INK_ON_DARK),
    inkOnLight: color("ink-on-light", INK_ON_LIGHT),
    materials: /* @__PURE__ */ new Map(),
    read
  };
  themes.set(el, T);
  return T;
}
function materialOf(T, name) {
  const hit = T.materials.get(name);
  if (hit) return hit;
  const f0 = parseColor(T.read(name + "-f0"), BUILT_IN_F0[name] || null);
  let m;
  if (!f0) {
    warnOnce("alloy:" + name, "Gallium: no --" + name + '-f0 is defined for alloy "' + name + '", so it renders as gallium.');
    m = materialOf(T, "gallium");
  } else {
    m = {
      name,
      f0: vec(f0),
      finish: parseNumber(T.read(name + "-finish"), 0, 0, 1),
      film: parseNumber(T.read(name + "-film"), 0, 0, 1),
      flat: parseColor(T.read(name + "-flat"), null),
      on: ON_TOKEN_TAKEN.has(name) ? null : parseColor(T.read("on-" + name), null)
    };
  }
  T.materials.set(name, m);
  return m;
}

// src/renderer/ink.ts
var INK_ATTR = "data-ga-ink";
var ON_METAL = "--ga-on-metal";
var METAL_FILL = "--ga-metal-fill";
var LABEL_CONTRAST = 7;
var MIN_CONTRAST = 4.5;
var INDICATOR_CONTRAST = 4.5;
var NO_LAMP = [0, 0, 0];
var DARK_GROUND = 0.06;
var LIT_ALLOY = 0.5;
var MAX_LAMP = 64;
var REST_ROTATION = [0.42, -0.18];
var SAMPLE_ROTATIONS = [[0, 0], REST_ROTATION, [-0.32, -0.24], [0.32, -0.24], [-0.32, 0.24], [0.32, 0.24]];
var SAMPLE_OFFSETS = [[0, 0], [-120, 0], [120, 0], [0, -50], [0, 50], [-120, -50], [120, -50], [-120, 50], [120, 50]];
var MARKED = "[" + INK_ATTR + '], [style*="' + ON_METAL + '"], [style*="' + METAL_FILL + '"]';
function contrast(a, b) {
  const la = luma2(a), lb = luma2(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
function polarity(c) {
  return luma2(c) > 0.179 ? "light" : "dark";
}
function sameColor(a, b) {
  return Math.round(a[0] * 255) === Math.round(b[0] * 255) && Math.round(a[1] * 255) === Math.round(b[1] * 255) && Math.round(a[2] * 255) === Math.round(b[2] * 255);
}
function hex(c) {
  const b = (v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0");
  return "#" + b(c[0]) + b(c[1]) + b(c[2]) + (c[3] != null && c[3] < 1 ? b(c[3]) : "");
}
function lighting(T, ceil, finish, lamp = NO_LAMP) {
  return { zen: T.zen, wall: T.wall, key: T.key, win: T.win, shade: T.shade, floor: T.shade, accent: T.accent, accent2: T.accent2, studio: T.studio, ceil, finish, lamp };
}
function metalTops(T, m, ceil, lamp = NO_LAMP) {
  const L = lighting(T, ceil, m.finish, lamp);
  return SAMPLE_ROTATIONS.flatMap((rot) => SAMPLE_OFFSETS.map((at) => [...flatTop(L, m.f0, m.film, rot, at), 1]));
}
var memo = /* @__PURE__ */ new WeakMap();
function remember(scope, key, make) {
  let m = memo.get(scope);
  if (!m) memo.set(scope, m = /* @__PURE__ */ new Map());
  if (!m.has(key)) m.set(key, make());
  return m.get(key);
}
var linearLuma = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
var smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function indicatorLamp(T, m, ceil, ground2) {
  return remember(T, "lamp|" + m.f0.join() + "|" + m.finish + "|" + m.film + "|" + ceil + "|" + ground2.map((v) => v.toFixed(4)).join(), () => lampFor(T, m, ceil, ground2));
}
function lampFor(T, m, ceil, ground2) {
  const g = linearLuma(ground2), fade = smooth(DARK_GROUND, DARK_GROUND * 0.6, g);
  if (fade <= 0 || T.studio === 0 && linearLuma(m.f0) >= LIT_ALLOY) return NO_LAMP;
  const want = INDICATOR_CONTRAST * (g + 0.05) - 0.05, hue = lampHue(lighting(T, ceil, m.finish));
  const at = (s) => [hue[0] * s, hue[1] * s, hue[2] * s];
  const dimmest = (s) => {
    const L = lighting(T, ceil, m.finish, at(s));
    return Math.min(...SAMPLE_ROTATIONS.map((rot) => luma2([...flatTop(L, m.f0, m.film, rot), 1])));
  };
  if (dimmest(0) >= want) return NO_LAMP;
  let lo = 0, hi = 0.25;
  while (hi < MAX_LAMP && dimmest(hi) < want) {
    lo = hi;
    hi *= 2;
  }
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    if (dimmest(mid) < want) lo = mid;
    else hi = mid;
  }
  return at(hi * fade);
}
function chooseInk(T, m, tops) {
  const worst = (ink) => Math.min(...tops.map((t) => contrast(ink, t)));
  if (m.on) return { side: polarity(m.on), color: m.on, override: m.on, best: worst(m.on) };
  const natural = worst(T.ink);
  if (natural >= LABEL_CONTRAST) return { side: null, color: T.ink, override: null, best: natural };
  const onDark = worst(T.inkOnDark), onLight = worst(T.inkOnLight);
  const light = onDark >= onLight, best = Math.max(onDark, onLight), color = light ? T.inkOnDark : T.inkOnLight;
  if (best < MIN_CONTRAST) warnOnce("ink:" + m.name, 'Gallium: labels on alloy "' + m.name + '" reach only ' + best.toFixed(1) + ":1. Set --on-" + m.name + " or adjust its tokens.");
  return { side: sameColor(color, T.ink) ? null : light ? "light" : "dark", color, override: null, best };
}
var labels = /* @__PURE__ */ new Map();
function setAttr(el, name, v) {
  if (el.getAttribute(name) === v) return false;
  if (v == null) el.removeAttribute(name);
  else el.setAttribute(name, v);
  return true;
}
function setProp(el, name, v) {
  const now = el.style.getPropertyValue(name).trim();
  if (now === (v || "")) return false;
  if (v == null) el.style.removeProperty(name);
  else el.style.setProperty(name, v);
  return true;
}
function write(host, e) {
  const parent = host.parentElement, nested = !!(parent && parent.closest(MARKED));
  const ink = e.label.ink;
  const side = ink ? ink.side || (nested ? polarity(ink.color) : null) : null;
  const on = ink ? ink.override || (nested ? ink.color : null) : null;
  e.written = { side, on: on ? hex(on) : null, fill: e.label.fill ? hex(e.label.fill) : nested ? "initial" : null };
  let changed = setAttr(host, INK_ATTR, side);
  changed = setProp(host, ON_METAL, e.written.on) || changed;
  return setProp(host, METAL_FILL, e.written.fill) || changed;
}
function rewriteInside(host) {
  labels.forEach((inner, el) => {
    if (el !== host && host.contains(el)) write(el, inner);
  });
}
function applyLabel(host, l, owner = host) {
  const e = { label: l, owner, written: { side: null, on: null, fill: null } };
  labels.set(host, e);
  if (write(host, e)) rewriteInside(host);
}
function forgetLabel(host, owner = host) {
  const e = labels.get(host);
  if (!e || e.owner !== owner) return;
  labels.delete(host);
  const w = e.written;
  let changed = false;
  if (w.side != null && host.getAttribute(INK_ATTR) === w.side) {
    host.removeAttribute(INK_ATTR);
    changed = true;
  }
  if (w.on != null && host.style.getPropertyValue(ON_METAL).trim() === w.on) {
    host.style.removeProperty(ON_METAL);
    changed = true;
  }
  if (w.fill != null && host.style.getPropertyValue(METAL_FILL).trim() === w.fill) {
    host.style.removeProperty(METAL_FILL);
    changed = true;
  }
  if (changed) rewriteInside(host);
}
function metalLabel(T, m, ceil, labelled, lamp = NO_LAMP) {
  if (!labelled) return { ink: null, fill: m.flat };
  return remember(T, "label|" + m.name + "|" + ceil + "|" + lamp.join(), () => labelFor(T, m, ceil, lamp));
}
function labelFor(T, m, ceil, lamp) {
  const ink = chooseInk(T, m, metalTops(T, m, ceil, lamp));
  if (contrast(ink.color, m.flat || T.zenith) >= LABEL_CONTRAST) return { ink, fill: m.flat };
  return { ink, fill: [...flatTop(lighting(T, ceil, m.finish, lamp), m.f0, m.film, REST_ROTATION), 1] };
}
function flatLabel(T, m) {
  return { ink: chooseInk(T, m, [m.flat || T.zenith]), fill: m.flat };
}
function trackStandIn(host, alloy, awaiting) {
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
  return () => {
    off();
    forgetLabel(host, owner);
  };
}

// src/renderer/engine.ts
var PAINTED = "data-ga-painted";
var E = {
  ok: null,
  lost: false,
  still: false,
  gl: null,
  cv: null,
  U: {},
  items: [],
  raf: 0,
  last: 0,
  yaw: new RoomSpring(RM ? 0 : 0.42, ROOM[0], ROOM[1]),
  pitch: new RoomSpring(RM ? 0 : -0.18, ROOM[0], ROOM[1]),
  pointer: { x: -1e4, y: -1e4 },
  theme: null,
  io: null,
  ro: null,
  bufA: new Float32Array(32),
  bufB: new Float32Array(32),
  bufC: new Float32Array(32),
  bufR: new Float32Array(24)
};
onMotionChange((reduced) => {
  if (reduced) {
    E.yaw.snap(0);
    E.pitch.snap(0);
  }
  E.items.forEach((it) => {
    it.dirty = true;
  });
  wake();
});
function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    shaderLog = String(gl.getShaderInfoLog(s) || "compile failed");
    console.warn("Gallium shader:", shaderLog);
    return null;
  }
  return s;
}
function build(gl) {
  const vs = compile(gl, gl.VERTEX_SHADER, VS), fs = compile(gl, gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return false;
  const pr = gl.createProgram();
  gl.attachShader(pr, vs);
  gl.attachShader(pr, fs);
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    shaderLog = String(gl.getProgramInfoLog(pr) || "link failed");
    console.warn("Gallium link:", shaderLog);
    return false;
  }
  gl.useProgram(pr);
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "aP");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  ["uRes", "uDpr", "uN", "uA", "uB", "uC", "uK", "uR", "uRot", "uZen", "uWall", "uKey", "uWin", "uShade", "uFloor", "uF0", "uMisc", "uCtr", "uAlpha", "uCeil", "uOrg", "uLook", "uAcc", "uAcc2", "uLamp"].forEach((n) => {
    E.U[n] = gl.getUniformLocation(pr, n);
  });
  gl.enable(gl.SCISSOR_TEST);
  return true;
}
var statusFns = /* @__PURE__ */ new Set();
function onStatus(fn) {
  statusFns.add(fn);
  return () => {
    statusFns.delete(fn);
  };
}
function status() {
  statusFns.forEach((fn) => fn());
}
function init() {
  if (E.ok !== null) return !!E.ok;
  E.ok = false;
  if (typeof document === "undefined") {
    offReason = "no-dom";
    return false;
  }
  try {
    const cv = document.createElement("canvas");
    const gl = cv.getContext("webgl2", { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true, antialias: false, powerPreference: "low-power" });
    if (!gl) {
      offReason = "no-webgl2";
      return false;
    }
    if (!build(gl)) {
      offReason = "shader";
      return false;
    }
    readsBack = !copiesTo2d(gl);
    cv.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      E.ok = false;
      E.lost = true;
      contextLosses++;
      E.items.forEach((it) => {
        it.host.removeAttribute(PAINTED);
      });
      status();
    });
    cv.addEventListener("webglcontextrestored", () => {
      if (build(E.gl)) {
        E.ok = true;
        E.lost = false;
        E.items.forEach((it) => {
          it.dirty = true;
        });
        wake();
        status();
      }
    });
    E.gl = gl;
    E.cv = cv;
    E.ok = true;
    setupGlobal();
  } catch (err) {
    console.warn("Gallium: WebGL2 unavailable", err);
    E.ok = false;
    offReason = "error";
  }
  return E.ok;
}
function themeOf(it) {
  if (!it.themeEl) {
    it.themeEl = scopeRoot(it.host);
    watch(it.themeEl);
  }
  return readThemeFor(it.themeEl);
}
function themeChanged() {
  E.items.forEach((it) => {
    it.themeEl = null;
  });
  E.theme = readThemeFor(document.documentElement);
  readSprings(true);
  E.yaw.set(ROOM[0], ROOM[1]);
  E.pitch.set(ROOM[0], ROOM[1]);
  E.items.forEach((it) => {
    it.floor = null;
    it.dirty = true;
  });
  wake();
}
function setupGlobal() {
  onThemeChange(themeChanged);
  watch(document.documentElement);
  invalidateThemes();
  window.addEventListener("pointermove", (e) => {
    E.pointer.x = e.clientX;
    E.pointer.y = e.clientY;
    if (RM || E.still || !E.items.some((it) => it.roomTracking !== false)) return;
    const w = Math.max(1, window.innerWidth), hh = Math.max(1, window.innerHeight);
    E.yaw.t = (e.clientX / w - 0.5) * 0.64;
    E.pitch.t = (e.clientY / hh - 0.5) * 0.48;
    wake();
  }, { passive: true });
  (function watchDpr() {
    try {
      const mq = window.matchMedia("(resolution: " + (window.devicePixelRatio || 1) + "dppx)");
      mq.addEventListener("change", () => {
        E.items.forEach((it) => {
          it.dirty = true;
        });
        wake();
        watchDpr();
      }, { once: true });
    } catch (e) {
    }
  })();
  E.io = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      const it = en.target.__gaItem;
      if (!it) return;
      it.visible = en.isIntersecting;
      const asked = it.probing;
      it.probing = false;
      if (!it.visible) {
        if (asked) {
          it.behind = true;
          wake();
        }
        return;
      }
      if (it.behind) {
        settle(it.model);
        it.behind = false;
      }
      it.dirty = true;
      wake();
    });
  });
  E.ro = new ResizeObserver((ents) => {
    ents.forEach((en) => {
      const it = en.target.__gaItem;
      if (!it) return;
      const b = en.borderBoxSize && en.borderBoxSize[0];
      if (b) {
        it.w = Math.round(b.inlineSize);
        it.h = Math.round(b.blockSize);
      } else {
        it.w = it.host.offsetWidth;
        it.h = it.host.offsetHeight;
      }
      it.dirty = true;
      if (it.model.onResize) it.model.onResize();
    });
    wake();
  });
}
function wake() {
  if (!E.raf && E.ok) E.raf = requestAnimationFrame(frame);
}
function touch(it, refloor) {
  if (refloor) it.floor = null;
  it.dirty = true;
  if (!it.visible) confirmHidden(it);
  wake();
}
function confirmHidden(it) {
  it.behind = false;
  if (it.probing) return;
  it.probing = true;
  E.io.unobserve(it.host);
  E.io.observe(it.host);
}
var SETTLE_STEPS = 240;
function settle(model) {
  if (!model.step) return;
  const now = performance.now(), steps = Math.ceil(SETTLE_STEPS * Math.max(1, readViscosity()));
  for (let i = 0; i < steps && model.step(1 / 60, now); i++) ;
}
var HIDDEN_DRAWS_PER_FRAME = 4;
var MAX_STEP = 0.05;
var MAX_EXIT_STEP = 1;
function frame(now) {
  E.raf = 0;
  if (!E.ok) {
    E.last = 0;
    return;
  }
  const started = performance.now(), interval = E.last ? now - E.last : 0;
  const elapsed = E.last ? (now - E.last) / 1e3 : 1 / 60;
  const dt = Math.min(MAX_STEP, elapsed), exitDt = Math.min(MAX_EXIT_STEP, elapsed);
  E.last = now;
  let room2 = E.yaw.step(dt);
  room2 = E.pitch.step(dt) || room2;
  let any = room2, spare = HIDDEN_DRAWS_PER_FRAME;
  for (let i = 0; i < E.items.length; i++) {
    const it = E.items[i];
    const leaving = !!(it.model.pending && it.model.pending());
    if (!it.visible && !leaving) {
      if (!it.behind) continue;
      if (spare > 0) {
        spare--;
        settle(it.model);
        queue.push(it);
        it.behind = false;
      } else any = true;
      continue;
    }
    const act = it.model.step ? it.model.step(leaving ? exitDt : dt, now) : false;
    if (it.visible && (act || it.dirty || room2 && it.roomTracking !== false)) {
      queue.push(it);
      it.dirty = false;
    }
    any = any || act;
  }
  const surfaces = queue.length;
  render(now);
  recordFrame(performance.now() - started, interval, surfaces);
  if (any) wake();
  else E.last = 0;
}
var RECENT_FRAMES = 120;
var frameWork = new Float32Array(RECENT_FRAMES);
var frameInterval = new Float32Array(RECENT_FRAMES);
var frameSurfaces = new Uint16Array(RECENT_FRAMES);
var framesSeen = 0;
function recordFrame(work, interval, surfaces) {
  const at = framesSeen % RECENT_FRAMES;
  frameWork[at] = work;
  frameInterval[at] = interval;
  frameSurfaces[at] = surfaces;
  framesSeen++;
}
function percentile(sorted, q) {
  return sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] : 0;
}
function round1(v) {
  return Math.round(v * 10) / 10;
}
function frameStats() {
  const n = Math.min(framesSeen, RECENT_FRAMES);
  if (!n) return null;
  const work = [], gaps = [];
  let surfaces = 0;
  for (let i = 0; i < n; i++) {
    work.push(frameWork[i]);
    if (frameInterval[i] > 0) gaps.push(frameInterval[i]);
    surfaces = Math.max(surfaces, frameSurfaces[i]);
  }
  work.sort((a, b) => a - b);
  gaps.sort((a, b) => a - b);
  return {
    frames: n,
    workMs: { mean: round1(work.reduce((a, b) => a + b, 0) / n), p95: round1(percentile(work, 0.95)), worst: round1(work[n - 1]) },
    intervalMs: gaps.length ? { median: round1(percentile(gaps, 0.5)), p95: round1(percentile(gaps, 0.95)), worst: round1(gaps[gaps.length - 1]) } : null,
    mostSurfaces: surfaces
  };
}
var ATLAS_WIDTH = 2048;
var ATLAS_PIXELS = 8e6;
var SURFACE_PIXELS = 18e5;
var queue = [];
function paintedGround(it) {
  const host = it.host, m = it.model, el = (m.floorEl ? m.floorEl() : host.parentElement || host) || null;
  if (host.hasAttribute(PAINTED)) return floorColor(el);
  host.setAttribute(PAINTED, "");
  const c = floorColor(el);
  host.removeAttribute(PAINTED);
  return c;
}
function measure(it) {
  const m = it.model, host = it.host;
  let w = it.w || 0, hh = it.h || 0;
  if (!w || !hh) {
    w = host.offsetWidth;
    hh = host.offsetHeight;
    if (!w || !hh) return null;
    it.w = w;
    it.h = hh;
  }
  if (!it.floor || m.liveFloor) it.floor = lin(paintedGround(it));
  themeOf(it);
  const B = m.bleed || 20, W = w + 2 * B, H = hh + 2 * B;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (W * H * dpr * dpr > SURFACE_PIXELS) dpr = Math.max(1, Math.sqrt(SURFACE_PIXELS / (W * H)));
  return { it, x: 0, y: 0, w: Math.round(W * dpr), h: Math.round(H * dpr), W, H, dpr, drawn: false };
}
function fit(s) {
  const it = s.it, cv = it.canvas, B = it.model.bleed || 20;
  if (cv.width !== s.w || cv.height !== s.h) {
    cv.width = s.w;
    cv.height = s.h;
    cv.style.width = s.W + "px";
    cv.style.height = s.H + "px";
    cv.style.left = cv.style.top = -B + "px";
  }
  return !!(it.ctx || (it.ctx = cv.getContext("2d", { willReadFrequently: readsBack })));
}
var SHRINK_AFTER = 30;
var roomy = 0;
function pack(slots, from) {
  const G = E.cv, across = Math.max(ATLAS_WIDTH, slots[from].w);
  let x = 0, y = 0, row = 0, wide = 0, i = from;
  for (; i < slots.length; i++) {
    const s = slots[i];
    if (x > 0 && x + s.w > across) {
      x = 0;
      y += row;
      row = 0;
    }
    if (i > from && (s.w > across || (y + s.h) * across > ATLAS_PIXELS)) break;
    s.x = x;
    s.y = y;
    x += s.w;
    row = Math.max(row, s.h);
    wide = Math.max(wide, x);
  }
  const tall = y + row;
  roomy = 2 * wide * tall < G.width * G.height ? roomy + 1 : 0;
  if (G.width < wide || G.height < tall || roomy > SHRINK_AFTER) {
    G.width = Math.max(wide, roomy > SHRINK_AFTER ? 0 : G.width);
    G.height = Math.max(tall, roomy > SHRINK_AFTER ? 0 : G.height);
    roomy = 0;
  }
  return i;
}
var stage = null;
var readsBack = false;
var offReason = null;
var shaderLog = "";
var contextLosses = 0;
var gpuName;
var softwareRenderer;
var atlasPixels = new Uint8Array(0);
function copiesTo2d(gl) {
  const probe2 = document.createElement("canvas").getContext("2d");
  if (!probe2) return true;
  gl.clearColor(1, 1, 1, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  probe2.drawImage(gl.canvas, 0, 0);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return probe2.getImageData(0, 0, 1, 1).data[3] > 0;
}
function snapshot(G, wide, tall) {
  if (!stage) stage = document.createElement("canvas").getContext("2d");
  if (!stage) return null;
  const cv = stage.canvas;
  if (cv.width < wide) cv.width = wide;
  if (cv.height < tall) cv.height = tall;
  stage.globalCompositeOperation = "copy";
  stage.drawImage(G, 0, G.height - tall, wide, tall, 0, 0, wide, tall);
  return cv;
}
function copy(slots, from, to, wide, tall) {
  const still = snapshot(E.cv, wide, tall);
  if (!still) return;
  for (let i = from; i < to; i++) {
    const s = slots[i], ctx = s.it.ctx;
    if (!s.drawn) continue;
    ctx.clearRect(0, 0, s.w, s.h);
    ctx.drawImage(still, s.x, tall - s.y - s.h, s.w, s.h, 0, 0, s.w, s.h);
  }
}
function readBack(slots, from, to, wide, tall) {
  const gl = E.gl;
  if (atlasPixels.length < wide * tall * 4) atlasPixels = new Uint8Array(wide * tall * 4);
  gl.readPixels(0, 0, wide, tall, gl.RGBA, gl.UNSIGNED_BYTE, atlasPixels);
  for (let i = from; i < to; i++) {
    const s = slots[i];
    if (s.drawn) s.it.ctx.putImageData(straightAlpha(atlasPixels, wide, s), 0, 0);
  }
}
function straightAlpha(premultiplied, wide, s) {
  const image = new ImageData(s.w, s.h), out = image.data;
  for (let y = 0; y < s.h; y++) {
    let at = ((s.y + s.h - 1 - y) * wide + s.x) * 4, to = y * s.w * 4;
    for (let x = 0; x < s.w; x++, at += 4, to += 4) {
      const alpha = premultiplied[at + 3], k = alpha ? 255 / alpha : 0;
      out[to] = premultiplied[at] * k;
      out[to + 1] = premultiplied[at + 1] * k;
      out[to + 2] = premultiplied[at + 2] * k;
      out[to + 3] = alpha;
    }
  }
  return image;
}
function render(now) {
  const slots = [];
  for (let i = 0; i < queue.length; i++) {
    const s = measure(queue[i]);
    if (s) slots.push(s);
  }
  queue.length = 0;
  for (let i = slots.length - 1; i >= 0; i--) if (!fit(slots[i])) slots.splice(i, 1);
  for (let from = 0; from < slots.length; ) {
    const to = pack(slots, from);
    let wide = 0, tall = 0;
    for (let i = from; i < to; i++) {
      const s = slots[i];
      paint(s, now);
      if (s.drawn) {
        wide = Math.max(wide, s.x + s.w);
        tall = Math.max(tall, s.y + s.h);
      }
    }
    if (wide && tall) (readsBack ? readBack : copy)(slots, from, to, wide, tall);
    from = to;
  }
  for (let i = 0; i < slots.length; i++) {
    const host = slots[i].it.host;
    if (slots[i].drawn && !host.hasAttribute(PAINTED)) host.setAttribute(PAINTED, "");
  }
}
function paint(s, now) {
  const gl = E.gl, U = E.U, it = s.it, m = it.model, W = s.W, H = s.H;
  const B = m.bleed || 20;
  const sc = m.scene(it.w, it.h, B, now);
  const prims = sc.prims, n = Math.min(prims.length, 8);
  if (!n) {
    if (!it.empty) {
      it.ctx.clearRect(0, 0, s.w, s.h);
      it.empty = true;
    }
    return;
  }
  it.empty = false;
  s.drawn = true;
  for (let i = 0; i < n; i++) {
    const p = prims[i];
    for (let j = 0; j < 4; j++) {
      E.bufA[i * 4 + j] = p[j] || 0;
      E.bufB[i * 4 + j] = p[4 + j] || 0;
      E.bufC[i * 4 + j] = p[8 + j] || 0;
    }
  }
  E.bufR.fill(0);
  const rp = sc.ripples || [];
  for (let r = 0; r < Math.min(rp.length, 6); r++) {
    E.bufR[r * 4] = rp[r].x;
    E.bufR[r * 4 + 1] = rp[r].y;
    E.bufR[r * 4 + 2] = (now - rp[r].born) / 1e3;
    E.bufR[r * 4 + 3] = rp[r].amp;
  }
  const T = themeOf(it);
  gl.viewport(s.x, s.y, s.w, s.h);
  gl.scissor(s.x, s.y, s.w, s.h);
  gl.uniform2f(U.uOrg, s.x, s.y);
  gl.uniform2f(U.uRes, W, H);
  gl.uniform1f(U.uDpr, s.dpr);
  gl.uniform1i(U.uN, n);
  gl.uniform4fv(U.uA, E.bufA);
  gl.uniform4fv(U.uB, E.bufB);
  gl.uniform4fv(U.uC, E.bufC);
  gl.uniform4fv(U.uR, E.bufR);
  gl.uniform1f(U.uK, sc.k || 8);
  if (it.roomTracking === false) {
    if (!it.rot) it.rot = [E.yaw.x, E.pitch.x];
  } else it.rot = null;
  gl.uniform2f(U.uRot, it.rot ? it.rot[0] : E.yaw.x, it.rot ? it.rot[1] : E.pitch.x);
  gl.uniform3fv(U.uZen, T.zen);
  gl.uniform3fv(U.uWall, T.wall);
  gl.uniform3fv(U.uKey, T.key);
  gl.uniform3fv(U.uWin, T.win);
  gl.uniform3fv(U.uShade, T.shade);
  let fl = it.floor;
  if (sc.small) {
    const tn = sc.tint || 0, base = it.floor;
    fl = T.wall.map((v, k) => {
      const st = v * (T.dark ? 1.6 : 0.72);
      return st + (base[k] - st) * tn;
    });
  } else if (sc.studio && T.dark) fl = T.wall.map((v) => v * 2.2);
  gl.uniform3fv(U.uFloor, fl);
  const ceil = sc.ceiling || (sc.small ? [1.25, 3] : null), lift = ceil ? T.dark ? ceil[1] : ceil[0] : 1;
  const mat = materialOf(T, sc.alloy || m.alloy || T.alloy);
  const ground2 = sc.small || sc.indicator ? it.floor : null;
  if (!it.look || it.look.theme !== T || it.look.material !== mat || it.look.ceil !== lift || !sameGround(it.look.ground, ground2)) {
    const lamp = ground2 ? indicatorLamp(T, mat, lift, ground2) : NO_LAMP;
    it.look = { theme: T, material: mat, ceil: lift, ground: ground2, lamp };
    applyLabel(it.host, metalLabel(T, mat, lift, !ceil && !sc.indicator, lamp), it);
  }
  gl.uniform3fv(U.uLamp, it.look.lamp);
  gl.uniform3fv(U.uF0, mat.f0);
  gl.uniform4f(U.uLook, mat.finish, mat.film, T.studio, T.meniscus);
  gl.uniform3fv(U.uAcc, T.accent);
  gl.uniform3fv(U.uAcc2, T.accent2);
  gl.uniform4f(U.uMisc, sc.wobble || 0, sc.seed || 0, sc.sag || 0, (sc.shadow == null ? 1 : sc.shadow) * (T.dark ? 0.62 : 0.3));
  gl.uniform2f(U.uCtr, sc.center ? sc.center[0] : W / 2, sc.center ? sc.center[1] : H / 2);
  gl.uniform1f(U.uAlpha, sc.alpha == null ? 1 : sc.alpha);
  gl.uniform1f(U.uCeil, lift);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function sameGround(a, b) {
  if (!a || !b) return a === b;
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-3;
}
function add2(it) {
  E.items.push(it);
  it.host.__gaItem = it;
  it.visible = true;
  it.dirty = true;
  const w = it.host.offsetWidth, hh = it.host.offsetHeight;
  if (w > 0 && hh > 0) {
    it.w = w;
    it.h = hh;
  }
  E.io.observe(it.host);
  E.ro.observe(it.host, { box: "border-box" });
  wake();
}
function remove(it) {
  const i = E.items.indexOf(it);
  if (i >= 0) E.items.splice(i, 1);
  E.io.unobserve(it.host);
  E.ro.unobserve(it.host);
  delete it.host.__gaItem;
  if (it.ctx) it.ctx.clearRect(0, 0, it.canvas.width, it.canvas.height);
  it.host.removeAttribute(PAINTED);
  forgetLabel(it.host, it);
}
function supported() {
  return !!init();
}
function gpuOf(gl) {
  if (gpuName !== void 0) return gpuName;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  return gpuName = typeof name === "string" ? name : null;
}
function drawsInSoftware(gpu) {
  if (softwareRenderer !== void 0) return softwareRenderer;
  if (gpu && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu)) return softwareRenderer = true;
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (gl) gl.getExtension("WEBGL_lose_context")?.loseContext();
  return softwareRenderer = !gl;
}
function diagnostics() {
  const metal = !!init(), gl = E.gl, gpu = gl ? gpuOf(gl) : null, size = gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : null;
  return {
    metal,
    off: metal ? null : E.lost ? "context-lost" : offReason || "error",
    shaderLog: shaderLog ? shaderLog.slice(0, 400) : null,
    readsBack: metal && readsBack,
    software: metal ? drawsInSoftware(gpu) : null,
    gpu,
    maxTextureSize: typeof size === "number" ? size : null,
    contextLosses,
    surfaces: E.items.length,
    visibleSurfaces: E.items.filter((it) => it.visible).length,
    atlas: E.cv ? { width: E.cv.width, height: E.cv.height } : null,
    frames: frameStats()
  };
}
function setRoomTracking(on) {
  E.still = !on;
  if (!on) {
    E.yaw.t = 0;
    E.pitch.t = 0;
    wake();
  }
}
function refreshTheme() {
  if (E.ok) invalidateThemes();
}

// src/renderer/hooks.ts
import * as React from "react";
var R = React;
function useConst(fn) {
  return R.useState(fn)[0];
}
function useModel(fn) {
  return R.useState(() => {
    readSprings();
    return fn();
  })[0];
}
function useMetal(hostRef, canvasRef, model, deps, refloor, flatOverride) {
  const g = useGallium();
  const isFlat = !!(flatOverride || g.mode === "flat");
  const [live, setLive] = R.useState(true);
  const track = useLatest(g.roomTracking);
  const item = R.useRef(null);
  const bind = (host, canvas) => {
    const it = { host, canvas, model, roomTracking: track.current };
    model.wake = (rf) => {
      touch(it, rf);
    };
    add2(it);
    item.current = it;
    return it;
  };
  const wasFlat = R.useRef(false);
  R.useEffect(() => {
    if (isFlat) {
      wasFlat.current = true;
      return;
    }
    if (!init() && !E.lost) {
      setLive(false);
      return;
    }
    setLive(!!E.ok);
    if (wasFlat.current) {
      wasFlat.current = false;
      settle(model);
    }
    const host = hostRef.current, canvas = canvasRef.current;
    if (host && canvas) bind(host, canvas);
    const off = onStatus(() => {
      setLive(!!E.ok);
    });
    return () => {
      if (item.current) {
        remove(item.current);
        item.current = null;
      }
      off();
      model.wake = null;
    };
  }, [isFlat]);
  R.useEffect(() => {
    if (isFlat || !E.ok) return;
    const host = hostRef.current, canvas = canvasRef.current;
    if (item.current && item.current.host === host && item.current.canvas === canvas) return;
    if (item.current) {
      remove(item.current);
      item.current = null;
      model.wake = null;
    }
    if (host && canvas) bind(host, canvas);
  });
  const matte = isFlat || !live && !E.lost;
  useIsoLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (matte) return trackStandIn(host, model.alloy, null);
    if (init()) return trackStandIn(host, model.alloy, () => !!E.ok && !host.hasAttribute(PAINTED));
  }, [matte, model.alloy]);
  R.useEffect(() => {
    const it = item.current;
    if (it && it.roomTracking !== g.roomTracking) {
      it.roomTracking = g.roomTracking;
      it.dirty = true;
      wake();
    }
  }, [g.roomTracking]);
  const first = R.useRef(true);
  R.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    model.wake && model.wake(refloor);
  }, deps || []);
  return !isFlat && live;
}
function useReducedMotion() {
  const [rm, setRm] = R.useState(false);
  R.useEffect(() => {
    setRm(RM);
    return onMotionChange((v) => {
      setRm(v);
    });
  }, []);
  return rm;
}
function animating(live) {
  return live && !!E.ok;
}
function metalCanvas(ref) {
  return h("canvas", { ref, className: "ga-metal", "aria-hidden": true });
}

export {
  RM,
  Spring,
  LEAD,
  TRAIL,
  PRESS,
  addRipple,
  ripplesAlive,
  E,
  init,
  supported,
  diagnostics,
  setRoomTracking,
  refreshTheme,
  useConst,
  useModel,
  useMetal,
  useReducedMotion,
  animating,
  metalCanvas
};
//# sourceMappingURL=chunk-MJ3QD2AX.mjs.map