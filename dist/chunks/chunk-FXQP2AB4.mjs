"use client";
import {
  useGallium
} from "./chunk-I4LJLY42.mjs";
import {
  h,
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
  step(dt) {
    if (RM) {
      const moving = this.x !== this.t;
      this.x = this.t;
      this.v = 0;
      return moving;
    }
    const w = Math.sqrt(this.k), c = 2 * this.z * w, n = Math.max(1, Math.ceil(dt / 6e-3)), s = dt / n;
    for (let i = 0; i < n; i++) {
      const a = this.k * (this.t - this.x) - c * this.v;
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

// src/renderer/shaders.ts
var VS = "#version 300 es\nin vec2 aP;void main(){gl_Position=vec4(aP,0.0,1.0);}";
var FS = [
  "#version 300 es",
  "precision highp float;",
  "out vec4 o;",
  "uniform vec2 uRes; uniform float uDpr; uniform int uN;",
  "uniform vec4 uA[8]; uniform vec4 uB[8]; uniform vec4 uC[8];",
  "uniform float uK; uniform vec4 uR[6]; uniform vec2 uRot;",
  "uniform vec3 uZen, uWall, uKey, uWin, uShade, uFloor, uF0;",
  "uniform vec4 uMisc; uniform vec2 uCtr; uniform float uAlpha; uniform float uCeil; uniform vec2 uOrg;",
  "const float PI=3.14159265;",
  "float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.0,1.0);return t*t*(3.0-2.0*t);}",
  "float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}",
  "float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.0-2.0*f);",
  " return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x),u.y);}",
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
  "float heightAt(vec2 p,out float dOut){vec4 s=scene(p);",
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
  "vec3 room(vec3 r){float el=r.z;float az=atan(r.y,r.x+1e-7);",
  " if(el<0.0){vec3 f=mix(uFloor*0.42,uShade,0.85*ss(-0.12,-0.75,el));return mix(uShade,f,ss(0.0,-0.08,el));}",
  " vec3 c=mix(uShade,uWall*0.7,ss(0.02,0.34,el));",
  " float bands=pow(0.5+0.5*sin(az*3.0+0.7),6.0);c=mix(c,uWall*2.3,bands*ss(0.06,0.3,el)*ss(0.8,0.55,el));",
  " float bc=mod(az+2.6+PI,2.0*PI)-PI;c=mix(c,uKey*1.5,ss(0.08,0.0,abs(bc)-0.3)*ss(0.04,0.0,abs(el-0.2)-0.09));",
  " float fl=ss(0.08,0.0,abs(az-0.95)-0.26)*ss(0.64,0.5,el);",
  " fl+=ss(0.08,0.0,abs(az+2.35)-0.34)*ss(0.56,0.42,el);",
  " fl+=ss(0.06,0.0,abs(az-2.9)-0.12)*ss(0.4,0.3,el);",
  " c=mix(c,uShade,clamp(fl,0.0,1.0));",
  " float wa=az+0.55;float win=ss(0.03,0.0,abs(wa)-0.42)*ss(0.02,0.0,abs(el-0.28)-0.17);",
  " float u=(wa+0.42)/0.84;float mull=1.0-step(0.045,abs(fract(u*3.0+0.5)-0.5));mull=max(mull,1.0-step(0.012,abs(el-0.31)));",
  " c=mix(c,uWin*2.4,win*(1.0-mull));",
  " vec3 zen=uZen*uCeil*(0.92+0.3*r.x-0.12*r.y+0.22*ss(0.32,0.0,length(r.xy-vec2(0.16,0.12)))-0.1*ss(0.15,0.45,length(r.xy)));c=mix(c,zen,ss(0.62,0.9,el));",
  " float ka=mod(az-2.1+PI,2.0*PI)-PI;float key=ss(0.06,0.0,abs(ka)-0.36)*ss(0.05,0.0,abs(el-0.58)-0.13);",
  " c=mix(c,uKey*3.5,key);",
  " float st=ss(0.03,0.0,abs(az+1.75)-0.045)*ss(0.05,0.0,abs(el-0.24)-0.19);",
  " c=mix(c,uKey*2.2,st);",
  " return c;}",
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
  " vec3 I=normalize(vec3((p.x-uCtr.x),-(p.y-uCtr.y),-900.0));",
  " vec3 rv=reflect(I,n);",
  " float cy=cos(uRot.x),sy=sin(uRot.x);rv=vec3(cy*rv.x+sy*rv.z,rv.y,-sy*rv.x+cy*rv.z);",
  " float cp=cos(uRot.y),sp=sin(uRot.y);rv=vec3(rv.x,cp*rv.y-sp*rv.z,sp*rv.y+cp*rv.z);",
  " float ct=clamp(dot(n,-I),0.0,1.0);vec3 F=uF0+(1.0-uF0)*pow(1.0-ct,5.0);",
  " vec3 col=room(rv)*F;",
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
function luma(c) {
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

// src/renderer/engine.ts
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
  yaw: new Spring(RM ? 0 : 0.42, ROOM[0], ROOM[1]),
  pitch: new Spring(RM ? 0 : -0.18, ROOM[0], ROOM[1]),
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
    console.warn("Gallium shader:", gl.getShaderInfoLog(s));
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
    console.warn("Gallium link:", gl.getProgramInfoLog(pr));
    return false;
  }
  gl.useProgram(pr);
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "aP");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  ["uRes", "uDpr", "uN", "uA", "uB", "uC", "uK", "uR", "uRot", "uZen", "uWall", "uKey", "uWin", "uShade", "uFloor", "uF0", "uMisc", "uCtr", "uAlpha", "uCeil", "uOrg"].forEach((n) => {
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
  if (typeof document === "undefined") return false;
  try {
    const cv = document.createElement("canvas");
    const gl = cv.getContext("webgl2", { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true, antialias: false, powerPreference: "low-power" });
    if (!gl || !build(gl)) return false;
    cv.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      E.ok = false;
      E.lost = true;
      E.items.forEach((it) => {
        it.host.removeAttribute("data-ga-painted");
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
  }
  return E.ok;
}
var themes = /* @__PURE__ */ new WeakMap();
var watched = /* @__PURE__ */ new WeakSet();
var mo = null;
function watch(el) {
  if (!mo || watched.has(el)) return;
  watched.add(el);
  mo.observe(el, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
}
function readThemeFor(el) {
  const hit = themes.get(el);
  if (hit) return hit;
  const cs = getComputedStyle(el);
  const raw = (n) => cs.getPropertyValue(n).trim() || cs.getPropertyValue("--ga-" + n.slice(2)).trim();
  const tok = (n, fb) => lin(parseColor(raw(n), fb));
  const ground = parseColor(raw("--ground"), [0.9, 0.9, 0.88, 1]);
  const T = {
    zen: tok("--env-zenith", [0.79, 0.79, 0.79, 1]),
    wall: tok("--env-wall", [0.45, 0.46, 0.48, 1]),
    key: tok("--env-key", [1, 0.97, 0.93, 1]),
    win: tok("--env-window", [0.9, 0.94, 1, 1]),
    shade: tok("--env-shade", [0.11, 0.12, 0.13, 1]),
    f0: { gallium: tok("--gallium-f0", [0.89, 0.89, 0.9, 1]), gilt: tok("--gilt-f0", [0.94, 0.79, 0.48, 1]) },
    dark: luma(ground) < 0.2
  };
  themes.set(el, T);
  return T;
}
function themeOf(it) {
  if (!it.themeEl) {
    it.themeEl = it.host.closest("[data-theme]") || document.documentElement;
    watch(it.themeEl);
  }
  return readThemeFor(it.themeEl);
}
function readTheme() {
  themes = /* @__PURE__ */ new WeakMap();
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
  mo = new MutationObserver(readTheme);
  watch(document.documentElement);
  readTheme();
  try {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", readTheme);
  } catch (e) {
  }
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
  const now = performance.now();
  for (let i = 0; i < SETTLE_STEPS && model.step(1 / 60, now); i++) ;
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
  const elapsed = E.last ? (now - E.last) / 1e3 : 1 / 60;
  const dt = Math.min(MAX_STEP, elapsed), exitDt = Math.min(MAX_EXIT_STEP, elapsed);
  E.last = now;
  let room = E.yaw.step(dt);
  room = E.pitch.step(dt) || room;
  let any = room, spare = HIDDEN_DRAWS_PER_FRAME;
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
    if (it.visible && (act || it.dirty || room && it.roomTracking !== false)) {
      queue.push(it);
      it.dirty = false;
    }
    any = any || act;
  }
  render(now);
  if (any) wake();
  else E.last = 0;
}
var ATLAS_WIDTH = 2048;
var ATLAS_PIXELS = 8e6;
var SURFACE_PIXELS = 18e5;
var queue = [];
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
  if (!it.floor || m.liveFloor) it.floor = lin(floorColor((m.floorEl ? m.floorEl() : host.parentElement || host) || null));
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
  return !!(it.ctx || (it.ctx = cv.getContext("2d")));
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
function render(now) {
  const slots = [];
  for (let i = 0; i < queue.length; i++) {
    const s = measure(queue[i]);
    if (s) slots.push(s);
  }
  queue.length = 0;
  for (let i = slots.length - 1; i >= 0; i--) if (!fit(slots[i])) slots.splice(i, 1);
  const G = E.cv;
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
    const still = wide && tall ? snapshot(G, wide, tall) : null;
    for (let i = from; i < to; i++) {
      const s = slots[i], ctx = s.it.ctx;
      if (!s.drawn || !still) continue;
      ctx.clearRect(0, 0, s.w, s.h);
      ctx.drawImage(still, s.x, tall - s.y - s.h, s.w, s.h, 0, 0, s.w, s.h);
    }
    from = to;
  }
  for (let i = 0; i < slots.length; i++) {
    const host = slots[i].it.host;
    if (slots[i].drawn && !host.hasAttribute("data-ga-painted")) host.setAttribute("data-ga-painted", "");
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
  gl.uniform3fv(U.uF0, T.f0[sc.alloy] || T.f0.gallium);
  gl.uniform4f(U.uMisc, sc.wobble || 0, sc.seed || 0, sc.sag || 0, (sc.shadow == null ? 1 : sc.shadow) * (T.dark ? 0.62 : 0.3));
  gl.uniform2f(U.uCtr, sc.center ? sc.center[0] : W / 2, sc.center ? sc.center[1] : H / 2);
  gl.uniform1f(U.uAlpha, sc.alpha == null ? 1 : sc.alpha);
  const ceil = sc.ceiling || (sc.small ? [1.25, 3] : null);
  gl.uniform1f(U.uCeil, ceil ? T.dark ? ceil[1] : ceil[0] : 1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function add(it) {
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
  it.host.removeAttribute("data-ga-painted");
}
function supported() {
  return !!init();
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
  if (E.ok) readTheme();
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
    add(it);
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
  setRoomTracking,
  refreshTheme,
  useConst,
  useModel,
  useMetal,
  useReducedMotion,
  animating,
  metalCanvas
};
//# sourceMappingURL=chunk-FXQP2AB4.mjs.map