/* @ds-bundle: {"format":4,"namespace":"Gallium","components":[{"name":"Button"},{"name":"Toggle"},{"name":"Segmented"},{"name":"Slider"},{"name":"Pool"},{"name":"Glyph"},{"name":"Badge"},{"name":"TextField"},{"name":"Checkbox"},{"name":"RadioGroup"},{"name":"Progress"},{"name":"Spinner"},{"name":"Toast"},{"name":"Dialog"},{"name":"Menu"},{"name":"Tooltip"},{"name":"Popover"},{"name":"Select"},{"name":"Toaster"},{"name":"Tabs"},{"name":"ScrollArea"},{"name":"ToggleGroup"},{"name":"Accordion"},{"name":"Drawer"},{"name":"Alert"},{"name":"Card"},{"name":"Textarea"},{"name":"Field"},{"name":"NumberInput"},{"name":"Skeleton"},{"name":"Avatar"},{"name":"Breadcrumbs"},{"name":"NavList"},{"name":"Pagination"},{"name":"Stepper"},{"name":"DataTable"},{"name":"Combobox"},{"name":"DateRangePicker"},{"name":"CommandPalette"},{"name":"AppShell"},{"name":"Stat"},{"name":"EmptyState"},{"name":"GalliumProvider"}]} */
/*
  Gallium 0.8.1: a liquid-metal component library. MIT licence. https://github.com/Sheikh566/gallium
  Browser script: reads React 18+ from window.React and window.ReactDOM, and sets window.Gallium.
  Built from src/ by tsup; edit the sources, not this file.
*/
"use strict";
var Gallium = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // global-react:react
  var require_react = __commonJS({
    "global-react:react"(exports, module) {
      "use strict";
      module.exports = window.React;
    }
  });

  // global-react:react-dom
  var require_react_dom = __commonJS({
    "global-react:react-dom"(exports, module) {
      "use strict";
      module.exports = window.ReactDOM;
    }
  });

  // src/index.ts
  var src_exports = {};
  __export(src_exports, {
    Accordion: () => Accordion,
    Alert: () => Alert,
    AppShell: () => AppShell,
    Avatar: () => Avatar,
    Badge: () => Badge,
    Breadcrumbs: () => Breadcrumbs,
    Button: () => Button,
    Card: () => Card,
    Checkbox: () => Checkbox,
    Combobox: () => Combobox,
    CommandPalette: () => CommandPalette,
    DataTable: () => DataTable,
    DateRangePicker: () => DateRangePicker,
    Dialog: () => Dialog,
    Drawer: () => Drawer,
    EmptyState: () => EmptyState,
    Field: () => Field,
    GalliumProvider: () => GalliumProvider,
    Glyph: () => Glyph,
    Menu: () => Menu,
    NavList: () => NavList,
    NumberInput: () => NumberInput,
    Pagination: () => Pagination,
    Pool: () => Pool,
    Popover: () => Popover,
    Progress: () => Progress,
    RadioGroup: () => RadioGroup,
    ScrollArea: () => ScrollArea,
    Segmented: () => Segmented,
    Select: () => Select,
    Skeleton: () => Skeleton,
    Slider: () => Slider,
    Spinner: () => Spinner,
    Stat: () => Stat,
    Stepper: () => Stepper,
    Tabs: () => Tabs,
    TextField: () => TextField,
    Textarea: () => Textarea,
    Toast: () => Toast,
    Toaster: () => Toaster,
    Toggle: () => Toggle,
    ToggleGroup: () => ToggleGroup,
    Tooltip: () => Tooltip,
    diagnostics: () => diagnostics,
    refreshTheme: () => refreshTheme,
    setRoomTracking: () => setRoomTracking,
    supported: () => supported,
    toast: () => toast,
    useGallium: () => useGallium
  });

  // src/components/Button.ts
  var React6 = __toESM(require_react(), 1);

  // src/renderer/hooks.ts
  var React3 = __toESM(require_react(), 1);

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
  function addRipple(list2, x, y, amp) {
    if (RM) return;
    list2.push({ x, y, born: performance.now(), amp });
    if (list2.length > 6) list2.shift();
  }
  function ripplesAlive(list2, now) {
    for (let i = list2.length - 1; i >= 0; i--) if (now - list2[i].born > 1700) list2.splice(i, 1);
    return list2.length > 0;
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
  function flatTop(L, f0, film, rot, at2 = [0, 0]) {
    const len3 = Math.hypot(at2[0], at2[1], EYE), ct = EYE / len3;
    const r0 = [at2[0] / len3, -at2[1] / len3, ct];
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
    return SAMPLE_ROTATIONS.flatMap((rot) => SAMPLE_OFFSETS.map((at2) => [...flatTop(L, m.f0, m.film, rot, at2), 1]));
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
    const at2 = (s) => [hue[0] * s, hue[1] * s, hue[2] * s];
    const dimmest = (s) => {
      const L = lighting(T, ceil, m.finish, at2(s));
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
    return at2(hi * fade);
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
    const at2 = framesSeen % RECENT_FRAMES;
    frameWork[at2] = work;
    frameInterval[at2] = interval;
    frameSurfaces[at2] = surfaces;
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
      let at2 = ((s.y + s.h - 1 - y) * wide + s.x) * 4, to = y * s.w * 4;
      for (let x = 0; x < s.w; x++, at2 += 4, to += 4) {
        const alpha = premultiplied[at2 + 3], k = alpha ? 255 / alpha : 0;
        out[to] = premultiplied[at2] * k;
        out[to + 1] = premultiplied[at2 + 1] * k;
        out[to + 2] = premultiplied[at2 + 2] * k;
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
    var _a;
    if (softwareRenderer !== void 0) return softwareRenderer;
    if (gpu && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu)) return softwareRenderer = true;
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (gl) (_a = gl.getExtension("WEBGL_lose_context")) == null ? void 0 : _a.loseContext();
    return softwareRenderer = !gl;
  }
  function diagnostics() {
    const metal = !!init(), gl = E.gl, gpu = gl ? gpuOf(gl) : null, size3 = gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : null;
    return {
      metal,
      off: metal ? null : E.lost ? "context-lost" : offReason || "error",
      shaderLog: shaderLog ? shaderLog.slice(0, 400) : null,
      readsBack: metal && readsBack,
      software: metal ? drawsInSoftware(gpu) : null,
      gpu,
      maxTextureSize: typeof size3 === "number" ? size3 : null,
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

  // src/provider.ts
  var React = __toESM(require_react(), 1);
  var R = React;
  function fill(s, n) {
    return s.replace(/\{n\}/g, String(n));
  }
  function fillToken(s, key, value) {
    return s.split("{" + key + "}").join(String(value));
  }
  var STRINGS = {
    loading: "Loading",
    dismiss: "Dismiss",
    close: "Close",
    notifications: "Notifications",
    increase: "Increase",
    decrease: "Decrease",
    minimum: "Minimum",
    maximum: "Maximum",
    charactersLeft: "{n} characters left",
    pagination: "Pagination",
    previousPage: "Previous page",
    nextPage: "Next page",
    page: "Page {n}",
    breadcrumb: "Breadcrumb",
    showMore: "Show {n} more levels",
    completed: "completed",
    online: "Online",
    away: "Away",
    busy: "Busy",
    offline: "Offline",
    selectAllRows: "Select all rows",
    selectRow: "Select row {n}",
    noResults: "No results",
    loadingTable: "Loading",
    clearSelection: "Clear selection",
    removeItem: "Remove {item}",
    noOptions: "No matching options",
    selectOption: "Select an option.",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    chooseDate: "Choose a date",
    chooseDateRange: "Choose a date range",
    chooseStartDate: "Choose a start date",
    chooseEndDate: "Choose an end date",
    datePresets: "Presets",
    presetToday: "Today",
    presetYesterday: "Yesterday",
    presetLast7Days: "Last 7 days",
    presetLast30Days: "Last 30 days",
    presetThisMonth: "This month",
    clearDate: "Clear",
    dateTooEarly: "Choose {date} or later.",
    dateTooLate: "Choose {date} or earlier.",
    commandPalette: "Command palette",
    searchCommands: "Type a command or search\u2026",
    noCommands: "No matching commands",
    skipToMain: "Skip to main content",
    sidebar: "Sidebar",
    toggleSidebar: "Toggle sidebar",
    invalidNumber: "Enter a valid number"
  };
  var Ctx = R.createContext({ strings: STRINGS, mode: "metal", roomTracking: true, density: "comfortable" });
  function GalliumProvider(p) {
    const parent = R.useContext(Ctx);
    const s = p.strings;
    const value = R.useMemo(() => ({
      alloy: p.alloy || parent.alloy,
      size: p.size || parent.size,
      strings: s ? Object.assign({}, parent.strings, s) : parent.strings,
      mode: p.mode || parent.mode,
      roomTracking: p.roomTracking == null ? parent.roomTracking : p.roomTracking,
      density: p.density || parent.density
    }), [parent, p.alloy, p.size, s && JSON.stringify(s), p.mode, p.roomTracking, p.density]);
    const children = p.density ? R.createElement("div", { "data-density": p.density, style: { display: "contents" } }, p.children) : p.children;
    return R.createElement(Ctx.Provider, { value }, children);
  }
  function useGallium() {
    return R.useContext(Ctx);
  }

  // src/renderer/domHooks.ts
  var React2 = __toESM(require_react(), 1);
  var R2 = React2;
  var h = React2.createElement;
  var useIsoLayoutEffect = typeof window !== "undefined" ? R2.useLayoutEffect : R2.useEffect;
  function useLatest(v) {
    const r = R2.useRef(v);
    r.current = v;
    return r;
  }
  function useFormReset(el, fn, deps, formId) {
    const cb = useLatest(fn);
    R2.useEffect(() => {
      const n = el.current;
      if (!n) return;
      let f;
      if (n.form !== void 0) f = n.form;
      else if (formId) {
        const root = n.getRootNode(), named = root.getElementById ? root.getElementById(formId) : null;
        f = named && named.tagName === "FORM" ? named : null;
      } else f = n.closest("form");
      if (!f) return;
      let t;
      function onReset(e) {
        if (t) clearTimeout(t);
        t = setTimeout(() => {
          if (!e.defaultPrevented) cb.current();
        }, 0);
      }
      f.addEventListener("reset", onReset);
      return () => {
        f.removeEventListener("reset", onReset);
        if (t) clearTimeout(t);
      };
    }, deps);
  }
  function useForkRef(...refs) {
    return R2.useCallback((el) => {
      for (const r of refs) {
        if (typeof r === "function") r(el);
        else if (r) r.current = el;
      }
    }, refs);
  }
  function hoverPointer(e) {
    return e.pointerType !== "touch";
  }

  // src/renderer/hooks.ts
  var R3 = React3;
  function useConst(fn) {
    return R3.useState(fn)[0];
  }
  function useModel(fn) {
    return R3.useState(() => {
      readSprings();
      return fn();
    })[0];
  }
  function useMetal(hostRef, canvasRef, model, deps, refloor, flatOverride) {
    const g = useGallium();
    const isFlat = !!(flatOverride || g.mode === "flat");
    const [live, setLive] = R3.useState(true);
    const track = useLatest(g.roomTracking);
    const item = R3.useRef(null);
    const bind = (host, canvas) => {
      const it = { host, canvas, model, roomTracking: track.current };
      model.wake = (rf) => {
        touch(it, rf);
      };
      add2(it);
      item.current = it;
      return it;
    };
    const wasFlat = R3.useRef(false);
    R3.useEffect(() => {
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
    R3.useEffect(() => {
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
    R3.useEffect(() => {
      const it = item.current;
      if (it && it.roomTracking !== g.roomTracking) {
        it.roomTracking = g.roomTracking;
        it.dirty = true;
        wake();
      }
    }, [g.roomTracking]);
    const first = R3.useRef(true);
    R3.useEffect(() => {
      if (first.current) {
        first.current = false;
        return;
      }
      model.wake && model.wake(refloor);
    }, deps || []);
    return !isFlat && live;
  }
  function useReducedMotion() {
    const [rm, setRm] = R3.useState(false);
    R3.useEffect(() => {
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

  // src/renderer/util.ts
  var React4 = __toESM(require_react(), 1);
  function cx(...names) {
    return names.filter(Boolean).join(" ");
  }
  function localPoint(el, e) {
    const r = el.getBoundingClientRect(), sx = el.offsetWidth ? r.width / el.offsetWidth : 1, sy = el.offsetHeight ? r.height / el.offsetHeight : 1;
    return [(e.clientX - r.left) / (sx || 1), (e.clientY - r.top) / (sy || 1)];
  }
  function omit(o, keys) {
    const r = {};
    for (const k in o) if (keys.indexOf(k) < 0) r[k] = o[k];
    return r;
  }
  function rnd(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = s * 16807 % 2147483647;
      return (s - 1) / 2147483646;
    };
  }
  var seedCounter = 1;
  function nextSeed() {
    return seedCounter++;
  }
  function normOpts(o) {
    return (o || []).map((x) => typeof x === "string" ? { value: x, label: x } : x);
  }
  function smooth01(a, b, x) {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function getElementRef(el) {
    if (!el || typeof el !== "object") return void 0;
    const props = el.props;
    const own = props && typeof props === "object" ? Object.getOwnPropertyDescriptor(props, "ref") : void 0;
    if (own && "value" in own && own.value != null) return own.value;
    const desc = Object.getOwnPropertyDescriptor(el, "ref");
    if (desc && "value" in desc && desc.value != null) return desc.value;
    return void 0;
  }
  function isDisabledEl(el, propDisabled) {
    if (propDisabled) return true;
    if (!el || typeof el.closest !== "function") return false;
    try {
      if (el.matches(":disabled")) return true;
    } catch (e) {
    }
    let fs;
    try {
      fs = el.closest("fieldset[disabled]");
    } catch (e) {
      return false;
    }
    while (fs) {
      let legend = null;
      for (let c = fs.firstElementChild; c; c = c.nextElementSibling) if (c.tagName === "LEGEND") {
        legend = c;
        break;
      }
      if (!(legend && legend.contains(el))) return true;
      fs = fs.parentElement ? fs.parentElement.closest("fieldset[disabled]") : null;
    }
    return false;
  }
  var useLayout = typeof window !== "undefined" ? React4.useLayoutEffect : React4.useEffect;
  function useInheritedDisabled(ref) {
    const [off, setOff] = React4.useState(false);
    const check = () => {
      const v = isDisabledEl(ref.current);
      setOff((o) => o === v ? o : v);
    };
    useLayout(check);
    React4.useEffect(() => {
      const el = ref.current;
      if (!el || typeof MutationObserver === "undefined") return;
      const mo = new MutationObserver(check);
      for (let f = el.closest("fieldset"); f; f = f.parentElement && f.parentElement.closest("fieldset")) mo.observe(f, { attributes: true, attributeFilter: ["disabled"] });
      return () => {
        mo.disconnect();
      };
    }, []);
    return off;
  }
  function chain(own, theirs) {
    return (e) => {
      own(e);
      if (theirs) theirs(e);
    };
  }

  // src/components/Spinner.ts
  var React5 = __toESM(require_react(), 1);

  // src/components/surfaceAlloy.ts
  function useSurfaceAlloy(own, ...surfaces) {
    const fallback = useGallium().alloy;
    const alloy = own || fallback;
    for (const surface of surfaces) surface.alloy = alloy;
    return alloy;
  }

  // src/components/Spinner.ts
  var R4 = React5;
  var Spinner = R4.forwardRef(function Spinner2(p, ref) {
    const g = useGallium();
    const size3 = p.size || 40;
    const host = R4.useRef(null), cvs = R4.useRef(null);
    const M = useModel(() => ({
      bleed: 10,
      seed: nextSeed() * 9.1 % 53,
      step: () => !RM,
      scene: (w, hh, B, now) => {
        const t = RM ? 0.8 : now / 1e3, s = w / 40, c = B + w / 2, d = B + hh / 2, prims = [];
        for (let i = 0; i < 3; i++) {
          const a = t * 2.3 + i * 2.094 + 0.7 * Math.sin(t * 1.3 + i * 1.7);
          const orb = s * (8.5 + 4 * Math.sin(t * 1.9 + i * 2.3)), r = s * (6.6 + 1.4 * Math.sin(t * 2.7 + i));
          const x = c + Math.cos(a) * orb, y = d + Math.sin(a) * orb;
          prims.push([1, x, y, x, y, r, 1, r, 0, 0, 0, 0]);
        }
        return { prims, k: 5.5 * s, seed: 0, center: [c, d], shadow: 0.6, small: true };
      }
    }));
    const alloy = useSurfaceAlloy(p.alloy, M);
    const live = useMetal(host, cvs, M, [alloy]);
    const fork = useForkRef(host, ref);
    return h("span", Object.assign(omit(p, ["size", "label", "alloy", "className", "style"]), {
      ref: fork,
      role: "status",
      "aria-label": p.label || g.strings.loading,
      className: cx("ga-spinner", !live && "ga-flat", p.className),
      style: Object.assign({ width: size3, height: size3 }, p.style)
    }), metalCanvas(cvs));
  });

  // src/components/Button.ts
  var R5 = React6;
  var OWN = ["variant", "size", "alloy", "shape", "className", "children", "loading", "loadingText", "iconStart", "iconEnd", "disabled", "type", "href", "onClick"];
  var HANDLED = ["onPointerDown", "onPointerUp", "onPointerLeave", "onPointerEnter", "onPointerCancel", "onKeyDown", "onKeyUp", "onBlur"];
  function useShell(p, liquidPulse, inherited) {
    const g = useGallium();
    const link = p.href != null;
    const busy = !!p.loading;
    const off = !!p.disabled;
    const dim = off || inherited && !link;
    const inert = dim || busy;
    function onClick(e) {
      if (inert) {
        e.preventDefault();
        return;
      }
      p.onClick && p.onClick(e);
    }
    const attrs = {
      "aria-busy": busy || void 0,
      "data-loading": busy ? "" : void 0,
      "data-disabled": dim ? "" : void 0,
      onClick
    };
    if (link) {
      attrs.href = off ? void 0 : p.href;
      attrs.role = off ? "link" : void 0;
      attrs["aria-disabled"] = inert || void 0;
    } else {
      attrs.type = p.type || "button";
      attrs.disabled = off;
      attrs["aria-disabled"] = busy && !off ? true : void 0;
    }
    const spin = busy && !liquidPulse ? h("span", { className: "ga-btn__icon ga-btn__spinner", "aria-hidden": true }, h(Spinner, { size: 18, alloy: p.alloy })) : null;
    const icon = (n, end) => n == null || n === false ? null : h("span", { className: cx("ga-btn__icon", end && "ga-btn__icon--end"), "aria-hidden": true }, n);
    const label = h(
      "span",
      { className: "ga-btn__label" },
      spin || icon(p.iconStart),
      p.children,
      icon(p.iconEnd, true),
      busy ? h("span", { className: "ga-vh" }, ", " + (p.loadingText || g.strings.loading)) : null
    );
    const tag = link ? "a" : "button";
    const size3 = p.size || g.size || "md";
    return { g, link, busy, off, dim, inert, attrs, label, tag, size: size3 };
  }
  function QuietButton({ p, fref }) {
    const host = R5.useRef(null), fork = useForkRef(host, fref);
    const s = useShell(p, false, useInheritedDisabled(host));
    return h(s.tag, Object.assign(omit(p, OWN), s.attrs, {
      ref: fork,
      className: cx("ga-btn", "ga-btn--quiet", "ga-btn--" + s.size, p.shape === "circle" && "ga-btn--circle", p.className)
    }), s.label);
  }
  function MetalButton({ p, fref }) {
    const host = R5.useRef(null), cvs = R5.useRef(null), pr = useLatest(p);
    const M = useModel(() => {
      const M2 = {
        bleed: 22,
        spread: new Spring(0, PRESS[0], PRESS[1]),
        swell: new Spring(1, 220, 0.5),
        rip: [],
        seed: nextSeed() * 13.7 % 97,
        busy: false,
        nextPulse: 0,
        step: (dt, now) => {
          const a = M2.spread.step(dt), b = M2.swell.step(dt);
          let d = false;
          if (M2.busy && !RM) {
            d = true;
            if (now >= M2.nextPulse) {
              const el = host.current;
              if (el) addRipple(M2.rip, M2.bleed + el.offsetWidth / 2, M2.bleed + el.offsetHeight / 2, 1.4);
              M2.nextPulse = now + 900;
            }
          }
          const c = ripplesAlive(M2.rip, now);
          return a || b || c || d;
        },
        scene: (w, hh, B, now) => {
          const q = pr.current, s2 = M2.spread.x, x = B + w / 2, y = B + hh / 2, r = q.shape === "rect" ? 14 : hh / 2;
          const breathe = M2.busy && !RM ? 1 + 0.07 * Math.sin(now / 1e3 * 5.2) : 1;
          const dim = q.disabled || M2.off ? 0.45 : M2.busy ? 0.8 : 1;
          return {
            prims: [[0, x, y, w / 2 + s2, hh / 2 + s2 * 0.5, r + s2 * 0.5, 0.95 * M2.swell.x * breathe, 12, 0, 0.18, 0, 0]],
            k: 8,
            ripples: M2.rip,
            wobble: 0.9,
            seed: M2.seed,
            sag: 22e-5,
            center: [x, y],
            alpha: dim
          };
        }
      };
      return M2;
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    const busy = !!p.loading;
    if (M.busy !== busy) {
      M.busy = busy;
      M.nextPulse = 0;
      if (busy) {
        M.spread.t = 0;
        M.swell.t = 1;
      }
      M.wake && M.wake();
    }
    const inherited = useInheritedDisabled(host);
    M.off = inherited && p.href == null;
    const live = useMetal(host, cvs, M, [p.disabled, M.off, alloy, p.shape, busy]);
    const rm = useReducedMotion();
    const s = useShell(p, live && !rm, inherited);
    const fork = useForkRef(host, fref);
    const quietPress = s.inert;
    function local(e) {
      const l = localPoint(host.current, e);
      return [l[0] + M.bleed, l[1] + M.bleed];
    }
    function press(x, y) {
      addRipple(M.rip, x, y, 2.4);
      M.spread.t = 2.6;
      M.wake && M.wake();
    }
    function release() {
      M.spread.t = 0;
      M.wake && M.wake();
    }
    const activates = (k) => k === "Enter" || !s.link && k === " ";
    return h(s.tag, Object.assign(omit(p, OWN.concat(HANDLED)), s.attrs, {
      ref: fork,
      className: cx("ga-btn", "ga-btn--liquid", "ga-btn--" + s.size, p.shape === "rect" && "ga-btn--rect", p.shape === "circle" && "ga-btn--circle", !live && "ga-flat", p.className),
      onPointerDown: chain((e) => {
        if (!quietPress) {
          const l = local(e);
          press(l[0], l[1]);
        }
      }, p.onPointerDown),
      onPointerUp: chain(() => {
        release();
      }, p.onPointerUp),
      onPointerCancel: chain(() => {
        release();
        M.swell.t = 1;
      }, p.onPointerCancel),
      onPointerLeave: chain(() => {
        release();
        M.swell.t = 1;
        M.wake && M.wake();
      }, p.onPointerLeave),
      onBlur: chain(() => {
        release();
      }, p.onBlur),
      onPointerEnter: chain((e) => {
        if (!quietPress && hoverPointer(e)) {
          M.swell.t = 1.14;
          M.wake && M.wake();
        }
      }, p.onPointerEnter),
      onKeyDown: chain((e) => {
        if (!quietPress && !e.repeat && activates(e.key)) {
          const el = host.current;
          press(M.bleed + el.offsetWidth / 2, M.bleed + el.offsetHeight / 2);
        }
      }, p.onKeyDown),
      onKeyUp: chain(() => {
        release();
      }, p.onKeyUp)
    }), metalCanvas(cvs), s.label);
  }
  var Button = R5.forwardRef(function Button2(p, ref) {
    return p.variant === "quiet" ? h(QuietButton, { p, fref: ref }) : h(MetalButton, { p, fref: ref });
  });

  // src/components/Toggle.ts
  var React7 = __toESM(require_react(), 1);
  var R6 = React7;
  var Toggle = R6.forwardRef(function Toggle2(p, ref) {
    const ctrl = p.checked !== void 0;
    const st = R6.useState(!!p.defaultChecked);
    const on = ctrl ? !!p.checked : st[0];
    const host = R6.useRef(null), cvs = R6.useRef(null), pr = useLatest(p);
    const M = useModel(() => {
      const x0 = 16, x1 = 40;
      const M2 = {
        bleed: 18,
        liveFloor: true,
        x0,
        x1,
        on,
        pressed: false,
        rip: [],
        seed: nextSeed() * 7.1 % 91,
        L: new Spring(on ? x1 : x0, LEAD[0], LEAD[1]),
        Rr: new Spring(on ? x1 : x0, TRAIL[0], TRAIL[1]),
        floorEl: () => host.current,
        aim: (dirChanged) => {
          const e = M2.pressed ? 7 : 0;
          if (dirChanged) {
            if (M2.on) {
              M2.Rr.set(LEAD[0], LEAD[1]);
              M2.L.set(TRAIL[0], TRAIL[1]);
            } else {
              M2.L.set(LEAD[0], LEAD[1]);
              M2.Rr.set(TRAIL[0], TRAIL[1]);
            }
          }
          if (M2.on) {
            M2.L.t = M2.x1 - e;
            M2.Rr.t = M2.x1;
          } else {
            M2.L.t = M2.x0;
            M2.Rr.t = M2.x0 + e;
          }
          M2.wake && M2.wake();
        },
        step: (dt, now) => {
          const a = M2.L.step(dt), b = M2.Rr.step(dt), c = ripplesAlive(M2.rip, now);
          return a || b || c;
        },
        scene: (w, hh, B) => {
          const l = Math.min(M2.L.x, M2.Rr.x), r = Math.max(M2.L.x, M2.Rr.x), len3 = r - l, y = B + hh / 2;
          const thin = 1 / (1 + len3 / 24 * 0.55);
          return {
            prims: [[1, B + l, y, B + r, y, 12, 1 * thin, 12, 0, 0, 0, 0]],
            k: 6,
            ripples: M2.rip,
            wobble: 0.25,
            seed: M2.seed,
            center: [B + (l + r) / 2, y],
            shadow: 0.9,
            indicator: true,
            alpha: pr.current.disabled || M2.off ? 0.45 : 1
          };
        }
      };
      return M2;
    });
    if (M.on !== on) {
      M.on = on;
      M.aim(true);
    }
    const btn = R6.useRef(null), fork = useForkRef(btn, ref);
    const inherited = useInheritedDisabled(btn), off = !!p.disabled || inherited;
    M.off = off;
    const live = useMetal(host, cvs, M, [off]);
    function flip3() {
      if (off || p.readOnly) return;
      const v = !on;
      if (!ctrl) st[1](v);
      p.onChange && p.onChange(v);
    }
    function setPressed(v) {
      if (off || p.readOnly) return;
      M.pressed = v;
      M.aim(false);
    }
    const carrier = R6.useRef(null), bump = R6.useState(0)[1];
    useFormReset(carrier, () => {
      if (!ctrl) st[1](!!p.defaultChecked);
      bump((n) => n + 1);
    }, [p.form, p.name, p.required]);
    const rest = omit(p, [
      "checked",
      "defaultChecked",
      "onChange",
      "children",
      "className",
      "name",
      "value",
      "form",
      "required",
      "invalid",
      "readOnly",
      "onClick",
      "onPointerDown",
      "onPointerUp",
      "onPointerLeave",
      "onPointerCancel",
      "onBlur"
    ]);
    const button = h(
      "button",
      Object.assign(rest, {
        ref: fork,
        type: "button",
        role: "switch",
        "aria-checked": on,
        disabled: p.disabled,
        "aria-label": p.children ? void 0 : p["aria-label"],
        "aria-required": p.required || void 0,
        "aria-invalid": p.invalid || p["aria-invalid"] || void 0,
        "aria-readonly": p.readOnly || void 0,
        "data-state": on ? "checked" : "unchecked",
        "data-disabled": off ? "" : void 0,
        className: cx("ga-toggle", on && "is-on", p.invalid && "is-invalid", p.className),
        onClick: chain(flip3, p.onClick),
        onPointerDown: chain(() => {
          if (off) return;
          setPressed(true);
          addRipple(M.rip, M.bleed + (on ? M.x1 : M.x0), M.bleed + 16, 1.2);
        }, p.onPointerDown),
        onPointerUp: chain(() => {
          setPressed(false);
        }, p.onPointerUp),
        onPointerLeave: chain(() => {
          setPressed(false);
        }, p.onPointerLeave),
        onPointerCancel: chain(() => {
          setPressed(false);
        }, p.onPointerCancel),
        onBlur: chain(() => {
          setPressed(false);
        }, p.onBlur)
      }),
      h("span", { ref: host, className: cx("ga-toggle__track", !live && "ga-flat") }, metalCanvas(cvs)),
      p.children ? h("span", { className: "ga-toggle__label" }, p.children) : null
    );
    if (!p.name && !p.required) return button;
    return h(
      R6.Fragment,
      null,
      button,
      h("input", {
        ref: carrier,
        type: "checkbox",
        className: "ga-vh",
        tabIndex: -1,
        "aria-hidden": true,
        name: p.name,
        value: p.value == null ? "on" : p.value,
        form: p.form,
        disabled: p.disabled,
        required: p.required,
        checked: on,
        onChange: () => {
        },
        onFocus: () => {
          const b = btn.current;
          b && b.focus();
        }
      })
    );
  });

  // src/components/Segmented.ts
  var React8 = __toESM(require_react(), 1);
  var R7 = React8;
  var Segmented = R7.forwardRef(function Segmented2(p, ref) {
    const opts = normOpts(p.options).map((o) => p.disabled ? Object.assign({}, o, { disabled: true }) : o);
    const firstOn = opts.find((o) => !o.disabled);
    const ctrl = p.value !== void 0;
    const st = R7.useState(p.defaultValue !== void 0 ? p.defaultValue : (firstOn || opts[0] || { value: void 0 }).value);
    const val = ctrl ? p.value : st[0];
    const found = opts.findIndex((o) => o.value === val);
    const idx = found >= 0 ? found : Math.max(0, opts.indexOf(firstOn));
    const stop = opts[idx] && !opts[idx].disabled ? idx : opts.indexOf(firstOn);
    const host = R7.useRef(null), cvs = R7.useRef(null), btns = R7.useRef([]);
    const M = useModel(() => {
      const M2 = {
        bleed: 18,
        rip: [],
        seed: nextSeed() * 5.3 % 89,
        idx: -1,
        cy: 22,
        r: 18,
        rest: 1,
        L: new Spring(0, LEAD[0], LEAD[1]),
        Rr: new Spring(0, TRAIL[0], TRAIL[1]),
        measure: (snap) => {
          const b = btns.current[M2.idx];
          if (!b) return;
          M2.r = b.offsetHeight / 2;
          M2.cy = b.offsetTop + M2.r;
          const l = b.offsetLeft + M2.r, r = b.offsetLeft + b.offsetWidth - M2.r;
          M2.rest = Math.max(1, r - l);
          if (snap) {
            M2.L.snap(l);
            M2.Rr.snap(r);
          } else {
            if (l > M2.L.x) {
              M2.Rr.set(LEAD[0], LEAD[1]);
              M2.L.set(TRAIL[0], TRAIL[1]);
            } else {
              M2.L.set(LEAD[0], LEAD[1]);
              M2.Rr.set(TRAIL[0], TRAIL[1]);
            }
            M2.L.t = l;
            M2.Rr.t = r;
          }
          M2.wake && M2.wake();
        },
        onResize: () => {
          M2.measure(true);
        },
        step: (dt, now) => {
          const a = M2.L.step(dt), b = M2.Rr.step(dt), c = ripplesAlive(M2.rip, now);
          return a || b || c;
        },
        scene: (w, hh, B) => {
          const l = M2.L.x, r = Math.max(M2.Rr.x, l), len3 = r - l + 2 * M2.r, rest2 = M2.rest + 2 * M2.r;
          const thin = Math.sqrt(Math.min(1, rest2 / Math.max(len3, 1)));
          return {
            prims: [[1, B + l, B + M2.cy, B + r, B + M2.cy, M2.r, 0.9 * Math.max(0.55, thin), 12, 0, 0.1, 0, 0]],
            k: 6,
            ripples: M2.rip,
            wobble: 0.5,
            seed: M2.seed,
            sag: 2e-4,
            center: [B + (l + r) / 2, B + M2.cy],
            shadow: 0.8
          };
        }
      };
      return M2;
    });
    useIsoLayoutEffect(() => {
      const first = M.idx < 0;
      if (M.idx !== idx || first) {
        M.idx = idx;
        M.measure(first);
      }
    });
    const live = useMetal(host, cvs, M);
    function choose(i, focus) {
      const o = opts[i];
      if (!o || o.disabled) return;
      if (!ctrl) st[1](o.value);
      p.onChange && p.onChange(o.value);
      if (focus && btns.current[i]) btns.current[i].focus();
    }
    function next(from, d) {
      const n = opts.length;
      for (let k = 1; k <= n; k++) {
        const i = ((from + d * k) % n + n) % n;
        if (!opts[i].disabled) return i;
      }
      return -1;
    }
    function onKey(e) {
      const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      let to = -1;
      if (e.key === "Home") to = next(-1, 1);
      else if (e.key === "End") to = next(opts.length, -1);
      else if (d) to = next(stop >= 0 ? stop : idx, d);
      else return;
      e.preventDefault();
      if (to >= 0) choose(to, true);
    }
    const fork = useForkRef(host, ref);
    const dflt = useLatest(p.defaultValue !== void 0 ? p.defaultValue : (firstOn || opts[0] || { value: void 0 }).value), bump = R7.useState(0)[1];
    useFormReset(host, () => {
      if (!ctrl) st[1](dflt.current);
      bump((n) => n + 1);
    }, [p.form, p.name], p.form);
    const rest = omit(p, ["options", "value", "defaultValue", "onChange", "size", "className", "name", "form", "required", "invalid", "disabled", "onKeyDown"]);
    return h("div", Object.assign(rest, {
      ref: fork,
      role: "radiogroup",
      onKeyDown: chain(onKey, p.onKeyDown),
      "aria-disabled": p.disabled || void 0,
      "aria-required": p.required || void 0,
      "aria-invalid": p.invalid || p["aria-invalid"] || void 0,
      "data-disabled": p.disabled ? "" : void 0,
      className: cx("ga-seg", !live && "ga-flat", p.size === "sm" && "ga-seg--sm", p.invalid && "is-invalid", p.className)
    }), metalCanvas(cvs), p.name || p.required ? h("input", {
      className: "ga-vh",
      tabIndex: -1,
      "aria-hidden": true,
      name: p.name,
      form: p.form,
      required: p.required,
      disabled: p.disabled,
      value: found >= 0 && val != null ? String(val) : "",
      onChange: () => {
      },
      onFocus: () => {
        const b = btns.current[stop >= 0 ? stop : 0];
        b && b.focus();
      }
    }) : null, opts.map((o, i) => {
      const sel = i === idx && found >= 0;
      return h("button", {
        key: String(o.value),
        type: "button",
        role: "radio",
        "aria-checked": sel,
        tabIndex: i === stop ? 0 : -1,
        disabled: o.disabled,
        "data-state": sel ? "on" : "off",
        ref: (el) => {
          btns.current[i] = el;
        },
        className: cx("ga-seg__opt", sel && "is-selected"),
        onPointerDown: (e) => {
          const l = localPoint(host.current, e);
          addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, sel ? 1.6 : 0.9);
          M.wake && M.wake();
        },
        onClick: () => {
          choose(i, false);
        }
      }, o.label);
    }));
  });

  // src/components/Slider.ts
  var React9 = __toESM(require_react(), 1);
  var R8 = React9;
  var OWN2 = [
    "value",
    "defaultValue",
    "onChange",
    "onChangeEnd",
    "min",
    "max",
    "step",
    "label",
    "format",
    "disabled",
    "marks",
    "snapToMarks",
    "thumbLabels",
    "name",
    "form",
    "required",
    "invalid",
    "className",
    "id",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
    "aria-invalid"
  ];
  function same(a, b) {
    return Array.isArray(a) && Array.isArray(b) ? a[0] === b[0] && a[1] === b[1] : a === b;
  }
  function bead() {
    return { lead: new Spring(0, 560, 0.55), trail: new Spring(0, 170, 0.44) };
  }
  function SliderImpl(p, ref) {
    const g = useGallium();
    const min2 = p.min == null ? 0 : p.min, max2 = p.max == null ? 100 : p.max, step2 = p.step == null ? 1 : p.step;
    const range2 = Array.isArray(p.value !== void 0 ? p.value : p.defaultValue);
    const ctrl = p.value !== void 0;
    const st = R8.useState(() => p.defaultValue != null ? p.defaultValue : min2);
    const cur = ctrl ? p.value : st[0];
    const vals = range2 ? Array.isArray(cur) ? [cur[0], cur[1]] : [cur, cur] : [Array.isArray(cur) ? cur[0] : cur];
    const fracOf = (v) => max2 > min2 ? Math.max(0, Math.min(1, (v - min2) / (max2 - min2))) : 0;
    const fracs = vals.map(fracOf);
    const auto = R8.useId();
    const id = p.id || auto, ids = range2 ? [id, id + "-2"] : [id], labelId = id + "-label";
    const marks = (p.marks || []).map((m) => typeof m === "number" ? { value: m } : m).filter((m) => m.value >= min2 && m.value <= max2);
    const host = R8.useRef(null), cvs = R8.useRef(null), pr = useLatest(p);
    const inputs = R8.useRef([]);
    const dflt = useLatest(p.defaultValue != null ? p.defaultValue : min2), bump = R8.useState(0)[1];
    const first = R8.useMemo(() => ({ get current() {
      return inputs.current[0];
    } }), []);
    useFormReset(first, () => {
      if (!ctrl) st[1](dflt.current);
      bump((n) => n + 1);
    }, [p.form, p.name]);
    const M = useModel(() => {
      const M2 = {
        bleed: 18,
        rip: [],
        seed: nextSeed() * 3.9 % 83,
        r: 11,
        fracs,
        n: fracs.length,
        first: true,
        beads: [bead(), bead()],
        target: (w, f) => M2.r + (w - 2 * M2.r) * f,
        aim: () => {
          const el = host.current;
          if (!el) return;
          for (let i = 0; i < M2.n; i++) {
            const x = M2.target(el.offsetWidth, M2.fracs[i]), b = M2.beads[i];
            if (M2.first) {
              b.lead.snap(x);
              b.trail.snap(x);
            } else {
              b.lead.t = x;
              b.trail.t = x;
            }
          }
          M2.first = false;
          M2.wake && M2.wake();
        },
        onResize: () => {
          M2.first = true;
          M2.aim();
        },
        step: (dt, now) => {
          let moving = ripplesAlive(M2.rip, now);
          for (let i = 0; i < M2.n; i++) {
            const b = M2.beads[i], a = b.lead.step(dt), c = b.trail.step(dt);
            moving = moving || a || c;
          }
          return moving;
        },
        scene: (w, hh, B) => {
          const y = B + hh / 2, prims = [], ends = [];
          for (let i = 0; i < M2.n; i++) {
            const b = M2.beads[i], a = Math.min(b.lead.x, b.trail.x), c = Math.max(b.lead.x, b.trail.x);
            const thin = 1 / (1 + (c - a) / 22 * 0.5);
            prims.push([1, B + a, y, B + c, y, M2.r, 1 * thin, M2.r, 0, 0, 0, 0]);
            ends.push([a, c]);
          }
          if (M2.n === 1) {
            const a = ends[0][0];
            if (a > M2.r + 1) prims.push([1, B + M2.r * 0.6, y, B + a, y, 3.2, 0.95, 3.2, 0, 0, 0, 0]);
          } else {
            const a = Math.min(ends[0][1], ends[1][0]), c = Math.max(ends[0][1], ends[1][0]);
            if (c - a > 1) prims.push([1, B + a, y, B + c, y, 3.2, 0.95, 3.2, 0, 0, 0, 0]);
          }
          const lo = ends[0][0], hi = ends[M2.n - 1][1];
          return { prims, k: 7, ripples: M2.rip, wobble: 0.15, seed: M2.seed, center: [B + (lo + hi) / 2, y], shadow: 0.9, indicator: true, alpha: pr.current.disabled || M2.off ? 0.45 : 1 };
        }
      };
      return M2;
    });
    const fkey = fracs.join(",");
    useIsoLayoutEffect(() => {
      if (M.n !== fracs.length) {
        M.n = fracs.length;
        M.first = true;
      }
      if (M.first || M.fracs.join(",") !== fkey) {
        M.fracs = fracs;
        M.aim();
      }
    }, [fkey]);
    const inherited = useInheritedDisabled(first), off = !!p.disabled || inherited;
    M.off = off;
    const live = useMetal(host, cvs, M, [off]);
    const latest = R8.useRef(cur), committed = R8.useRef(cur), kbd = R8.useRef(false), timer = R8.useRef(0);
    latest.current = cur;
    const emitted = R8.useRef(cur);
    if (!same(cur, emitted.current)) {
      if (same(emitted.current, committed.current)) committed.current = cur;
      emitted.current = cur;
    }
    function commit() {
      const v = latest.current, q = pr.current;
      if (same(v, committed.current)) return;
      committed.current = v;
      q.onChangeEnd && q.onChangeEnd(v);
    }
    R8.useEffect(() => {
      const els = inputs.current.slice(0, range2 ? 2 : 1);
      const on = () => {
        clearTimeout(timer.current);
        timer.current = setTimeout(commit, 0);
      };
      els.forEach((el) => el && el.addEventListener("change", on));
      return () => {
        els.forEach((el) => el && el.removeEventListener("change", on));
      };
    }, [range2]);
    R8.useEffect(() => () => {
      clearTimeout(timer.current);
    }, []);
    function snap(nv, from) {
      if (!p.snapToMarks || !marks.length) return nv;
      let pool = marks.map((m) => m.value);
      if (kbd.current && nv !== from) pool = pool.filter((v) => nv > from ? v > from : v < from);
      if (!pool.length) return from;
      return pool.reduce((best, v) => Math.abs(v - nv) < Math.abs(best - nv) ? v : best, pool[0]);
    }
    function onChange(i, e) {
      const nv = snap(parseFloat(e.target.value), vals[i]);
      let next;
      if (!range2) next = nv;
      else next = i === 0 ? [Math.min(nv, vals[1]), vals[1]] : [vals[0], Math.max(nv, vals[0])];
      if (same(next, cur)) return;
      latest.current = next;
      emitted.current = next;
      if (!ctrl) st[1](next);
      p.onChange && p.onChange(next);
    }
    function ripple(e) {
      const el = host.current, l = localPoint(el, e);
      addRipple(M.rip, M.bleed + Math.max(M.r, Math.min(el.offsetWidth - M.r, l[0])), M.bleed + el.offsetHeight / 2, 1.3);
      M.wake && M.wake();
    }
    const valueText = (v) => {
      if (p.format) return p.format(v);
      const m = marks.find((k) => k.value === v && typeof k.label === "string");
      return m ? m.label : void 0;
    };
    const fmt2 = (v) => p.format ? p.format(v) : String(v);
    const shown = range2 ? fmt2(vals[0]) + " \u2013 " + fmt2(vals[1]) : fmt2(vals[0]);
    const thumbs = p.thumbLabels || [g.strings.minimum, g.strings.maximum];
    const ai = p["aria-invalid"], bad = !!p.invalid || ai === true || ai === "true";
    const setFirst = R8.useCallback((el) => {
      inputs.current[0] = el;
    }, []);
    const fork = useForkRef(setFirst, ref);
    const loOnTop = range2 && fracs[0] > 0.5;
    const input = (i) => h("input", {
      key: i,
      ref: i === 0 ? fork : (el) => {
        inputs.current[1] = el;
      },
      id: ids[i],
      type: "range",
      min: min2,
      max: max2,
      step: step2,
      value: vals[i],
      disabled: p.disabled,
      name: p.name,
      form: p.form,
      required: p.required,
      "aria-invalid": bad || void 0,
      "aria-label": range2 ? thumbs[i] : p.label ? void 0 : p["aria-label"],
      "aria-labelledby": range2 ? void 0 : p["aria-labelledby"],
      "aria-describedby": p["aria-describedby"],
      "aria-valuetext": valueText(vals[i]),
      className: "ga-slider__input",
      style: range2 ? { zIndex: i === 0 === loOnTop ? 3 : 2 } : void 0,
      onChange: (e) => onChange(i, e),
      onPointerDown: (e) => {
        kbd.current = false;
        if (!M.off) ripple(e);
      },
      onPointerUp: commit,
      onKeyDown: () => {
        kbd.current = true;
      },
      onKeyUp: commit
    });
    const ring = (i) => h("span", { key: "r" + i, className: "ga-slider__ring", "aria-hidden": true, style: range2 ? { "--ga-p": fracs[i] } : void 0 });
    const rest = omit(p, OWN2);
    const groupLabel = range2 ? p.label ? { "aria-labelledby": cx(labelId, p["aria-labelledby"]) } : { "aria-label": p["aria-label"], "aria-labelledby": p["aria-labelledby"] } : {};
    return h(
      "div",
      Object.assign(rest, range2 ? { role: "group" } : {}, groupLabel, {
        className: cx("ga-slider", range2 && "ga-slider--range", marks.some((m) => m.label != null) && "ga-slider--scaled", bad && "is-invalid", p.className),
        "data-disabled": off ? "" : void 0
      }),
      p.label ? h(
        "div",
        { className: "ga-slider__head" },
        range2 ? h("span", { id: labelId, className: "ga-slider__label" }, p.label) : h("label", { htmlFor: id, className: "ga-slider__label" }, p.label),
        h("output", { htmlFor: ids.join(" "), className: "ga-slider__value" }, shown)
      ) : null,
      h(
        "div",
        { ref: host, className: cx("ga-slider__rail", !live && "ga-flat"), style: { "--ga-p": fracs[fracs.length - 1] } },
        h("div", { className: "ga-slider__groove" }),
        marks.length ? h(
          "div",
          { className: "ga-slider__marks", "aria-hidden": true },
          marks.map((m) => h("span", { key: m.value, className: "ga-slider__tick", style: { "--ga-m": fracOf(m.value) } }))
        ) : null,
        metalCanvas(cvs),
        range2 ? [input(0), ring(0), input(1), ring(1)] : [input(0), ring(0)]
      ),
      marks.some((m) => m.label != null) ? h(
        "div",
        { className: "ga-slider__scale", "aria-hidden": true },
        marks.map((m) => m.label == null ? null : h("span", { key: m.value, className: "ga-slider__mark-label", style: { "--ga-m": fracOf(m.value) } }, m.label))
      ) : null
    );
  }
  var Slider = R8.forwardRef(SliderImpl);

  // src/components/Pool.ts
  var React10 = __toESM(require_react(), 1);
  var R9 = React10;
  var PULL = 9;
  var Pool = R9.forwardRef(function Pool2(p, ref) {
    const host = R9.useRef(null), cvs = R9.useRef(null), pr = useLatest(p);
    const M = useModel(() => {
      const auto = nextSeed() * 101 + 7;
      const M2 = {
        bleed: 34,
        rip: [],
        seed: 0,
        drops: null,
        w: 0,
        h: 0,
        specs: () => {
          const seed = pr.current.seed != null ? pr.current.seed : auto;
          const rand = rnd(seed * 9301 + 49297), n = Math.max(0, Math.min(6, pr.current.droplets == null ? 3 : pr.current.droplets));
          const out = [];
          for (let i = 0; i < n; i++) {
            const side = Math.floor(rand() * 4), t = 0.15 + rand() * 0.7, r = 4 + rand() * 9, gap = rand() < 0.45 ? -r * 0.35 : 3 + rand() * 9;
            out.push({ side, t, r, gap });
          }
          return { seed, drops: out };
        },
        fit: () => {
          let reach = 0;
          M2.specs().drops.forEach((d) => {
            reach = Math.max(reach, d.gap + 2 * d.r + PULL);
          });
          M2.bleed = Math.max(34, Math.ceil(reach + 28));
        },
        layout: (w, hh) => {
          const sp = M2.specs();
          M2.seed = sp.seed % 97;
          M2.drops = [];
          for (const { side, t, r, gap } of sp.drops) {
            let x, y;
            if (side === 0) {
              x = t * w;
              y = -gap - r;
            } else if (side === 1) {
              x = w + gap + r;
              y = t * hh;
            } else if (side === 2) {
              x = t * w;
              y = hh + gap + r;
            } else {
              x = -gap - r;
              y = t * hh;
            }
            M2.drops.push({ x, y, r, dx: new Spring(0, 90, 0.35), dy: new Spring(0, 90, 0.35) });
          }
          M2.w = w;
          M2.h = hh;
        },
        onResize: () => {
          M2.drops = null;
        },
        step: (dt, now) => {
          let act = ripplesAlive(M2.rip, now);
          if (M2.drops && host.current && !RM) {
            const rc = M2.rect && now - M2.rectAt < 250 ? M2.rect : (M2.rect = host.current.getBoundingClientRect(), M2.rectAt = now, M2.rect);
            for (let i = 0; i < M2.drops.length; i++) {
              const d = M2.drops[i], px = E.pointer.x - rc.left - d.x, py = E.pointer.y - rc.top - d.y, dist = Math.hypot(px, py);
              const pull = dist < 90 ? (1 - dist / 90) * PULL : 0;
              d.dx.t = dist > 0 ? px / dist * pull : 0;
              d.dy.t = dist > 0 ? py / dist * pull : 0;
              act = d.dx.step(dt) || act;
              act = d.dy.step(dt) || act;
            }
          }
          return act;
        },
        scene: (w, hh, B) => {
          if (!M2.drops || M2.w !== w || M2.h !== hh) M2.layout(w, hh);
          const q = pr.current;
          const prims = [[0, B + w / 2, B + hh / 2, w / 2, hh / 2, 28, 0.85, 16, 0, 0.16, 0, 0]];
          M2.drops.forEach((d) => {
            const x = B + d.x + d.dx.x, y = B + d.y + d.dy.x;
            prims.push([1, x, y, x, y, d.r, 1, d.r, 0, 0, 0, 0]);
          });
          return { prims, k: 10, ripples: M2.rip, wobble: 1.5, seed: M2.seed, sag: 6e-5, center: [B + w / 2, B + hh / 2] };
        }
      };
      M2.fit();
      return M2;
    });
    R9.useEffect(() => {
      M.drops = null;
      M.fit();
    }, [p.seed, p.droplets]);
    const alloy = useSurfaceAlloy(p.alloy, M);
    const live = useMetal(host, cvs, M, [alloy, p.seed, p.droplets]);
    const fork = useForkRef(host, ref);
    const rest = omit(p, ["children", "className", "droplets", "alloy", "seed", "as", "onPointerDown"]);
    return h(p.as || "div", Object.assign(rest, {
      ref: fork,
      className: cx("ga-pool", !live && "ga-flat", p.className),
      onPointerDown: (e) => {
        const l = localPoint(host.current, e);
        addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, 1.6);
        M.wake && M.wake();
        p.onPointerDown && p.onPointerDown(e);
      }
    }), metalCanvas(cvs), h("div", { className: "ga-pool__content" }, p.children));
  });

  // src/components/Glyph.ts
  var React11 = __toESM(require_react(), 1);

  // src/components/glyphShapes.ts
  function dirOf(a) {
    return [-Math.sin(a), Math.cos(a)];
  }
  function one(pr, k) {
    return { prims: [pr], k: k || 4 };
  }
  function vesica(L, W) {
    const r = (W + L * L / W) / 2;
    return [r, r - W];
  }
  var SHAPES = {
    sparkle: (s, q) => one([2, 0, 0, s * 0.47, 4, 2.25, 0.85, -s * 0.5, q.rotate || 0, 0, 0, s * 0.02]),
    star: (s, q) => {
      const n = q.points || 6;
      return one([2, 0, 0, s * 0.47, n, n > 5 ? 2.7 : 2.4, 0.85, -s * 0.5, q.rotate || 0, 0, 0, s * 0.02]);
    },
    burst: (s, q) => one([2, 0, 0, s * 0.48, 8, 3.1, 0.85, -s * 0.5, (q.rotate || 0) + Math.PI / 8, 0, 0, s * 0.012]),
    heart: (s, q) => one([3, 0, 0, s * 0.62, 0, 0, 0.85, -s * 0.42, q.rotate || 0, 0, 0, s * 0.01]),
    blob: (s, q) => one([5, 0, 0, s * 0.34, 0, 0, 1.1, -s * 0.6, q.rotate || 0, 0.3, 0, 0]),
    ring: (s, q) => one([4, 0, 0, s * 0.3, s * 0.12, 0, 0.85, -s * 0.3, q.rotate || 0, 0.2, 0, 0]),
    drop: (s, q) => one([6, 0, 0, s * 0.25, s * 0.07, s * 0.46, 0.85, -s * 0.4, q.rotate || 0, 0, 0, 0]),
    twinkle: (s, q) => {
      const r = q.rotate || 0, prims = [];
      for (let i = 0; i < 4; i++) prims.push([9, 0, 0, s * 0.1, s * 0.012, s * 0.45, 0.85, -s * 0.32, r + i * Math.PI / 2, 0, 0, 0]);
      return { prims, k: s * 0.11 };
    },
    petals: (s, q) => {
      const r = (q.rotate || 0) + Math.PI / 4, prims = [];
      for (let i = 0; i < 4; i++) {
        const a = r + i * Math.PI / 2, d = dirOf(a);
        prims.push([7, d[0] * s * 0.21, d[1] * s * 0.21, s * 0.15, s * 0.24, 0, 0.85, -s * 0.34, a, 0, 0, 0]);
      }
      return { prims, k: s * 0.05 };
    },
    trefoil: (s, q) => {
      const r = (q.rotate || 0) + Math.PI, v = vesica(s * 0.25, s * 0.125), prims = [];
      for (let i = 0; i < 3; i++) {
        const a = r + i * 2 * Math.PI / 3, d = dirOf(a);
        prims.push([8, d[0] * s * 0.2, d[1] * s * 0.2, v[0], v[1], 0, 0.85, -s * 0.34, a, 0, 0, 0]);
      }
      return { prims, k: s * 0.07 };
    },
    chevron: (s, q) => {
      const r = q.rotate || 0, j = dirOf(r), jx = j[0] * s * 0.12, jy = j[1] * s * 0.12;
      return { prims: [
        [9, jx, jy, s * 0.15, s * 0.09, s * 0.44, 0.85, -s * 0.36, r + 2.29, 0, 0, 0],
        [9, jx, jy, s * 0.15, s * 0.09, s * 0.44, 0.85, -s * 0.36, r - 2.29, 0, 0, 0]
      ], k: s * 0.06 };
    },
    knot: (s, q) => {
      const r = q.rotate || 0, c = Math.cos(r), sn = Math.sin(r), hx = s * 0.07, hy = -s * 0.05;
      return { prims: [
        [5, 0, 0, s * 0.36, 0, 0, 0.85, -s * 0.36, r, 0.25, 0, 0],
        [7, c * hx - sn * hy, sn * hx + c * hy, s * 0.1, s * 0.15, 0, 0.85, -s * 0.36, r + 0.5, 0, 1, 0]
      ], k: s * 0.07 };
    }
  };

  // src/components/glyphSilhouettes.ts
  var n2 = (v) => String(Math.round(v * 100) / 100);
  var at = (r, a) => n2(-Math.sin(a) * r) + " " + n2(-Math.cos(a) * r);
  function star(points, outer, inner, join2, turn = 0) {
    const step2 = Math.PI / points;
    let d = "M" + at(outer, turn);
    for (let i = 0; i < points; i++) d += join2 + at(inner, turn + (2 * i + 1) * step2) + (join2 === "Q" ? " " : "L") + at(outer, turn + (2 * i + 2) * step2);
    return d + "Z";
  }
  function ellipse(cx2, cy, rx, ry, a) {
    const ux = Math.cos(a) * rx, uy = Math.sin(a) * rx, deg = n2(a * 180 / Math.PI), arc = "A" + n2(rx) + " " + n2(ry) + " " + deg + " 1 0 ";
    return "M" + n2(cx2 - ux) + " " + n2(cy - uy) + arc + n2(cx2 + ux) + " " + n2(cy + uy) + arc + n2(cx2 - ux) + " " + n2(cy - uy) + "Z";
  }
  function capsule(x0, y0, x1, y1, half) {
    const len3 = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / len3 * half, ny = (x1 - x0) / len3 * half;
    const arc = "A" + n2(half) + " " + n2(half) + " 0 0 0 ";
    return "M" + n2(x0 + nx) + " " + n2(y0 + ny) + "L" + n2(x1 + nx) + " " + n2(y1 + ny) + arc + n2(x1 - nx) + " " + n2(y1 - ny) + "L" + n2(x0 - nx) + " " + n2(y0 - ny) + arc + n2(x0 + nx) + " " + n2(y0 + ny) + "Z";
  }
  function lens(cx2, cy, half, wide, a) {
    const tx = -Math.sin(a) * half, ty = -Math.cos(a) * half, sx = Math.cos(a) * wide * 2, sy = -Math.sin(a) * wide * 2;
    return "M" + n2(cx2 + tx) + " " + n2(cy + ty) + "Q" + n2(cx2 + sx) + " " + n2(cy + sy) + " " + n2(cx2 - tx) + " " + n2(cy - ty) + "Q" + n2(cx2 - sx) + " " + n2(cy - sy) + " " + n2(cx2 + tx) + " " + n2(cy + ty) + "Z";
  }
  var around = (count, turn, each, reach) => {
    let d = "";
    for (let i = 0; i < count; i++) {
      const a = turn + i * 2 * Math.PI / count;
      d += each(a, -Math.sin(a) * reach, -Math.cos(a) * reach);
    }
    return d;
  };
  var SILHOUETTES = {
    sparkle: () => ({ d: star(4, 47, 13, "Q") }),
    star: (q) => {
      const n = q.points || 6;
      return { d: star(n, 47, n > 5 ? 27 : 21, "L") };
    },
    burst: () => ({ d: star(8, 48, 30, "L", Math.PI / 8) }),
    heart: () => ({ d: "M0 36C-14 24-40 8-40-12C-40-28-28-36-18-36C-9-36-3-31 0-24C3-31 9-36 18-36C28-36 40-28 40-12C40 8 14 24 0 36Z" }),
    blob: () => ({ d: "M2-37C22-38 39-22 37 0C36 22 20 38-2 36C-24 35-38 20-37-2C-36-22-18-36 2-37Z" }),
    ring: () => ({ d: ellipse(0, 0, 42, 42, 0) + ellipse(0, 0, 18, 18, 0), evenodd: true }),
    drop: () => ({ d: "M0-46C6-28 25-8 25 14A25 25 0 0 1-25 14C-25-8-6-28 0-46Z" }),
    twinkle: () => ({ d: star(4, 45, 4, "Q") }),
    petals: () => ({ d: around(4, Math.PI / 4, (a, x, y) => ellipse(x, y, 15, 24, -a), 21) }),
    trefoil: () => ({ d: around(3, 0, (a, x, y) => lens(x, y, 25, 12.5, a), 20) }),
    chevron: () => ({ d: capsule(0, 12, -33, -17, 10) + capsule(0, 12, 33, -17, 10) }),
    knot: () => ({ d: ellipse(0, 0, 36, 36, 0) + ellipse(7, -5, 10, 15, 0.5), evenodd: true })
  };

  // src/components/Glyph.ts
  var R10 = React11;
  var Glyph = R10.forwardRef(function Glyph2(p, ref) {
    const host = R10.useRef(null), cvs = R10.useRef(null), pr = useLatest(p);
    const size3 = p.size || 64;
    const M = useModel(() => {
      const M2 = {
        bleed: 16,
        rip: [],
        seed: p.seed != null ? p.seed : nextSeed() * 17.3 % 79,
        squash: new Spring(1, 260, 0.3),
        step: (dt, now) => {
          const a = M2.squash.step(dt), b = ripplesAlive(M2.rip, now);
          return a || b;
        },
        scene: (w, hh, B) => {
          const q = pr.current, f = SHAPES[q.shape] || SHAPES.sparkle, s = Math.min(w, hh) * M2.squash.x;
          const g = f(s, q), cx0 = B + w / 2, cy0 = B + hh / 2;
          const prims = g.prims.map((pp) => {
            const c = pp.slice();
            c[1] += cx0;
            c[2] += cy0;
            return c;
          });
          return { prims, k: g.k, ripples: M2.rip, wobble: 0, seed: q.seed != null ? q.seed : M2.seed, center: [B + w / 2, B + hh / 2], shadow: 0.8, ceiling: [1.1, 3.4], studio: true };
        }
      };
      return M2;
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    const live = useMetal(host, cvs, M, [p.shape, p.points, p.rotate, alloy, p.seed]);
    const fork = useForkRef(host, ref);
    const rest = omit(p, ["shape", "size", "points", "rotate", "alloy", "seed", "label", "className", "style", "onPointerEnter", "onPointerLeave", "onPointerDown"]);
    const label = p.label;
    const outline = live ? null : (SILHOUETTES[p.shape] || SILHOUETTES.sparkle)(p);
    const flat = outline ? h(
      "svg",
      { className: "ga-glyph__flat", viewBox: "-50 -50 100 100", "aria-hidden": true, focusable: false },
      h("path", { d: outline.d, fillRule: outline.evenodd ? "evenodd" : void 0, transform: p.rotate ? "rotate(" + p.rotate * 180 / Math.PI + ")" : void 0 })
    ) : null;
    return h("span", Object.assign(rest, {
      ref: fork,
      className: cx("ga-glyph", !live && "ga-flat", p.className),
      role: label ? "img" : void 0,
      "aria-label": label || void 0,
      "aria-hidden": label ? void 0 : true,
      style: Object.assign({ width: size3, height: size3 }, p.style),
      onPointerEnter: chain((e) => {
        if (hoverPointer(e)) {
          M.squash.t = 1.06;
          M.wake && M.wake();
        }
      }, p.onPointerEnter),
      onPointerLeave: chain(() => {
        M.squash.t = 1;
        M.wake && M.wake();
      }, p.onPointerLeave),
      onPointerDown: chain((e) => {
        const l = localPoint(host.current, e);
        addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, 1.2);
        M.squash.v -= 1.2;
        M.wake && M.wake();
      }, p.onPointerDown)
    }), metalCanvas(cvs), flat);
  });

  // src/components/Badge.ts
  var React12 = __toESM(require_react(), 1);
  var R11 = React12;
  var Badge = R11.forwardRef(function Badge2(p, ref) {
    const host = R11.useRef(null), cvs = R11.useRef(null);
    const M = useModel(() => ({
      bleed: 8,
      seed: nextSeed() * 2.7 % 71,
      floorEl: () => host.current && host.current.parentElement,
      scene: (w, hh, B) => {
        const x = B + w / 2, y = B + hh / 2;
        return { prims: [[1, x, y, x, y, w / 2, 1, w / 2, 0, 0, 0, 0]], k: 1, center: [x, y], shadow: 0.7, small: true, tint: 0.6 };
      }
    }));
    const tone3 = p.tone || "neutral";
    const live = useMetal(host, cvs, M, [tone3], true);
    return h(
      "span",
      Object.assign(omit(p, ["tone", "children", "className"]), { ref, className: cx("ga-badge", "ga-badge--" + tone3, p.className), "data-tone": tone3 }),
      h("span", { ref: host, className: cx("ga-badge__bead", !live && "ga-flat"), "aria-hidden": true }, metalCanvas(cvs)),
      p.children
    );
  });

  // src/components/TextField.ts
  var React13 = __toESM(require_react(), 1);
  var R12 = React13;
  var TextField = R12.forwardRef(function TextField2(p, ref) {
    const auto = R12.useId();
    const id = p.id || auto, note = p.error || p.hint, bad = !!(p.error || p.invalid);
    const rest = omit(p, ["label", "hint", "error", "invalid", "prefix", "suffix", "className", "id", "style"]);
    const own = p["aria-describedby"];
    const input = h("input", Object.assign({ type: "text" }, rest, {
      ref,
      id,
      className: "ga-field__input",
      "aria-invalid": bad || void 0,
      "aria-describedby": cx(own, note && id + "-note") || void 0
    }));
    return h(
      "div",
      { className: cx("ga-field", bad && "is-error", p.disabled && "is-disabled", p.className), style: p.style, "data-invalid": bad ? "" : void 0 },
      h("label", { htmlFor: id, className: "ga-field__label" }, p.label, p.required ? h("span", { className: "ga-field__req", "aria-hidden": true }, " *") : null),
      p.prefix || p.suffix ? h(
        "div",
        { className: "ga-field__box" },
        p.prefix ? h("span", { className: "ga-field__affix ga-field__affix--start" }, p.prefix) : null,
        input,
        p.suffix ? h("span", { className: "ga-field__affix ga-field__affix--end" }, p.suffix) : null
      ) : input,
      note ? h("p", { id: id + "-note", className: "ga-field__note" }, note) : null
    );
  });

  // src/components/Checkbox.ts
  var React14 = __toESM(require_react(), 1);

  // src/renderer/fieldMeta.ts
  var ownLabelTypes = /* @__PURE__ */ new WeakSet();

  // src/components/Checkbox.ts
  var R13 = React14;
  var Checkbox = R13.forwardRef(function Checkbox2(p, ref) {
    const ctrl = p.checked !== void 0;
    const st = R13.useState(!!p.defaultChecked);
    const on = ctrl ? !!p.checked : st[0];
    const ind = !!p.indeterminate;
    const host = R13.useRef(null), cvs = R13.useRef(null), inp = R13.useRef(null), pr = useLatest(p);
    const M = useModel(() => {
      const M2 = {
        bleed: 10,
        on,
        ind,
        rip: [],
        seed: nextSeed() * 4.1 % 67,
        prog: new Spring(on || ind ? 1 : 0, 150, 0.7),
        swell: new Spring(1, 300, 0.28),
        floorEl: () => host.current,
        step: (dt, now) => {
          const a = M2.prog.step(dt), b = M2.swell.step(dt), c = ripplesAlive(M2.rip, now);
          return a || b || c;
        },
        scene: (w, hh, B) => {
          const q = pr.current, k = Math.max(0, Math.min(1, M2.prog.x)), s = w / 24, r = 2.9 * s, ht = 1.05 * M2.swell.x;
          const base = { k: 1.6 * s, ripples: M2.rip, seed: M2.seed, center: [B + w / 2, B + hh / 2], shadow: 0.5, small: true, alpha: q.disabled || M2.off ? 0.45 : 1 };
          if (k < 0.01) {
            base.prims = [];
            return base;
          }
          if (M2.ind) {
            const half = 6 * s * k;
            base.prims = [[1, B + 12 * s - half, B + 12 * s, B + 12 * s + half, B + 12 * s, r, ht, r, 0, 0, 0, 0]];
            return base;
          }
          const A = [6.4 * s, 12.6 * s], P = [10.2 * s, 16.4 * s], C = [17.8 * s, 8 * s];
          const L1 = Math.hypot(P[0] - A[0], P[1] - A[1]), L2 = Math.hypot(C[0] - P[0], C[1] - P[1]), len3 = k * (L1 + L2);
          const f1 = Math.min(1, len3 / L1);
          const prims = [[1, B + A[0], B + A[1], B + A[0] + (P[0] - A[0]) * f1, B + A[1] + (P[1] - A[1]) * f1, r, ht, r, 0, 0, 0, 0]];
          if (len3 > L1) {
            const f2 = (len3 - L1) / L2;
            prims.push([1, B + P[0], B + P[1], B + P[0] + (C[0] - P[0]) * f2, B + P[1] + (C[1] - P[1]) * f2, r, ht, r, 0, 0, 0, 0]);
          }
          base.prims = prims;
          return base;
        }
      };
      return M2;
    });
    if (M.on !== on || M.ind !== ind) {
      const filled = on || ind;
      M.on = on;
      M.ind = ind;
      M.prog.t = filled ? 1 : 0;
      if (filled) M.swell.v += 1.6;
      M.wake && M.wake();
    }
    R13.useEffect(() => {
      if (inp.current && inp.current.indeterminate !== ind) inp.current.indeterminate = ind;
    });
    const inherited = useInheritedDisabled(inp), off = !!p.disabled || inherited;
    M.off = off;
    const live = useMetal(host, cvs, M, [off]);
    const fork = useForkRef(inp, ref);
    const dflt = useLatest(!!p.defaultChecked), bump = R13.useState(0)[1];
    useFormReset(inp, () => {
      if (!ctrl) st[1](dflt.current);
      bump((n) => n + 1);
    }, [p.form, p.name]);
    const rest = omit(p, [
      "checked",
      "defaultChecked",
      "onChange",
      "indeterminate",
      "children",
      "disabled",
      "readOnly",
      "name",
      "value",
      "id",
      "form",
      "required",
      "invalid",
      "className",
      "aria-label",
      "aria-describedby"
    ]);
    return h(
      "label",
      Object.assign(rest, {
        className: cx("ga-check", off && "is-disabled", p.invalid && "is-invalid", p.className),
        "data-state": ind ? "indeterminate" : on ? "checked" : "unchecked",
        "data-disabled": off ? "" : void 0
      }),
      h(
        "span",
        { ref: host, className: cx("ga-check__box", (on || ind) && "is-on", !live && "ga-flat") },
        metalCanvas(cvs),
        h("input", {
          ref: fork,
          type: "checkbox",
          className: "ga-check__input",
          checked: on,
          disabled: p.disabled,
          name: p.name,
          value: p.value,
          id: p.id,
          form: p.form,
          required: p.required,
          "aria-invalid": p.invalid || void 0,
          "aria-readonly": p.readOnly || void 0,
          "aria-label": p.children ? void 0 : p["aria-label"],
          "aria-describedby": p["aria-describedby"],
          onChange: (e) => {
            if (p.readOnly) {
              e.target.checked = on;
              e.target.indeterminate = !!ind;
              return;
            }
            const v = e.target.checked;
            if (!ctrl) st[1](v);
            p.onChange && p.onChange(v);
          },
          onPointerDown: () => {
            if (M.off) return;
            addRipple(M.rip, M.bleed + 12, M.bleed + 12, 0.8);
            M.wake && M.wake();
          }
        })
      ),
      p.children ? h("span", { className: "ga-check__label" }, p.children) : null
    );
  });
  ownLabelTypes.add(Checkbox);

  // src/components/RadioGroup.ts
  var React15 = __toESM(require_react(), 1);
  var R14 = React15;
  var RadioGroup = R14.forwardRef(function RadioGroup2(p, ref) {
    const opts = normOpts(p.options).map((o) => p.disabled ? Object.assign({}, o, { disabled: true }) : o);
    const ctrl = p.value !== void 0;
    const st = R14.useState(p.defaultValue);
    const val = ctrl ? p.value : st[0];
    const idx = opts.findIndex((o) => o.value === val);
    const autoName = R14.useId();
    const name = p.name || autoName;
    const host = R14.useRef(null), cvs = R14.useRef(null), wells = R14.useRef([]);
    const radio0 = R14.useRef(null), dflt = useLatest(p.defaultValue), bump = R14.useState(0)[1];
    useFormReset(radio0, () => {
      if (!ctrl) st[1](dflt.current);
      bump((n) => n + 1);
    }, [p.form, name, opts.length]);
    const M = useModel(() => {
      const M2 = {
        bleed: 14,
        idx: -2,
        r: 6.5,
        rip: [],
        seed: nextSeed() * 6.7 % 61,
        lx: new Spring(0, LEAD[0], LEAD[1]),
        ly: new Spring(0, LEAD[0], LEAD[1]),
        tx: new Spring(0, TRAIL[0], TRAIL[1]),
        ty: new Spring(0, TRAIL[0], TRAIL[1]),
        grow: new Spring(0, 260, 0.4),
        floorEl: () => wells.current[0] || host.current,
        measure: (snap) => {
          const el = wells.current[M2.idx], hostEl = host.current;
          if (!el || !hostEl) {
            M2.grow.t = 0;
            M2.wake && M2.wake();
            return;
          }
          const hr = hostEl.getBoundingClientRect(), wr = el.getBoundingClientRect();
          let sc = hostEl.offsetWidth ? hr.width / hostEl.offsetWidth : 1;
          sc = sc || 1;
          const x = (wr.left - hr.left + wr.width / 2) / sc, y = (wr.top - hr.top + wr.height / 2) / sc;
          M2.r = wr.width / sc / 2 - 3.5;
          if (snap || M2.grow.x < 0.05) {
            M2.lx.snap(x);
            M2.ly.snap(y);
            M2.tx.snap(x);
            M2.ty.snap(y);
            if (snap) M2.grow.snap(1);
          } else {
            M2.lx.t = M2.tx.t = x;
            M2.ly.t = M2.ty.t = y;
          }
          M2.grow.t = 1;
          M2.wake && M2.wake();
        },
        onResize: () => {
          M2.measure(true);
        },
        step: (dt, now) => {
          const a = M2.lx.step(dt), b = M2.ly.step(dt), c = M2.tx.step(dt), d = M2.ty.step(dt), e = M2.grow.step(dt), f = ripplesAlive(M2.rip, now);
          return a || b || c || d || e || f;
        },
        scene: (w, hh, B) => {
          const g = Math.max(0, M2.grow.x), base = { k: 4, ripples: M2.rip, seed: M2.seed, shadow: 0.6, small: true, center: [B + M2.lx.x, B + M2.ly.x], alpha: M2.dim ? 0.45 : 1 };
          if (g < 0.02) {
            base.prims = [];
            return base;
          }
          const len3 = Math.hypot(M2.lx.x - M2.tx.x, M2.ly.x - M2.ty.x), r = M2.r * Math.min(g, 1.15), thin = 1 / (1 + len3 / (2 * M2.r) * 0.5);
          base.prims = [[1, B + M2.tx.x, B + M2.ty.x, B + M2.lx.x, B + M2.ly.x, r, thin, r, 0, 0, 0, 0]];
          return base;
        }
      };
      return M2;
    });
    const inherited = useInheritedDisabled(radio0);
    const dim = inherited || !!(opts[idx] && opts[idx].disabled);
    useIsoLayoutEffect(() => {
      M.dim = dim;
      if (M.idx !== idx) {
        const first = M.idx === -2;
        M.idx = idx;
        M.measure(first);
      }
    });
    const live = useMetal(host, cvs, M, [dim]);
    function choose(i) {
      const o = opts[i];
      if (!o || o.disabled) return;
      if (!ctrl) st[1](o.value);
      p.onChange && p.onChange(o.value);
    }
    const fork = useForkRef(host, ref);
    const rest = omit(p, ["options", "value", "defaultValue", "onChange", "direction", "name", "form", "required", "invalid", "disabled", "className"]);
    return h("div", Object.assign(rest, {
      ref: fork,
      role: "radiogroup",
      "aria-required": p.required || void 0,
      "aria-invalid": p.invalid || void 0,
      "aria-disabled": p.disabled || inherited || void 0,
      "data-disabled": p.disabled || inherited ? "" : void 0,
      className: cx("ga-radios", p.direction === "row" && "ga-radios--row", p.invalid && "is-invalid", !live && "ga-flat", p.className)
    }), metalCanvas(cvs), opts.map((o, i) => {
      const sel = i === idx;
      return h(
        "label",
        { key: String(o.value), className: cx("ga-radio", sel && "is-selected", (o.disabled || inherited) && "is-disabled"), "data-state": sel ? "checked" : "unchecked" },
        h(
          "span",
          { className: "ga-radio__well", ref: (el) => {
            wells.current[i] = el;
          } },
          h("input", {
            ref: i === 0 ? radio0 : void 0,
            type: "radio",
            name,
            value: String(o.value),
            checked: sel,
            disabled: o.disabled,
            className: "ga-radio__input",
            form: p.form,
            required: p.required,
            onChange: () => {
              choose(i);
            }
          })
        ),
        h("span", { className: "ga-radio__label" }, o.label),
        o.hint ? h("span", { className: "ga-radio__hint" }, o.hint) : null
      );
    }));
  });

  // src/components/Progress.ts
  var React16 = __toESM(require_react(), 1);
  var R15 = React16;
  var Progress = R15.forwardRef(function Progress2(p, ref) {
    const max2 = p.max == null ? 100 : p.max;
    const indet = p.value == null;
    const frac = indet ? 0 : Math.max(0, Math.min(1, p.value / max2));
    const host = R15.useRef(null), cvs = R15.useRef(null), groove = R15.useRef(null);
    const M = useModel(() => {
      const M2 = {
        bleed: 14,
        frac,
        indet,
        seed: nextSeed() * 8.3 % 59,
        rtl: false,
        fill: new Spring(frac, 110, 0.78),
        floorEl: () => groove.current,
        onResize: () => {
          const el = host.current;
          if (el) M2.rtl = getComputedStyle(el).direction === "rtl";
        },
        step: (dt) => {
          const a = M2.fill.step(dt);
          return a || M2.indet && !RM;
        },
        scene: (w, hh, B, now) => {
          const y = B + hh / 2, base = { k: 7, seed: M2.seed, shadow: 0.5, small: true, center: [B + w / 2, y] };
          const X = (x) => M2.rtl ? 2 * B + w - x : x;
          if (M2.indet) {
            const t = RM ? 0.35 : now / 1e3, prims = [];
            for (let i = 0; i < 3; i++) {
              const ph = (t * 0.42 + i * 0.27) % 1, env = smooth01(0, 0.12, ph) * smooth01(1, 0.86, ph);
              const x = X(B + 6 + ph * (w - 12)), r = (3.2 + 1.6 * Math.sin(ph * Math.PI)) * env, half = 9 * Math.sin(ph * Math.PI) * env;
              if (r > 0.3) prims.push([1, x - half, y, x + half, y, r, 0.95, r, 0, 0, 0, 0]);
            }
            base.prims = prims;
            return base;
          }
          const f = Math.max(0, Math.min(1.02, M2.fill.x)), rr = 3.6, x0 = X(B + 6), xe = X(B + 6 + (w - 12) * f);
          if (f < 4e-3) {
            base.prims = [];
            return base;
          }
          base.prims = [[1, Math.min(x0, xe), y, Math.max(x0, xe), y, rr, 0.9, rr, 0, 0, 0, 0], [1, xe, y, xe, y, 5, 1, 5, 0, 0, 0, 0]];
          return base;
        }
      };
      return M2;
    });
    useIsoLayoutEffect(() => {
      M.onResize();
    }, []);
    if (M.frac !== frac || M.indet !== indet) {
      M.frac = frac;
      M.indet = indet;
      M.fill.t = frac;
      M.wake && M.wake();
    }
    const alloy = useSurfaceAlloy(p.alloy, M);
    const live = useMetal(host, cvs, M, [alloy]);
    const pct = Math.round(frac * 100);
    const labelId = R15.useId() + "-l";
    const shown = indet ? null : p.format ? p.format(p.value) : pct + "%";
    const rest = omit(p, ["value", "max", "label", "format", "alloy", "className", "aria-label"]);
    return h(
      "div",
      Object.assign(rest, { ref, className: cx("ga-progress", p.className), "data-state": indet ? "indeterminate" : frac >= 1 ? "complete" : "loading" }),
      p.label ? h(
        "div",
        { className: "ga-progress__head" },
        h("span", { id: labelId, className: "ga-progress__label" }, p.label),
        indet ? null : h("span", { className: "ga-progress__value", "aria-hidden": true }, shown)
      ) : null,
      h("div", {
        ref: host,
        className: cx("ga-progress__rail", !live && "ga-flat"),
        role: "progressbar",
        "aria-labelledby": p.label ? labelId : void 0,
        "aria-label": p.label ? void 0 : p["aria-label"],
        "aria-valuemin": 0,
        "aria-valuemax": indet ? void 0 : max2,
        "aria-valuenow": indet ? void 0 : p.value,
        "aria-valuetext": p.format && !indet ? shown : void 0,
        style: { "--ga-p": frac }
      }, h("div", { ref: groove, className: "ga-progress__groove" }), metalCanvas(cvs))
    );
  });

  // src/components/Toast.ts
  var React17 = __toESM(require_react(), 1);
  var R16 = React17;
  function useCountdown(open, duration, tone3, fire) {
    const T = useConst(() => ({ left: 0, at: 0, id: null, hover: false, focus: false, hidden: false, on: false }));
    const fr = useLatest(fire);
    const stop = () => {
      if (T.id) {
        clearTimeout(T.id);
        T.id = null;
        T.left -= Date.now() - T.at;
      }
    };
    const sync = () => {
      if (!T.on || T.hover || T.focus || T.hidden) {
        stop();
        return;
      }
      if (T.id) return;
      T.at = Date.now();
      T.id = setTimeout(() => {
        T.id = null;
        T.on = false;
        fr.current();
      }, Math.max(0, T.left));
    };
    R16.useEffect(() => {
      if (T.id) {
        clearTimeout(T.id);
        T.id = null;
      }
      T.on = open && typeof duration === "number" && duration > 0 && isFinite(duration);
      T.left = duration || 0;
      sync();
      return () => {
        if (T.id) {
          clearTimeout(T.id);
          T.id = null;
        }
      };
    }, [open, duration, tone3]);
    R16.useEffect(() => {
      const doc = document;
      const vis = () => {
        T.hidden = doc.visibilityState === "hidden";
        sync();
      };
      vis();
      doc.addEventListener("visibilitychange", vis);
      return () => doc.removeEventListener("visibilitychange", vis);
    }, []);
    return {
      hover: (v) => {
        T.hover = v;
        sync();
      },
      focus: (v) => {
        T.focus = v;
        sync();
      }
    };
  }
  var closeIcon = () => h(
    "svg",
    { viewBox: "0 0 16 16", width: 16, height: 16, "aria-hidden": true },
    h("path", { d: "M4 4l8 8M12 4l-8 8", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", fill: "none" })
  );
  var Toast = R16.forwardRef(function Toast2(p, ref) {
    const g = useGallium();
    const open = p.open !== false;
    const tone3 = p.tone || "neutral";
    const [shown, setShown] = R16.useState(open);
    const host = R16.useRef(null), cvs = R16.useRef(null), pr = useLatest(p);
    const fork = useForkRef(host, ref);
    const M = useModel(() => {
      const M2 = {
        bleed: 26,
        open,
        rip: [],
        seed: nextSeed() * 3.3 % 47,
        fired: !open,
        tone: tone3,
        spread: new Spring(0, 150, 0.5),
        pending: () => !M2.open && !M2.fired,
        land: () => {
          const el = host.current;
          if (el) addRipple(M2.rip, M2.bleed + el.offsetHeight / 2, M2.bleed + el.offsetHeight / 2, 2.2);
        },
        step: (dt, now) => {
          const a = M2.spread.step(dt), b = ripplesAlive(M2.rip, now);
          if (!M2.open && !a && !M2.fired && M2.spread.x <= 1e-3) {
            M2.fired = true;
            setTimeout(() => {
              if (M2.open) {
                M2.fired = false;
                return;
              }
              setShown(false);
              pr.current.onClosed && pr.current.onClosed();
            }, 0);
          }
          return a || b;
        },
        scene: (w, hh, B) => {
          const e = Math.max(0, M2.spread.x), e1 = Math.min(e, 1), y = B + hh / 2, r0 = 8 * Math.min(1, e * 6);
          const x0 = B + hh / 2, cx0 = x0 + (B + w / 2 - x0) * e1;
          const hx = r0 + (w / 2 - r0) * e, hy = r0 + (hh / 2 - r0) * Math.min(e, 1.06);
          if (r0 < 0.3) return { prims: [] };
          return {
            prims: [[0, cx0, y, hx, hy, hy, 0.95, 12, 0, 0.12, 0, 0]],
            k: 6,
            ripples: M2.rip,
            wobble: 0.8,
            seed: M2.seed,
            sag: 2e-4,
            center: [B + w / 2, y]
          };
        }
      };
      return M2;
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    if (M.open !== open) {
      M.open = open;
      if (open) {
        M.fired = false;
        if (!shown) setShown(true);
        M.land();
      }
      M.spread.t = open ? 1 : 0;
      M.wake && M.wake();
    }
    R16.useEffect(() => {
      if (open) {
        M.spread.t = 1;
        M.land();
        M.wake && M.wake();
      }
    }, []);
    R16.useEffect(() => {
      if (M.tone === tone3) return;
      M.tone = tone3;
      if (M.open) {
        M.land();
        M.wake && M.wake();
      }
    }, [tone3]);
    const live = useMetal(host, cvs, M, [alloy]);
    R16.useEffect(() => {
      if (!open && !M.fired && !animating(live)) {
        M.fired = true;
        M.spread.snap(0);
        setShown(false);
        pr.current.onClosed && pr.current.onClosed();
      }
    }, [open, live]);
    const timer = useCountdown(open, p.duration, tone3, () => {
      pr.current.onDismiss && pr.current.onDismiss();
    });
    const rest = omit(p, [
      "children",
      "open",
      "onDismiss",
      "onClosed",
      "action",
      "duration",
      "tone",
      "dismissible",
      "alloy",
      "className",
      "onPointerEnter",
      "onPointerLeave",
      "onFocus",
      "onBlur"
    ]);
    const err = tone3 === "error";
    const mark = tone3 === "loading" ? h("span", { className: "ga-toast__mark ga-toast__spin", "aria-hidden": true }, h(Spinner, { size: 22, alloy: p.alloy })) : tone3 !== "neutral" ? h("span", { className: "ga-toast__mark ga-toast__dot", "aria-hidden": true }) : null;
    return h(
      "div",
      Object.assign(rest, {
        ref: fork,
        role: err ? "alert" : "status",
        "aria-live": err ? "assertive" : "polite",
        "aria-atomic": true,
        "data-state": open ? "open" : "closed",
        "data-tone": tone3,
        className: cx("ga-toast", "ga-toast--" + tone3, open && "is-open", !open && !shown && "is-closed", !live && "ga-flat", p.className),
        onPointerEnter: chain(() => timer.hover(true), p.onPointerEnter),
        onPointerLeave: chain(() => timer.hover(false), p.onPointerLeave),
        onFocus: chain(() => timer.focus(true), p.onFocus),
        onBlur: chain((e) => {
          const to = e.relatedTarget;
          if (!to || !e.currentTarget.contains(to)) timer.focus(false);
        }, p.onBlur)
      }),
      metalCanvas(cvs),
      h(
        "div",
        { className: "ga-toast__body" },
        mark,
        h("span", { className: "ga-toast__msg" }, p.children),
        p.action || null,
        p.onDismiss && p.dismissible !== false ? h("button", { type: "button", className: "ga-toast__close", "aria-label": g.strings.dismiss, onClick: p.onDismiss }, closeIcon()) : null
      )
    );
  });

  // src/components/Dialog.ts
  var React19 = __toESM(require_react(), 1);

  // src/components/modal.ts
  var React18 = __toESM(require_react(), 1);
  var R17 = React18;
  var MODAL_OPEN = "ga-modal-open";
  var MODAL_CLOSE = "ga-modal-close";
  var stack = [];
  var unlockScroll = null;
  function lockScroll() {
    const root = document.documentElement, s = root.style;
    const overflow = s.overflow, gutter = s.getPropertyValue("scrollbar-gutter");
    const scrollbar = window.innerWidth - root.clientWidth;
    s.overflow = "hidden";
    if (scrollbar > 0) s.setProperty("scrollbar-gutter", "stable");
    return () => {
      s.overflow = overflow;
      s.setProperty("scrollbar-gutter", gutter);
    };
  }
  function syncScrollLock() {
    if (stack.length && !unlockScroll) unlockScroll = lockScroll();
    else if (!stack.length && unlockScroll) {
      unlockScroll();
      unlockScroll = null;
    }
  }
  function trackModal(d) {
    const i = stack.indexOf(d);
    if (i >= 0) stack.splice(i, 1);
    stack.push(d);
    syncScrollLock();
    document.dispatchEvent(new Event(MODAL_OPEN));
  }
  function releaseModal(d) {
    const i = d ? stack.indexOf(d) : -1;
    if (i < 0) return;
    stack.splice(i, 1);
    if (typeof document === "undefined") return;
    syncScrollLock();
    document.dispatchEvent(new Event(MODAL_CLOSE));
  }
  function getActiveModal() {
    for (let i = stack.length - 1; i >= 0; i--) {
      const d = stack[i];
      if (d.isConnected && (d.open || d.hasAttribute("open"))) return d;
    }
    return null;
  }
  var OWN3 = [
    "open",
    "defaultOpen",
    "onOpenChange",
    "trigger",
    "onClose",
    "onClosed",
    "title",
    "description",
    "children",
    "actions",
    "dismissible",
    "alloy",
    "className",
    "role",
    "size",
    "surface",
    "width",
    "side",
    "id",
    "onPointerDown",
    "onClick",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
    "fref"
  ];
  function join(...ids) {
    const s = ids.filter(Boolean).join(" ");
    return s || void 0;
  }
  function useModalShell(p, fref, dismissDefault) {
    const ref = R17.useRef(null), pr = useLatest(p), down = R17.useRef(false), selfClose = R17.useRef(false), returnTo = R17.useRef(null);
    const ctrl = p.open !== void 0;
    const st = R17.useState(!!p.defaultOpen), setSt = st[1];
    const open = ctrl ? !!p.open : st[0];
    const openRef = useLatest(open);
    const [mounted, setMounted] = R17.useState(open);
    const base = R17.useId();
    const id = p.id || base + "-d";
    const ids = { title: base + "-t", desc: base + "-x", content: base + "-c" };
    const close = R17.useCallback(() => {
      const q = pr.current;
      if (!(q.open !== void 0 ? q.open : openRef.current)) return;
      if (q.open === void 0) setSt(false);
      q.onOpenChange && q.onOpenChange(false);
      q.onClose && q.onClose();
    }, []);
    function openFrom(el) {
      const q = pr.current;
      if (openRef.current) return;
      returnTo.current = el;
      if (q.open === void 0) setSt(true);
      q.onOpenChange && q.onOpenChange(true);
    }
    R17.useEffect(() => {
      const d = ref.current;
      if (!d || !open) return;
      if (!returnTo.current) {
        const a = document.activeElement;
        returnTo.current = a instanceof HTMLElement && a !== document.body && !d.contains(a) ? a : null;
      }
      setMounted(true);
      if (!d.open) {
        try {
          d.showModal();
        } catch (e) {
          d.setAttribute("open", "");
        }
      }
      trackModal(d);
    }, [open]);
    R17.useEffect(() => {
      const d = ref.current;
      if (!d) return;
      function onCancel(e) {
        e.preventDefault();
        close();
      }
      function onNativeClose() {
        if (selfClose.current) {
          selfClose.current = false;
          return;
        }
        if (!d.open) releaseModal(d);
        if (openRef.current) close();
      }
      d.addEventListener("cancel", onCancel);
      d.addEventListener("close", onNativeClose);
      return () => {
        d.removeEventListener("cancel", onCancel);
        d.removeEventListener("close", onNativeClose);
        releaseModal(d);
      };
    }, []);
    function finish() {
      if (openRef.current) return;
      const d = ref.current;
      if (d && d.open) {
        selfClose.current = true;
        d.close();
      }
      releaseModal(d);
      setMounted(false);
      const r = returnTo.current;
      returnTo.current = null;
      const a = document.activeElement;
      if (r && r.isConnected && (!a || a === document.body || d && d.contains(a))) r.focus();
      else if (a && d && d.contains(a)) a.blur();
      pr.current.onClosed && pr.current.onClosed();
    }
    const t = p.trigger;
    const trigger = t && R17.isValidElement(t) ? R17.cloneElement(t, {
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      "aria-controls": open ? id : void 0,
      onClick: chain((e) => {
        openFrom(e.currentTarget);
      }, t.props.onClick)
    }) : null;
    const fork = useForkRef(ref, fref);
    const alert = p.role === "alertdialog";
    const dismissible = p.dismissible !== void 0 ? p.dismissible : dismissDefault && !alert;
    function attrs(own) {
      const hasKids = p.children != null && p.children !== false;
      return Object.assign(omit(p, OWN3), {
        ref: fork,
        id,
        role: alert ? "alertdialog" : void 0,
        "aria-labelledby": p.title ? ids.title : p["aria-labelledby"],
        "aria-label": p.title ? void 0 : p["aria-label"],
        "aria-describedby": join(p["aria-describedby"], p.description ? ids.desc : null, alert && hasKids && ids.content),
        "data-state": open ? "open" : "closed",
        onPointerDown: chain((e) => {
          down.current = e.target === ref.current;
        }, p.onPointerDown),
        onClick: chain((e) => {
          const hit = e.target === ref.current && down.current;
          down.current = false;
          if (hit && dismissible) close();
        }, p.onClick)
      }, own);
    }
    const slot = (s) => typeof s === "function" ? s(close) : s;
    return { ref, open, mounted, close, finish, ids, trigger, slot, attrs };
  }
  function withTrigger(shell, dialog) {
    return shell.trigger ? h(R17.Fragment, null, shell.trigger, dialog) : dialog;
  }

  // src/components/Dialog.ts
  var R18 = React19;
  function dialogFrame(p, shell, surface) {
    const size3 = p.size || "md";
    return withTrigger(shell, h("dialog", shell.attrs({
      className: cx("ga-dialog", "ga-dialog--" + size3, shell.open && "is-open", p.className),
      "data-size": size3
    }), surface));
  }
  function surfaceStyle(p) {
    return p.width != null ? { width: p.width } : void 0;
  }
  function dialogBody(p, shell) {
    const ids = shell.ids;
    return h(
      "div",
      { className: "ga-dialog__body" },
      p.title ? h("h2", { id: ids.title, className: "ga-dialog__title" }, p.title) : null,
      p.description ? h("p", { id: ids.desc, className: "ga-dialog__desc" }, p.description) : null,
      p.children != null && p.children !== false ? h("div", {
        id: ids.content,
        className: "ga-dialog__content",
        onScroll: (e) => e.currentTarget.toggleAttribute("data-scrolled", e.currentTarget.scrollTop > 0)
      }, shell.slot(p.children)) : null,
      p.actions ? h("div", { className: "ga-dialog__actions" }, shell.slot(p.actions)) : null
    );
  }
  function LiquidDialog(p) {
    const host = R18.useRef(null), cvs = R18.useRef(null);
    const shell = useModalShell(p, p.fref, true);
    const fin = useLatest(shell.finish);
    const M = useModel(() => {
      const M2 = {
        bleed: 30,
        rip: [],
        seed: nextSeed() * 5.9 % 43,
        open: false,
        closing: false,
        spread: new Spring(0, 140, 0.5),
        pending: () => M2.closing,
        step: (dt, now) => {
          const a = M2.spread.step(dt), b = ripplesAlive(M2.rip, now);
          if (M2.closing && !a && M2.spread.x <= 1e-3) {
            M2.closing = false;
            setTimeout(() => {
              fin.current();
            }, 0);
          }
          return a || b;
        },
        scene: (w, hh, B) => {
          const e = Math.max(0, M2.spread.x), e1 = Math.min(e, 1), r0 = 10 * Math.min(1, e * 6);
          if (r0 < 0.3) return { prims: [] };
          const hx = r0 + (w / 2 - r0) * e, hy = r0 + (hh / 2 - r0) * Math.min(e, 1.04), cx0 = B + w / 2, cy0 = B + hh / 2;
          return {
            prims: [[0, cx0, cy0, hx, hy, Math.min(28, hy) * (0.6 + 0.4 * e1) + (1 - e1) * r0, 0.85, 16, 0, 0.16, 0, 0]],
            k: 8,
            ripples: M2.rip,
            wobble: 1.3,
            seed: M2.seed,
            sag: 5e-5,
            center: [cx0, cy0]
          };
        }
      };
      return M2;
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    if (M.open !== shell.open) {
      M.open = shell.open;
      M.closing = !shell.open && shell.mounted;
      M.spread.t = shell.open ? 1 : 0;
      if (!shell.open && !shell.mounted) M.spread.snap(0);
      M.wake && M.wake();
    }
    R18.useEffect(() => {
      if (shell.open && host.current && M.spread.x < 0.01) {
        addRipple(M.rip, M.bleed + host.current.offsetWidth / 2, M.bleed + host.current.offsetHeight / 2, 2.6);
        M.spread.t = 1;
        M.wake && M.wake();
      }
    }, [shell.open]);
    const live = useMetal(host, cvs, M, [alloy, p.size, p.width]);
    R18.useEffect(() => {
      if (!shell.open && shell.mounted && !animating(live)) {
        M.closing = false;
        M.spread.snap(0);
        fin.current();
      }
    }, [shell.open, shell.mounted, live]);
    return dialogFrame(p, shell, h(
      "div",
      { ref: host, className: cx("ga-dialog__surface", "ga-dialog__surface--liquid", !live && "ga-flat"), style: surfaceStyle(p) },
      metalCanvas(cvs),
      dialogBody(p, shell)
    ));
  }
  function MatteDialog(p) {
    const shell = useModalShell(p, p.fref, true);
    const fin = useLatest(shell.finish);
    R18.useEffect(() => {
      if (!shell.open && shell.mounted) {
        const t = setTimeout(() => {
          fin.current();
        }, RM ? 0 : 220);
        return () => {
          clearTimeout(t);
        };
      }
    }, [shell.open]);
    return dialogFrame(p, shell, h("div", { className: "ga-dialog__surface ga-dialog__surface--matte", style: surfaceStyle(p) }, dialogBody(p, shell)));
  }
  var Dialog = R18.forwardRef(function Dialog2(p, ref) {
    const inner = Object.assign({}, p, { fref: ref });
    return p.surface === "matte" ? h(MatteDialog, inner) : h(LiquidDialog, inner);
  });

  // src/components/Menu.ts
  var React21 = __toESM(require_react(), 1);

  // src/renderer/place.ts
  var React20 = __toESM(require_react(), 1);

  // node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
  var min = Math.min;
  var max = Math.max;
  var round = Math.round;
  var floor = Math.floor;
  var createCoords = (v) => ({
    x: v,
    y: v
  });
  var oppositeSideMap = {
    left: "right",
    right: "left",
    bottom: "top",
    top: "bottom"
  };
  function clamp2(start, value, end) {
    return max(start, min(value, end));
  }
  function evaluate(value, param) {
    return typeof value === "function" ? value(param) : value;
  }
  function getSide(placement) {
    return placement.split("-")[0];
  }
  function getAlignment(placement) {
    return placement.split("-")[1];
  }
  function getOppositeAxis(axis) {
    return axis === "x" ? "y" : "x";
  }
  function getAxisLength(axis) {
    return axis === "y" ? "height" : "width";
  }
  function getSideAxis(placement) {
    const firstChar = placement[0];
    return firstChar === "t" || firstChar === "b" ? "y" : "x";
  }
  function getAlignmentAxis(placement) {
    return getOppositeAxis(getSideAxis(placement));
  }
  function getAlignmentSides(placement, rects, rtl) {
    if (rtl === void 0) {
      rtl = false;
    }
    const alignment = getAlignment(placement);
    const alignmentAxis = getAlignmentAxis(placement);
    const length = getAxisLength(alignmentAxis);
    let mainAlignmentSide = alignmentAxis === "x" ? alignment === (rtl ? "end" : "start") ? "right" : "left" : alignment === "start" ? "bottom" : "top";
    if (rects.reference[length] > rects.floating[length]) {
      mainAlignmentSide = getOppositePlacement(mainAlignmentSide);
    }
    return [mainAlignmentSide, getOppositePlacement(mainAlignmentSide)];
  }
  function getExpandedPlacements(placement) {
    const oppositePlacement = getOppositePlacement(placement);
    return [getOppositeAlignmentPlacement(placement), oppositePlacement, getOppositeAlignmentPlacement(oppositePlacement)];
  }
  function getOppositeAlignmentPlacement(placement) {
    return placement.includes("start") ? placement.replace("start", "end") : placement.replace("end", "start");
  }
  var lrPlacement = ["left", "right"];
  var rlPlacement = ["right", "left"];
  var tbPlacement = ["top", "bottom"];
  var btPlacement = ["bottom", "top"];
  function getSideList(side, isStart, rtl) {
    switch (side) {
      case "top":
      case "bottom":
        if (rtl) return isStart ? rlPlacement : lrPlacement;
        return isStart ? lrPlacement : rlPlacement;
      case "left":
      case "right":
        return isStart ? tbPlacement : btPlacement;
      default:
        return [];
    }
  }
  function getOppositeAxisPlacements(placement, flipAlignment, direction, rtl) {
    const alignment = getAlignment(placement);
    let list2 = getSideList(getSide(placement), direction === "start", rtl);
    if (alignment) {
      list2 = list2.map((side) => side + "-" + alignment);
      if (flipAlignment) {
        list2 = list2.concat(list2.map(getOppositeAlignmentPlacement));
      }
    }
    return list2;
  }
  function getOppositePlacement(placement) {
    const side = getSide(placement);
    return oppositeSideMap[side] + placement.slice(side.length);
  }
  function expandPaddingObject(padding) {
    var _padding$top, _padding$right, _padding$bottom, _padding$left;
    return {
      top: (_padding$top = padding.top) != null ? _padding$top : 0,
      right: (_padding$right = padding.right) != null ? _padding$right : 0,
      bottom: (_padding$bottom = padding.bottom) != null ? _padding$bottom : 0,
      left: (_padding$left = padding.left) != null ? _padding$left : 0
    };
  }
  function getPaddingObject(padding) {
    return typeof padding !== "number" ? expandPaddingObject(padding) : {
      top: padding,
      right: padding,
      bottom: padding,
      left: padding
    };
  }
  function rectToClientRect(rect) {
    const {
      x,
      y,
      width,
      height
    } = rect;
    return {
      width,
      height,
      top: y,
      left: x,
      right: x + width,
      bottom: y + height,
      x,
      y
    };
  }

  // node_modules/@floating-ui/core/dist/floating-ui.core.mjs
  function computeCoordsFromPlacement(_ref, placement, rtl) {
    let {
      reference,
      floating
    } = _ref;
    const sideAxis = getSideAxis(placement);
    const alignmentAxis = getAlignmentAxis(placement);
    const alignLength = getAxisLength(alignmentAxis);
    const side = getSide(placement);
    const isVertical = sideAxis === "y";
    const commonX = reference.x + reference.width / 2 - floating.width / 2;
    const commonY = reference.y + reference.height / 2 - floating.height / 2;
    const commonAlign = reference[alignLength] / 2 - floating[alignLength] / 2;
    let coords;
    switch (side) {
      case "top":
        coords = {
          x: commonX,
          y: reference.y - floating.height
        };
        break;
      case "bottom":
        coords = {
          x: commonX,
          y: reference.y + reference.height
        };
        break;
      case "right":
        coords = {
          x: reference.x + reference.width,
          y: commonY
        };
        break;
      case "left":
        coords = {
          x: reference.x - floating.width,
          y: commonY
        };
        break;
      default:
        coords = {
          x: reference.x,
          y: reference.y
        };
    }
    const alignment = getAlignment(placement);
    if (alignment) {
      coords[alignmentAxis] += commonAlign * (alignment === "end" ? 1 : -1) * (rtl && isVertical ? -1 : 1);
    }
    return coords;
  }
  async function detectOverflow(state, options) {
    var _await$platform$isEle;
    if (options === void 0) {
      options = {};
    }
    const {
      x,
      y,
      platform: platform2,
      rects,
      elements,
      strategy
    } = state;
    const {
      boundary = "clippingAncestors",
      rootBoundary = "viewport",
      elementContext = "floating",
      altBoundary = false,
      padding = 0
    } = evaluate(options, state);
    const paddingObject = getPaddingObject(padding);
    const altContext = elementContext === "floating" ? "reference" : "floating";
    const element = elements[altBoundary ? altContext : elementContext];
    const clippingClientRect = rectToClientRect(await platform2.getClippingRect({
      element: ((_await$platform$isEle = await (platform2.isElement == null ? void 0 : platform2.isElement(element))) != null ? _await$platform$isEle : true) ? element : element.contextElement || await (platform2.getDocumentElement == null ? void 0 : platform2.getDocumentElement(elements.floating)),
      boundary,
      rootBoundary,
      strategy
    }));
    const rect = elementContext === "floating" ? {
      x,
      y,
      width: rects.floating.width,
      height: rects.floating.height
    } : rects.reference;
    const offsetParent = await (platform2.getOffsetParent == null ? void 0 : platform2.getOffsetParent(elements.floating));
    const offsetScale = await (platform2.isElement == null ? void 0 : platform2.isElement(offsetParent)) && await (platform2.getScale == null ? void 0 : platform2.getScale(offsetParent)) || {
      x: 1,
      y: 1
    };
    const elementClientRect = rectToClientRect(platform2.convertOffsetParentRelativeRectToViewportRelativeRect ? await platform2.convertOffsetParentRelativeRectToViewportRelativeRect({
      elements,
      rect,
      offsetParent,
      strategy
    }) : rect);
    return {
      top: (clippingClientRect.top - elementClientRect.top + paddingObject.top) / offsetScale.y,
      bottom: (elementClientRect.bottom - clippingClientRect.bottom + paddingObject.bottom) / offsetScale.y,
      left: (clippingClientRect.left - elementClientRect.left + paddingObject.left) / offsetScale.x,
      right: (elementClientRect.right - clippingClientRect.right + paddingObject.right) / offsetScale.x
    };
  }
  var MAX_RESET_COUNT = 50;
  var computePosition = async (reference, floating, config) => {
    const {
      placement = "bottom",
      strategy = "absolute",
      middleware = [],
      platform: platform2
    } = config;
    const platformWithDetectOverflow = platform2.detectOverflow ? platform2 : {
      ...platform2,
      detectOverflow
    };
    const rtl = await (platform2.isRTL == null ? void 0 : platform2.isRTL(floating));
    let rects = await platform2.getElementRects({
      reference,
      floating,
      strategy
    });
    let {
      x,
      y
    } = computeCoordsFromPlacement(rects, placement, rtl);
    let statefulPlacement = placement;
    let resetCount = 0;
    const middlewareData = {};
    for (let i = 0; i < middleware.length; i++) {
      const currentMiddleware = middleware[i];
      if (!currentMiddleware) {
        continue;
      }
      const {
        name,
        fn
      } = currentMiddleware;
      const {
        x: nextX,
        y: nextY,
        data,
        reset
      } = await fn({
        x,
        y,
        initialPlacement: placement,
        placement: statefulPlacement,
        strategy,
        middlewareData,
        rects,
        platform: platformWithDetectOverflow,
        elements: {
          reference,
          floating
        }
      });
      x = nextX != null ? nextX : x;
      y = nextY != null ? nextY : y;
      middlewareData[name] = {
        ...middlewareData[name],
        ...data
      };
      if (reset && resetCount < MAX_RESET_COUNT) {
        resetCount++;
        if (typeof reset === "object") {
          if (reset.placement) {
            statefulPlacement = reset.placement;
          }
          if (reset.rects) {
            rects = reset.rects === true ? await platform2.getElementRects({
              reference,
              floating,
              strategy
            }) : reset.rects;
          }
          ({
            x,
            y
          } = computeCoordsFromPlacement(rects, statefulPlacement, rtl));
        }
        i = -1;
      }
    }
    return {
      x,
      y,
      placement: statefulPlacement,
      strategy,
      middlewareData
    };
  };
  var arrow = (options) => ({
    name: "arrow",
    options,
    async fn(state) {
      const {
        x,
        y,
        placement,
        rects,
        platform: platform2,
        elements,
        middlewareData
      } = state;
      const {
        element,
        padding = 0
      } = evaluate(options, state) || {};
      if (element == null) {
        return {};
      }
      const paddingObject = getPaddingObject(padding);
      const coords = {
        x,
        y
      };
      const axis = getAlignmentAxis(placement);
      const length = getAxisLength(axis);
      const arrowDimensions = await platform2.getDimensions(element);
      const isYAxis = axis === "y";
      const minProp = isYAxis ? "top" : "left";
      const maxProp = isYAxis ? "bottom" : "right";
      const clientProp = isYAxis ? "clientHeight" : "clientWidth";
      const endDiff = rects.reference[length] + rects.reference[axis] - coords[axis] - rects.floating[length];
      const startDiff = coords[axis] - rects.reference[axis];
      const arrowOffsetParent = await (platform2.getOffsetParent == null ? void 0 : platform2.getOffsetParent(element));
      let clientSize = arrowOffsetParent ? arrowOffsetParent[clientProp] : 0;
      if (!clientSize || !await (platform2.isElement == null ? void 0 : platform2.isElement(arrowOffsetParent))) {
        clientSize = elements.floating[clientProp] || rects.floating[length];
      }
      const centerToReference = endDiff / 2 - startDiff / 2;
      const largestPossiblePadding = clientSize / 2 - arrowDimensions[length] / 2 - 1;
      const minPadding = min(paddingObject[minProp], largestPossiblePadding);
      const maxPadding = min(paddingObject[maxProp], largestPossiblePadding);
      const max2 = clientSize - arrowDimensions[length] - maxPadding;
      const center = clientSize / 2 - arrowDimensions[length] / 2 + centerToReference;
      const offset3 = clamp2(minPadding, center, max2);
      const shouldAddOffset = !middlewareData.arrow && getAlignment(placement) != null && center !== offset3 && rects.reference[length] / 2 - (center < minPadding ? minPadding : maxPadding) - arrowDimensions[length] / 2 < 0;
      const alignmentOffset = shouldAddOffset ? center < minPadding ? center - minPadding : center - max2 : 0;
      return {
        [axis]: coords[axis] + alignmentOffset,
        data: {
          [axis]: offset3,
          centerOffset: center - offset3 - alignmentOffset,
          ...shouldAddOffset && {
            alignmentOffset
          }
        },
        reset: shouldAddOffset
      };
    }
  });
  var flip = function(options) {
    if (options === void 0) {
      options = {};
    }
    return {
      name: "flip",
      options,
      async fn(state) {
        var _middlewareData$arrow, _middlewareData$flip;
        const {
          placement,
          middlewareData,
          rects,
          initialPlacement,
          platform: platform2,
          elements
        } = state;
        const {
          mainAxis: checkMainAxis = true,
          crossAxis: checkCrossAxis = true,
          fallbackPlacements: specifiedFallbackPlacements,
          fallbackStrategy = "bestFit",
          fallbackAxisSideDirection = "none",
          flipAlignment = true,
          ...detectOverflowOptions
        } = evaluate(options, state);
        if ((_middlewareData$arrow = middlewareData.arrow) != null && _middlewareData$arrow.alignmentOffset) {
          return {};
        }
        const side = getSide(placement);
        const initialSideAxis = getSideAxis(initialPlacement);
        const isBasePlacement = getSide(initialPlacement) === initialPlacement;
        const rtl = await (platform2.isRTL == null ? void 0 : platform2.isRTL(elements.floating));
        const fallbackPlacements = specifiedFallbackPlacements || (isBasePlacement || !flipAlignment ? [getOppositePlacement(initialPlacement)] : getExpandedPlacements(initialPlacement));
        const hasFallbackAxisSideDirection = fallbackAxisSideDirection !== "none";
        if (!specifiedFallbackPlacements && hasFallbackAxisSideDirection) {
          fallbackPlacements.push(...getOppositeAxisPlacements(initialPlacement, flipAlignment, fallbackAxisSideDirection, rtl));
        }
        const placements2 = [initialPlacement, ...fallbackPlacements];
        const overflow = await platform2.detectOverflow(state, detectOverflowOptions);
        const overflows = [];
        let overflowsData = ((_middlewareData$flip = middlewareData.flip) == null ? void 0 : _middlewareData$flip.overflows) || [];
        if (checkMainAxis) {
          overflows.push(overflow[side]);
        }
        if (checkCrossAxis) {
          const sides2 = getAlignmentSides(placement, rects, rtl);
          overflows.push(overflow[sides2[0]], overflow[sides2[1]]);
        }
        overflowsData = [...overflowsData, {
          placement,
          overflows
        }];
        if (!overflows.every((side2) => side2 <= 0)) {
          var _middlewareData$flip2, _overflowsData$filter;
          const nextIndex = (((_middlewareData$flip2 = middlewareData.flip) == null ? void 0 : _middlewareData$flip2.index) || 0) + 1;
          const nextPlacement = placements2[nextIndex];
          if (nextPlacement) {
            const ignoreCrossAxisOverflow = checkCrossAxis === "alignment" ? initialSideAxis !== getSideAxis(nextPlacement) : false;
            if (!ignoreCrossAxisOverflow || // We leave the current main axis only if every placement on that axis
            // overflows the main axis.
            overflowsData.every((d) => getSideAxis(d.placement) === initialSideAxis ? d.overflows[0] > 0 : true)) {
              return {
                data: {
                  index: nextIndex,
                  overflows: overflowsData
                },
                reset: {
                  placement: nextPlacement
                }
              };
            }
          }
          let resetPlacement = (_overflowsData$filter = overflowsData.filter((d) => d.overflows[0] <= 0).sort((a, b) => a.overflows[1] - b.overflows[1])[0]) == null ? void 0 : _overflowsData$filter.placement;
          if (!resetPlacement) {
            switch (fallbackStrategy) {
              case "bestFit": {
                var _overflowsData$filter2;
                const placement2 = (_overflowsData$filter2 = overflowsData.filter((d) => {
                  if (hasFallbackAxisSideDirection) {
                    const currentSideAxis = getSideAxis(d.placement);
                    return currentSideAxis === initialSideAxis || // Create a bias to the `y` side axis due to horizontal
                    // reading directions favoring greater width.
                    currentSideAxis === "y";
                  }
                  return true;
                }).map((d) => [d.placement, d.overflows.filter((overflow2) => overflow2 > 0).reduce((acc, overflow2) => acc + overflow2, 0)]).sort((a, b) => a[1] - b[1])[0]) == null ? void 0 : _overflowsData$filter2[0];
                if (placement2) {
                  resetPlacement = placement2;
                }
                break;
              }
              case "initialPlacement":
                resetPlacement = initialPlacement;
                break;
            }
          }
          if (placement !== resetPlacement) {
            return {
              reset: {
                placement: resetPlacement
              }
            };
          }
        }
        return {};
      }
    };
  };
  var originSides = /* @__PURE__ */ new Set(["left", "top"]);
  async function convertValueToCoords(state, options) {
    const {
      placement,
      platform: platform2,
      elements
    } = state;
    const rtl = await (platform2.isRTL == null ? void 0 : platform2.isRTL(elements.floating));
    const side = getSide(placement);
    const alignment = getAlignment(placement);
    const isVertical = getSideAxis(placement) === "y";
    const mainAxisMulti = originSides.has(side) ? -1 : 1;
    const crossAxisMulti = rtl && isVertical ? -1 : 1;
    const rawValue = evaluate(options, state);
    let {
      mainAxis,
      crossAxis,
      alignmentAxis
    } = typeof rawValue === "number" ? {
      mainAxis: rawValue,
      crossAxis: 0,
      alignmentAxis: null
    } : {
      mainAxis: rawValue.mainAxis || 0,
      crossAxis: rawValue.crossAxis || 0,
      alignmentAxis: rawValue.alignmentAxis
    };
    if (alignment && typeof alignmentAxis === "number") {
      crossAxis = alignment === "end" ? alignmentAxis * -1 : alignmentAxis;
    }
    return isVertical ? {
      x: crossAxis * crossAxisMulti,
      y: mainAxis * mainAxisMulti
    } : {
      x: mainAxis * mainAxisMulti,
      y: crossAxis * crossAxisMulti
    };
  }
  var offset = function(options) {
    if (options === void 0) {
      options = 0;
    }
    return {
      name: "offset",
      options,
      async fn(state) {
        var _middlewareData$offse, _middlewareData$arrow;
        const {
          x,
          y,
          placement,
          middlewareData
        } = state;
        const diffCoords = await convertValueToCoords(state, options);
        if (placement === ((_middlewareData$offse = middlewareData.offset) == null ? void 0 : _middlewareData$offse.placement) && (_middlewareData$arrow = middlewareData.arrow) != null && _middlewareData$arrow.alignmentOffset) {
          return {};
        }
        return {
          x: x + diffCoords.x,
          y: y + diffCoords.y,
          data: {
            ...diffCoords,
            placement
          }
        };
      }
    };
  };
  var shift = function(options) {
    if (options === void 0) {
      options = {};
    }
    return {
      name: "shift",
      options,
      async fn(state) {
        const {
          x,
          y,
          placement,
          platform: platform2
        } = state;
        const {
          mainAxis: checkMainAxis = true,
          crossAxis: checkCrossAxis = false,
          limiter = {
            fn: (_ref) => {
              let {
                x: x2,
                y: y2
              } = _ref;
              return {
                x: x2,
                y: y2
              };
            }
          },
          ...detectOverflowOptions
        } = evaluate(options, state);
        const coords = {
          x,
          y
        };
        const overflow = await platform2.detectOverflow(state, detectOverflowOptions);
        const crossAxis = getSideAxis(placement);
        const mainAxis = getOppositeAxis(crossAxis);
        let mainAxisCoord = coords[mainAxis];
        let crossAxisCoord = coords[crossAxis];
        const clampCoord = (axis, coord) => clamp2(coord + overflow[axis === "y" ? "top" : "left"], coord, coord - overflow[axis === "y" ? "bottom" : "right"]);
        if (checkMainAxis) {
          mainAxisCoord = clampCoord(mainAxis, mainAxisCoord);
        }
        if (checkCrossAxis) {
          crossAxisCoord = clampCoord(crossAxis, crossAxisCoord);
        }
        const limitedCoords = limiter.fn({
          ...state,
          [mainAxis]: mainAxisCoord,
          [crossAxis]: crossAxisCoord
        });
        return {
          ...limitedCoords,
          data: {
            x: limitedCoords.x - x,
            y: limitedCoords.y - y,
            enabled: {
              [mainAxis]: checkMainAxis,
              [crossAxis]: checkCrossAxis
            }
          }
        };
      }
    };
  };
  var size = function(options) {
    if (options === void 0) {
      options = {};
    }
    return {
      name: "size",
      options,
      async fn(state) {
        const {
          placement,
          rects,
          platform: platform2,
          elements
        } = state;
        const {
          apply = () => {
          },
          ...detectOverflowOptions
        } = evaluate(options, state);
        const overflow = await platform2.detectOverflow(state, detectOverflowOptions);
        const side = getSide(placement);
        const alignment = getAlignment(placement);
        const isYAxis = getSideAxis(placement) === "y";
        const {
          width,
          height
        } = rects.floating;
        let heightSide;
        let widthSide;
        if (side === "top" || side === "bottom") {
          heightSide = side;
          widthSide = alignment === (await (platform2.isRTL == null ? void 0 : platform2.isRTL(elements.floating)) ? "start" : "end") ? "left" : "right";
        } else {
          widthSide = side;
          heightSide = alignment === "end" ? "top" : "bottom";
        }
        const maximumClippingHeight = height - overflow.top - overflow.bottom;
        const maximumClippingWidth = width - overflow.left - overflow.right;
        const overflowAvailableHeight = min(height - overflow[heightSide], maximumClippingHeight);
        const overflowAvailableWidth = min(width - overflow[widthSide], maximumClippingWidth);
        const shiftData = state.middlewareData.shift;
        const noShift = !shiftData;
        let availableHeight = overflowAvailableHeight;
        let availableWidth = overflowAvailableWidth;
        if (shiftData != null && shiftData.enabled.x) {
          availableWidth = maximumClippingWidth;
        }
        if (shiftData != null && shiftData.enabled.y) {
          availableHeight = maximumClippingHeight;
        }
        if (noShift && !alignment) {
          if (isYAxis) {
            availableWidth = width - 2 * max(overflow.left, overflow.right);
          } else {
            availableHeight = height - 2 * max(overflow.top, overflow.bottom);
          }
        }
        await apply({
          ...state,
          availableWidth,
          availableHeight
        });
        const nextDimensions = await platform2.getDimensions(elements.floating);
        if (width !== nextDimensions.width || height !== nextDimensions.height) {
          return {
            reset: {
              rects: true
            }
          };
        }
        return {};
      }
    };
  };

  // node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
  function hasWindow() {
    return typeof window !== "undefined";
  }
  function getNodeName(node) {
    if (isNode(node)) {
      return (node.nodeName || "").toLowerCase();
    }
    return "#document";
  }
  function getWindow(node) {
    var _node$ownerDocument;
    return (node == null || (_node$ownerDocument = node.ownerDocument) == null ? void 0 : _node$ownerDocument.defaultView) || window;
  }
  function getDocumentElement(node) {
    var _ref;
    return (_ref = (isNode(node) ? node.ownerDocument : node.document) || window.document) == null ? void 0 : _ref.documentElement;
  }
  function isNode(value) {
    if (!hasWindow()) {
      return false;
    }
    return value instanceof Node || value instanceof getWindow(value).Node;
  }
  function isElement(value) {
    if (!hasWindow()) {
      return false;
    }
    return value instanceof Element || value instanceof getWindow(value).Element;
  }
  function isHTMLElement(value) {
    if (!hasWindow()) {
      return false;
    }
    return value instanceof HTMLElement || value instanceof getWindow(value).HTMLElement;
  }
  function isShadowRoot(value) {
    if (!hasWindow() || typeof ShadowRoot === "undefined") {
      return false;
    }
    return value instanceof ShadowRoot || value instanceof getWindow(value).ShadowRoot;
  }
  function isOverflowElement(element) {
    const {
      overflow,
      overflowX,
      overflowY,
      display
    } = getComputedStyle2(element);
    return /auto|scroll|overlay|hidden|clip/.test(overflow + overflowY + overflowX) && display !== "inline" && display !== "contents";
  }
  function isTableElement(element) {
    return /^(table|td|th)$/.test(getNodeName(element));
  }
  function isTopLayer(element) {
    try {
      if (element.matches(":popover-open")) {
        return true;
      }
    } catch (_e) {
    }
    try {
      return element.matches(":modal");
    } catch (_e) {
      return false;
    }
  }
  var willChangeRe = /transform|translate|scale|rotate|perspective|filter/;
  var containRe = /paint|layout|strict|content/;
  var isNotNone = (value) => !!value && value !== "none";
  var isWebKitValue;
  function isContainingBlock(elementOrCss) {
    const css = isElement(elementOrCss) ? getComputedStyle2(elementOrCss) : elementOrCss;
    return isNotNone(css.transform) || isNotNone(css.translate) || isNotNone(css.scale) || isNotNone(css.rotate) || isNotNone(css.perspective) || !isWebKit() && (isNotNone(css.backdropFilter) || isNotNone(css.filter)) || willChangeRe.test(css.willChange || "") || containRe.test(css.contain || "");
  }
  function getContainingBlock(element) {
    let currentNode = getParentNode(element);
    while (isHTMLElement(currentNode) && !isLastTraversableNode(currentNode)) {
      if (isContainingBlock(currentNode)) {
        return currentNode;
      } else if (isTopLayer(currentNode)) {
        return null;
      }
      currentNode = getParentNode(currentNode);
    }
    return null;
  }
  function isWebKit() {
    if (isWebKitValue == null) {
      isWebKitValue = typeof CSS !== "undefined" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none");
    }
    return isWebKitValue;
  }
  function isLastTraversableNode(node) {
    return /^(html|body|#document)$/.test(getNodeName(node));
  }
  function getComputedStyle2(element) {
    return getWindow(element).getComputedStyle(element);
  }
  function getNodeScroll(element) {
    if (isElement(element)) {
      return {
        scrollLeft: element.scrollLeft,
        scrollTop: element.scrollTop
      };
    }
    return {
      scrollLeft: element.scrollX,
      scrollTop: element.scrollY
    };
  }
  function getParentNode(node) {
    if (getNodeName(node) === "html") {
      return node;
    }
    const result = (
      // Step into the shadow DOM of the parent of a slotted node.
      node.assignedSlot || // DOM Element detected.
      node.parentNode || // ShadowRoot detected.
      isShadowRoot(node) && node.host || // Fallback.
      getDocumentElement(node)
    );
    return isShadowRoot(result) ? result.host : result;
  }
  function getNearestOverflowAncestor(node) {
    const parentNode = getParentNode(node);
    if (isLastTraversableNode(parentNode)) {
      return (node.ownerDocument || node).body;
    }
    if (isHTMLElement(parentNode) && isOverflowElement(parentNode)) {
      return parentNode;
    }
    return getNearestOverflowAncestor(parentNode);
  }
  function getOverflowAncestors(node, list2, traverseIframes) {
    var _node$ownerDocument2;
    if (list2 === void 0) {
      list2 = [];
    }
    if (traverseIframes === void 0) {
      traverseIframes = true;
    }
    const scrollableAncestor = getNearestOverflowAncestor(node);
    const isBody = scrollableAncestor === ((_node$ownerDocument2 = node.ownerDocument) == null ? void 0 : _node$ownerDocument2.body);
    const win = getWindow(scrollableAncestor);
    if (isBody) {
      const frameElement = getFrameElement(win);
      return list2.concat(win, win.visualViewport || [], isOverflowElement(scrollableAncestor) ? scrollableAncestor : [], frameElement && traverseIframes ? getOverflowAncestors(frameElement) : []);
    } else {
      return list2.concat(scrollableAncestor, getOverflowAncestors(scrollableAncestor, [], traverseIframes));
    }
  }
  function getFrameElement(win) {
    return win.parent && Object.getPrototypeOf(win.parent) ? win.frameElement : null;
  }

  // node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
  function getCssDimensions(element) {
    const css = getComputedStyle2(element);
    let width = parseFloat(css.width) || 0;
    let height = parseFloat(css.height) || 0;
    const hasOffset = isHTMLElement(element);
    const offsetWidth = hasOffset ? element.offsetWidth : width;
    const offsetHeight = hasOffset ? element.offsetHeight : height;
    const shouldFallback = round(width) !== offsetWidth || round(height) !== offsetHeight;
    if (shouldFallback) {
      width = offsetWidth;
      height = offsetHeight;
    }
    return {
      width,
      height,
      $: shouldFallback
    };
  }
  function unwrapElement(element) {
    return !isElement(element) ? element.contextElement : element;
  }
  function getScale(element) {
    const domElement = unwrapElement(element);
    if (!isHTMLElement(domElement)) {
      return createCoords(1);
    }
    const rect = domElement.getBoundingClientRect();
    const {
      width,
      height,
      $
    } = getCssDimensions(domElement);
    let x = ($ ? round(rect.width) : rect.width) / width;
    let y = ($ ? round(rect.height) : rect.height) / height;
    if (!x || !Number.isFinite(x)) {
      x = 1;
    }
    if (!y || !Number.isFinite(y)) {
      y = 1;
    }
    return {
      x,
      y
    };
  }
  var noOffsets = /* @__PURE__ */ createCoords(0);
  function getVisualOffsets(element) {
    const win = getWindow(element);
    if (!isWebKit() || !win.visualViewport) {
      return noOffsets;
    }
    return {
      x: win.visualViewport.offsetLeft,
      y: win.visualViewport.offsetTop
    };
  }
  function shouldAddVisualOffsets(element, isFixed, floatingOffsetParent) {
    if (isFixed === void 0) {
      isFixed = false;
    }
    return !!floatingOffsetParent && isFixed && floatingOffsetParent === getWindow(element);
  }
  function getBoundingClientRect(element, includeScale, isFixedStrategy, offsetParent) {
    if (includeScale === void 0) {
      includeScale = false;
    }
    if (isFixedStrategy === void 0) {
      isFixedStrategy = false;
    }
    const clientRect = element.getBoundingClientRect();
    const domElement = unwrapElement(element);
    let scale2 = createCoords(1);
    if (includeScale) {
      if (offsetParent) {
        if (isElement(offsetParent)) {
          scale2 = getScale(offsetParent);
        }
      } else {
        scale2 = getScale(element);
      }
    }
    const visualOffsets = shouldAddVisualOffsets(domElement, isFixedStrategy, offsetParent) ? getVisualOffsets(domElement) : createCoords(0);
    let x = (clientRect.left + visualOffsets.x) / scale2.x;
    let y = (clientRect.top + visualOffsets.y) / scale2.y;
    let width = clientRect.width / scale2.x;
    let height = clientRect.height / scale2.y;
    if (domElement && offsetParent) {
      const win = getWindow(domElement);
      const offsetWin = isElement(offsetParent) ? getWindow(offsetParent) : offsetParent;
      let currentWin = win;
      let currentIFrame = getFrameElement(currentWin);
      while (currentIFrame && offsetWin !== currentWin) {
        const iframeScale = getScale(currentIFrame);
        const iframeRect = currentIFrame.getBoundingClientRect();
        const css = getComputedStyle2(currentIFrame);
        const left = iframeRect.left + (currentIFrame.clientLeft + parseFloat(css.paddingLeft)) * iframeScale.x;
        const top = iframeRect.top + (currentIFrame.clientTop + parseFloat(css.paddingTop)) * iframeScale.y;
        x *= iframeScale.x;
        y *= iframeScale.y;
        width *= iframeScale.x;
        height *= iframeScale.y;
        x += left;
        y += top;
        currentWin = getWindow(currentIFrame);
        currentIFrame = getFrameElement(currentWin);
      }
    }
    return rectToClientRect({
      width,
      height,
      x,
      y
    });
  }
  function getWindowScrollBarX(element, rect) {
    const leftScroll = getNodeScroll(element).scrollLeft;
    if (!rect) {
      return getBoundingClientRect(getDocumentElement(element)).left + leftScroll;
    }
    return rect.left + leftScroll;
  }
  function getHTMLOffset(documentElement, scroll) {
    const htmlRect = documentElement.getBoundingClientRect();
    const x = htmlRect.left + scroll.scrollLeft - getWindowScrollBarX(documentElement, htmlRect);
    const y = htmlRect.top + scroll.scrollTop;
    return {
      x,
      y
    };
  }
  function convertOffsetParentRelativeRectToViewportRelativeRect(_ref) {
    let {
      elements,
      rect,
      offsetParent,
      strategy
    } = _ref;
    const isFixed = strategy === "fixed";
    const documentElement = getDocumentElement(offsetParent);
    const topLayer = elements ? isTopLayer(elements.floating) : false;
    if (offsetParent === documentElement || topLayer && isFixed) {
      return rect;
    }
    let scroll = {
      scrollLeft: 0,
      scrollTop: 0
    };
    let scale2 = createCoords(1);
    const offsets = createCoords(0);
    const isOffsetParentAnElement = isHTMLElement(offsetParent);
    if (isOffsetParentAnElement || !isFixed) {
      if (getNodeName(offsetParent) !== "body" || isOverflowElement(documentElement)) {
        scroll = getNodeScroll(offsetParent);
      }
      if (isOffsetParentAnElement) {
        const offsetRect = getBoundingClientRect(offsetParent);
        scale2 = getScale(offsetParent);
        offsets.x = offsetRect.x + offsetParent.clientLeft;
        offsets.y = offsetRect.y + offsetParent.clientTop;
      }
    }
    const htmlOffset = documentElement && !isOffsetParentAnElement && !isFixed ? getHTMLOffset(documentElement, scroll) : createCoords(0);
    return {
      width: rect.width * scale2.x,
      height: rect.height * scale2.y,
      x: rect.x * scale2.x - scroll.scrollLeft * scale2.x + offsets.x + htmlOffset.x,
      y: rect.y * scale2.y - scroll.scrollTop * scale2.y + offsets.y + htmlOffset.y
    };
  }
  function getClientRects(element) {
    return element.getClientRects ? Array.from(element.getClientRects()) : [];
  }
  function getDocumentRect(html) {
    const scroll = getNodeScroll(html);
    const body = html.ownerDocument.body;
    const width = max(html.scrollWidth, html.clientWidth, body.scrollWidth, body.clientWidth);
    const height = max(html.scrollHeight, html.clientHeight, body.scrollHeight, body.clientHeight);
    let x = -scroll.scrollLeft + getWindowScrollBarX(html);
    const y = -scroll.scrollTop;
    if (getComputedStyle2(body).direction === "rtl") {
      x += max(html.clientWidth, body.clientWidth) - width;
    }
    return {
      width,
      height,
      x,
      y
    };
  }
  var SCROLLBAR_MAX = 25;
  function getViewportRect(element, strategy, rootBoundary) {
    if (rootBoundary === void 0) {
      rootBoundary = "viewport";
    }
    const isLayoutViewport = rootBoundary === "layoutViewport";
    const win = getWindow(element);
    const html = getDocumentElement(element);
    const visualViewport = win.visualViewport;
    let width = html.clientWidth;
    let height = html.clientHeight;
    let x = 0;
    let y = 0;
    if (visualViewport) {
      const layoutRelativeClientCoords = !isWebKit() || strategy === "fixed";
      if (isLayoutViewport) {
        if (!layoutRelativeClientCoords) {
          x = -visualViewport.offsetLeft;
          y = -visualViewport.offsetTop;
        }
      } else {
        width = visualViewport.width;
        height = visualViewport.height;
        if (layoutRelativeClientCoords) {
          x = visualViewport.offsetLeft;
          y = visualViewport.offsetTop;
        }
      }
    }
    const windowScrollbarX = getWindowScrollBarX(html);
    if (windowScrollbarX <= 0) {
      const doc = html.ownerDocument;
      const body = doc.body;
      const bodyStyles = getComputedStyle(body);
      const bodyMarginInline = doc.compatMode === "CSS1Compat" ? parseFloat(bodyStyles.marginLeft) + parseFloat(bodyStyles.marginRight) || 0 : 0;
      const reservedWidth = Math.abs(html.clientWidth - body.clientWidth - bodyMarginInline);
      const gutter = getComputedStyle(html).scrollbarGutter === "stable both-edges" ? reservedWidth / 2 : reservedWidth;
      if (gutter <= SCROLLBAR_MAX) {
        width -= gutter;
      }
    }
    return {
      width,
      height,
      x,
      y
    };
  }
  function getInnerBoundingClientRect(element, strategy) {
    const clientRect = getBoundingClientRect(element, true, strategy === "fixed");
    const top = clientRect.top + element.clientTop;
    const left = clientRect.left + element.clientLeft;
    const scale2 = getScale(element);
    const width = element.clientWidth * scale2.x;
    const height = element.clientHeight * scale2.y;
    const x = left * scale2.x;
    const y = top * scale2.y;
    return {
      width,
      height,
      x,
      y
    };
  }
  function getClientRectFromClippingAncestor(element, clippingAncestor, strategy) {
    let rect;
    if (clippingAncestor === "viewport" || clippingAncestor === "layoutViewport") {
      rect = getViewportRect(element, strategy, clippingAncestor);
    } else if (clippingAncestor === "document") {
      rect = getDocumentRect(getDocumentElement(element));
    } else if (isElement(clippingAncestor)) {
      rect = getInnerBoundingClientRect(clippingAncestor, strategy);
    } else {
      const visualOffsets = getVisualOffsets(element);
      rect = {
        x: clippingAncestor.x - visualOffsets.x,
        y: clippingAncestor.y - visualOffsets.y,
        width: clippingAncestor.width,
        height: clippingAncestor.height
      };
    }
    return rectToClientRect(rect);
  }
  function getClippingElementAncestors(element, cache2) {
    const cachedResult = cache2.get(element);
    if (cachedResult) {
      return cachedResult;
    }
    let result = getOverflowAncestors(element, [], false).filter((el) => isElement(el) && getNodeName(el) !== "body");
    let lastKeptComputedStyle = null;
    const elementIsFixed = getComputedStyle2(element).position === "fixed";
    let currentNode = elementIsFixed ? getParentNode(element) : element;
    while (isElement(currentNode) && !isLastTraversableNode(currentNode)) {
      const computedStyle = getComputedStyle2(currentNode);
      const currentNodeIsContaining = isContainingBlock(currentNode);
      const lastPosition = lastKeptComputedStyle ? lastKeptComputedStyle.position : elementIsFixed ? "fixed" : "";
      const shouldDropCurrentNode = !currentNodeIsContaining && (lastPosition === "fixed" || lastPosition === "absolute" && computedStyle.position === "static");
      if (shouldDropCurrentNode) {
        result = result.filter((ancestor) => ancestor !== currentNode);
      } else {
        lastKeptComputedStyle = computedStyle;
      }
      currentNode = getParentNode(currentNode);
    }
    cache2.set(element, result);
    return result;
  }
  function getClippingRect(_ref) {
    let {
      element,
      boundary,
      rootBoundary,
      strategy
    } = _ref;
    const elementClippingAncestors = boundary === "clippingAncestors" ? isTopLayer(element) ? [] : getClippingElementAncestors(element, this._c) : [].concat(boundary);
    const clippingAncestors = [...elementClippingAncestors, rootBoundary];
    const firstRect = getClientRectFromClippingAncestor(element, clippingAncestors[0], strategy);
    let top = firstRect.top;
    let right = firstRect.right;
    let bottom = firstRect.bottom;
    let left = firstRect.left;
    for (let i = 1; i < clippingAncestors.length; i++) {
      const rect = getClientRectFromClippingAncestor(element, clippingAncestors[i], strategy);
      top = max(rect.top, top);
      right = min(rect.right, right);
      bottom = min(rect.bottom, bottom);
      left = max(rect.left, left);
    }
    return {
      width: right - left,
      height: bottom - top,
      x: left,
      y: top
    };
  }
  function getDimensions(element) {
    const {
      width,
      height
    } = getCssDimensions(element);
    return {
      width,
      height
    };
  }
  function getRectRelativeToOffsetParent(element, offsetParent, strategy) {
    const isOffsetParentAnElement = isHTMLElement(offsetParent);
    const documentElement = getDocumentElement(offsetParent);
    const isFixed = strategy === "fixed";
    const rect = getBoundingClientRect(element, true, isFixed, offsetParent);
    let scroll = {
      scrollLeft: 0,
      scrollTop: 0
    };
    const offsets = createCoords(0);
    if (isOffsetParentAnElement || !isFixed) {
      if (getNodeName(offsetParent) !== "body" || isOverflowElement(documentElement)) {
        scroll = getNodeScroll(offsetParent);
      }
      if (isOffsetParentAnElement) {
        const offsetRect = getBoundingClientRect(offsetParent, true, isFixed, offsetParent);
        offsets.x = offsetRect.x + offsetParent.clientLeft;
        offsets.y = offsetRect.y + offsetParent.clientTop;
      }
    }
    if (!isOffsetParentAnElement && documentElement) {
      offsets.x = getWindowScrollBarX(documentElement);
    }
    const htmlOffset = documentElement && !isOffsetParentAnElement && !isFixed ? getHTMLOffset(documentElement, scroll) : createCoords(0);
    const x = rect.left + scroll.scrollLeft - offsets.x - htmlOffset.x;
    const y = rect.top + scroll.scrollTop - offsets.y - htmlOffset.y;
    return {
      x,
      y,
      width: rect.width,
      height: rect.height
    };
  }
  function isStaticPositioned(element) {
    return getComputedStyle2(element).position === "static";
  }
  function getTrueOffsetParent(element, polyfill) {
    if (!isHTMLElement(element) || getComputedStyle2(element).position === "fixed") {
      return null;
    }
    if (polyfill) {
      return polyfill(element);
    }
    let rawOffsetParent = element.offsetParent;
    if (getDocumentElement(element) === rawOffsetParent) {
      rawOffsetParent = rawOffsetParent.ownerDocument.body;
    }
    return rawOffsetParent;
  }
  function getOffsetParent(element, polyfill) {
    const win = getWindow(element);
    if (isTopLayer(element)) {
      return win;
    }
    if (!isHTMLElement(element)) {
      let svgOffsetParent = getParentNode(element);
      while (svgOffsetParent && !isLastTraversableNode(svgOffsetParent)) {
        if (isElement(svgOffsetParent) && !isStaticPositioned(svgOffsetParent)) {
          return svgOffsetParent;
        }
        svgOffsetParent = getParentNode(svgOffsetParent);
      }
      return win;
    }
    let offsetParent = getTrueOffsetParent(element, polyfill);
    while (offsetParent && isTableElement(offsetParent) && isStaticPositioned(offsetParent)) {
      offsetParent = getTrueOffsetParent(offsetParent, polyfill);
    }
    if (offsetParent && isLastTraversableNode(offsetParent) && isStaticPositioned(offsetParent) && !isContainingBlock(offsetParent)) {
      return win;
    }
    return offsetParent || getContainingBlock(element) || win;
  }
  var getElementRects = async function(data) {
    const getOffsetParentFn = this.getOffsetParent || getOffsetParent;
    const getDimensionsFn = this.getDimensions;
    const floatingDimensions = await getDimensionsFn(data.floating);
    return {
      reference: getRectRelativeToOffsetParent(data.reference, await getOffsetParentFn(data.floating), data.strategy),
      floating: {
        x: 0,
        y: 0,
        width: floatingDimensions.width,
        height: floatingDimensions.height
      }
    };
  };
  function isRTL(element) {
    return getComputedStyle2(element).direction === "rtl";
  }
  var platform = {
    convertOffsetParentRelativeRectToViewportRelativeRect,
    getDocumentElement,
    getClippingRect,
    getOffsetParent,
    getElementRects,
    getClientRects,
    getDimensions,
    getScale,
    isElement,
    isRTL
  };
  function rectsAreEqual(a, b) {
    return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
  }
  function observeMove(element, onMove, ancestorResize) {
    let io = null;
    let timeoutId;
    const root = getDocumentElement(element);
    function cleanup() {
      var _io;
      clearTimeout(timeoutId);
      (_io = io) == null || _io.disconnect();
      io = null;
    }
    function refresh(skip, threshold) {
      if (skip === void 0) {
        skip = false;
      }
      if (threshold === void 0) {
        threshold = 1;
      }
      cleanup();
      const elementRectForRootMargin = element.getBoundingClientRect();
      const {
        left,
        top,
        width,
        height
      } = elementRectForRootMargin;
      if (!skip) {
        onMove();
      }
      if (!width || !height) {
        return;
      }
      const insetTop = floor(top);
      const insetRight = floor(root.clientWidth - (left + width));
      const insetBottom = floor(root.clientHeight - (top + height));
      const insetLeft = floor(left);
      const rootMargin = -insetTop + "px " + -insetRight + "px " + -insetBottom + "px " + -insetLeft + "px";
      const options = {
        rootMargin,
        threshold: max(0, min(1, threshold)) || 1
      };
      let isFirstUpdate = true;
      function handleObserve(entries) {
        const ratio = entries[0].intersectionRatio;
        if (!rectsAreEqual(elementRectForRootMargin, element.getBoundingClientRect())) {
          return refresh();
        }
        if (ratio !== threshold) {
          if (!isFirstUpdate) {
            return refresh();
          }
          if (!ratio) {
            timeoutId = setTimeout(() => {
              refresh(false, 1e-7);
            }, 1e3);
          } else {
            refresh(false, ratio);
          }
        }
        isFirstUpdate = false;
      }
      try {
        io = new IntersectionObserver(handleObserve, {
          ...options,
          // Handle <iframe>s
          root: root.ownerDocument
        });
      } catch (_e) {
        io = new IntersectionObserver(handleObserve, options);
      }
      io.observe(element);
    }
    const win = getWindow(element);
    const handleResize = () => refresh(ancestorResize);
    win.addEventListener("resize", handleResize);
    refresh(true);
    return () => {
      win.removeEventListener("resize", handleResize);
      cleanup();
    };
  }
  function autoUpdate(reference, floating, update2, options) {
    if (options === void 0) {
      options = {};
    }
    const {
      ancestorScroll = true,
      ancestorResize = true,
      elementResize = typeof ResizeObserver === "function",
      layoutShift = typeof IntersectionObserver === "function",
      animationFrame = false
    } = options;
    const referenceEl = unwrapElement(reference);
    const ancestors = ancestorScroll || ancestorResize ? [...referenceEl ? getOverflowAncestors(referenceEl) : [], ...floating ? getOverflowAncestors(floating) : []] : [];
    ancestors.forEach((ancestor) => {
      ancestorScroll && ancestor.addEventListener("scroll", update2);
      ancestorResize && ancestor.addEventListener("resize", update2);
    });
    const cleanupIo = referenceEl && layoutShift ? observeMove(referenceEl, update2, ancestorResize) : null;
    let reobserveFrame = -1;
    let resizeObserver = null;
    if (elementResize) {
      resizeObserver = new ResizeObserver((_ref) => {
        let [firstEntry] = _ref;
        if (firstEntry && firstEntry.target === referenceEl && resizeObserver && floating) {
          resizeObserver.unobserve(floating);
          cancelAnimationFrame(reobserveFrame);
          reobserveFrame = requestAnimationFrame(() => {
            var _resizeObserver;
            (_resizeObserver = resizeObserver) == null || _resizeObserver.observe(floating);
          });
        }
        update2();
      });
      if (referenceEl && !animationFrame) {
        resizeObserver.observe(referenceEl);
      }
      if (floating) {
        resizeObserver.observe(floating);
      }
    }
    let frameId;
    let prevRefRect = animationFrame ? getBoundingClientRect(reference) : null;
    if (animationFrame) {
      frameLoop();
    }
    function frameLoop() {
      const nextRefRect = getBoundingClientRect(reference);
      if (prevRefRect && !rectsAreEqual(prevRefRect, nextRefRect)) {
        update2();
      }
      prevRefRect = nextRefRect;
      frameId = requestAnimationFrame(frameLoop);
    }
    update2();
    return () => {
      var _resizeObserver2;
      ancestors.forEach((ancestor) => {
        ancestorScroll && ancestor.removeEventListener("scroll", update2);
        ancestorResize && ancestor.removeEventListener("resize", update2);
      });
      cleanupIo == null || cleanupIo();
      (_resizeObserver2 = resizeObserver) == null || _resizeObserver2.disconnect();
      resizeObserver = null;
      if (animationFrame) {
        cancelAnimationFrame(frameId);
      }
    };
  }
  var offset2 = offset;
  var shift2 = shift;
  var flip2 = flip;
  var size2 = size;
  var arrow2 = arrow;
  var computePosition2 = (reference, floating, options) => {
    const cache2 = /* @__PURE__ */ new Map();
    const mergedOptions = options != null ? options : {};
    const platformWithCache = {
      ...platform,
      ...mergedOptions.platform,
      _c: cache2
    };
    return computePosition(reference, floating, {
      ...mergedOptions,
      platform: platformWithCache
    });
  };

  // src/renderer/place.ts
  var R19 = React20;
  function placementOf(side, align) {
    return align === "center" ? side : side + "-" + align;
  }
  function usePlacement(open, anchor, floating, o) {
    const want = { side: o.side || "bottom", align: o.align || "center" };
    const [placed, setPlaced] = R19.useState(want);
    const opts = useLatest(o);
    useIsoLayoutEffect(() => {
      const a = anchor.current, f = floating.current;
      if (!open || !a || !f) return;
      let alive = true;
      f.style.position = "fixed";
      const update2 = () => {
        const q = opts.current, pad2 = q.padding == null ? 8 : q.padding;
        const mw = [offset2(q.gap == null ? 8 : q.gap), flip2({ padding: pad2 }), shift2({ padding: pad2 })];
        if (q.matchWidth || q.fitHeight) {
          mw.push(size2({
            padding: pad2,
            apply({ rects, availableHeight }) {
              if (q.matchWidth) f.style.minWidth = rects.reference.width + "px";
              if (q.fitHeight) f.style.maxHeight = Math.max(120, Math.floor(availableHeight)) + "px";
            }
          }));
        }
        const ar = q.arrow && q.arrow.current;
        if (ar) mw.push(arrow2({ element: ar, padding: 14 }));
        computePosition2(a, f, { strategy: "fixed", placement: placementOf(q.side || "bottom", q.align || "center"), middleware: mw }).then((r) => {
          if (!alive) return;
          f.style.left = Math.round(r.x) + "px";
          f.style.top = Math.round(r.y) + "px";
          const parts = r.placement.split("-"), side = parts[0], align = parts[1] || "center";
          const ad = r.middlewareData.arrow, av = ad ? side === "top" || side === "bottom" ? ad.x : ad.y : void 0;
          const arrowPx = av == null ? void 0 : Math.round(av);
          setPlaced((prev) => prev.side === side && prev.align === align && prev.arrow === arrowPx ? prev : { side, align, arrow: arrowPx });
        });
      };
      const stop = autoUpdate(a, f, update2);
      return () => {
        alive = false;
        stop();
      };
    }, [open, o.side, o.align, o.gap, o.padding, o.matchWidth, o.fitHeight]);
    return placed;
  }

  // src/components/Menu.ts
  var R20 = React21;
  function useTypeahead() {
    const buf = R20.useRef(""), timer = R20.useRef(0);
    R20.useEffect(() => () => {
      clearTimeout(timer.current);
    }, []);
    return useConst(() => ({
      typing: () => buf.current !== "",
      match: (ch, texts, from, ok) => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          buf.current = "";
        }, 500);
        const s = buf.current += ch.toLowerCase();
        const same2 = s.split("").every((c) => c === s[0]), q = same2 ? s[0] : s, n = texts.length;
        const start = same2 || from < 0 ? from + 1 : from;
        for (let k = 0; k < n; k++) {
          const i = ((start + k) % n + n) % n;
          if (ok(i) && (texts[i] || "").trim().toLowerCase().indexOf(q) === 0) return i;
        }
        return -1;
      }
    }));
  }
  function printable(e) {
    return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
  }
  var CHECK = h(
    "svg",
    { viewBox: "0 0 16 16", width: 16, height: 16, fill: "none", "aria-hidden": true, focusable: "false" },
    h("path", { d: "M3.5 8.5l3 3 6-7", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" })
  );
  var DOT = h(
    "svg",
    { viewBox: "0 0 16 16", width: 16, height: 16, "aria-hidden": true, focusable: "false" },
    h("circle", { cx: 8, cy: 8, r: 3.5, fill: "currentColor" })
  );
  function isRow(it) {
    return !!it && !("separator" in it) && !("group" in it);
  }
  var PANEL_OPEN = { display: "flex", flexDirection: "column" };
  var LIST = { position: "relative", zIndex: 1, flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain" };
  function rowBox(el, sc) {
    let top = 0, left = 0, n = el;
    while (n && n !== sc) {
      top += n.offsetTop;
      left += n.offsetLeft;
      const next = n.offsetParent;
      if (!next || !sc.contains(next)) {
        top -= sc.offsetTop;
        left -= sc.offsetLeft;
        break;
      }
      n = next;
    }
    return { top, left };
  }
  var Menu = R20.forwardRef(function Menu2(p, ref) {
    const g = useGallium();
    const items = p.items || [];
    const ctrl = p.open !== void 0;
    const st = R20.useState(!!p.defaultOpen);
    const open = ctrl ? !!p.open : st[0];
    const [active, setActive] = R20.useState(-1);
    const baseId = R20.useId();
    const wrap2 = R20.useRef(null), trig = R20.useRef(null), host = R20.useRef(null), cvs = R20.useRef(null);
    const list2 = R20.useRef(null);
    const rows = R20.useRef([]), picking = R20.useRef(0), pending = R20.useRef(null);
    const ta = useTypeahead();
    const M = useModel(() => {
      const M2 = {
        bleed: 12,
        rip: [],
        seed: nextSeed() * 2.3 % 41,
        idx: -1,
        top: new Spring(0, LEAD[0], LEAD[1]),
        bot: new Spring(0, TRAIL[0], TRAIL[1]),
        grow: new Spring(0, 300, 0.45),
        x0: 6,
        x1: 100,
        v0: 0,
        v1: 1e5,
        floorEl: () => host.current,
        aim: (i, snap) => {
          const el = rows.current[i], sc = list2.current;
          if (!el || !sc) {
            M2.grow.t = 0;
            M2.wake && M2.wake();
            return;
          }
          const r = rowBox(el, sc), t = sc.offsetTop - sc.scrollTop + r.top, b = t + el.offsetHeight;
          M2.v0 = sc.offsetTop;
          M2.v1 = sc.offsetTop + (sc.clientHeight || 1e5);
          M2.x0 = sc.offsetLeft + r.left;
          M2.x1 = M2.x0 + el.offsetWidth;
          if (snap || M2.grow.x < 0.05) {
            M2.top.snap(t);
            M2.bot.snap(b);
          } else if (t > M2.top.t) {
            M2.bot.set(LEAD[0], LEAD[1]);
            M2.top.set(TRAIL[0], TRAIL[1]);
            M2.top.t = t;
            M2.bot.t = b;
          } else {
            M2.top.set(LEAD[0], LEAD[1]);
            M2.bot.set(TRAIL[0], TRAIL[1]);
            M2.top.t = t;
            M2.bot.t = b;
          }
          M2.grow.t = 1;
          M2.wake && M2.wake();
        },
        onResize: () => {
          if (M2.idx >= 0) M2.aim(M2.idx, true);
        },
        step: (dt, now) => {
          const a = M2.top.step(dt), b = M2.bot.step(dt), c = M2.grow.step(dt), d = ripplesAlive(M2.rip, now);
          return a || b || c || d;
        },
        scene: (w, hh, B) => {
          const gr = Math.max(0, M2.grow.x);
          if (gr < 0.02) return { prims: [] };
          const t = Math.max(M2.v0, Math.min(M2.top.x, M2.bot.x)), b = Math.min(M2.v1, Math.max(M2.top.x, M2.bot.x));
          if (b - t < 4) return { prims: [] };
          const cy = B + (t + b) / 2, hy = (b - t) / 2 * Math.min(gr, 1.1), hx = (M2.x1 - M2.x0) / 2 * Math.min(1, 0.6 + 0.4 * gr);
          const rest2 = (rows.current[M2.idx] ? rows.current[M2.idx].offsetHeight : 36) / 2, thin = Math.sqrt(Math.min(1, rest2 / Math.max(hy, 1)));
          return { prims: [[0, B + (M2.x0 + M2.x1) / 2, cy, hx, hy, Math.min(hy, 14), 0.9 * Math.max(0.6, thin), 10, 0, 0, 0, 0]], k: 4, ripples: M2.rip, seed: M2.seed, center: [B + w / 2, cy], shadow: 0.7 };
        }
      };
      return M2;
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    const placed = usePlacement(open, trig, host, { side: p.side || "bottom", align: p.align === "end" ? "end" : "start", gap: 10, fitHeight: true });
    useIsoLayoutEffect(() => {
      if (!open) {
        M.idx = -1;
        M.grow.snap(0);
        if (active !== -1) setActive(-1);
        return;
      }
      const sc = list2.current, el = rows.current[active];
      if (sc && el) {
        const top = rowBox(el, sc).top;
        if (top < sc.scrollTop) sc.scrollTop = top;
        else if (top + el.offsetHeight > sc.scrollTop + sc.clientHeight) sc.scrollTop = top + el.offsetHeight - sc.clientHeight;
      }
      if (M.idx !== active) {
        const first = M.idx < 0;
        M.idx = active;
        M.aim(active, first);
      }
    });
    function setOpen(v) {
      if (v === open) return;
      if (!ctrl) st[1](v);
      p.onOpenChange && p.onOpenChange(v);
    }
    R20.useEffect(() => {
      if (!open) return;
      function onDoc(e) {
        if (!wrap2.current || wrap2.current.contains(e.target)) return;
        if (picking.current) {
          clearTimeout(picking.current);
          picking.current = 0;
          const f = pending.current;
          pending.current = null;
          close(false);
          if (f) f();
          return;
        }
        close(false);
      }
      document.addEventListener("pointerdown", onDoc);
      return () => {
        document.removeEventListener("pointerdown", onDoc);
      };
    });
    R20.useEffect(() => {
      if (open && active >= 0 && rows.current[active]) rows.current[active].focus({ preventScroll: true });
    }, [open, active]);
    R20.useEffect(() => () => {
      clearTimeout(picking.current);
    }, []);
    R20.useEffect(() => {
      if (open || !picking.current) return;
      clearTimeout(picking.current);
      picking.current = 0;
      const f = pending.current;
      pending.current = null;
      if (f) f();
    }, [open]);
    const live = useMetal(host, cvs, M, [alloy]);
    function enabled(i) {
      const it = items[i];
      return isRow(it) && !it.disabled;
    }
    function move(from, d) {
      const n = items.length;
      for (let k = 1; k <= n; k++) {
        const i = (from + d * k + n * 4) % n;
        if (enabled(i)) return i;
      }
      return enabled(from) ? from : -1;
    }
    function trigEl() {
      return trig.current && trig.current.querySelector("[aria-haspopup]");
    }
    function openWith(i) {
      setOpen(true);
      setActive(i);
    }
    function close(refocus) {
      setOpen(false);
      setActive(-1);
      const b = refocus && trigEl();
      if (b) b.focus();
    }
    function pick(i) {
      if (!enabled(i) || picking.current) return;
      const it = items[i];
      const el = rows.current[i];
      const sc = list2.current;
      if (el && sc) {
        const r = rowBox(el, sc);
        addRipple(M.rip, M.bleed + sc.offsetLeft + r.left + el.offsetWidth / 2, M.bleed + sc.offsetTop - sc.scrollTop + r.top + el.offsetHeight / 2, 1.6);
        M.wake && M.wake();
      }
      const checkable = it.type === "checkbox" || it.type === "radio";
      const fire = () => {
        if (it.type === "checkbox") it.onCheckedChange && it.onCheckedChange(!it.checked);
        else if (it.type === "radio" && !it.checked) it.onCheckedChange && it.onCheckedChange(true);
        it.onSelect && it.onSelect();
      };
      if (!(it.closeOnSelect != null ? it.closeOnSelect : !checkable)) {
        fire();
        return;
      }
      pending.current = fire;
      picking.current = setTimeout(() => {
        picking.current = 0;
        pending.current = null;
        close(true);
        fire();
      }, RM ? 0 : 140);
    }
    function texts() {
      return items.map((it, i) => {
        if (!isRow(it)) return "";
        if (it.textValue != null) return it.textValue;
        if (typeof it.label === "string" || typeof it.label === "number") return String(it.label);
        const el = rows.current[i], lab = el && (el.querySelector(".ga-menu__label") || el);
        return lab && lab.textContent && lab.textContent.trim() || "";
      });
    }
    function onTrigKey(e) {
      if (e.key === "Escape" && open) {
        e.preventDefault();
        close(true);
      } else if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openWith(move(-1, 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        openWith(move(0, -1));
      }
    }
    function onTrigClick() {
      if (open) close(false);
      else openWith(-1);
    }
    function onMenuKey(e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive(move(active, 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive(move(active, -1));
      } else if (e.key === "Home") {
        e.preventDefault();
        setActive(move(-1, 1));
      } else if (e.key === "End") {
        e.preventDefault();
        setActive(move(0, -1));
      } else if (e.key === "Escape") {
        e.preventDefault();
        close(true);
      } else if (e.key === "Tab") {
        close(false);
      } else if (e.key === "Enter" || e.key === " " && !ta.typing()) {
        e.preventDefault();
        pick(active);
      } else if (printable(e)) {
        e.preventDefault();
        const i = ta.match(e.key, texts(), active, enabled);
        if (i >= 0) setActive(i);
      }
    }
    const own = p.trigger;
    const trigId = own && own.props && own.props.id || baseId + "-trigger";
    const aria = { id: trigId, "aria-haspopup": "menu", "aria-expanded": open, "aria-controls": baseId };
    const trigger = own ? R20.cloneElement(own, Object.assign({}, aria, { onClick: chain(onTrigClick, own.props.onClick), onKeyDown: chain(onTrigKey, own.props.onKeyDown) })) : h(Button, Object.assign({ variant: p.variant || "liquid", size: p.size || g.size, onClick: onTrigClick, onKeyDown: onTrigKey }, aria), p.label);
    const named = p["aria-label"] || (typeof p.label === "string" ? p.label : void 0);
    const checks = items.some((it) => isRow(it) && (it.type === "checkbox" || it.type === "radio"));
    function row(it, i) {
      const role = it.type === "checkbox" ? "menuitemcheckbox" : it.type === "radio" ? "menuitemradio" : "menuitem";
      const checkable = role !== "menuitem";
      return h("div", {
        key: i,
        id: baseId + "-i" + i,
        role,
        tabIndex: -1,
        "aria-disabled": it.disabled || void 0,
        "aria-checked": checkable ? !!it.checked : void 0,
        "data-state": checkable ? it.checked ? "checked" : "unchecked" : void 0,
        "data-disabled": it.disabled ? "" : void 0,
        ref: (el) => {
          rows.current[i] = el;
        },
        className: cx("ga-menu__item", i === active && "is-active", it.tone === "rust" && "ga-menu__item--rust"),
        onPointerMove: () => {
          if (i !== active && enabled(i)) setActive(i);
        },
        onClick: () => {
          pick(i);
        }
      }, p.renderItem ? p.renderItem(it, { active: i === active, checked: !!it.checked }) : [
        checks ? h("span", { key: "c", className: "ga-menu__check", "aria-hidden": true }, it.checked ? it.type === "radio" ? DOT : it.type === "checkbox" ? CHECK : null : null) : null,
        it.icon ? h("span", { key: "i", className: "ga-menu__icon", "aria-hidden": true }, it.icon) : null,
        h("span", { key: "l", className: "ga-menu__label" }, it.label),
        it.hint ? h("span", { key: "h", className: "ga-menu__hint" }, it.hint) : null
      ]);
    }
    const body = [];
    let grp = null;
    const flush = () => {
      if (!grp) return;
      body.push(h(
        "div",
        { key: grp.id, role: "group", "aria-labelledby": grp.id, className: "ga-menu__groupbox" },
        h("div", { id: grp.id, className: "ga-menu__group", "aria-hidden": true }, grp.label),
        grp.kids
      ));
      grp = null;
    };
    items.forEach((it, i) => {
      if ("separator" in it) {
        flush();
        body.push(h("div", { key: "sep" + i, role: "separator", className: "ga-menu__sep" }));
      } else if ("group" in it) {
        flush();
        grp = { id: baseId + "-g" + i, label: it.group, kids: [] };
      } else {
        const r = row(it, i);
        if (grp) grp.kids.push(r);
        else body.push(r);
      }
    });
    flush();
    const fork = useForkRef(wrap2, ref);
    const rest = omit(p, ["label", "trigger", "items", "variant", "size", "align", "side", "open", "defaultOpen", "onOpenChange", "alloy", "className", "aria-label", "renderItem"]);
    return h(
      "div",
      Object.assign(rest, { ref: fork, className: cx("ga-menu", p.className), "data-state": open ? "open" : "closed" }),
      h("span", { ref: trig, className: "ga-menu__trigger" }, trigger),
      h(
        "div",
        {
          ref: host,
          id: baseId,
          role: "menu",
          "aria-label": named,
          "aria-labelledby": named ? void 0 : trigId,
          hidden: !open,
          "data-state": open ? "open" : "closed",
          "data-side": placed.side,
          style: open ? PANEL_OPEN : void 0,
          className: cx("ga-menu__panel", !live && "ga-flat"),
          onKeyDown: onMenuKey
        },
        metalCanvas(cvs),
        h("div", { ref: list2, role: "none", className: "ga-menu__list", style: LIST, onScroll: () => {
          if (M.idx >= 0) M.aim(M.idx, true);
        } }, body)
      )
    );
  });

  // src/components/Tooltip.ts
  var React22 = __toESM(require_react(), 1);
  var R21 = React22;
  var WARM_MS = 500;
  var warmth = { open: 0, closedAt: -Infinity, current: null };
  function warm() {
    return warmth.open > 0 || Date.now() - warmth.closedAt < WARM_MS;
  }
  var GAP = 14;
  var Tooltip = R21.forwardRef(function Tooltip2(p, ref) {
    const st = R21.useState(false);
    const open = !p.disabled && (p.open != null ? !!p.open : st[0]);
    const pr = useLatest(p), openRef = useLatest(open);
    const id = R21.useId() + "-tip";
    const wrap2 = R21.useRef(null), host = R21.useRef(null), cvs = R21.useRef(null);
    const arrowEl = R21.useRef(null), timer = R21.useRef(0);
    const byUser = R21.useRef(false), counted = R21.useRef(false), pressed = R21.useRef(false);
    const fork = useForkRef(wrap2, ref);
    const placed = usePlacement(open, wrap2, host, { side: p.side || "top", align: p.align || "center", gap: GAP, arrow: arrowEl });
    const M = useModel(() => {
      const M2 = {
        bleed: 16,
        seed: nextSeed() * 1.9 % 37,
        spread: new Spring(0, 220, 0.5),
        side: "top",
        arrow: null,
        step: (dt) => M2.spread.step(dt),
        scene: (w, hh, B) => {
          const e = Math.max(0, M2.spread.x), e1 = Math.min(e, 1), r0 = 5 * Math.min(1, e * 6);
          if (r0 < 0.3) return { prims: [] };
          const s = M2.side, along = s === "top" || s === "bottom", len3 = along ? w : hh;
          const lo = Math.min(len3 / 2, 16), a = M2.arrow == null ? len3 / 2 : Math.max(lo, Math.min(len3 - lo, M2.arrow));
          const sx = along ? a : s === "left" ? w - r0 : r0, sy = along ? s === "top" ? hh - r0 : r0 : a;
          const cx0 = B + sx + (w / 2 - sx) * e1, cy0 = B + sy + (hh / 2 - sy) * e1;
          const hx = r0 + (w / 2 - r0) * e, hy = r0 + (hh / 2 - r0) * Math.min(e, 1.05);
          const prims = [[0, cx0, cy0, hx, hy, hy, 0.9, 8, 0, 0, 0, 0]];
          const tail = 3.4 * e1;
          if (tail > 0.5) {
            const tx = B + (along ? a : s === "left" ? w + 6 : -6), ty = B + (along ? s === "top" ? hh + 6 : -6 : a);
            prims.push([1, tx, ty, tx, ty, tail, 1, tail, 0, 0, 0, 0]);
          }
          return { prims, k: 5, seed: M2.seed, center: [cx0, cy0], shadow: 0.7 };
        }
      };
      return M2;
    });
    const live = useMetal(host, cvs, M);
    const me = useConst(() => ({ close: () => {
    } }));
    function request(v) {
      clearTimeout(timer.current);
      if (v === openRef.current) return;
      if (pr.current.open == null) {
        st[1](v);
        openRef.current = v;
      }
      pr.current.onOpenChange && pr.current.onOpenChange(v);
    }
    me.close = () => {
      request(false);
    };
    function showNow() {
      if (pr.current.disabled) return;
      byUser.current = true;
      request(true);
    }
    function showSoon() {
      if (pr.current.disabled) return;
      clearTimeout(timer.current);
      const d = pr.current.delay == null ? 350 : pr.current.delay;
      if (d <= 0 || warm()) showNow();
      else timer.current = setTimeout(showNow, d);
    }
    function hideSoon() {
      clearTimeout(timer.current);
      const d = pr.current.closeDelay || 0;
      if (d > 0 && openRef.current) timer.current = setTimeout(() => {
        request(false);
      }, d);
      else request(false);
    }
    useIsoLayoutEffect(() => {
      M.spread.t = open ? 1 : 0;
      M.wake && M.wake();
      if (open && byUser.current && !counted.current) {
        counted.current = true;
        warmth.open++;
        if (warmth.current && warmth.current !== me) warmth.current.close();
        warmth.current = me;
      }
      if (!open) {
        byUser.current = false;
        if (counted.current) {
          counted.current = false;
          warmth.open--;
          warmth.closedAt = Date.now();
        }
        if (warmth.current === me) warmth.current = null;
      }
    }, [open]);
    useIsoLayoutEffect(() => {
      M.side = placed.side;
      M.arrow = placed.arrow == null ? null : placed.arrow;
      M.wake && M.wake();
    }, [placed.side, placed.arrow]);
    R21.useEffect(() => () => {
      clearTimeout(timer.current);
      if (counted.current) {
        warmth.open--;
        warmth.closedAt = Date.now();
      }
      if (warmth.current === me) warmth.current = null;
    }, []);
    R21.useEffect(() => {
      if (!open) return;
      function onKey(e) {
        if (e.key === "Escape") request(false);
      }
      document.addEventListener("keydown", onKey);
      return () => {
        document.removeEventListener("keydown", onKey);
      };
    }, [open]);
    R21.useEffect(() => {
      if (p.disabled) clearTimeout(timer.current);
    }, [p.disabled]);
    const child = R21.Children.only(p.children);
    const own = child.props && child.props["aria-describedby"];
    const anchor = p.disabled ? child : R21.cloneElement(child, { "aria-describedby": own ? own + " " + id : id });
    const state = open ? "open" : "closed";
    const rest = omit(p, [
      "content",
      "children",
      "delay",
      "closeDelay",
      "open",
      "onOpenChange",
      "disabled",
      "side",
      "align",
      "className",
      "onPointerEnter",
      "onPointerLeave",
      "onPointerDown",
      "onFocus",
      "onBlur"
    ]);
    return h(
      "span",
      Object.assign(rest, {
        ref: fork,
        className: cx("ga-tipwrap", p.className),
        "data-state": state,
        "data-disabled": p.disabled ? "" : void 0,
        onPointerEnter: chain((e) => {
          if (hoverPointer(e)) showSoon();
        }, p.onPointerEnter),
        onPointerLeave: chain((e) => {
          if (hoverPointer(e)) hideSoon();
        }, p.onPointerLeave),
        onPointerDown: chain((e) => {
          if (host.current && host.current.contains(e.target)) return;
          pressed.current = true;
          request(false);
          const end = () => {
            setTimeout(() => {
              pressed.current = false;
            }, 0);
            document.removeEventListener("pointerup", end, true);
            document.removeEventListener("pointercancel", end, true);
          };
          document.addEventListener("pointerup", end, true);
          document.addEventListener("pointercancel", end, true);
        }, p.onPointerDown),
        onFocus: chain(() => {
          if (!pressed.current) showNow();
        }, p.onFocus),
        onBlur: chain(() => {
          pressed.current = false;
          request(false);
        }, p.onBlur)
      }),
      anchor,
      h(
        "span",
        {
          ref: host,
          id,
          role: "tooltip",
          className: cx("ga-tip", open && "is-open", !live && "ga-flat"),
          "data-state": state,
          "data-side": placed.side,
          "data-align": placed.align
        },
        metalCanvas(cvs),
        h("span", { ref: arrowEl, className: "ga-tip__arrow", "aria-hidden": true }),
        h("span", { className: "ga-tip__text" }, p.content)
      )
    );
  });

  // src/components/Popover.ts
  var React23 = __toESM(require_react(), 1);
  var R22 = React23;
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
  var Popover = R22.forwardRef(function Popover2(p, ref) {
    const g = useGallium();
    const st = R22.useState(!!p.defaultOpen);
    const open = p.open !== void 0 ? !!p.open : st[0];
    const [shown, setShown] = R22.useState(open);
    const vis = open || shown;
    const pr = useLatest(p), openRef = useLatest(open);
    const baseId = R22.useId(), panelId = p.id || baseId + "-panel", titleId = baseId + "-title";
    const trig = R22.useRef(null), host = R22.useRef(null), cvs = R22.useRef(null);
    const arrowEl = R22.useRef(null), wasOpen = R22.useRef(open);
    const child = p.trigger;
    const trigFork = useForkRef(trig, getElementRef(child));
    const fork = useForkRef(host, ref);
    const placed = usePlacement(vis, trig, host, { side: p.side || "bottom", align: p.align || "center", gap: p.gap == null ? 16 : p.gap, arrow: arrowEl });
    const M = useModel(() => {
      const M2 = {
        bleed: 30,
        seed: nextSeed() * 4.7 % 53,
        side: "bottom",
        arrow: null,
        closing: false,
        grow: new Spring(0, 260, 0.42),
        floorEl: () => host.current,
        pending: () => M2.closing,
        step: (dt) => {
          const a = M2.grow.step(dt);
          if (M2.closing && !a && M2.grow.x <= 1e-3) {
            M2.closing = false;
            setTimeout(() => {
              if (!openRef.current) setShown(false);
            }, 0);
          }
          return a;
        },
        scene: (w, hh, B) => {
          const gr = Math.max(0, M2.grow.x), g1 = Math.min(gr, 1);
          if (gr < 0.02) return { prims: [] };
          const s = M2.side, along2 = s === "top" || s === "bottom", len3 = along2 ? w : hh;
          const lo = Math.min(len3 / 2, 26), a = M2.arrow == null ? len3 / 2 : Math.max(lo, Math.min(len3 - lo, M2.arrow));
          const nx = s === "left" ? 1 : s === "right" ? -1 : 0, ny = s === "top" ? 1 : s === "bottom" ? -1 : 0;
          const ex = B + (along2 ? a : s === "left" ? w : 0), ey = B + (along2 ? s === "top" ? hh : 0 : a);
          const run = 5 + 4 * g1, thick = 0.6 + 2.4 * g1;
          const lens2 = [0, ex, ey, along2 ? run : thick, along2 ? thick : run, thick, 0.6, thick, 0, 0, 0, 0];
          const out = 2.5 + 6.5 * gr, r = 5 * Math.min(1, gr * 1.3), bx = ex + nx * out, by = ey + ny * out;
          return {
            prims: [lens2, [1, bx, by, bx, by, r, 1, r, 0, 0, 0, 0]],
            k: 6,
            seed: M2.seed,
            center: [bx, by],
            shadow: 0.6,
            small: true,
            tint: 0.35
          };
        }
      };
      return M2;
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    const live = useMetal(host, cvs, M, [alloy]);
    function request(v) {
      if (v === openRef.current) return;
      if (pr.current.open === void 0) {
        st[1](v);
        openRef.current = v;
      }
      pr.current.onOpenChange && pr.current.onOpenChange(v);
    }
    useIsoLayoutEffect(() => {
      const el = host.current;
      if (open) {
        M.closing = false;
        if (!shown) setShown(true);
        if (el) el.removeAttribute("inert");
        M.grow.t = 1;
        M.wake && M.wake();
      } else if (shown) {
        if (el && trig.current && el.contains(document.activeElement)) trig.current.focus({ preventScroll: true });
        if (el) el.setAttribute("inert", "");
        M.closing = true;
        M.grow.t = 0;
        M.wake && M.wake();
      }
    }, [open]);
    R22.useEffect(() => {
      if (!open && shown && !animating(live)) {
        M.closing = false;
        M.grow.snap(0);
        setShown(false);
      }
    }, [open, shown, live]);
    useIsoLayoutEffect(() => {
      M.side = placed.side;
      M.arrow = placed.arrow == null ? null : placed.arrow;
      M.wake && M.wake();
    }, [placed.side, placed.arrow]);
    R22.useEffect(() => {
      const was = wasOpen.current;
      wasOpen.current = open;
      const el = host.current;
      if (!open || was || !el) return;
      const cands = Array.prototype.slice.call(el.querySelectorAll(FOCUSABLE));
      for (const c of cands) {
        if (c.disabled) continue;
        c.focus({ preventScroll: true });
        if (document.activeElement === c) return;
      }
      el.focus({ preventScroll: true });
    }, [open]);
    R22.useEffect(() => {
      if (!open) return;
      function onDown(e) {
        const t = e.target;
        if (host.current && host.current.contains(t) || trig.current && trig.current.contains(t)) return;
        request(false);
      }
      document.addEventListener("pointerdown", onDown);
      return () => {
        document.removeEventListener("pointerdown", onDown);
      };
    }, [open]);
    function onKey(e) {
      if (e.key === "Escape" && openRef.current) {
        e.preventDefault();
        e.stopPropagation();
        request(false);
      }
    }
    function onBlur(e) {
      const to = e.relatedTarget;
      if (!to || host.current && host.current.contains(to) || trig.current && trig.current.contains(to)) return;
      request(false);
    }
    const tp = child && child.props || {};
    const state = open ? "open" : "closed";
    const trigger = R22.cloneElement(child, {
      ref: trigFork,
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      "aria-controls": panelId,
      "data-state": state,
      onClick: chain(() => {
        request(!openRef.current);
      }, tp.onClick),
      onKeyDown: chain(onKey, tp.onKeyDown),
      onBlur: chain(onBlur, tp.onBlur)
    });
    const along = placed.side === "top" || placed.side === "bottom";
    const arrowStyle = placed.arrow == null ? void 0 : along ? { left: placed.arrow } : { top: placed.arrow };
    const rest = omit(p, [
      "trigger",
      "children",
      "title",
      "open",
      "defaultOpen",
      "onOpenChange",
      "side",
      "align",
      "gap",
      "showClose",
      "alloy",
      "className",
      "id",
      "onKeyDown",
      "onBlur"
    ]);
    return h(
      R22.Fragment,
      null,
      trigger,
      h(
        "div",
        Object.assign(rest, {
          ref: fork,
          id: panelId,
          role: "dialog",
          tabIndex: -1,
          hidden: !vis,
          "aria-labelledby": p.title ? titleId : p["aria-labelledby"],
          "aria-label": p.title ? void 0 : p["aria-label"],
          "data-state": state,
          "data-side": placed.side,
          "data-align": placed.align,
          className: cx("ga-popover", !live && "ga-flat", p.className),
          onKeyDown: chain(onKey, p.onKeyDown),
          onBlur: chain(onBlur, p.onBlur)
        }),
        metalCanvas(cvs),
        h("span", { ref: arrowEl, className: "ga-popover__arrow", "aria-hidden": true, style: arrowStyle }),
        h(
          "div",
          { className: cx("ga-popover__surface", p.showClose && "has-close") },
          p.title ? h("h2", { id: titleId, className: "ga-popover__title" }, p.title) : null,
          h("div", { className: "ga-popover__content" }, p.children),
          p.showClose ? h(
            "button",
            { type: "button", className: "ga-popover__close", "aria-label": g.strings.close, onClick: () => {
              request(false);
            } },
            h(
              "svg",
              { viewBox: "0 0 16 16", width: 16, height: 16, "aria-hidden": true },
              h("path", { d: "M4 4l8 8M12 4l-8 8", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", fill: "none" })
            )
          ) : null
        )
      )
    );
  });

  // src/components/Select.ts
  var React24 = __toESM(require_react(), 1);
  var R23 = React24;
  var CHEVRON = h(
    "svg",
    { viewBox: "0 0 20 20", width: 20, height: 20, fill: "none", "aria-hidden": true, focusable: "false" },
    h("path", { d: "M5.5 8l4.5 4.5L14.5 8", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
  );
  var CHECK2 = h(
    "svg",
    { viewBox: "0 0 16 16", width: 16, height: 16, fill: "none", "aria-hidden": true, focusable: "false" },
    h("path", { d: "M3.5 8.5l3 3 6-7", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" })
  );
  var Select = R23.forwardRef(function Select2(p, ref) {
    const g = useGallium();
    const opts = normOpts(p.options);
    const ctrl = p.value !== void 0;
    const st = R23.useState(p.defaultValue);
    const ctrlRef = useLatest(ctrl);
    const val = ctrl ? p.value : st[0];
    const sel = opts.findIndex((o) => o.value === val);
    const [open, setOpenState] = R23.useState(false);
    const [active, setActive] = R23.useState(-1);
    const auto = R23.useId();
    const id = auto + "-trigger", labelId = auto + "-label", listId = auto + "-list", noteId = auto + "-note";
    const note = p.error || p.hint, bad = !!(p.error || p.invalid);
    const root = R23.useRef(null), btn = R23.useRef(null), host = R23.useRef(null);
    const cvs = R23.useRef(null), list2 = R23.useRef(null), rows = R23.useRef([]);
    const ta = useTypeahead();
    const M = useModel(() => {
      const M2 = {
        bleed: 12,
        rip: [],
        seed: nextSeed() * 3.1 % 53,
        idx: -1,
        top: new Spring(0, LEAD[0], LEAD[1]),
        bot: new Spring(0, TRAIL[0], TRAIL[1]),
        grow: new Spring(0, 300, 0.45),
        x0: 6,
        x1: 100,
        v0: 0,
        v1: 1e5,
        floorEl: () => host.current,
        aim: (i, snap) => {
          const el = rows.current[i], sc = list2.current;
          if (!el || !sc) {
            M2.grow.t = 0;
            M2.wake && M2.wake();
            return;
          }
          const off = sc.offsetTop - sc.scrollTop, t = off + el.offsetTop, b = t + el.offsetHeight;
          M2.v0 = sc.offsetTop;
          M2.v1 = sc.offsetTop + (sc.clientHeight || 1e5);
          M2.x0 = sc.offsetLeft + el.offsetLeft;
          M2.x1 = M2.x0 + el.offsetWidth;
          if (snap || M2.grow.x < 0.05) {
            M2.top.snap(t);
            M2.bot.snap(b);
          } else if (t > M2.top.t) {
            M2.bot.set(LEAD[0], LEAD[1]);
            M2.top.set(TRAIL[0], TRAIL[1]);
            M2.top.t = t;
            M2.bot.t = b;
          } else {
            M2.top.set(LEAD[0], LEAD[1]);
            M2.bot.set(TRAIL[0], TRAIL[1]);
            M2.top.t = t;
            M2.bot.t = b;
          }
          M2.grow.t = 1;
          M2.wake && M2.wake();
        },
        onResize: () => {
          if (M2.idx >= 0) M2.aim(M2.idx, true);
        },
        step: (dt, now) => {
          const a = M2.top.step(dt), b = M2.bot.step(dt), c = M2.grow.step(dt), d = ripplesAlive(M2.rip, now);
          return a || b || c || d;
        },
        scene: (w, hh, B) => {
          const gr = Math.max(0, M2.grow.x);
          const t = Math.max(M2.v0, Math.min(M2.top.x, M2.bot.x)), b = Math.min(M2.v1, Math.max(M2.top.x, M2.bot.x));
          if (gr < 0.02 || b - t < 4) return { prims: [] };
          const cy = B + (t + b) / 2, hy = (b - t) / 2 * Math.min(gr, 1.1), hx = (M2.x1 - M2.x0) / 2 * Math.min(1, 0.6 + 0.4 * gr);
          const rest2 = (rows.current[M2.idx] ? rows.current[M2.idx].offsetHeight : 36) / 2, thin = Math.sqrt(Math.min(1, rest2 / Math.max(hy, 1)));
          return { prims: [[0, B + (M2.x0 + M2.x1) / 2, cy, hx, hy, Math.min(hy, 14), 0.9 * Math.max(0.6, thin), 10, 0, 0, 0, 0]], k: 4, ripples: M2.rip, seed: M2.seed, center: [B + w / 2, cy], shadow: 0.7 };
        }
      };
      return M2;
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    const placed = usePlacement(open, btn, host, { side: p.side || "bottom", align: "start", gap: 6, matchWidth: true, fitHeight: true });
    useIsoLayoutEffect(() => {
      if (!open) {
        M.idx = -1;
        M.grow.snap(0);
        return;
      }
      const sc = list2.current, el = rows.current[active];
      if (sc && el) {
        if (el.offsetTop < sc.scrollTop) sc.scrollTop = el.offsetTop;
        else if (el.offsetTop + el.offsetHeight > sc.scrollTop + sc.clientHeight) sc.scrollTop = el.offsetTop + el.offsetHeight - sc.clientHeight;
      }
      if (M.idx !== active) {
        const first2 = M.idx < 0;
        M.idx = active;
        M.aim(active, first2);
      }
    });
    R23.useEffect(() => {
      if (!open) return;
      function onDoc(e) {
        if (root.current && !root.current.contains(e.target)) setOpen(false);
      }
      document.addEventListener("pointerdown", onDoc);
      return () => {
        document.removeEventListener("pointerdown", onDoc);
      };
    }, [open]);
    const live = useMetal(host, cvs, M, [alloy]);
    R23.useEffect(() => {
      if (p.disabled && open) setOpen(false);
    }, [p.disabled]);
    const nat = R23.useRef(null), dflt = useLatest(p.defaultValue), bump = R23.useState(0)[1];
    useFormReset(nat, () => {
      if (!ctrlRef.current) st[1](dflt.current);
      bump((n) => n + 1);
    }, [p.form, p.name, p.required]);
    function ok(i) {
      return !!opts[i] && !opts[i].disabled;
    }
    function step2(from, d) {
      for (let i = from + d; i >= 0 && i < opts.length; i += d) if (ok(i)) return i;
      return ok(from) ? from : -1;
    }
    const first = () => step2(-1, 1), last = () => step2(opts.length, -1);
    function setOpen(v, at2) {
      setOpenState(v);
      setActive(v ? at2 == null ? -1 : at2 : -1);
    }
    function commit(i) {
      if (p.disabled || !ok(i)) return;
      const v = opts[i].value;
      if (v !== val) {
        if (!ctrl) st[1](v);
        p.onChange && p.onChange(v);
      }
    }
    function choose(i) {
      const el = rows.current[i];
      if (el && list2.current) {
        const sc = list2.current;
        addRipple(M.rip, M.bleed + sc.offsetLeft + el.offsetLeft + el.offsetWidth / 2, M.bleed + sc.offsetTop - sc.scrollTop + el.offsetTop + el.offsetHeight / 2, 1.6);
        M.wake && M.wake();
      }
      commit(i);
      setOpen(false);
    }
    function texts() {
      return opts.map((o, i) => {
        if (o.textValue != null) return o.textValue;
        if (typeof o.label === "string" || typeof o.label === "number") return String(o.label);
        const el = rows.current[i], lab = el && (el.querySelector(".ga-select__label") || el);
        return lab && lab.textContent && lab.textContent.trim() || o.value;
      });
    }
    function onKey(e) {
      if (p.disabled) return;
      const k = e.key;
      if (!open) {
        if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " " && !ta.typing()) {
          e.preventDefault();
          setOpen(true, ok(sel) ? sel : first());
        } else if (k === "Home") {
          e.preventDefault();
          setOpen(true, first());
        } else if (k === "End") {
          e.preventDefault();
          setOpen(true, last());
        } else if (printable(e)) {
          e.preventDefault();
          const i = ta.match(k, texts(), sel, ok);
          if (i >= 0) commit(i);
        }
        return;
      }
      if (k === "ArrowDown") {
        e.preventDefault();
        setActive(step2(active, 1));
      } else if (k === "ArrowUp" && e.altKey) {
        e.preventDefault();
        choose(active);
      } else if (k === "ArrowUp") {
        e.preventDefault();
        setActive(active < 0 ? last() : step2(active, -1));
      } else if (k === "Home") {
        e.preventDefault();
        setActive(first());
      } else if (k === "End") {
        e.preventDefault();
        setActive(last());
      } else if (k === "PageDown") {
        e.preventDefault();
        let i = active;
        for (let n = 0; n < 10; n++) i = step2(i, 1);
        setActive(i);
      } else if (k === "PageUp") {
        e.preventDefault();
        let i = active;
        for (let n = 0; n < 10; n++) i = step2(i, -1);
        setActive(i);
      } else if (k === "Enter" || k === " " && !ta.typing()) {
        e.preventDefault();
        choose(active);
      } else if (k === "Escape") {
        e.preventDefault();
        setOpen(false);
      } else if (k === "Tab") {
        commit(active);
        setOpen(false);
      } else if (printable(e)) {
        e.preventDefault();
        const i = ta.match(k, texts(), active, ok);
        if (i >= 0) setActive(i);
      }
    }
    const fork = useForkRef(btn, ref);
    const size3 = p.size || (g.size === "sm" ? "sm" : "md");
    const shown = sel >= 0 ? opts[sel] : null;
    const rest = omit(p, [
      "options",
      "value",
      "defaultValue",
      "onChange",
      "label",
      "hint",
      "error",
      "placeholder",
      "disabled",
      "size",
      "side",
      "alloy",
      "name",
      "form",
      "required",
      "invalid",
      "className",
      "aria-describedby",
      "renderOption"
    ]);
    const native = p.name || p.required ? h("select", {
      ref: nat,
      className: "ga-select__native",
      "aria-hidden": true,
      tabIndex: -1,
      name: p.name,
      form: p.form,
      required: p.required,
      disabled: p.disabled,
      value: shown ? shown.value : "",
      onChange: (e) => {
        const i = opts.findIndex((o) => o.value === e.target.value);
        if (i >= 0) commit(i);
      },
      onFocus: () => {
        btn.current && btn.current.focus();
      }
    }, h("option", { value: "" }), opts.map((o) => h("option", { key: o.value, value: o.value, disabled: o.disabled }, o.textValue || (typeof o.label === "string" ? o.label : o.value)))) : null;
    return h(
      "div",
      Object.assign(rest, {
        ref: root,
        className: cx("ga-field", "ga-select", size3 === "sm" && "ga-select--sm", bad && "is-error", p.disabled && "is-disabled", open && "is-open", p.className),
        "data-state": open ? "open" : "closed",
        "data-disabled": p.disabled ? "" : void 0,
        "data-invalid": bad ? "" : void 0
      }),
      h("label", {
        id: labelId,
        htmlFor: id,
        className: "ga-field__label",
        onClick: (e) => {
          e.preventDefault();
          if (!p.disabled && btn.current) btn.current.focus();
        }
      }, p.label, p.required ? h("span", { className: "ga-field__req", "aria-hidden": true }, " *") : null),
      h(
        "div",
        { className: "ga-select__anchor" },
        h(
          "button",
          {
            ref: fork,
            id,
            type: "button",
            role: "combobox",
            disabled: p.disabled,
            "aria-haspopup": "listbox",
            "aria-expanded": open,
            "aria-controls": listId,
            "aria-labelledby": labelId,
            "aria-activedescendant": open && active >= 0 ? auto + "-opt" + active : void 0,
            "aria-describedby": cx(p["aria-describedby"], note && noteId) || void 0,
            "aria-invalid": bad || void 0,
            "aria-required": p.required || void 0,
            className: cx("ga-field__input", "ga-select__trigger"),
            onClick: () => {
              btn.current && btn.current.focus();
              if (open) setOpen(false);
              else setOpen(true, ok(sel) ? sel : first());
            },
            onKeyDown: onKey,
            onBlur: (e) => {
              if (open && !(root.current && root.current.contains(e.relatedTarget))) setOpen(false);
            }
          },
          h("span", { className: cx("ga-select__value", !shown && "ga-select__placeholder") }, shown ? shown.label : p.placeholder),
          h("span", { className: "ga-select__chevron", "aria-hidden": true }, CHEVRON)
        ),
        native
      ),
      h(
        "div",
        {
          ref: host,
          hidden: !open,
          "data-state": open ? "open" : "closed",
          "data-side": placed.side,
          className: cx("ga-select__panel", !live && "ga-flat"),
          onMouseDown: (e) => {
            e.preventDefault();
          }
        },
        metalCanvas(cvs),
        h("div", {
          ref: list2,
          id: listId,
          role: "listbox",
          "aria-labelledby": labelId,
          tabIndex: -1,
          className: "ga-select__list",
          onScroll: () => {
            if (M.idx >= 0) M.aim(M.idx, true);
          }
        }, opts.map((o, i) => {
          const on = i === sel;
          return h(
            "div",
            {
              key: o.value,
              id: auto + "-opt" + i,
              role: "option",
              "aria-selected": on,
              "aria-disabled": o.disabled || void 0,
              "data-state": on ? "checked" : "unchecked",
              "data-disabled": o.disabled ? "" : void 0,
              ref: (el) => {
                rows.current[i] = el;
              },
              className: cx("ga-select__option", i === active && "is-active", on && "is-selected"),
              onPointerMove: () => {
                if (i !== active && ok(i)) setActive(i);
              },
              onClick: () => {
                if (ok(i)) choose(i);
              }
            },
            p.renderOption ? p.renderOption(o, { selected: on, active: i === active }) : [
              h("span", { key: "l", className: "ga-select__label" }, o.label),
              o.hint ? h("span", { key: "h", className: "ga-select__hint" }, o.hint) : null,
              h("span", { key: "c", className: "ga-select__check", "aria-hidden": true }, on ? CHECK2 : null)
            ]
          );
        }))
      ),
      note ? h("p", { id: noteId, className: "ga-field__note" }, note) : null
    );
  });

  // src/components/Toaster.ts
  var React25 = __toESM(require_react(), 1);
  var import_react_dom = __toESM(require_react_dom(), 1);

  // src/components/toastStore.ts
  var list = [];
  var counter = 0;
  var listeners3 = /* @__PURE__ */ new Set();
  function emit() {
    listeners3.forEach((fn) => fn());
  }
  function set(next) {
    list = next;
    emit();
  }
  function subscribe(fn) {
    listeners3.add(fn);
    return () => {
      listeners3.delete(fn);
    };
  }
  function getToasts() {
    return list;
  }
  var EMPTY = [];
  function getServerToasts() {
    return EMPTY;
  }
  function durationFor(r) {
    if (r.duration !== void 0) return r.duration;
    return r.tone === "loading" ? Infinity : r.tone === "error" ? 8e3 : 5e3;
  }
  function patch(r, o) {
    const n = Object.assign({}, r);
    if ("message" in o) n.message = o.message;
    if (o.tone !== void 0) n.tone = o.tone;
    if ("duration" in o) n.duration = o.duration;
    if ("action" in o) n.action = o.action;
    if ("onDismiss" in o) n.onDismiss = o.onDismiss;
    if (o.dismissible !== void 0) n.dismissible = o.dismissible;
    return n;
  }
  function add3(message, o = {}) {
    const id = o.id != null ? String(o.id) : "ga-toast-" + ++counter;
    if (typeof document === "undefined") return id;
    const old = list.find((r2) => r2.id === id);
    if (old) {
      set(list.map((r2) => r2.id === id ? Object.assign(patch(r2, Object.assign({}, o, { message })), { open: true }) : r2));
      return id;
    }
    const r = {
      id,
      message,
      tone: o.tone || "neutral",
      duration: o.duration,
      action: o.action,
      onDismiss: o.onDismiss,
      dismissible: o.dismissible !== false,
      open: true
    };
    set(list.concat(r));
    return id;
  }
  var maxShown = 0;
  function setMaxShown(n) {
    maxShown = n;
    if (n === 0 && list.some((r) => !r.open)) set(list.filter((r) => r.open));
  }
  function dismiss(id) {
    const vis = Math.min(list.length, maxShown);
    const fire = [];
    const next = [];
    list.forEach((r, i) => {
      if (id !== void 0 && r.id !== id) {
        next.push(r);
        return;
      }
      if (!r.open) {
        next.push(r);
        return;
      }
      if (r.onDismiss) fire.push(r.onDismiss);
      if (i < vis) next.push(Object.assign({}, r, { open: false }));
    });
    if (fire.length || next.length !== list.length || next.some((r, i) => r !== list[i])) set(next);
    fire.forEach((fn) => fn());
  }
  function remove2(id) {
    if (list.some((r) => r.id === id)) set(list.filter((r) => r.id !== id));
  }
  function update(id, o) {
    if (!list.some((r) => r.id === id)) return;
    set(list.map((r) => r.id === id ? patch(r, o) : r));
  }
  var tone2 = (t) => (m, o) => add3(m, Object.assign({}, o, { tone: t }));
  var toast = Object.assign((message, opts) => add3(message, opts), {
    success: tone2("success"),
    error: tone2("error"),
    warning: tone2("warning"),
    loading: tone2("loading"),
    update,
    dismiss,
    promise(promise, msgs, opts = {}) {
      const id = add3(msgs.loading, Object.assign({}, opts, { tone: "loading", duration: void 0 }));
      const say = (m, v) => typeof m === "function" ? m(v) : m;
      promise.then(
        (v) => update(id, { message: say(msgs.success, v), tone: "success", duration: opts.duration }),
        (e) => update(id, { message: say(msgs.error, e), tone: "error", duration: opts.duration })
      );
      return promise;
    }
  });

  // src/components/Toaster.ts
  var R24 = React25;
  var Toaster = R24.forwardRef(function Toaster2(p, ref) {
    const g = useGallium();
    const list2 = R24.useSyncExternalStore(subscribe, getToasts, getServerToasts);
    const max2 = Math.max(1, Math.floor(p.max == null ? 3 : p.max));
    const placement = p.placement || "bottom-end";
    useIsoLayoutEffect(() => {
      setMaxShown(max2);
    }, [max2]);
    R24.useEffect(() => () => {
      setMaxShown(0);
    }, []);
    const sec = R24.useRef(null), fork = useForkRef(sec, ref);
    const [modal, setModal] = R24.useState(null);
    useIsoLayoutEffect(() => {
      const sync = () => {
        setModal(getActiveModal());
      };
      sync();
      document.addEventListener(MODAL_OPEN, sync);
      document.addEventListener(MODAL_CLOSE, sync);
      return () => {
        document.removeEventListener(MODAL_OPEN, sync);
        document.removeEventListener(MODAL_CLOSE, sync);
      };
    }, []);
    useIsoLayoutEffect(() => {
      const el = sec.current;
      if (!el || typeof el.showPopover !== "function") return;
      el.setAttribute("popover", "manual");
      const raise = () => {
        try {
          if (el.matches(":popover-open")) el.hidePopover();
          el.showPopover();
        } catch (e) {
        }
      };
      raise();
      document.addEventListener(MODAL_OPEN, raise);
      return () => {
        document.removeEventListener(MODAL_OPEN, raise);
        try {
          el.hidePopover();
        } catch (e) {
        }
      };
    }, [modal]);
    const shown = list2.slice(0, max2);
    R24.useEffect(() => {
      getToasts().slice(max2).forEach((r) => {
        if (!r.open) remove2(r.id);
      });
    }, [list2, max2]);
    const rest = omit(p, ["placement", "max", "gap", "alloy", "className", "style"]);
    const region = h(
      "section",
      Object.assign(rest, {
        ref: fork,
        "aria-label": p["aria-label"] || g.strings.notifications,
        "data-placement": placement,
        className: cx("ga-toaster", "ga-toaster--" + placement, p.className),
        style: Object.assign({ "--ga-toaster-gap": (p.gap == null ? 12 : p.gap) + "px" }, p.style)
      }),
      h("ol", { className: "ga-toaster__list" }, shown.map((r) => h(
        "li",
        { key: r.id, className: "ga-toaster__item", "data-toast-id": r.id },
        h(Toast, {
          children: r.message,
          open: r.open,
          tone: r.tone,
          duration: durationFor(r),
          alloy: p.alloy,
          dismissible: r.dismissible,
          onDismiss: () => dismiss(r.id),
          onClosed: () => remove2(r.id),
          action: r.action ? h(Button, {
            variant: "quiet",
            size: "sm",
            className: "ga-toast__action",
            children: r.action.label,
            onClick: () => {
              const a = r.action;
              a && a.onClick();
              dismiss(r.id);
            }
          }) : null
        })
      )))
    );
    return modal && modal.isConnected ? (0, import_react_dom.createPortal)(region, modal) : region;
  });

  // src/components/Tabs.ts
  var React26 = __toESM(require_react(), 1);
  var R25 = React26;
  var PAD = 14;
  var TH = 2.6;
  var LEAN = 14;
  var Tabs = R25.forwardRef(function Tabs2(p, ref) {
    const g = useGallium();
    const tabs = p.tabs || [];
    const manual = p.activation === "manual";
    const firstOn = tabs.findIndex((t) => !t.disabled);
    const ctrl = p.value !== void 0;
    const st = R25.useState(p.defaultValue !== void 0 ? p.defaultValue : firstOn >= 0 ? tabs[firstOn].value : void 0);
    const val = ctrl ? p.value : st[0];
    const sel = tabs.findIndex((t) => t.value === val);
    const stop = sel >= 0 && !tabs[sel].disabled ? sel : firstOn;
    const base = R25.useId();
    const host = R25.useRef(null), cvs = R25.useRef(null), btns = R25.useRef([]);
    const M = useModel(() => {
      const M2 = {
        bleed: 16,
        rip: [],
        seed: nextSeed() * 3.7 % 53,
        idx: -2,
        lean: -1,
        cy: 40,
        rest: 1,
        on: false,
        L: new Spring(0, LEAD[0], LEAD[1]),
        Rr: new Spring(0, TRAIL[0], TRAIL[1]),
        span: (i) => {
          const b = btns.current[i];
          if (!b) return null;
          const l = b.offsetLeft + PAD + TH;
          return [l, Math.max(l, b.offsetLeft + b.offsetWidth - PAD - TH)];
        },
        measure: (snap) => {
          const el = host.current, s = M2.idx >= 0 ? M2.span(M2.idx) : null;
          M2.on = !!(s && el);
          if (!s || !el) {
            M2.wake && M2.wake();
            return;
          }
          const b = btns.current[M2.idx];
          M2.cy = b.offsetTop + b.offsetHeight + 5;
          let l = s[0], r = s[1];
          M2.rest = r - l;
          const t = M2.lean >= 0 && M2.lean !== M2.idx ? M2.span(M2.lean) : null;
          if (t) {
            if (t[0] > r) r += Math.min(LEAN, t[0] - r);
            else if (t[1] < l) l -= Math.min(LEAN, l - t[1]);
          }
          if (snap) {
            M2.L.snap(l);
            M2.Rr.snap(r);
          } else {
            if (l + r > M2.L.t + M2.Rr.t) {
              M2.Rr.set(LEAD[0], LEAD[1]);
              M2.L.set(TRAIL[0], TRAIL[1]);
            } else {
              M2.L.set(LEAD[0], LEAD[1]);
              M2.Rr.set(TRAIL[0], TRAIL[1]);
            }
            M2.L.t = l;
            M2.Rr.t = r;
          }
          M2.wake && M2.wake();
        },
        setLean: (i) => {
          if (M2.lean !== i) {
            M2.lean = i;
            M2.measure(false);
          }
        },
        onResize: () => {
          M2.measure(true);
        },
        step: (dt, now) => {
          const a = M2.L.step(dt), b = M2.Rr.step(dt), c = ripplesAlive(M2.rip, now);
          return a || b || c;
        },
        scene: (w, hh, B) => {
          if (!M2.on) return { prims: [] };
          const l = Math.min(M2.L.x, M2.Rr.x), r = Math.max(M2.L.x, M2.Rr.x), y = B + M2.cy;
          const thin = Math.sqrt(Math.min(1, (M2.rest + 2 * TH) / Math.max(r - l + 2 * TH, 1))), rad = TH * Math.max(0.55, thin);
          return {
            prims: [[1, B + l, y, B + r, y, rad, 0.9, rad, 0, 0, 0, 0]],
            k: 4,
            ripples: M2.rip,
            wobble: 0.3,
            seed: M2.seed,
            shadow: 0.5,
            small: true,
            tint: 0.4,
            center: [B + (l + r) / 2, y]
          };
        }
      };
      return M2;
    });
    useIsoLayoutEffect(() => {
      if (M.idx !== sel || M.idx === -2) {
        const first = M.idx === -2 || !M.on;
        M.idx = sel;
        M.measure(first);
        M.rk = "";
      }
      const b = M.idx >= 0 ? btns.current[M.idx] : null, rk = b ? b.offsetLeft + "," + b.offsetTop + "," + b.offsetWidth : "";
      if (M.rk && rk !== M.rk) M.measure(false);
      M.rk = rk;
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    const live = useMetal(host, cvs, M, [alloy]);
    function choose(i) {
      const t = tabs[i];
      if (!t || t.disabled || i === sel) return;
      if (!ctrl) st[1](t.value);
      p.onChange && p.onChange(t.value);
    }
    function next(from, d) {
      const n = tabs.length;
      for (let k = 1; k <= n; k++) {
        const i = ((from + d * k) % n + n) % n;
        if (!tabs[i].disabled) return i;
      }
      return -1;
    }
    function onKey(e) {
      const i = btns.current.indexOf(e.target);
      if (i < 0) return;
      const rtl = !!host.current && getComputedStyle(host.current).direction === "rtl";
      const fwd = rtl ? "ArrowLeft" : "ArrowRight", back = rtl ? "ArrowRight" : "ArrowLeft";
      let to;
      if (e.key === fwd) to = next(i, 1);
      else if (e.key === back) to = next(i, -1);
      else if (e.key === "Home") to = next(-1, 1);
      else if (e.key === "End") to = next(tabs.length, -1);
      else return;
      e.preventDefault();
      if (to < 0) return;
      btns.current[to] && btns.current[to].focus();
      if (!manual) choose(to);
    }
    const size3 = (p.size || g.size) === "sm" ? "sm" : "md";
    const tabId = (i) => base + "-tab-" + i, panelId = (i) => base + "-panel-" + i;
    const rest = omit(p, ["tabs", "value", "defaultValue", "onChange", "activation", "aria-label", "aria-labelledby", "size", "keepMounted", "alloy", "className"]);
    return h(
      "div",
      Object.assign(rest, { ref, className: cx("ga-tabs", size3 === "sm" && "ga-tabs--sm", p.className) }),
      h("div", {
        ref: host,
        role: "tablist",
        "aria-label": p["aria-label"],
        "aria-labelledby": p["aria-labelledby"],
        onKeyDown: onKey,
        className: cx("ga-tabs__list", !live && "ga-flat")
      }, metalCanvas(cvs), tabs.map((t, i) => {
        const on = i === sel;
        return h("button", {
          key: t.value,
          id: tabId(i),
          type: "button",
          role: "tab",
          "aria-selected": on,
          "aria-controls": panelId(i),
          tabIndex: i === stop ? 0 : -1,
          disabled: t.disabled,
          "data-state": on ? "active" : "inactive",
          "data-disabled": t.disabled ? "" : void 0,
          ref: (el) => {
            btns.current[i] = el;
          },
          className: cx("ga-tabs__tab", on && "is-selected"),
          onClick: () => {
            choose(i);
          },
          onPointerDown: (e) => {
            if (!host.current) return;
            const l = localPoint(host.current, e);
            addRipple(M.rip, l[0] + M.bleed, M.cy + M.bleed, 0.8);
            M.wake && M.wake();
          },
          onPointerEnter: (e) => {
            if (hoverPointer(e) && !t.disabled) M.setLean(i);
          },
          onPointerLeave: () => {
            M.setLean(-1);
          },
          onFocus: () => {
            if (manual) M.setLean(i);
          },
          onBlur: () => {
            if (manual) M.setLean(-1);
          }
        }, t.label);
      })),
      tabs.map((t, i) => {
        const on = i === sel;
        return h("div", {
          key: t.value,
          id: panelId(i),
          role: "tabpanel",
          "aria-labelledby": tabId(i),
          tabIndex: 0,
          hidden: !on,
          "data-state": on ? "active" : "inactive",
          className: "ga-tabs__panel"
        }, on || p.keepMounted ? t.content : null);
      })
    );
  });

  // src/components/ScrollArea.ts
  var React27 = __toESM(require_react(), 1);
  var R26 = React27;
  var MIN = 24;
  var PAD2 = 2;
  function dims(vp, bar, axis) {
    const y = axis === "y";
    return {
      size: y ? vp.clientHeight : vp.clientWidth,
      total: y ? vp.scrollHeight : vp.scrollWidth,
      track: Math.max(0, (y ? bar.clientHeight : bar.clientWidth) - 2 * PAD2)
    };
  }
  function measure2(vp, bar, axis, rtl, d = dims(vp, bar, axis)) {
    const { size: size3, total, track } = d;
    const max2 = Math.max(0, total - size3), raw = axis === "y" ? vp.scrollTop : vp.scrollLeft;
    const len3 = max2 > 0 && total > 0 ? Math.min(track, Math.max(MIN, track * size3 / total)) : track;
    const f = max2 > 0 ? Math.min(1, Math.max(0, Math.abs(raw) / max2)) : 0;
    return { track, len: len3, start: PAD2 + (rtl ? 1 - f : f) * (track - len3), max: max2, raw, size: size3 };
  }
  function Bar(p) {
    const host = R26.useRef(null), cvs = R26.useRef(null), thumb = R26.useRef(null);
    const pr = useLatest(p), y = p.axis === "y";
    const M = useModel(() => {
      const M2 = {
        bleed: 10,
        rip: [],
        seed: nextSeed() * 5.3 % 71,
        ready: false,
        dir: 0,
        hot: false,
        drag: false,
        rtl: false,
        A: new Spring(0, TRAIL[0], TRAIL[1]),
        Z: new Spring(0, LEAD[0], LEAD[1]),
        O: new Spring(0, 260, 0.9),
        W: new Spring(0, 320, 0.7),
        la: -1,
        ll: -1,
        sync: (g) => {
          const a = g.start, z = g.start + g.len;
          if (a === M2.la && g.len === M2.ll && M2.ready) return;
          M2.la = a;
          M2.ll = g.len;
          if (!M2.ready) {
            M2.A.snap(a);
            M2.Z.snap(z);
            M2.ready = g.track > 0;
          } else {
            const d = Math.sign(a - M2.A.t);
            if (d && d !== M2.dir) {
              M2.dir = d;
              if (d > 0) {
                M2.Z.set(LEAD[0], LEAD[1]);
                M2.A.set(TRAIL[0], TRAIL[1]);
              } else {
                M2.A.set(LEAD[0], LEAD[1]);
                M2.Z.set(TRAIL[0], TRAIL[1]);
              }
            }
            M2.A.t = a;
            M2.Z.t = z;
          }
          const t = thumb.current;
          if (t) {
            t.style.transform = y ? `translateY(${a}px)` : `translateX(${a}px)`;
            t.style[y ? "height" : "width"] = g.len + "px";
          }
          M2.wake && M2.wake();
        },
        heat: () => {
          M2.W.t = M2.hot || M2.drag ? 1 : 0;
          M2.wake && M2.wake();
        },
        step: (dt, now) => {
          const a = M2.A.step(dt), b = M2.Z.step(dt), c = M2.O.step(dt), d = M2.W.step(dt), e = ripplesAlive(M2.rip, now);
          return a || b || c || d || e;
        },
        scene: (w, hh, B) => {
          if (M2.O.x < 0.01) return { prims: [] };
          const r = 3 + 1.5 * M2.W.x;
          const L = y ? hh : w, clamp3 = (v) => Math.min(L - PAD2, Math.max(PAD2, v));
          const lo = clamp3(Math.min(M2.A.x, M2.Z.x)), hi = clamp3(Math.max(M2.A.x, M2.Z.x));
          const thin = 1 / (1 + Math.max(0, hi - lo - (M2.Z.t - M2.A.t)) / 40 * 0.5);
          const a = Math.min(lo + r, (lo + hi) / 2), b = Math.max(hi - r, (lo + hi) / 2), c = (y ? w : hh) / 2;
          const prim = y ? [1, B + c, B + a, B + c, B + b, r, 0.9 * thin, r, 0, 0, 0, 0] : [1, B + a, B + c, B + b, B + c, r, 0.9 * thin, r, 0, 0, 0, 0];
          return {
            prims: [prim],
            k: 4,
            ripples: M2.rip,
            wobble: 0.2,
            seed: M2.seed,
            shadow: 0.6,
            small: true,
            alpha: M2.O.x,
            center: y ? [B + c, B + (lo + hi) / 2] : [B + (lo + hi) / 2, B + c]
          };
        }
      };
      return M2;
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    const live = useMetal(host, cvs, M, [alloy]);
    useIsoLayoutEffect(() => {
      const vp = p.vp.current, bar = host.current;
      if (!vp || !bar) return;
      let d = dims(vp, bar, p.axis);
      const sync = () => {
        M.sync(measure2(vp, bar, p.axis, M.rtl, d));
      };
      const resize = () => {
        M.rtl = !y && getComputedStyle(vp).direction === "rtl";
        d = dims(vp, bar, p.axis);
        M.ready = false;
        sync();
      };
      resize();
      vp.addEventListener("scroll", sync, { passive: true });
      let ro = null;
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(resize);
        ro.observe(vp);
        ro.observe(bar);
        if (vp.firstElementChild) ro.observe(vp.firstElementChild);
      }
      return () => {
        vp.removeEventListener("scroll", sync);
        ro && ro.disconnect();
      };
    }, [p.axis]);
    useIsoLayoutEffect(() => {
      if (!p.shown) M.hot = false;
      M.O.t = p.shown ? 1 : 0;
      M.heat();
    }, [p.shown]);
    const drag = R26.useRef(null);
    R26.useEffect(() => () => {
      if (drag.current) pr.current.onDrag(false);
    }, []);
    const at2 = (e) => localPoint(host.current, e)[y ? 1 : 0];
    const scale2 = () => {
      const b = host.current, r = b.getBoundingClientRect(), o = y ? b.offsetHeight : b.offsetWidth;
      return o ? (y ? r.height : r.width) / o || 1 : 1;
    };
    const to = (vp, v) => {
      if (vp.scrollTo) vp.scrollTo(y ? { top: v, behavior: "instant" } : { left: v, behavior: "instant" });
      else if (y) vp.scrollTop = v;
      else vp.scrollLeft = v;
    };
    function onDown(e) {
      const vp = p.vp.current, bar = host.current;
      if (!vp || !bar || e.button !== 0) return;
      e.preventDefault();
      const g = measure2(vp, bar, p.axis, M.rtl), pos = at2(e);
      if (pos >= g.start && pos <= g.start + g.len) {
        if (bar.setPointerCapture) bar.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, from: y ? e.clientY : e.clientX, raw: g.raw, per: g.max / Math.max(1, g.track - g.len) / scale2() };
        M.drag = true;
        M.heat();
        pr.current.onDrag(true);
        const cross2 = (y ? bar.clientWidth : bar.clientHeight) / 2;
        addRipple(M.rip, M.bleed + (y ? cross2 : pos), M.bleed + (y ? pos : cross2), 0.8);
      } else {
        const by = (pos < g.start ? -1 : 1) * g.size * 0.9;
        const behavior = RM ? "instant" : "smooth";
        if (vp.scrollBy) vp.scrollBy(y ? { top: by, behavior } : { left: by, behavior });
        else if (y) vp.scrollTop += by;
        else vp.scrollLeft += by;
      }
    }
    function onMove(e) {
      const d = drag.current, vp = p.vp.current;
      if (!d || d.id !== e.pointerId || !vp) return;
      to(vp, d.raw + ((y ? e.clientY : e.clientX) - d.from) * d.per);
    }
    function onEnd(e) {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      drag.current = null;
      M.drag = false;
      M.heat();
      pr.current.onDrag(false);
    }
    return h("div", {
      ref: host,
      className: cx("ga-scroll__bar", "ga-scroll__bar--" + p.axis, !live && "ga-flat"),
      "data-state": p.shown ? "visible" : "hidden",
      "aria-hidden": true,
      onPointerDown: onDown,
      onPointerMove: onMove,
      onPointerUp: onEnd,
      onPointerCancel: onEnd,
      onLostPointerCapture: onEnd,
      onPointerEnter: (e) => {
        if (hoverPointer(e)) {
          M.hot = true;
          M.heat();
        }
      },
      onPointerLeave: () => {
        M.hot = false;
        M.heat();
      }
    }, metalCanvas(cvs), h("div", { ref: thumb, className: "ga-scroll__thumb" }));
  }
  var ScrollArea = R26.forwardRef(function ScrollArea2(p, ref) {
    const g = useGallium();
    const type = p.type || "hover", bars = p.scrollbars || "vertical", delay = p.hideDelay == null ? 600 : Math.max(0, p.hideDelay);
    const alloy = p.alloy || g.alloy;
    const vp = R26.useRef(null), forkVp = useForkRef(vp, p.viewportRef);
    const [over, setOver] = R26.useState({ x: false, y: false });
    const [hover, setHover] = R26.useState(false);
    const [moving, setMoving] = R26.useState(false);
    const [dragging, setDragging] = R26.useState(false);
    const [focus, setFocus] = R26.useState(false);
    const moveT = R26.useRef(0), hoverT = R26.useRef(0);
    useIsoLayoutEffect(() => {
      const el = vp.current;
      if (!el) return;
      const check = () => {
        const x = el.scrollWidth > el.clientWidth + 1, y = el.scrollHeight > el.clientHeight + 1;
        setOver((o) => o.x === x && o.y === y ? o : { x, y });
      };
      check();
      if (typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(check);
      ro.observe(el);
      if (el.firstElementChild) ro.observe(el.firstElementChild);
      return () => {
        ro.disconnect();
      };
    }, []);
    R26.useEffect(() => () => {
      clearTimeout(moveT.current);
      clearTimeout(hoverT.current);
    }, []);
    function onScroll(e) {
      if (type === "hover" || type === "scroll") {
        setMoving(true);
        clearTimeout(moveT.current);
        moveT.current = setTimeout(() => {
          setMoving(false);
        }, delay);
      }
      p.onScroll && p.onScroll(e);
    }
    const busy = moving || dragging;
    const wanted = type === "always" || type === "auto" || busy || type === "hover" && (hover || focus);
    const wantY = bars !== "horizontal", wantX = bars !== "vertical";
    const hasY = wantY && (over.y || type === "always"), hasX = wantX && (over.x || type === "always");
    const scrolls = wantY && over.y || wantX && over.x;
    const label = typeof p["aria-label"] === "string" && p["aria-label"].trim() ? p["aria-label"] : void 0;
    const labelledBy = typeof p["aria-labelledby"] === "string" && p["aria-labelledby"].trim() ? p["aria-labelledby"] : void 0;
    const named = !!(label || labelledBy);
    const rest = omit(p, [
      "children",
      "type",
      "scrollbars",
      "hideDelay",
      "viewportRef",
      "alloy",
      "onScroll",
      "aria-label",
      "aria-labelledby",
      "aria-describedby",
      "role",
      "className",
      "onPointerEnter",
      "onPointerLeave"
    ]);
    return h(
      "div",
      Object.assign(rest, {
        ref,
        className: cx("ga-scroll", hasX && hasY && "ga-scroll--both", p.className),
        onPointerEnter: chain((e) => {
          if (!hoverPointer(e)) return;
          clearTimeout(hoverT.current);
          setHover(true);
        }, p.onPointerEnter),
        onPointerLeave: chain(() => {
          clearTimeout(hoverT.current);
          hoverT.current = setTimeout(() => {
            setHover(false);
          }, delay);
        }, p.onPointerLeave)
      }),
      h("div", {
        ref: forkVp,
        className: cx("ga-scroll__viewport", "ga-scroll__viewport--" + bars),
        tabIndex: scrolls ? 0 : void 0,
        role: p.role || (named ? "region" : void 0),
        "aria-label": label,
        "aria-labelledby": labelledBy,
        "aria-describedby": p["aria-describedby"],
        onScroll,
        onFocus: () => {
          setFocus(true);
        },
        onBlur: (e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
        }
      }, h("div", { className: "ga-scroll__content" }, p.children)),
      hasY ? h(Bar, { axis: "y", vp, shown: wanted, alloy, onDrag: setDragging }) : null,
      hasX ? h(Bar, { axis: "x", vp, shown: wanted, alloy, onDrag: setDragging }) : null
    );
  });

  // src/components/ToggleGroup.ts
  var React28 = __toESM(require_react(), 1);
  var R27 = React28;
  var MAX_METAL = 8;
  var ToggleGroup = R27.forwardRef(function ToggleGroup2(p, ref) {
    const g = useGallium();
    const opts = normOpts(p.options).map((o) => p.disabled ? Object.assign({}, o, { disabled: true }) : o);
    const single = p.type === "single";
    const clean = (v) => {
      const out = [];
      (v || []).forEach((x) => {
        if (out.indexOf(x) < 0) out.push(x);
      });
      return single ? out.slice(0, 1) : out;
    };
    const ctrl = p.value !== void 0;
    const st = R27.useState(() => clean(p.defaultValue));
    const vals = clean(ctrl ? p.value : st[0]);
    const pressed = opts.map((o) => vals.indexOf(o.value) >= 0);
    let count = 0;
    const metal = pressed.map((on) => on && count++ < MAX_METAL);
    const [focusIdx, setFocusIdx] = R27.useState(-1);
    const firstOn = opts.findIndex((o) => !o.disabled);
    const firstPressed = opts.findIndex((o, i) => pressed[i] && !o.disabled);
    const stop = focusIdx >= 0 && opts[focusIdx] && !opts[focusIdx].disabled ? focusIdx : firstPressed >= 0 ? firstPressed : firstOn;
    const host = R27.useRef(null), cvs = R27.useRef(null), btns = R27.useRef([]);
    const pr = useLatest({ disabled: !!p.disabled });
    const dflt = useLatest(p.defaultValue), bump = R27.useState(0)[1];
    useFormReset(host, () => {
      if (!ctrl) st[1](clean(dflt.current));
      bump((n) => n + 1);
    }, [p.form, p.name], p.form);
    const M = useModel(() => {
      const M2 = {
        bleed: 20,
        rip: [],
        seed: nextSeed() * 5.9 % 71,
        init: false,
        key: "",
        order: [],
        g: /* @__PURE__ */ Object.create(null),
        rects: /* @__PURE__ */ Object.create(null),
        metal: /* @__PURE__ */ Object.create(null),
        measure: () => {
          M2.order.forEach((v, i) => {
            const b = btns.current[i];
            if (b) M2.rects[v] = [b.offsetLeft, b.offsetTop, b.offsetWidth, b.offsetHeight];
          });
        },
        onResize: () => {
          M2.measure();
        },
        step: (dt, now) => {
          let a = false;
          for (const v in M2.g) a = M2.g[v].step(dt) || a;
          return ripplesAlive(M2.rip, now) || a;
        },
        scene: (w, hh, B) => {
          const held = [], draining = [];
          M2.order.forEach((v) => {
            const s = M2.g[v], r = M2.rects[v];
            if (!s || !r) return;
            const e = Math.max(0, s.x);
            if (e < 0.02) return;
            const hw = r[2] / 2, hy = r[3] / 2 * Math.min(e, 1.06), hx = Math.max(hy, hw * Math.min(e, 1.03));
            (M2.metal[v] ? held : draining).push([0, B + r[0] + hw, B + r[1] + r[3] / 2, hx, hy, hy, 0.9, Math.min(12, hy), 0, 0.08, 0, 0]);
          });
          return {
            prims: held.concat(draining).slice(0, MAX_METAL),
            k: 16,
            ripples: M2.rip,
            wobble: 0.4,
            seed: M2.seed,
            sag: 2e-4,
            center: [B + w / 2, B + hh / 2],
            shadow: 0.8,
            alpha: pr.current.disabled ? 0.45 : 1
          };
        }
      };
      return M2;
    });
    useIsoLayoutEffect(() => {
      const first = !M.init;
      M.init = true;
      M.order = opts.map((o) => o.value);
      for (const k in M.g) if (M.order.indexOf(k) < 0) {
        delete M.g[k];
        delete M.rects[k];
        delete M.metal[k];
      }
      M.measure();
      opts.forEach((o, i) => {
        const want = metal[i] ? 1 : 0;
        M.metal[o.value] = metal[i];
        let s = M.g[o.value];
        if (!s) s = M.g[o.value] = new Spring(first ? want : 0, 260, 0.4);
        if (s.t !== want) s.t = want;
      });
      const key = JSON.stringify([M.order, M.order.map((v) => M.rects[v]), metal]);
      if (key !== M.key) {
        M.key = key;
        M.wake && M.wake();
      }
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    const live = useMetal(host, cvs, M, [alloy, p.disabled]);
    function toggle(i) {
      const o = opts[i];
      if (!o || o.disabled) return;
      const on = pressed[i];
      let nextVals;
      if (single) nextVals = on ? [] : [o.value];
      else nextVals = opts.filter((x, k) => k === i ? !on : pressed[k]).map((x) => x.value);
      if (!ctrl) st[1](nextVals);
      p.onChange && p.onChange(nextVals);
    }
    function next(from, d) {
      const n = opts.length;
      for (let k = 1; k <= n; k++) {
        const i = ((from + d * k) % n + n) % n;
        if (!opts[i].disabled) return i;
      }
      return -1;
    }
    function onKey(e) {
      const i = btns.current.indexOf(e.target);
      if (i < 0) return;
      const rtl = !!host.current && getComputedStyle(host.current).direction === "rtl";
      let to;
      if (e.key === "ArrowDown" || e.key === (rtl ? "ArrowLeft" : "ArrowRight")) to = next(i, 1);
      else if (e.key === "ArrowUp" || e.key === (rtl ? "ArrowRight" : "ArrowLeft")) to = next(i, -1);
      else if (e.key === "Home") to = next(-1, 1);
      else if (e.key === "End") to = next(opts.length, -1);
      else return;
      e.preventDefault();
      if (to >= 0 && btns.current[to]) btns.current[to].focus();
    }
    const size3 = (p.size || g.size) === "sm" ? "sm" : "md";
    const fork = useForkRef(host, ref);
    const rest = omit(p, ["options", "type", "value", "defaultValue", "onChange", "size", "disabled", "alloy", "name", "form", "className", "onKeyDown"]);
    return h(
      "div",
      Object.assign(rest, {
        ref: fork,
        role: "group",
        onKeyDown: chain(onKey, p.onKeyDown),
        "aria-disabled": p.disabled || void 0,
        "data-disabled": p.disabled ? "" : void 0,
        className: cx("ga-tgroup", size3 === "sm" && "ga-tgroup--sm", !live && "ga-flat", p.className)
      }),
      metalCanvas(cvs),
      p.name ? vals.map((v) => h("input", { key: "v:" + v, type: "hidden", name: p.name, form: p.form, value: v, disabled: p.disabled })) : null,
      opts.map((o, i) => h("button", {
        key: String(o.value),
        type: "button",
        "aria-pressed": pressed[i],
        "aria-label": o["aria-label"],
        tabIndex: i === stop ? 0 : -1,
        disabled: o.disabled,
        "data-state": pressed[i] ? "on" : "off",
        "data-disabled": o.disabled ? "" : void 0,
        ref: (el) => {
          btns.current[i] = el;
        },
        className: cx("ga-tgroup__opt", pressed[i] && "is-pressed", pressed[i] && !metal[i] && "is-matte"),
        onFocus: () => {
          if (focusIdx !== i) setFocusIdx(i);
        },
        onPointerDown: (e) => {
          if (o.disabled || !host.current) return;
          const l = localPoint(host.current, e);
          addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, pressed[i] ? 1.4 : 0.8);
          M.wake && M.wake();
        },
        onClick: () => {
          toggle(i);
        }
      }, o.label))
    );
  });

  // src/components/Accordion.ts
  var React29 = __toESM(require_react(), 1);
  var R28 = React29;
  function Bead(p) {
    const host = R28.useRef(null), cvs = R28.useRef(null), pr = useLatest(p);
    const M = useModel(() => {
      const M2 = {
        bleed: 14,
        open: p.open,
        rip: [],
        seed: nextSeed() * 2.9 % 37,
        drip: new Spring(p.open ? 1 : 0, 190, 0.34),
        step: (dt, now) => {
          const a = M2.drip.step(dt), b = ripplesAlive(M2.rip, now);
          return a || b;
        },
        scene: (w, hh, B) => {
          const d = Math.max(-0.3, Math.min(1.4, M2.drip.x)), e = Math.max(0, Math.min(1, d));
          const x = B + w / 2, top = B + hh / 2 - 5 * e, rTop = 5.6 - 1 * e;
          const prims = [[1, x, top, x, top, rTop, 1, rTop, 0, 0, 0, 0]];
          if (d > 0.03) {
            const y2 = top + 14 * d, rd = 4 * Math.min(1, d * 1.6);
            prims.push([1, x, top, x, y2, 1.8, 0.85, 1.8, 0, 0, 0, 0], [1, x, y2, x, y2, rd, 1, rd, 0, 0, 0, 0]);
          }
          return {
            prims,
            k: 3,
            ripples: M2.rip,
            seed: M2.seed,
            shadow: 0.5,
            small: true,
            center: [x, top + 6 * e],
            alpha: pr.current.disabled ? 0.45 : 1
          };
        }
      };
      return M2;
    });
    useIsoLayoutEffect(() => {
      if (M.open === p.open) return;
      M.open = p.open;
      M.drip.t = p.open ? 1 : 0;
      const el = host.current;
      if (el) addRipple(M.rip, M.bleed + el.offsetWidth / 2, M.bleed + el.offsetHeight / 2, 0.6);
      M.wake && M.wake();
    });
    p.api.poke = () => {
      if (!pr.current.disabled) {
        M.drip.v += 1.4;
        M.wake && M.wake();
      }
    };
    const alloy = useSurfaceAlloy(p.alloy, M);
    const live = useMetal(host, cvs, M, [p.disabled, alloy]);
    return h("span", { ref: host, className: cx("ga-acc__bead", !live && "ga-flat"), "aria-hidden": true }, metalCanvas(cvs));
  }
  var Accordion = R28.forwardRef(function Accordion2(p, ref) {
    const g = useGallium();
    const items = p.items || [];
    const multi = p.type === "multiple";
    const collapsible = p.collapsible !== false;
    const clean = (v) => {
      const out = [];
      (v || []).forEach((x) => {
        if (out.indexOf(x) < 0) out.push(x);
      });
      return multi ? out : out.slice(0, 1);
    };
    const ctrl = p.value !== void 0;
    const st = R28.useState(() => clean(p.defaultValue));
    const open = clean(ctrl ? p.value : st[0]);
    const level = p.headingLevel && p.headingLevel >= 2 && p.headingLevel <= 6 ? p.headingLevel : 3;
    const alloy = p.alloy || g.alloy;
    const base = R28.useId();
    const btns = R28.useRef([]), apis = R28.useRef({});
    function toggle(i) {
      const it = items[i];
      if (!it || it.disabled) return;
      const isOpen = open.indexOf(it.value) >= 0;
      let nextVals;
      if (multi) nextVals = items.filter((x) => x.value === it.value ? !isOpen : open.indexOf(x.value) >= 0).map((x) => x.value);
      else {
        if (isOpen && !collapsible) return;
        nextVals = isOpen ? [] : [it.value];
      }
      if (!ctrl) st[1](nextVals);
      p.onChange && p.onChange(nextVals);
    }
    function next(from, d) {
      const n = items.length;
      for (let k = 1; k <= n; k++) {
        const i = ((from + d * k) % n + n) % n;
        if (!items[i].disabled) return i;
      }
      return -1;
    }
    function onKey(e) {
      const i = btns.current.indexOf(e.target);
      if (i < 0) return;
      let to;
      if (e.key === "ArrowDown") to = next(i, 1);
      else if (e.key === "ArrowUp") to = next(i, -1);
      else if (e.key === "Home") to = next(-1, 1);
      else if (e.key === "End") to = next(items.length, -1);
      else return;
      e.preventDefault();
      if (to >= 0 && btns.current[to]) btns.current[to].focus();
    }
    const rest = omit(p, ["items", "type", "collapsible", "value", "defaultValue", "onChange", "headingLevel", "alloy", "className", "onKeyDown"]);
    return h("div", Object.assign(rest, { ref, onKeyDown: chain(onKey, p.onKeyDown), className: cx("ga-acc", p.className) }), items.map((it, i) => {
      const isOpen = open.indexOf(it.value) >= 0, hid = base + "-h-" + i, pid = base + "-p-" + i;
      const api = apis.current[it.value] || (apis.current[it.value] = {});
      const locked = isOpen && !multi && !collapsible;
      const state = isOpen ? "open" : "closed";
      return h(
        "div",
        { key: it.value, className: "ga-acc__item", "data-state": state, "data-disabled": it.disabled ? "" : void 0 },
        h(
          "h" + level,
          { className: "ga-acc__heading" },
          h(
            "button",
            {
              id: hid,
              type: "button",
              "aria-expanded": isOpen,
              "aria-controls": pid,
              disabled: it.disabled,
              "aria-disabled": locked || void 0,
              "data-state": state,
              ref: (el) => {
                btns.current[i] = el;
              },
              className: "ga-acc__trigger",
              onClick: () => {
                toggle(i);
              },
              onPointerEnter: (e) => {
                if (hoverPointer(e) && api.poke) api.poke();
              }
            },
            h("span", { className: "ga-acc__title" }, it.title),
            h(Bead, { open: isOpen, disabled: it.disabled, alloy, api })
          )
        ),
        h("div", {
          id: pid,
          role: "region",
          "aria-labelledby": hid,
          hidden: !isOpen,
          "data-state": state,
          className: "ga-acc__panel"
        }, it.content)
      );
    }));
  });

  // src/components/Drawer.ts
  var React30 = __toESM(require_react(), 1);
  var R29 = React30;
  var SLIDE_MS = 260;
  var POUR_DELAY_MS = 180;
  var Drawer = R29.forwardRef(function Drawer2(p, ref) {
    const g = useGallium();
    const side = p.side || "end", across = side === "start" || side === "end";
    const shell = useModalShell(p, ref, true);
    const host = R29.useRef(null), cvs = R29.useRef(null), panel = R29.useRef(null);
    const fin = useLatest(shell.finish), openRef = useLatest(shell.open);
    const [entered, setEntered] = R29.useState(false);
    const timers = R29.useRef([]);
    function later(fn, ms) {
      timers.current.push(setTimeout(fn, ms));
    }
    function clearTimers() {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    }
    function slideOut() {
      if (openRef.current) return;
      setEntered(false);
      later(() => {
        fin.current();
      }, RM ? 0 : SLIDE_MS);
    }
    const slideRef = useLatest(slideOut);
    const M = useModel(() => {
      const M2 = {
        bleed: 26,
        rip: [],
        seed: nextSeed() * 6.7 % 53,
        closing: false,
        across,
        a: new Spring(0, LEAD[0], LEAD[1]),
        b: new Spring(0, TRAIL[0], TRAIL[1]),
        floorEl: () => panel.current,
        pending: () => M2.closing,
        step: (dt, now) => {
          const x = M2.a.step(dt), y = M2.b.step(dt), r = ripplesAlive(M2.rip, now);
          if (M2.closing && !x && !y && Math.max(M2.a.x, M2.b.x) <= 1e-3) {
            M2.closing = false;
            later(() => {
              slideRef.current();
            }, 0);
          }
          return x || y || r;
        },
        scene: (w, hh, B) => {
          const e = Math.max(0, M2.a.x, M2.b.x);
          if (e < 0.01) return { prims: [] };
          const len3 = M2.across ? hh : w, thick = M2.across ? w : hh, r = thick / 2 * Math.min(1, e * 5), half = Math.max(0, len3 / 2 - thick / 2);
          const c = B + len3 / 2, o = B + thick / 2, p0 = c - half * Math.max(0, M2.a.x), p1 = c + half * Math.max(0, M2.b.x);
          const prim = M2.across ? [1, o, p0, o, p1, r, 0.95, r, 0, 0.03, 0, 0] : [1, p0, o, p1, o, r, 0.95, r, 0, 0.03, 0, 0];
          return {
            prims: [prim],
            k: 4,
            ripples: M2.rip,
            wobble: 0.25,
            seed: M2.seed,
            center: [B + w / 2, B + hh / 2],
            shadow: 0.7,
            small: true,
            tint: 0.5
          };
        }
      };
      return M2;
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    M.across = across;
    const live = useMetal(host, cvs, M, [alloy, side, p.size], true);
    const liveRef = useLatest(live);
    function pour() {
      if (!openRef.current) return;
      const el = host.current;
      if (el) addRipple(M.rip, M.bleed + el.offsetWidth / 2, M.bleed + el.offsetHeight / 2, 1.4);
      M.a.t = M.b.t = 1;
      M.wake && M.wake();
    }
    R29.useEffect(() => {
      clearTimers();
      if (shell.open) {
        M.closing = false;
        const d = shell.ref.current;
        if (d) void d.offsetWidth;
        setEntered(true);
        const canAnimate = liveRef.current && init();
        if (canAnimate) later(pour, RM ? 0 : POUR_DELAY_MS);
      } else if (shell.mounted) {
        if (liveRef.current && init() && Math.max(M.a.x, M.b.x, M.a.t, M.b.t) > 1e-3) {
          M.closing = true;
          M.a.t = M.b.t = 0;
          M.wake && M.wake();
        } else {
          M.closing = false;
          M.a.snap(0);
          M.b.snap(0);
          M.wake && M.wake();
          slideOut();
        }
      }
    }, [shell.open]);
    R29.useEffect(() => {
      if (!shell.open && M.closing && !animating(live)) {
        M.closing = false;
        M.a.snap(0);
        M.b.snap(0);
        slideOut();
      }
    }, [live]);
    R29.useEffect(() => () => {
      clearTimers();
    }, []);
    const ids = shell.ids;
    const frameStyle = p.size != null ? across ? { width: p.size } : { height: p.size } : void 0;
    const kids = p.children != null && p.children !== false;
    return withTrigger(shell, h(
      "dialog",
      shell.attrs({
        className: cx("ga-drawer", "ga-drawer--" + side, entered && "is-open", p.className),
        "data-side": side
      }),
      h(
        "div",
        { className: "ga-drawer__frame", style: frameStyle },
        h(
          "div",
          { ref: panel, className: "ga-drawer__panel" },
          h(
            "div",
            { className: "ga-drawer__head" },
            p.title ? h("h2", { id: ids.title, className: "ga-drawer__title" }, p.title) : null,
            h(
              "button",
              { type: "button", className: "ga-drawer__close", "aria-label": g.strings.close, onClick: shell.close },
              h(
                "svg",
                { viewBox: "0 0 16 16", width: 16, height: 16, "aria-hidden": true, focusable: "false" },
                h("path", { d: "M4 4l8 8M12 4l-8 8", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", fill: "none" })
              )
            )
          ),
          p.description ? h("p", { id: ids.desc, className: "ga-drawer__desc" }, p.description) : null,
          kids ? h("div", {
            id: ids.content,
            className: "ga-drawer__content",
            onScroll: (e) => e.currentTarget.toggleAttribute("data-scrolled", e.currentTarget.scrollTop > 0)
          }, shell.slot(p.children)) : null,
          p.actions ? h("div", { className: "ga-drawer__actions" }, shell.slot(p.actions)) : null
        ),
        h("div", { ref: host, className: cx("ga-drawer__edge", !live && "ga-flat"), "aria-hidden": true }, metalCanvas(cvs))
      )
    ));
  });

  // src/components/Alert.ts
  var React31 = __toESM(require_react(), 1);
  var R30 = React31;
  var URGENT = { error: true, warning: true };
  var Alert = R30.forwardRef(function Alert2(p, ref) {
    const g = useGallium();
    const host = R30.useRef(null), cvs = R30.useRef(null);
    const M = useModel(() => ({
      bleed: 8,
      seed: nextSeed() * 3.1 % 61,
      floorEl: () => host.current && host.current.parentElement,
      scene: (w, hh, B) => {
        const x = B + w / 2, y = B + hh / 2;
        return { prims: [[1, x, y, x, y, w / 2, 1, w / 2, 0, 0, 0, 0]], k: 1, center: [x, y], shadow: 0.7, small: true, tint: 0.6 };
      }
    }));
    const tone3 = p.tone || "info";
    const live = useMetal(host, cvs, M, [tone3], true);
    const rest = omit(p, ["tone", "title", "children", "action", "onDismiss", "className", "role"]);
    return h(
      "div",
      Object.assign(rest, {
        ref,
        role: p.role || (URGENT[tone3] ? "alert" : "status"),
        "data-tone": tone3,
        className: cx("ga-alert", "ga-alert--" + tone3, p.onDismiss && "ga-alert--dismissible", p.className)
      }),
      h("span", { ref: host, className: cx("ga-alert__bead", !live && "ga-flat"), "aria-hidden": true }, metalCanvas(cvs)),
      h(
        "div",
        { className: "ga-alert__body" },
        p.title ? h("div", { className: "ga-alert__title" }, p.title) : null,
        p.children != null && p.children !== false ? h("div", { className: "ga-alert__desc" }, p.children) : null
      ),
      p.action ? h("div", { className: "ga-alert__action" }, p.action) : null,
      p.onDismiss ? h(
        "button",
        { type: "button", className: "ga-alert__close", "aria-label": g.strings.close, onClick: p.onDismiss },
        h(
          "svg",
          { viewBox: "0 0 16 16", width: 16, height: 16, "aria-hidden": true, focusable: "false" },
          h("path", { d: "M4 4l8 8M12 4l-8 8", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", fill: "none" })
        )
      ) : null
    );
  });

  // src/components/Card.ts
  var React32 = __toESM(require_react(), 1);
  var R31 = React32;
  function Accent(p) {
    const host = R31.useRef(null), cvs = R31.useRef(null);
    const M = useModel(() => ({
      bleed: 12,
      seed: nextSeed() * 8.3 % 59,
      floorEl: () => host.current && host.current.parentElement,
      scene: (w, hh, B) => {
        const s = Math.min(w, hh), x = B + w / 2, y = B + hh / 2;
        const drop = [6, x, y + s * 0.08, s * 0.25, s * 0.07, s * 0.46, 0.85, -s * 0.4, 0, 0, 0, 0];
        return { prims: [drop], k: 2, center: [x, y], shadow: 0.7, small: true, tint: 0.5 };
      }
    }));
    const alloy = useSurfaceAlloy(p.alloy, M);
    const live = useMetal(host, cvs, M, [alloy], true);
    return h("span", { ref: host, className: cx("ga-card__accent", !live && "ga-flat"), "aria-hidden": true }, metalCanvas(cvs));
  }
  var Card = R31.forwardRef(function Card2(p, ref) {
    const g = useGallium();
    const titled = p.title != null && p.title !== false;
    const Root = p.as || (titled ? "section" : "div");
    const level = p.headingLevel || 3;
    const link = !!p.href && titled;
    const interactive2 = !!(p.interactive || link);
    const rest = omit(p, ["title", "headingLevel", "description", "media", "actions", "children", "as", "href", "interactive", "accent", "alloy", "className"]);
    const title = titled ? h(
      "h" + level,
      { className: "ga-card__title" },
      p.href ? h("a", { href: p.href, className: "ga-card__link" }, p.title) : p.title
    ) : null;
    return h(
      Root,
      Object.assign(rest, {
        ref,
        className: cx("ga-card", interactive2 && "ga-card--interactive", link && "ga-card--link", p.media && "ga-card--media", p.className)
      }),
      p.accent ? h(Accent, { alloy: p.alloy || g.alloy }) : null,
      p.media ? h("div", { className: "ga-card__media" }, p.media) : null,
      titled || p.description || p.children != null ? h(
        "div",
        { className: "ga-card__body" },
        title,
        p.description ? h("p", { className: "ga-card__desc" }, p.description) : null,
        p.children != null && p.children !== false ? h("div", { className: "ga-card__content" }, p.children) : null
      ) : null,
      p.actions ? h("div", { className: "ga-card__actions" }, p.actions) : null
    );
  });

  // src/components/Textarea.ts
  var React33 = __toESM(require_react(), 1);
  var R32 = React33;
  function lengthOf(v) {
    return v == null ? 0 : Array.isArray(v) ? v.join(",").length : String(v).length;
  }
  function fit2(el, maxRows) {
    const cs = getComputedStyle(el);
    const line = parseFloat(cs.lineHeight) || 22;
    const pad2 = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const border = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
    const prev = el.style.height;
    el.style.height = "auto";
    const content = el.scrollHeight;
    if (!content) {
      el.style.height = prev;
      return;
    }
    const cap = line * maxRows + pad2 + border;
    const want = content + border;
    el.style.height = Math.min(want, cap) + "px";
    el.style.overflowY = want > cap ? "auto" : "hidden";
  }
  var Textarea = R32.forwardRef(function Textarea2(p, ref) {
    const g = useGallium();
    const auto = R32.useId();
    const id = p.id || auto, note = p.error || p.hint, bad = !!(p.error || p.invalid);
    const ta = R32.useRef(null), fork = useForkRef(ta, ref);
    const ctrl = p.value !== void 0;
    const [typed, setTyped] = R32.useState(() => lengthOf(p.defaultValue));
    const count = ctrl ? lengthOf(p.value) : typed;
    const maxRows = p.maxRows || 8;
    const limit = p.maxLength != null && p.maxLength > 0 ? p.maxLength : 0;
    const left = limit ? limit - count : 0;
    const near = !!limit && left <= Math.max(10, Math.round(limit * 0.1));
    const wasAuto = R32.useRef(!!p.autoResize);
    const [resets, setResets] = R32.useState(0);
    useIsoLayoutEffect(() => {
      const el = ta.current;
      if (!el) return;
      if (p.autoResize) fit2(el, maxRows);
      else if (wasAuto.current) {
        el.style.height = "";
        el.style.overflowY = "";
      }
      wasAuto.current = !!p.autoResize;
    }, [p.autoResize, p.value, maxRows, resets]);
    useFormReset(ta, () => {
      const el = ta.current;
      if (!el) return;
      if (!ctrl) setTyped(el.value.length);
      setResets((n) => n + 1);
    }, [p.form, p.name]);
    function onInput(e) {
      if (!ctrl) setTyped(e.target.value.length);
      if (p.autoResize && !ctrl) fit2(e.target, maxRows);
    }
    const rest = omit(p, ["label", "hint", "error", "invalid", "autoResize", "maxRows", "showCount", "remainingText", "className", "id", "style", "onChange"]);
    const own = p["aria-describedby"];
    const countId = id + "-count";
    const textarea = h("textarea", Object.assign({ rows: 3 }, rest, {
      ref: fork,
      id,
      className: cx("ga-field__input", "ga-field__input--multi", p.autoResize && "ga-field__input--grow"),
      "aria-invalid": bad || void 0,
      "aria-describedby": cx(own, note && id + "-note", p.showCount && countId) || void 0,
      onChange: chain(onInput, p.onChange)
    }));
    const remaining = p.remainingText || ((n) => n === 1 && g.strings.charactersLeft === "{n} characters left" ? "1 character left" : fill(g.strings.charactersLeft, n));
    return h(
      "div",
      { className: cx("ga-field", "ga-field--multi", bad && "is-error", p.disabled && "is-disabled", p.className), style: p.style, "data-invalid": bad ? "" : void 0 },
      h("label", { htmlFor: id, className: "ga-field__label" }, p.label, p.required ? h("span", { className: "ga-field__req", "aria-hidden": true }, " *") : null),
      textarea,
      note || p.showCount ? h(
        "div",
        { className: "ga-field__foot" },
        note ? h("p", { id: id + "-note", className: "ga-field__note" }, note) : null,
        p.showCount ? h("span", { id: countId, className: cx("ga-field__count", near && "is-near", limit && left <= 0 && "is-full") }, limit ? count + "/" + limit : String(count)) : null
      ) : null,
      p.showCount && limit ? h("span", { className: "ga-vh", "aria-live": "polite" }, near ? remaining(Math.max(0, left)) : "") : null
    );
  });

  // src/components/Field.ts
  var React34 = __toESM(require_react(), 1);
  var R33 = React34;
  var Field = R33.forwardRef(function Field2(p, ref) {
    const child = R33.Children.only(p.children);
    const cp = child.props || {};
    const auto = R33.useId();
    const id = p.id || cp.id || auto, labelId = id + "-label", noteId = id + "-note";
    const note = p.error || p.hint, bad = !!(p.error || p.invalid);
    const native = typeof child.type === "string";
    const extra = {
      id,
      "aria-describedby": cx(cp["aria-describedby"], note && noteId) || void 0,
      "aria-invalid": bad || cp["aria-invalid"] || void 0
    };
    if (!cp["aria-label"] && !cp["aria-labelledby"]) {
      const own = !native && cp.children != null && cp.children !== false;
      if (!own) extra["aria-labelledby"] = labelId;
      else if (typeof child.type !== "object" || child.type === null || !ownLabelTypes.has(child.type)) extra["aria-labelledby"] = labelId + " " + id;
    }
    if (p.required) extra.required = true;
    if (bad && !native) extra.invalid = true;
    const rest = omit(p, ["label", "hint", "error", "invalid", "required", "children", "id", "className"]);
    return h(
      "div",
      Object.assign(rest, {
        ref,
        className: cx("ga-field", bad && "is-error", cp.disabled && "is-disabled", p.className),
        "data-invalid": bad ? "" : void 0
      }),
      h("label", { id: labelId, htmlFor: id, className: "ga-field__label" }, p.label, p.required ? h("span", { className: "ga-field__req", "aria-hidden": true }, " *") : null),
      R33.cloneElement(child, extra),
      note ? h("p", { id: noteId, className: "ga-field__note" }, note) : null
    );
  });

  // src/components/NumberInput.ts
  var React35 = __toESM(require_react(), 1);
  var R34 = React35;
  var cache = {};
  function syntax(locale) {
    const key = locale || "";
    if (cache[key]) return cache[key];
    let group = ",", decimal = ".";
    const digits = {};
    try {
      const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
      parts.forEach((x) => {
        if (x.type === "group") group = x.value;
        else if (x.type === "decimal") decimal = x.value;
      });
      const nf = new Intl.NumberFormat(locale, { useGrouping: false });
      for (let d = 0; d <= 9; d++) digits[nf.format(d)] = String(d);
    } catch (e) {
    }
    return cache[key] = { group, decimal, digits };
  }
  var SPACE = /\s/;
  function parseNumber2(text, locale, format) {
    const s = syntax(locale);
    const chars = [];
    for (const ch of text.trim()) chars.push(s.digits[ch] !== void 0 ? s.digits[ch] : ch);
    const digit = (ch) => ch >= "0" && ch <= "9";
    const point = (ch) => ch === s.decimal || ch === "." && s.group !== ".";
    const group = (ch) => ch === s.group || SPACE.test(ch);
    let a = -1, b = -1;
    for (let i = 0; i < chars.length; i++) if (digit(chars[i])) {
      if (a < 0) a = i;
      b = i;
    }
    if (a < 0) return NaN;
    if (a > 0 && point(chars[a - 1])) a--;
    if (b + 1 < chars.length && point(chars[b + 1])) b++;
    let out = "", dot = false;
    for (let i = a; i <= b; i++) {
      const ch = chars[i];
      if (digit(ch)) out += ch;
      else if (point(ch)) {
        if (dot) return NaN;
        dot = true;
        out += ".";
      } else if (group(ch)) {
        if (dot || !out) return NaN;
      } else return NaN;
    }
    if (a > 0 && point(chars[a - 1]) || b + 1 < chars.length && point(chars[b + 1])) return NaN;
    let neg = 0;
    for (let i = 0; i < chars.length; i++) {
      if (i >= a && i <= b) continue;
      const ch = chars[i];
      if (ch === "-" || ch === "\u2212" || i < a && ch === "(") neg++;
    }
    if (neg > 1) return NaN;
    let n = parseFloat(out) * (neg ? -1 : 1);
    if (!isFinite(n)) return NaN;
    if (format && format.style === "percent") n = n / 100;
    return n;
  }
  function decimals(n) {
    if (!isFinite(n)) return 0;
    const s = String(n), e = s.indexOf("e-");
    if (e >= 0) return parseInt(s.slice(e + 2), 10);
    const d = s.indexOf(".");
    return d < 0 ? 0 : s.length - d - 1;
  }
  var NumberInput = R34.forwardRef(function NumberInput2(p, ref) {
    const g = useGallium();
    const auto = R34.useId();
    const id = p.id || auto, note = p.error || p.hint;
    const ctrl = p.value !== void 0;
    const st = R34.useState(p.defaultValue == null ? null : p.defaultValue);
    const value = ctrl ? p.value == null ? null : p.value : st[0];
    const [draft, setDraft] = R34.useState(null);
    const malformed = draft !== null && draft.trim() !== "" && isNaN(parseNumber2(draft, p.locale, p.format));
    const bad = !!(p.error || p.invalid || malformed);
    const inp = R34.useRef(null), fork = useForkRef(inp, ref);
    const dflt = useLatest(p.defaultValue == null ? null : p.defaultValue), bump = R34.useState(0)[1];
    useFormReset(inp, () => {
      if (!ctrl) st[1](dflt.current);
      setDraft(null);
      bump((n) => n + 1);
    }, [p.form, p.name]);
    const step2 = p.step && p.step > 0 ? p.step : 1, large = p.largeStep && p.largeStep > 0 ? p.largeStep : step2 * 10;
    const min2 = p.min, max2 = p.max, locked = !!(p.disabled || p.readOnly);
    const nf = R34.useMemo(() => {
      try {
        return new Intl.NumberFormat(p.locale, p.format);
      } catch (e) {
        return new Intl.NumberFormat();
      }
    }, [p.locale, p.format && JSON.stringify(p.format)]);
    const fmt2 = (v) => v == null ? "" : nf.format(v);
    const places = Math.max(decimals(step2), decimals(min2 == null ? 0 : min2));
    function clamp3(v) {
      if (min2 != null && v < min2) v = min2;
      if (max2 != null && v > max2) v = max2;
      return v;
    }
    function round2(v) {
      return parseFloat(v.toFixed(Math.min(20, places + 2)));
    }
    function settle2(text) {
      if (!text.trim()) return null;
      const n = parseNumber2(text, p.locale, p.format);
      return isNaN(n) ? value : clamp3(n);
    }
    function commit(v) {
      setDraft(null);
      if (v === value) return;
      if (!ctrl) st[1](v);
      p.onChange && p.onChange(v);
    }
    function current() {
      return draft === null ? value : settle2(draft);
    }
    function stepBy(d) {
      if (locked) return;
      const c = current();
      commit(c == null ? clamp3(0) : clamp3(round2(c + d)));
    }
    function onKey(e) {
      let to;
      const c = current();
      switch (e.key) {
        case "ArrowUp":
          to = c == null ? clamp3(0) : clamp3(round2(c + step2));
          break;
        case "ArrowDown":
          to = c == null ? clamp3(0) : clamp3(round2(c - step2));
          break;
        case "PageUp":
          to = c == null ? clamp3(0) : clamp3(round2(c + large));
          break;
        case "PageDown":
          to = c == null ? clamp3(0) : clamp3(round2(c - large));
          break;
        case "Home":
          if (min2 == null) return;
          to = min2;
          break;
        case "End":
          if (max2 == null) return;
          to = max2;
          break;
        case "Enter":
          if (draft !== null && !malformed) commit(settle2(draft));
          return;
        default:
          return;
      }
      e.preventDefault();
      if (!locked) commit(to);
    }
    const byTouch = R34.useRef(false);
    function press(d) {
      stepBy(d);
      const touch2 = byTouch.current;
      byTouch.current = false;
      if (!touch2 && inp.current && document.activeElement !== inp.current) inp.current.focus();
    }
    const shown = draft !== null ? draft : fmt2(value);
    const raw = malformed ? null : current();
    const invalidMsg = p.invalidMessage || g.strings.invalidNumber;
    useIsoLayoutEffect(() => {
      const el = inp.current;
      if (el && el.setCustomValidity) el.setCustomValidity(malformed ? invalidMsg : "");
    }, [malformed, invalidMsg]);
    const atMin = value != null && min2 != null && value <= min2, atMax = value != null && max2 != null && value >= max2;
    const rest = omit(p, [
      "label",
      "hint",
      "error",
      "invalid",
      "className",
      "id",
      "style",
      "value",
      "defaultValue",
      "onChange",
      "min",
      "max",
      "step",
      "largeStep",
      "format",
      "locale",
      "name",
      "form",
      "incrementLabel",
      "decrementLabel",
      "invalidMessage",
      "onKeyDown",
      "onBlur"
    ]);
    const own = p["aria-describedby"];
    const stepper = (d, label, off, glyph, cls) => h("button", {
      type: "button",
      tabIndex: -1,
      "aria-label": label,
      "aria-controls": id,
      disabled: locked || off,
      className: cx("ga-number__step", cls),
      onPointerDown: (e) => {
        byTouch.current = e.pointerType === "touch";
      },
      onMouseDown: (e) => {
        e.preventDefault();
      },
      onClick: () => {
        press(d);
      }
    }, h("span", { "aria-hidden": true }, glyph));
    const input = h("input", Object.assign({ autoComplete: "off" }, rest, {
      ref: fork,
      id,
      form: p.form,
      type: "text",
      inputMode: "decimal",
      role: "spinbutton",
      className: "ga-field__input ga-number__input",
      value: shown,
      spellCheck: false,
      autoCorrect: "off",
      "aria-valuenow": value == null ? void 0 : value,
      "aria-valuemin": min2,
      "aria-valuemax": max2,
      "aria-valuetext": value == null ? void 0 : fmt2(value),
      "aria-invalid": bad || void 0,
      "aria-describedby": cx(own, note && id + "-note") || void 0,
      onChange: (e) => {
        if (!p.readOnly) setDraft(e.target.value);
      },
      onKeyDown: chain(onKey, p.onKeyDown),
      onBlur: chain(() => {
        if (draft !== null) commit(settle2(draft));
      }, p.onBlur)
    }));
    return h(
      "div",
      {
        className: cx("ga-field", "ga-number", bad && "is-error", p.disabled && "is-disabled", p.className),
        style: p.style,
        "data-invalid": bad ? "" : void 0,
        "data-disabled": p.disabled ? "" : void 0
      },
      h("label", { htmlFor: id, className: "ga-field__label" }, p.label, p.required ? h("span", { className: "ga-field__req", "aria-hidden": true }, " *") : null),
      h(
        "div",
        { className: "ga-field__box ga-number__box" },
        stepper(-step2, p.decrementLabel || g.strings.decrease, atMin, "\u2212", "ga-number__step--down"),
        input,
        stepper(step2, p.incrementLabel || g.strings.increase, atMax, "+", "ga-number__step--up")
      ),
      note ? h("p", { id: id + "-note", className: "ga-field__note" }, note) : null,
      p.name ? h("input", { type: "hidden", name: p.name, form: p.form, value: raw == null ? "" : String(raw), disabled: p.disabled }) : null
    );
  });

  // src/components/Skeleton.ts
  var React36 = __toESM(require_react(), 1);
  var R35 = React36;
  function len(v) {
    return v == null ? void 0 : typeof v === "number" ? v + "px" : v;
  }
  var Skeleton = R35.forwardRef(function Skeleton2(p, ref) {
    const variant = p.variant || "text", animate = p.animate !== false;
    const lines = variant === "text" ? Math.max(1, Math.floor(p.lines || 1)) : 0;
    const w = len(p.width), hh = len(p.height);
    const style = Object.assign({}, p.style);
    if (variant === "text") {
      if (w) style.width = w;
      if (hh) style["--ga-sk-line"] = hh;
    } else {
      const side = variant === "circle" ? w || hh : void 0;
      style.width = side || w;
      style.height = side || hh;
    }
    const rest = omit(p, ["variant", "width", "height", "lines", "animate", "className", "style"]);
    return h("div", Object.assign({ "aria-hidden": true }, rest, {
      ref,
      style,
      className: cx("ga-skeleton", "ga-skeleton--" + variant, p.className),
      "data-variant": variant,
      "data-animate": animate ? "" : void 0
    }), lines ? Array.from({ length: lines }, (_, i) => h("span", { key: i, className: "ga-skeleton__line" })) : null);
  });

  // src/components/Avatar.ts
  var React37 = __toESM(require_react(), 1);
  var R36 = React37;
  var SIZES = { sm: 28, md: 40, lg: 56 };
  function initials(name) {
    const words = (name || "").trim().split(/\s+/).filter(Boolean);
    if (!words.length) return "";
    const first = Array.from(words[0])[0] || "", last = words.length > 1 ? Array.from(words[words.length - 1])[0] || "" : "";
    return (first + last).toLocaleUpperCase();
  }
  function StatusBead(p) {
    const host = R36.useRef(null), cvs = R36.useRef(null);
    const M = useModel(() => {
      const M2 = {
        bleed: 8,
        seed: nextSeed() * 3.9 % 53,
        status: p.status,
        floorEl: () => host.current && host.current.parentElement,
        scene: (w, hh, B) => {
          const x = B + w / 2, y = B + hh / 2, r = w / 2;
          return { prims: [[1, x, y, x, y, r, 1, r, 0, 0, 0, 0]], k: 1, center: [x, y], shadow: 0.6, small: true, tint: 0.6, alpha: M2.status === "offline" ? 0.55 : 1 };
        }
      };
      return M2;
    });
    useIsoLayoutEffect(() => {
      M.status = p.status;
    });
    const live = useMetal(host, cvs, M, [p.status], true);
    return h(
      "span",
      { className: "ga-avatar__status", "data-status": p.status },
      h("span", { ref: host, className: cx("ga-avatar__bead", !live && "ga-flat"), "aria-hidden": true }, metalCanvas(cvs)),
      h("span", { className: "ga-avatar__sr" }, p.label)
    );
  }
  var Avatar = R36.forwardRef(function Avatar2(p, ref) {
    const g = useGallium();
    const [failedSrc, setFailedSrc] = R36.useState(null);
    const failed = !!p.src && failedSrc === p.src;
    const img = R36.useRef(null);
    R36.useEffect(() => {
      const el = img.current;
      if (el && p.src && el.complete && el.naturalWidth === 0) setFailedSrc(p.src);
    }, [p.src]);
    const size3 = p.size == null ? g.size || "md" : p.size;
    const px = typeof size3 === "number" ? size3 : SIZES[size3] || SIZES.md;
    const shape = p.shape || "circle", showImg = !!p.src && !failed;
    const decorative = p.alt === "";
    const style = Object.assign({ width: px, height: px, fontSize: Math.max(10, Math.round(px * 0.38)) }, p.style);
    const rest = omit(p, ["src", "alt", "name", "size", "shape", "status", "statusLabel", "className", "style", "children", "imgProps"]);
    const face = showImg ? h("img", Object.assign({}, p.imgProps, {
      key: p.src,
      ref: img,
      src: p.src,
      alt: p.alt,
      className: "ga-avatar__img",
      draggable: false,
      onError: (e) => {
        setFailedSrc(p.src || null);
        p.imgProps && p.imgProps.onError && p.imgProps.onError(e);
      }
    })) : h(
      "span",
      decorative ? { className: "ga-avatar__initials", "aria-hidden": true } : { className: "ga-avatar__initials", role: "img", "aria-label": p.alt },
      initials(p.name || p.alt)
    );
    return h("span", Object.assign(rest, {
      ref,
      style,
      className: cx("ga-avatar", "ga-avatar--" + shape, typeof size3 === "string" && "ga-avatar--" + size3, p.className),
      "data-shape": shape,
      "data-status": p.status,
      "data-state": showImg ? "image" : "fallback"
    }), face, p.status ? h(StatusBead, { status: p.status, label: p.statusLabel || g.strings[p.status] || p.status }) : null);
  });

  // src/components/Breadcrumbs.ts
  var React38 = __toESM(require_react(), 1);
  var R37 = React38;
  var Breadcrumbs = R37.forwardRef(function Breadcrumbs2(p, ref) {
    const g = useGallium();
    const items = p.items || [];
    const [expanded, setExpanded] = R37.useState(false);
    const links = R37.useRef([]), focusTo = R37.useRef(-1);
    const max2 = p.maxItems == null ? Infinity : Math.max(2, Math.floor(p.maxItems));
    const collapse = !expanded && items.length > max2;
    const tail = collapse ? max2 - 1 : 0;
    const hiddenFrom = 1, hiddenTo = items.length - tail;
    useIsoLayoutEffect(() => {
      if (focusTo.current >= 0) {
        const el = links.current[focusTo.current];
        focusTo.current = -1;
        if (el) el.focus();
      }
    });
    function crumb(it, i) {
      const last = i === items.length - 1;
      const setRef = (el) => {
        links.current[i] = el;
      };
      let inner;
      if (last) inner = h("span", { ref: setRef, className: "ga-crumbs__current", "aria-current": "page" }, it.label);
      else if (it.href != null) inner = h("a", { ref: setRef, href: it.href, onClick: it.onClick, className: "ga-crumbs__link" }, it.label);
      else if (it.onClick) inner = h("button", { ref: setRef, type: "button", onClick: it.onClick, className: "ga-crumbs__link ga-crumbs__link--button" }, it.label);
      else inner = h("span", { ref: setRef, className: "ga-crumbs__text", tabIndex: -1 }, it.label);
      return h("li", { key: i, className: "ga-crumbs__item", "data-state": last ? "current" : void 0 }, inner);
    }
    const list2 = [];
    items.forEach((it, i) => {
      if (collapse && i >= hiddenFrom && i < hiddenTo) {
        if (i === hiddenFrom) {
          const n = hiddenTo - hiddenFrom;
          list2.push(h(
            "li",
            { key: "more", className: "ga-crumbs__item ga-crumbs__item--more" },
            h("button", {
              type: "button",
              className: "ga-crumbs__more",
              "aria-expanded": false,
              "aria-label": p.expandLabel ? p.expandLabel : fill(g.strings.showMore, n),
              onClick: () => {
                focusTo.current = hiddenFrom;
                setExpanded(true);
              }
            }, h("span", { "aria-hidden": true }, "\u2026"))
          ));
        }
        return;
      }
      list2.push(crumb(it, i));
    });
    const rest = omit(p, ["items", "maxItems", "expandLabel", "className", "aria-label"]);
    return h(
      "nav",
      Object.assign(rest, { ref, "aria-label": p["aria-label"] || g.strings.breadcrumb, className: cx("ga-crumbs", p.className) }),
      h("ol", { className: "ga-crumbs__list" }, list2)
    );
  });

  // src/components/NavList.ts
  var React39 = __toESM(require_react(), 1);
  var R38 = React39;
  var LEAN2 = 6;
  var RADIUS = 14;
  var LEAD2 = [420, 0.82];
  var TRAIL2 = [230, 0.78];
  var itemKey = (it) => it.value != null ? it.value : it.href;
  var NavList = R38.forwardRef(function NavList2(p, ref) {
    const items = p.items || [];
    const sel = p.value == null ? -1 : items.findIndex((it) => itemKey(it) === p.value);
    const vertical = p.orientation !== "horizontal";
    const stacked = !vertical && p.layout === "stacked";
    const host = R38.useRef(null), cvs = R38.useRef(null), lis = R38.useRef([]);
    const setHost = useForkRef(host, ref);
    const pr = useLatest({ vertical });
    const M = useModel(() => {
      const M2 = {
        bleed: 16,
        rip: [],
        seed: nextSeed() * 5.3 % 61,
        idx: -2,
        lean: -1,
        on: false,
        row: false,
        rest: 1,
        rk: "",
        near: 0,
        far: 0,
        rad: RADIUS,
        a: new Spring(0, LEAD2[0], LEAD2[1]),
        b: new Spring(0, TRAIL2[0], TRAIL2[1]),
        box: (i) => {
          const li = lis.current[i];
          if (!li || !li.offsetWidth) return null;
          return [li.offsetLeft, li.offsetTop, li.offsetWidth, li.offsetHeight];
        },
        isRow: () => {
          const a = M2.box(0), b = M2.box(1);
          return a && b ? Math.abs(a[1] - b[1]) < 1 : !pr.current.vertical;
        },
        span: (i) => {
          const r = M2.box(i);
          if (!r) return null;
          return M2.row ? [r[0], r[0] + r[2], r[1], r[1] + r[3]] : [r[1], r[1] + r[3], r[0], r[0] + r[2]];
        },
        radius: (i) => {
          const li = lis.current[i], link = li && li.firstElementChild;
          const r = link ? parseFloat(getComputedStyle(link).borderTopLeftRadius) : NaN;
          return r >= 0 ? r : RADIUS;
        },
        measure: (snap) => {
          const el = host.current, was = M2.row;
          if (el) {
            M2.row = M2.isRow();
            el.setAttribute("data-axis", M2.row ? "row" : "column");
          }
          const s = M2.idx >= 0 ? M2.span(M2.idx) : null;
          M2.on = !!(s && el);
          if (!s) {
            M2.wake && M2.wake();
            return;
          }
          let [a, b] = s;
          const turned = was !== M2.row || !M2.far;
          M2.rest = b - a;
          M2.near = s[2];
          M2.far = s[3];
          M2.rad = M2.radius(M2.idx);
          const t = M2.lean >= 0 && M2.lean !== M2.idx ? M2.span(M2.lean) : null;
          if (t && t[2] < s[3] && t[3] > s[2]) {
            if (t[0] >= b) b += Math.min(LEAN2, t[0] - b);
            else if (t[1] <= a) a -= Math.min(LEAN2, a - t[1]);
          }
          if (snap || turned) {
            M2.a.snap(a);
            M2.b.snap(b);
          } else {
            const fwd = a + b > M2.a.t + M2.b.t;
            (fwd ? M2.b : M2.a).set(LEAD2[0], LEAD2[1]);
            (fwd ? M2.a : M2.b).set(TRAIL2[0], TRAIL2[1]);
            M2.a.t = a;
            M2.b.t = b;
          }
          M2.wake && M2.wake();
        },
        setLean: (i) => {
          if (M2.lean !== i) {
            M2.lean = i;
            M2.measure(false);
          }
        },
        onResize: () => {
          M2.measure(true);
        },
        step: (dt, now) => {
          const a = M2.a.step(dt), b = M2.b.step(dt);
          return ripplesAlive(M2.rip, now) || a || b;
        },
        scene: (w, hh, B) => {
          if (!M2.on) return { prims: [] };
          const a = M2.a.x, b = Math.max(M2.b.x, a + 2), len3 = b - a, half = len3 / 2, cross2 = (M2.far - M2.near) / 2;
          const thin = Math.sqrt(Math.min(1, M2.rest / Math.max(len3, 1)));
          const main = B + a + half, mid = B + M2.near + cross2, rad = Math.min(M2.rad, half, cross2);
          const x = M2.row ? main : mid, y = M2.row ? mid : main;
          return {
            prims: [[0, x, y, M2.row ? half : cross2, M2.row ? cross2 : half, rad, 0.9 * Math.max(0.6, thin), 12, 0, 0.14, 0, 0]],
            k: 6,
            ripples: M2.rip,
            wobble: 0.35,
            seed: M2.seed,
            sag: 2e-4,
            shadow: 0.7,
            center: [x, y]
          };
        }
      };
      return M2;
    });
    useIsoLayoutEffect(() => {
      if (M.idx !== sel || M.idx === -2) {
        const first = M.idx === -2 || !M.on;
        M.idx = sel;
        M.measure(first);
        M.rk = "";
      }
      const r = M.idx >= 0 ? M.box(M.idx) : null, rk = r ? r.join(",") : "";
      if (M.rk && rk !== M.rk) M.measure(false);
      M.rk = rk;
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    const live = useMetal(host, cvs, M, [alloy]);
    function ripple(e) {
      if (!host.current) return;
      const l = localPoint(host.current, e);
      addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, 0.6);
      M.wake && M.wake();
    }
    function item(it, i) {
      const on = i === sel, off = !!it.disabled;
      const hasCount = it.count != null && it.count !== "";
      const said = hasCount && it.countLabel ? h(R38.Fragment, null, " ", h("span", { className: "ga-vh" }, it.countLabel)) : null;
      const onIcon = stacked && it.icon != null;
      const count = hasCount ? h("span", { className: "ga-nav__count", "aria-hidden": onIcon ? true : void 0 }, it.count, onIcon ? null : said) : null;
      const icon = it.icon != null ? h(
        "span",
        { className: "ga-nav__icon" },
        h("span", { className: "ga-nav__glyph", "aria-hidden": true }, it.icon),
        onIcon ? count : null
      ) : null;
      const children = [
        icon,
        h("span", { className: "ga-nav__label" }, it.label),
        hasCount ? " " : null,
        onIcon ? hasCount ? h("span", { className: "ga-vh" }, String(it.count), said) : null : count
      ];
      const common = {
        className: cx("ga-nav__link", on && "is-current"),
        "data-state": on ? "active" : "inactive",
        onPointerDown: (e) => {
          if (!off) ripple(e);
        },
        onPointerEnter: (e) => {
          if (hoverPointer(e) && !off) M.setLean(i);
        },
        onPointerLeave: () => {
          M.setLean(-1);
        }
      };
      let el;
      if (off) {
        el = h("a", Object.assign({}, common, {
          role: "link",
          "aria-disabled": true,
          "data-disabled": "",
          "aria-current": on ? "page" : void 0
        }), ...children);
      } else if (it.href != null) {
        const props = Object.assign({}, common, {
          href: it.href,
          "aria-current": on ? "page" : void 0,
          onClick: it.onClick,
          children: h(R38.Fragment, null, ...children)
        });
        el = p.renderLink ? p.renderLink(it, props) : h("a", omit(props, ["children"]), props.children);
      } else {
        el = h("button", Object.assign({}, common, { type: "button", onClick: it.onClick, "aria-current": on ? "page" : void 0 }), ...children);
      }
      return h("li", { key: itemKey(it) != null ? itemKey(it) : i, className: "ga-nav__item", ref: (n) => {
        lis.current[i] = n;
      } }, el);
    }
    const rest = omit(p, ["items", "value", "orientation", "layout", "renderLink", "alloy", "className"]);
    lis.current.length = items.length;
    return h("nav", Object.assign(rest, {
      ref: setHost,
      className: cx("ga-nav", vertical ? "ga-nav--vertical" : "ga-nav--horizontal", stacked && "ga-nav--stacked", !live && "ga-flat", p.className),
      "data-orientation": vertical ? "vertical" : "horizontal"
    }), metalCanvas(cvs), h("ul", { className: "ga-nav__list" }, items.map(item)));
  });

  // src/components/Pagination.ts
  var React40 = __toESM(require_react(), 1);
  var R39 = React40;
  function range(a, b) {
    const r = [];
    for (let i = a; i <= b; i++) r.push(i);
    return r;
  }
  function pageItems(page, count, siblings = 1, boundaries = 1) {
    if (count < 1) return [];
    const start = range(1, Math.min(boundaries, count));
    const end = range(Math.max(count - boundaries + 1, boundaries + 1), count);
    const sibStart = Math.max(Math.min(page - siblings, count - boundaries - siblings * 2 - 1), boundaries + 2);
    const sibEnd = Math.min(Math.max(page + siblings, boundaries + siblings * 2 + 2), end.length > 0 ? end[0] - 2 : count - 1);
    const out = start.slice();
    if (sibStart > boundaries + 2) out.push("start-ellipsis");
    else if (boundaries + 1 < count - boundaries) out.push(boundaries + 1);
    out.push(...range(sibStart, sibEnd));
    if (sibEnd < count - boundaries - 1) out.push("end-ellipsis");
    else if (count - boundaries > boundaries) out.push(count - boundaries);
    out.push(...end);
    const seen = {};
    return out.filter((x) => seen[x] ? false : seen[x] = true);
  }
  var Pagination = R39.forwardRef(function Pagination2(p, ref) {
    const g = useGallium();
    const count = Math.max(0, Math.floor(p.count || 0));
    const ctrl = p.page !== void 0;
    const st = R39.useState(p.defaultPage || 1);
    const page = Math.max(1, Math.min(count || 1, ctrl ? p.page : st[0]));
    const items = pageItems(page, count, p.siblings == null ? 1 : Math.max(0, p.siblings), p.boundaries == null ? 1 : Math.max(0, p.boundaries));
    const host = R39.useRef(null), cvs = R39.useRef(null), cur = R39.useRef(null);
    const M = useModel(() => {
      const M2 = {
        bleed: 16,
        rip: [],
        seed: nextSeed() * 6.7 % 83,
        page: -1,
        cy: 18,
        r: 18,
        rest: 1,
        has: false,
        L: new Spring(0, LEAD[0], LEAD[1]),
        Rr: new Spring(0, TRAIL[0], TRAIL[1]),
        measure: (snap) => {
          const b = cur.current, hs = host.current;
          if (!b || !hs) {
            M2.has = false;
            M2.wake && M2.wake();
            return;
          }
          let x = 0, y = 0, n = b;
          while (n && n !== hs) {
            x += n.offsetLeft;
            y += n.offsetTop;
            n = n.offsetParent;
            if (n && !hs.contains(n)) break;
          }
          M2.r = b.offsetHeight / 2;
          M2.cy = y + M2.r;
          const l = x + M2.r, r = x + b.offsetWidth - M2.r;
          M2.rest = Math.max(1, r - l);
          if (snap || !M2.has) {
            M2.L.snap(l);
            M2.Rr.snap(r);
          } else {
            if (l > M2.L.x) {
              M2.Rr.set(LEAD[0], LEAD[1]);
              M2.L.set(TRAIL[0], TRAIL[1]);
            } else {
              M2.L.set(LEAD[0], LEAD[1]);
              M2.Rr.set(TRAIL[0], TRAIL[1]);
            }
            M2.L.t = l;
            M2.Rr.t = r;
          }
          M2.has = true;
          M2.wake && M2.wake();
        },
        onResize: () => {
          M2.measure(true);
        },
        step: (dt, now) => {
          const a = M2.L.step(dt), b = M2.Rr.step(dt), c = ripplesAlive(M2.rip, now);
          return a || b || c;
        },
        scene: (w, hh, B) => {
          if (!M2.has || !M2.r) return { prims: [] };
          const l = M2.L.x, r = Math.max(M2.Rr.x, l), len3 = r - l + 2 * M2.r, rest2 = M2.rest + 2 * M2.r;
          const thin = Math.sqrt(Math.min(1, rest2 / Math.max(len3, 1)));
          return {
            prims: [[1, B + l, B + M2.cy, B + r, B + M2.cy, M2.r, 0.9 * Math.max(0.55, thin), Math.min(12, M2.r * 0.42), 0, 0.1, 0, 0]],
            k: 6,
            ripples: M2.rip,
            wobble: 0.5,
            seed: M2.seed,
            sag: 2e-4,
            center: [B + (l + r) / 2, B + M2.cy],
            shadow: 0.8
          };
        }
      };
      return M2;
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    useIsoLayoutEffect(() => {
      const first = M.page < 0;
      if (M.page !== page || first) {
        M.page = page;
        M.measure(first);
      }
    });
    const live = useMetal(host, cvs, M, [alloy]);
    function go(n) {
      if (n < 1 || n > count || n === page) return;
      if (!ctrl) st[1](n);
      p.onChange && p.onChange(n);
    }
    function ripple(e) {
      if (!host.current) return;
      const l = localPoint(host.current, e);
      addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, 1.2);
      M.wake && M.wake();
    }
    const pageLabel = p.pageLabel || ((n) => fill(g.strings.page, n));
    function control(n, key, content, label, cls, current, off) {
      const props = {
        key,
        className: cx("ga-pagination__btn", cls, current && "is-current"),
        "aria-label": label,
        "aria-current": current ? "page" : void 0,
        "data-state": current ? "active" : void 0,
        onPointerDown: ripple
      };
      if (current) props.ref = (el) => {
        cur.current = el;
      };
      if (p.href) {
        if (off) return h("a", Object.assign(props, { role: "link", "aria-disabled": true, "data-disabled": "" }), content);
        return h("a", Object.assign(props, { href: p.href(n), onClick: () => {
          go(n);
        } }), content);
      }
      return h("button", Object.assign(props, { type: "button", disabled: off || void 0, "data-disabled": off ? "" : void 0, onClick: () => {
        go(n);
      } }), content);
    }
    const prevLabel = p.previousLabel || g.strings.previousPage, nextLabel = p.nextLabel || g.strings.nextPage;
    const chevron = (d) => h(
      "svg",
      { className: "ga-pagination__chevron", width: 20, height: 20, viewBox: "0 0 20 20", "aria-hidden": true, focusable: "false" },
      h("path", { d: d === "prev" ? "M12.5 4.5 7 10l5.5 5.5" : "M7.5 4.5 13 10l-5.5 5.5", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
    );
    const fork = useForkRef(host, ref);
    if (!items.length) cur.current = null;
    const rest = omit(p, [
      "page",
      "defaultPage",
      "onChange",
      "count",
      "siblings",
      "boundaries",
      "href",
      "previousLabel",
      "nextLabel",
      "pageLabel",
      "alloy",
      "className",
      "aria-label"
    ]);
    return h(
      "nav",
      Object.assign(rest, {
        ref: fork,
        "aria-label": p["aria-label"] || g.strings.pagination,
        className: cx("ga-pagination", !live && "ga-flat", p.className)
      }),
      metalCanvas(cvs),
      h(
        "ul",
        { className: "ga-pagination__list" },
        h("li", { key: "prev", className: "ga-pagination__item" }, control(page - 1, "prev", chevron("prev"), prevLabel, "ga-pagination__btn--prev", false, page <= 1)),
        items.map((it) => typeof it === "number" ? h("li", { key: it, className: "ga-pagination__item" }, control(it, "p" + it, it, pageLabel(it), "ga-pagination__btn--page", it === page, false)) : h("li", { key: it, className: "ga-pagination__item ga-pagination__item--gap", "aria-hidden": true }, h("span", { className: "ga-pagination__gap" }, "\u2026"))),
        h("li", { key: "next", className: "ga-pagination__item" }, control(page + 1, "next", chevron("next"), nextLabel, "ga-pagination__btn--next", false, page >= count))
      )
    );
  });

  // src/components/Stepper.ts
  var React41 = __toESM(require_react(), 1);
  var R40 = React41;
  function offsetIn(el, host) {
    let x = 0, y = 0, n = el;
    while (n && n !== host) {
      x += n.offsetLeft;
      y += n.offsetTop;
      const next = n.offsetParent;
      if (next && next !== host && !host.contains(next)) break;
      n = next;
    }
    return [x, y];
  }
  var Stepper = R40.forwardRef(function Stepper2(p, ref) {
    const g = useGallium();
    const steps = p.steps || [];
    const n = steps.length;
    const current = Math.max(0, Math.min(n, Math.floor(p.current || 0)));
    const vertical = p.orientation === "vertical";
    const done = current >= n;
    const host = R40.useRef(null), cvs = R40.useRef(null), marks = R40.useRef([]);
    const M = useModel(() => {
      const M2 = {
        bleed: 20,
        rip: [],
        seed: nextSeed() * 4.7 % 61,
        cur: -1,
        has: false,
        sx: 0,
        sy: 0,
        r: 16,
        bead: true,
        ex: new Spring(0, 110, 0.78),
        ey: new Spring(0, 110, 0.78),
        grow: new Spring(0, 300, 0.45),
        measure: (snap) => {
          const hs = host.current, a = marks.current[0], idx = Math.min(M2.cur, marks.current.length - 1), b = idx >= 0 ? marks.current[idx] : null;
          if (!hs || !a || !b) {
            M2.has = false;
            M2.wake && M2.wake();
            return;
          }
          const pa = offsetIn(a, hs), pb = offsetIn(b, hs);
          M2.r = b.offsetHeight / 2;
          M2.sx = pa[0] + a.offsetWidth / 2;
          M2.sy = pa[1] + a.offsetHeight / 2;
          const tx = pb[0] + b.offsetWidth / 2, ty = pb[1] + b.offsetHeight / 2;
          if (snap || !M2.has) {
            M2.ex.snap(tx);
            M2.ey.snap(ty);
          } else {
            M2.ex.t = tx;
            M2.ey.t = ty;
          }
          M2.grow.t = M2.bead ? 1 : 0;
          if (snap || !M2.has) M2.grow.snap(M2.grow.t);
          M2.has = true;
          M2.wake && M2.wake();
        },
        onResize: () => {
          M2.measure(true);
        },
        step: (dt, now) => {
          const a = M2.ex.step(dt), b = M2.ey.step(dt), c = M2.grow.step(dt), d = ripplesAlive(M2.rip, now);
          return a || b || c || d;
        },
        scene: (w, hh, B) => {
          if (!M2.has || !M2.r) return { prims: [] };
          const ex = B + M2.ex.x, ey = B + M2.ey.x, sx = B + M2.sx, sy = B + M2.sy, tr = Math.max(2.5, M2.r * 0.2);
          const prims = [[1, sx, sy, ex, ey, tr, 0.8, tr, 0, 0, 0, 0]];
          const gr = Math.max(0, M2.grow.x);
          if (gr > 0.02) {
            const r = M2.r * Math.min(1.08, gr);
            prims.push([1, ex, ey, ex, ey, r, 0.95, Math.min(10, r * 0.42), 0, 0.15, 0, 0]);
          }
          return {
            prims,
            k: 7,
            ripples: M2.rip,
            wobble: 0.4,
            seed: M2.seed,
            center: [ex, ey],
            shadow: 0.75,
            alpha: 1
          };
        }
      };
      return M2;
    });
    const alloy = useSurfaceAlloy(p.alloy, M);
    useIsoLayoutEffect(() => {
      const first = M.cur < 0;
      const target = done ? n - 1 : current, bead2 = !done;
      const moved = M.cur !== target || M.bead !== bead2;
      if (moved || first) {
        M.cur = target;
        M.bead = bead2;
        M.measure(first);
        if (!first && M.has && bead2) addRipple(M.rip, M.bleed + M.ex.t, M.bleed + M.ey.t, 1.1);
      }
    });
    useIsoLayoutEffect(() => {
      if (M.cur >= 0) M.measure(true);
    }, [vertical, n]);
    const live = useMetal(host, cvs, M, [alloy]);
    const completedLabel = p.completedLabel || g.strings.completed;
    const check = h(
      "svg",
      { className: "ga-stepper__check", width: 16, height: 16, viewBox: "0 0 16 16", "aria-hidden": true, focusable: "false" },
      h("path", { d: "M3.5 8.5 6.5 11.5 12.5 4.5", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" })
    );
    const fork = useForkRef(host, ref);
    marks.current.length = n;
    const rest = omit(p, ["steps", "current", "orientation", "onStepClick", "alloy", "completedLabel", "className", "aria-label", "aria-labelledby"]);
    return h(
      "div",
      Object.assign(rest, {
        ref: fork,
        "data-orientation": vertical ? "vertical" : "horizontal",
        className: cx("ga-stepper", vertical ? "ga-stepper--vertical" : "ga-stepper--horizontal", !live && "ga-flat", p.className)
      }),
      metalCanvas(cvs),
      h("ol", { className: "ga-stepper__list", "aria-label": p["aria-label"], "aria-labelledby": p["aria-labelledby"] }, steps.map((s, i) => {
        const state = i < current ? "complete" : i === current ? "current" : "upcoming";
        const marker = h("span", {
          ref: (el) => {
            marks.current[i] = el;
          },
          className: "ga-stepper__marker",
          "aria-hidden": true
        }, state === "complete" ? check : String(i + 1));
        const text = h(
          "span",
          { className: "ga-stepper__text" },
          h("span", { className: "ga-stepper__label" }, s.label),
          state === "complete" ? h("span", { className: "ga-stepper__sr" }, ", " + completedLabel) : null,
          s.description ? h("span", { className: "ga-stepper__desc" }, s.description) : null
        );
        const body = state === "complete" && p.onStepClick ? h("button", { type: "button", className: "ga-stepper__hit", onClick: () => {
          p.onStepClick(i);
        } }, marker, text) : h("span", { className: "ga-stepper__hit" }, marker, text);
        return h("li", {
          key: i,
          className: cx("ga-stepper__step", "is-" + state),
          "data-state": state,
          "aria-current": state === "current" ? "step" : void 0
        }, body);
      }))
    );
  });

  // src/components/DataTable.ts
  var React42 = __toESM(require_react(), 1);
  var R41 = React42;
  var OWN4 = [
    "columns",
    "data",
    "getRowId",
    "caption",
    "hideCaption",
    "sort",
    "defaultSort",
    "onSortChange",
    "manualSort",
    "clientSort",
    "selectable",
    "selectedIds",
    "defaultSelectedIds",
    "onSelectionChange",
    "rowLabel",
    "toolbar",
    "bulkActions",
    "stickyHeader",
    "density",
    "loading",
    "loadingRows",
    "emptyState",
    "pagination",
    "virtualize",
    "onRowClick",
    "className",
    "aria-label"
  ];
  var SORT_ICON = h(
    "svg",
    { className: "ga-table__sort-icon", viewBox: "0 0 16 16", width: 14, height: 14, fill: "none", "aria-hidden": true, focusable: "false" },
    h("path", { className: "ga-table__sort-up", d: "M5 6.5 8 3.5l3 3", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" }),
    h("path", { className: "ga-table__sort-down", d: "M5 9.5 8 12.5l3-3", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
  );
  function defaultId(row, i) {
    return row && row.id != null ? String(row.id) : String(i);
  }
  function cellOf(c, row) {
    const a = c.accessor;
    if (typeof a === "function") return a(row);
    const v = row[a != null ? a : c.key];
    return v instanceof Date ? v.toLocaleDateString() : v;
  }
  function sortValueOf(c, row) {
    if (c.sortValue) return c.sortValue(row);
    const a = c.accessor;
    if (typeof a === "function") {
      const v = a(row);
      return typeof v === "string" || typeof v === "number" ? v : null;
    }
    return row[a != null ? a : c.key];
  }
  var collator = typeof Intl !== "undefined" ? new Intl.Collator(void 0, { numeric: true, sensitivity: "base" }) : null;
  function compare(a, b) {
    const na = a == null || a === "", nb = b == null || b === "";
    if (na || nb) return na === nb ? 0 : na ? 1 : -1;
    if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
    if (typeof a === "number" && typeof b === "number") return a - b;
    if (typeof a === "boolean" && typeof b === "boolean") return a === b ? 0 : a ? -1 : 1;
    const sa = String(a), sb = String(b);
    return collator ? collator.compare(sa, sb) : sa < sb ? -1 : sa > sb ? 1 : 0;
  }
  function nextSort(cur, key) {
    if (!cur || cur.key !== key) return { key, direction: "asc" };
    return cur.direction === "asc" ? { key, direction: "desc" } : null;
  }
  function pin(c) {
    return c.pinned === "start" ? "ga-table__pin-start" : c.pinned === "end" ? "ga-table__pin-end" : null;
  }
  function interactive(target, row) {
    let n = target;
    while (n && n !== row) {
      if (/^(A|BUTTON|INPUT|SELECT|TEXTAREA|LABEL)$/.test(n.tagName) || n.isContentEditable) return true;
      n = n.parentElement;
    }
    return false;
  }
  var DataTable = R41.forwardRef(function DataTable2(p, ref) {
    const g = useGallium();
    const getId = p.getRowId || defaultId;
    const cols = p.columns;
    const sortCtrl = p.sort !== void 0;
    const sortSt = R41.useState(p.defaultSort || null);
    const sort = sortCtrl ? p.sort || null : sortSt[0];
    const clientSort = !p.manualSort && p.clientSort !== false;
    const selCtrl = p.selectedIds !== void 0;
    const selSt = R41.useState(p.defaultSelectedIds || []);
    const selected = selCtrl ? p.selectedIds : selSt[0];
    const pr = useLatest(p);
    const rows = R41.useMemo(() => {
      const list2 = p.data.map((row, i) => ({ row, id: getId(row, i) }));
      if (!clientSort || !sort) return list2;
      const col = cols.find((c) => c.key === sort.key);
      if (!col) return list2;
      const dir = sort.direction === "desc" ? -1 : 1;
      return list2.map((r, i) => ({ r, i, v: sortValueOf(col, r.row) })).sort((a, b) => {
        const ea = a.v == null || a.v === "", eb = b.v == null || b.v === "";
        if (ea || eb) return ea === eb ? a.i - b.i : ea ? 1 : -1;
        return compare(a.v, b.v) * dir || a.i - b.i;
      }).map((x) => x.r);
    }, [p.data, cols, sort && sort.key, sort && sort.direction, clientSort, getId]);
    function setSort(key) {
      const next = nextSort(sort, key);
      if (!sortCtrl) sortSt[1](next);
      p.onSortChange && p.onSortChange(next);
    }
    function setSelected(ids) {
      if (!selCtrl) selSt[1](ids);
      const q = pr.current;
      q.onSelectionChange && q.onSelectionChange(ids);
    }
    const clear = () => {
      setSelected([]);
    };
    const { selSet, pageIds, nOn } = R41.useMemo(() => {
      const selSet2 = {};
      selected.forEach((id) => {
        selSet2[id] = true;
      });
      const pageIds2 = rows.map((r) => r.id);
      return { selSet: selSet2, pageIds: pageIds2, nOn: pageIds2.filter((id) => selSet2[id]).length };
    }, [rows, selected]);
    const all = pageIds.length > 0 && nOn === pageIds.length, some = nOn > 0 && !all;
    function toggleAll(on) {
      if (on) setSelected(selected.concat(pageIds.filter((id) => !selSet[id])));
      else {
        const drop = {};
        pageIds.forEach((id) => {
          drop[id] = true;
        });
        setSelected(selected.filter((id) => !drop[id]));
      }
    }
    function toggleRow(id, on) {
      setSelected(on ? selSet[id] ? selected : selected.concat(id) : selected.filter((x) => x !== id));
    }
    const v = p.virtualize;
    const scroll = R41.useRef(null);
    const [view, setView] = R41.useState({ first: 0, partial: false });
    const [viewH, setViewH] = R41.useState(0);
    R41.useEffect(() => {
      const el = scroll.current;
      if (!v || !el) return;
      const measure3 = () => {
        setViewH(el.clientHeight);
      };
      measure3();
      if (typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(measure3);
      ro.observe(el);
      return () => {
        ro.disconnect();
      };
    }, [!!v]);
    let start = 0, end = rows.length, padTop = 0, padBottom = 0;
    if (v && !p.loading) {
      const rh = Math.max(1, v.rowHeight), over = v.overscan == null ? 6 : Math.max(0, v.overscan);
      const height = viewH || (v.maxHeight == null ? 480 : v.maxHeight);
      start = Math.max(0, view.first - over);
      end = Math.min(rows.length, view.first + Math.ceil(height / rh) + (view.partial ? 1 : 0) + over);
      padTop = start * rh;
      padBottom = (rows.length - end) * rh;
    }
    const focusedRow = R41.useRef(null);
    useIsoLayoutEffect(() => {
      const id = focusedRow.current, sc = scroll.current;
      if (id == null || !sc) return;
      const a = document.activeElement;
      if (a && a !== document.body) {
        if (!sc.contains(a)) focusedRow.current = null;
        return;
      }
      focusedRow.current = null;
      const still = Array.prototype.some.call(sc.querySelectorAll("tr[data-row-id]"), (tr) => tr.getAttribute("data-row-id") === id);
      if (v && !still) sc.focus({ preventScroll: true });
    });
    function onBodyFocus(e) {
      const tr = e.target.closest ? e.target.closest("tr[data-row-id]") : null;
      focusedRow.current = tr ? tr.getAttribute("data-row-id") : null;
    }
    function onBodyBlur(e) {
      const to = e.relatedTarget, tbody = e.currentTarget, from = e.target;
      if (to) {
        if (!tbody.contains(to)) focusedRow.current = null;
        return;
      }
      Promise.resolve().then(() => {
        if (from.isConnected && !tbody.contains(document.activeElement)) focusedRow.current = null;
      });
    }
    const span = cols.length + (p.selectable ? 1 : 0);
    const density = p.density || g.density || "comfortable";
    const align = (c) => c.align ? { textAlign: c.align === "center" ? "center" : c.align } : void 0;
    const rowLabel = p.rowLabel || ((_row, id) => fillToken(g.strings.selectRow, "n", id));
    const head = h("thead", null, h(
      "tr",
      { className: "ga-table__tr", "aria-rowindex": v ? 1 : void 0 },
      p.selectable ? h(
        "th",
        { key: "__select", scope: "col", className: "ga-table__th ga-table__select" },
        h(Checkbox, { checked: all, indeterminate: some, disabled: !pageIds.length || p.loading, onChange: toggleAll, "aria-label": g.strings.selectAllRows })
      ) : null,
      cols.map((c) => {
        const on = sort && sort.key === c.key ? sort.direction : null;
        const style = Object.assign({}, align(c), c.width != null ? { width: c.width } : null);
        return h("th", {
          key: c.key,
          scope: "col",
          style,
          "data-align": c.align,
          "aria-sort": c.sortable ? on === "asc" ? "ascending" : on === "desc" ? "descending" : "none" : void 0,
          className: cx("ga-table__th", pin(c))
        }, c.sortable ? h("button", {
          type: "button",
          className: "ga-table__sort",
          "data-direction": on || void 0,
          "aria-label": c.headerLabel,
          onClick: () => {
            setSort(c.key);
          }
        }, c.header, SORT_ICON) : c.header);
      })
    ));
    let body;
    if (p.loading) {
      const n = Math.max(1, p.loadingRows == null ? 5 : p.loadingRows);
      const skel = [];
      for (let i = 0; i < n; i++) {
        skel.push(h(
          "tr",
          { key: "l" + i, className: "ga-table__tr ga-table__loading", "aria-hidden": true },
          p.selectable ? h("td", { className: "ga-table__td ga-table__select" }) : null,
          cols.map((c) => h(
            "td",
            { key: c.key, className: cx("ga-table__td", pin(c)) },
            h("span", { className: "ga-table__skeleton ga-skeleton" })
          ))
        ));
      }
      body = skel;
    } else if (!rows.length) {
      body = h("tr", { className: "ga-table__tr" }, h("td", { className: "ga-table__td ga-table__empty", colSpan: span }, p.emptyState != null ? p.emptyState : g.strings.noResults));
    } else {
      const out = [];
      if (padTop > 0) out.push(h("tr", { key: "__top", className: "ga-table__spacer", "aria-hidden": true }, h("td", { colSpan: span, style: { height: padTop, padding: 0, border: 0 } })));
      for (let i = start; i < end; i++) {
        const r = rows[i], on = !!selSet[r.id];
        const click = p.onRowClick;
        out.push(h(
          "tr",
          {
            key: r.id,
            className: cx("ga-table__tr", on && "is-selected", click && "is-clickable"),
            "data-row-id": r.id,
            "data-state": on ? "selected" : void 0,
            "aria-rowindex": v ? i + 2 : void 0,
            style: v ? { height: v.rowHeight } : void 0,
            tabIndex: click ? 0 : void 0,
            onClick: click ? (e) => {
              if (!interactive(e.target, e.currentTarget)) click(r.row, r.id);
            } : void 0,
            onKeyDown: click ? (e) => {
              if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                click(r.row, r.id);
              }
            } : void 0
          },
          p.selectable ? h(
            "td",
            { className: "ga-table__td ga-table__select" },
            h(Checkbox, { checked: on, onChange: (next) => {
              toggleRow(r.id, next);
            }, "aria-label": rowLabel(r.row, r.id) })
          ) : null,
          cols.map((c) => h("td", {
            key: c.key,
            style: align(c),
            "data-align": c.align,
            className: cx("ga-table__td", pin(c))
          }, cellOf(c, r.row)))
        ));
      }
      if (padBottom > 0) out.push(h("tr", { key: "__bottom", className: "ga-table__spacer", "aria-hidden": true }, h("td", { colSpan: span, style: { height: padBottom, padding: 0, border: 0 } })));
      body = out;
    }
    const bulk = p.bulkActions && selected.length ? p.bulkActions(selected, clear) : null;
    const toolbar = p.toolbar != null || bulk ? h("div", { className: "ga-table-toolbar", "data-selected": selected.length || void 0 }, p.toolbar, bulk ? h("div", { className: "ga-table-toolbar__bulk" }, bulk) : null) : null;
    const pg = p.pagination;
    const footer = pg ? h(
      "div",
      { className: "ga-table__footer" },
      pg.summary != null ? h("div", { className: "ga-table__summary" }, pg.summary) : null,
      pg.pageCount > 1 ? h(Pagination, { page: pg.page, count: pg.pageCount, onChange: pg.onPageChange }) : null
    ) : null;
    const scrollStyle = v ? { maxHeight: v.maxHeight == null ? 480 : v.maxHeight, overflow: "auto" } : void 0;
    const name = typeof p.caption === "string" ? p.caption : p["aria-label"];
    const rest = omit(p, OWN4);
    return h(
      "div",
      Object.assign(rest, { ref, className: cx("ga-table-wrap", p.className) }),
      toolbar,
      h(
        "div",
        {
          ref: scroll,
          className: "ga-table-scroll",
          style: scrollStyle,
          tabIndex: v ? 0 : void 0,
          role: v && name ? "region" : void 0,
          "aria-label": v && name ? name : void 0,
          onScroll: v ? (e) => {
            const rows2 = e.currentTarget.scrollTop / Math.max(1, v.rowHeight), first = Math.floor(rows2), partial = rows2 > first;
            setView((was) => was.first === first && was.partial === partial ? was : { first, partial });
          } : void 0
        },
        h(
          "table",
          {
            className: cx("ga-table", density === "compact" && "ga-table--compact", p.stickyHeader && "ga-table--sticky"),
            "aria-busy": p.loading || void 0,
            "aria-rowcount": v ? rows.length + 1 : void 0,
            "aria-label": p.caption == null ? p["aria-label"] : void 0
          },
          p.caption != null ? h("caption", { className: cx("ga-table__caption", p.hideCaption && "ga-vh") }, p.caption) : null,
          head,
          h("tbody", { onFocus: onBodyFocus, onBlur: onBodyBlur }, body)
        )
      ),
      p.loading ? h("span", { className: "ga-vh", role: "status" }, g.strings.loadingTable) : null,
      footer
    );
  });

  // src/components/Combobox.ts
  var React43 = __toESM(require_react(), 1);

  // src/components/rowBead.ts
  function offsetWithin(el, host) {
    let top = 0, left = 0;
    for (let n = el; n && n !== host; n = n.offsetParent) {
      top += n.offsetTop;
      left += n.offsetLeft;
    }
    return { top, left };
  }
  function useRowBead(host, list2) {
    return useModel(() => {
      const top = new Spring(0, LEAD[0], LEAD[1]), bot = new Spring(0, TRAIL[0], TRAIL[1]), grow = new Spring(0, 300, 0.45);
      const rip = [], seed = nextSeed() * 2.9 % 47, bleed = 12;
      let key = null, row = null;
      let x0 = 0, x1 = 0, clipTop = 0, clipBottom = 1e5, rest = 19;
      const M = {
        bleed,
        floorEl: () => host.current,
        follow: (nextKey, nextRow) => {
          const hs = host.current, sc = list2.current;
          if (nextKey == null || !nextRow || !hs || !sc) {
            key = null;
            row = null;
            grow.t = 0;
            M.wake && M.wake();
            return;
          }
          const at2 = offsetWithin(nextRow, hs), box = offsetWithin(sc, hs);
          const t = at2.top - sc.scrollTop, b = t + nextRow.offsetHeight;
          const sameRow = nextKey === key;
          key = nextKey;
          row = nextRow;
          clipTop = box.top;
          clipBottom = box.top + (sc.clientHeight || 1e5);
          x0 = at2.left;
          x1 = at2.left + nextRow.offsetWidth;
          rest = nextRow.offsetHeight / 2;
          grow.t = 1;
          if (sameRow && t === top.t && b === bot.t) {
            M.wake && M.wake();
            return;
          }
          if (sameRow || grow.x < 0.05) {
            top.snap(t);
            bot.snap(b);
          } else {
            const down = t > top.t;
            top.set(...down ? TRAIL : LEAD);
            bot.set(...down ? LEAD : TRAIL);
            top.t = t;
            bot.t = b;
          }
          M.wake && M.wake();
        },
        refresh: () => {
          if (key != null) M.follow(key, row);
        },
        ripple: () => {
          addRipple(rip, bleed + (x0 + x1) / 2, bleed + (top.t + bot.t) / 2, 1.6);
          M.wake && M.wake();
        },
        hide: () => {
          key = null;
          row = null;
          grow.snap(0);
        },
        onResize: () => {
          M.refresh();
        },
        step: (dt, now) => {
          const a = top.step(dt), b = bot.step(dt), c = grow.step(dt), d = ripplesAlive(rip, now);
          return a || b || c || d;
        },
        scene: (w, _h, B) => {
          const gr = Math.max(0, grow.x);
          const t = Math.max(clipTop, Math.min(top.x, bot.x)), b = Math.min(clipBottom, Math.max(top.x, bot.x));
          if (gr < 0.02 || b - t < 4) return { prims: [] };
          const cy = B + (t + b) / 2, hy = (b - t) / 2 * Math.min(gr, 1.1), hx = (x1 - x0) / 2 * Math.min(1, 0.6 + 0.4 * gr);
          const thin = Math.sqrt(Math.min(1, rest / Math.max(hy, 1)));
          return {
            prims: [[0, B + (x0 + x1) / 2, cy, hx, hy, Math.min(hy, 14), 0.9 * Math.max(0.6, thin), 10, 0, 0, 0, 0]],
            k: 4,
            ripples: rip,
            seed,
            center: [B + w / 2, cy],
            shadow: 0.7
          };
        }
      };
      return M;
    });
  }

  // src/components/Combobox.ts
  var R42 = React43;
  var OWN5 = [
    "label",
    "options",
    "multiple",
    "value",
    "defaultValue",
    "onChange",
    "values",
    "defaultValues",
    "onValuesChange",
    "inputValue",
    "onInputChange",
    "filter",
    "loading",
    "emptyText",
    "clearable",
    "renderOption",
    "name",
    "form",
    "required",
    "requiredMessage",
    "disabled",
    "invalid",
    "hint",
    "error",
    "placeholder",
    "alloy",
    "id",
    "aria-describedby",
    "className"
  ];
  var CHEVRON2 = h(
    "svg",
    { viewBox: "0 0 20 20", width: 20, height: 20, fill: "none", "aria-hidden": true, focusable: "false" },
    h("path", { d: "M5.5 8l4.5 4.5L14.5 8", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
  );
  var CROSS = h(
    "svg",
    { viewBox: "0 0 16 16", width: 14, height: 14, fill: "none", "aria-hidden": true, focusable: "false" },
    h("path", { d: "M4.5 4.5l7 7M11.5 4.5l-7 7", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" })
  );
  function optionText(o) {
    if (o.textValue != null) return o.textValue;
    if (typeof o.label === "string" || typeof o.label === "number") return String(o.label);
    return o.value;
  }
  function contains(o, q) {
    return optionText(o).toLowerCase().indexOf(q.trim().toLowerCase()) >= 0;
  }
  var Combobox = R42.forwardRef(function Combobox2(p, ref) {
    const g = useGallium();
    const opts = (p.options || []).map((o) => typeof o === "string" ? { value: o, label: o } : o);
    const multi = !!p.multiple;
    const valCtrl = p.value !== void 0, valsCtrl = p.values !== void 0;
    const valSt = R42.useState(p.defaultValue || ""), valsSt = R42.useState(p.defaultValues || []);
    const value = valCtrl ? p.value || "" : valSt[0];
    const values = valsCtrl ? p.values : valsSt[0];
    const picked = multi ? values : value ? [value] : [];
    const selectedOpt = !multi ? opts.find((o) => o.value === value) : void 0;
    const inCtrl = p.inputValue !== void 0;
    const [query, setQueryState] = R42.useState("");
    const [dirty, setDirty] = R42.useState(false);
    const [open, setOpenState] = R42.useState(false);
    const [active, setActive] = R42.useState(-1);
    const auto = R42.useId();
    const id = p.id || auto + "-input", labelId = auto + "-label", listId = auto + "-list", noteId = auto + "-note";
    const note = p.error || p.hint, bad = !!(p.error || p.invalid);
    const root = R42.useRef(null), control = R42.useRef(null), panel = R42.useRef(null);
    const input = R42.useRef(null), list2 = R42.useRef(null), rows = R42.useRef({});
    const cvs = R42.useRef(null);
    const pr = useLatest(p);
    const bead2 = useRowBead(panel, list2);
    const alloy = useSurfaceAlloy(p.alloy, bead2);
    const typed = inCtrl ? p.inputValue || "" : query;
    const shownText = inCtrl ? typed : multi ? query : dirty ? query : selectedOpt ? optionText(selectedOpt) : value;
    const filtering = multi || inCtrl ? typed !== "" : dirty && typed !== "";
    const f = p.filter;
    const view = [];
    opts.forEach((o, i) => {
      if (f === false || !filtering || (f ? f(o, typed) : contains(o, typed))) view.push(i);
    });
    usePlacement(open, control, panel, { side: "bottom", align: "start", gap: 6, matchWidth: true, fitHeight: true });
    function ok(i) {
      return i >= 0 && !!opts[i] && !opts[i].disabled;
    }
    function step2(from, d) {
      const at2 = view.indexOf(from);
      for (let k = (at2 < 0 ? d > 0 ? -1 : view.length : at2) + d; k >= 0 && k < view.length; k += d) if (ok(view[k])) return view[k];
      return ok(from) && at2 >= 0 ? from : -1;
    }
    const first = () => step2(-1, 1), last = () => {
      for (let k = view.length - 1; k >= 0; k--) if (ok(view[k])) return view[k];
      return -1;
    };
    function setQuery(q) {
      if (!inCtrl) setQueryState(q);
      const c = pr.current.onInputChange;
      c && c(q);
    }
    function setOpen(v, at2) {
      setOpenState(v);
      setActive(v ? at2 == null ? -1 : at2 : -1);
    }
    function commitValue(v) {
      if (v === value) return;
      if (!valCtrl) valSt[1](v);
      p.onChange && p.onChange(v);
    }
    function commitValues(vs) {
      if (!valsCtrl) valsSt[1](vs);
      p.onValuesChange && p.onValuesChange(vs);
    }
    function choose(i) {
      if (p.disabled || !ok(i)) return;
      const o = opts[i];
      if (multi) {
        commitValues(values.indexOf(o.value) >= 0 ? values.filter((x) => x !== o.value) : values.concat(o.value));
        if (typed) setQuery("");
        setActive(i);
        bead2.ripple();
      } else {
        commitValue(o.value);
        setDirty(false);
        if (!inCtrl) setQueryState("");
        if (pr.current.onInputChange) pr.current.onInputChange(optionText(o));
        setOpen(false);
      }
    }
    function removeValue(v) {
      if (p.disabled) return;
      commitValues(values.filter((x) => x !== v));
    }
    function clearAll() {
      if (p.disabled) return;
      if (multi) commitValues([]);
      else commitValue("");
      setDirty(false);
      setQuery("");
      input.current && input.current.focus();
    }
    function onKey(e) {
      if (p.disabled) return;
      const k = e.key;
      if (k === "ArrowDown") {
        e.preventDefault();
        if (!open) {
          const s = !multi && selectedOpt ? opts.indexOf(selectedOpt) : -1;
          setOpen(true, view.indexOf(s) >= 0 && ok(s) ? s : first());
        } else setActive(active < 0 ? first() : step2(active, 1));
      } else if (k === "ArrowUp") {
        e.preventDefault();
        if (e.altKey) {
          setOpen(false);
          return;
        }
        if (!open) setOpen(true, last());
        else setActive(active < 0 ? last() : step2(active, -1));
      } else if ((k === "Home" || k === "End") && open) {
        e.preventDefault();
        setActive(k === "Home" ? first() : last());
      } else if (k === "Enter") {
        if (open && active >= 0) {
          e.preventDefault();
          choose(active);
        }
      } else if (k === "Escape") {
        if (open) {
          e.preventDefault();
          setOpen(false);
        } else if (!multi && dirty) {
          e.preventDefault();
          setDirty(false);
          if (!inCtrl) setQueryState("");
        }
      } else if (k === "Backspace") {
        if (multi && typed === "" && values.length) {
          e.preventDefault();
          removeValue(values[values.length - 1]);
        }
      } else if (k === "Tab") {
        if (open) setOpen(false);
      }
    }
    useIsoLayoutEffect(() => {
      const sc = list2.current, el = rows.current[active];
      if (!open || !sc || !el) return;
      if (el.offsetTop < sc.scrollTop) sc.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > sc.scrollTop + sc.clientHeight) sc.scrollTop = el.offsetTop + el.offsetHeight - sc.clientHeight;
    }, [open, active]);
    useIsoLayoutEffect(() => {
      if (!open) bead2.hide();
      else bead2.follow(active >= 0 ? active : null, rows.current[active] || null);
    });
    const live = useMetal(panel, cvs, bead2, [alloy]);
    const seek = R42.useRef(false);
    useIsoLayoutEffect(() => {
      if (seek.current) {
        seek.current = false;
        const i = typed ? first() : -1;
        if (i !== active) setActive(i);
      } else if (active >= 0 && view.indexOf(active) < 0) setActive(-1);
    });
    R42.useEffect(() => {
      if (!open) return;
      function onDoc(e) {
        if (root.current && !root.current.contains(e.target)) setOpen(false);
      }
      document.addEventListener("pointerdown", onDoc);
      return () => {
        document.removeEventListener("pointerdown", onDoc);
      };
    }, [open]);
    R42.useEffect(() => {
      if (p.disabled && open) setOpen(false);
    }, [p.disabled]);
    const missing = !!p.required && !p.disabled && picked.length === 0;
    R42.useEffect(() => {
      const el = input.current;
      if (!el || typeof el.setCustomValidity !== "function") return;
      el.setCustomValidity(missing ? p.requiredMessage || g.strings.selectOption : "");
    }, [missing, p.requiredMessage, g.strings.selectOption]);
    const dflt = useLatest({ v: p.defaultValue || "", vs: p.defaultValues || [] });
    useFormReset(input, () => {
      if (!valCtrl) valSt[1](dflt.current.v);
      if (!valsCtrl) valsSt[1](dflt.current.vs);
      setDirty(false);
      if (!inCtrl) setQueryState("");
      setOpen(false);
    }, [p.form]);
    const fork = useForkRef(input, ref);
    const label = (v) => {
      const o = opts.find((x) => x.value === v);
      return o ? o : { value: v, label: v };
    };
    const hidden = p.name ? (multi ? values : [value]).map((v, i) => h("input", { key: i + ":" + v, type: "hidden", name: p.name, form: p.form, value: v, disabled: p.disabled })) : null;
    const describedBy = cx(p["aria-describedby"], note && noteId) || void 0;
    const rest = omit(p, OWN5);
    return h(
      "div",
      Object.assign(rest, {
        ref: root,
        className: cx("ga-field", "ga-combo", multi && "ga-combo--multiple", bad && "is-error", p.disabled && "is-disabled", open && "is-open", p.className),
        "data-state": open ? "open" : "closed",
        "data-disabled": p.disabled ? "" : void 0,
        "data-invalid": bad ? "" : void 0
      }),
      h("label", { id: labelId, htmlFor: id, className: "ga-field__label" }, p.label, p.required ? h("span", { className: "ga-field__req", "aria-hidden": true }, " *") : null),
      h(
        "div",
        {
          ref: control,
          className: "ga-field__input ga-combo__control",
          onMouseDown: (e) => {
            if (e.target !== input.current && !e.target.closest("button")) {
              e.preventDefault();
              input.current && input.current.focus();
            }
          }
        },
        multi && values.length ? h("span", { className: "ga-combo__tags" }, values.map((v) => {
          const o = label(v), text = optionText(o);
          return h(
            "span",
            { key: v, className: "ga-combo__tag", "data-value": v },
            h("span", { className: "ga-combo__tag-label" }, o.label),
            h("button", {
              type: "button",
              tabIndex: -1,
              className: "ga-combo__tag-remove",
              "aria-label": fillToken(g.strings.removeItem, "item", text),
              disabled: p.disabled,
              onMouseDown: (e) => {
                e.preventDefault();
              },
              onClick: () => {
                removeValue(v);
                input.current && input.current.focus();
              }
            }, CROSS)
          );
        })) : null,
        h("input", {
          ref: fork,
          id,
          type: "text",
          role: "combobox",
          className: "ga-combo__input",
          value: shownText,
          form: p.form,
          placeholder: multi && values.length ? void 0 : p.placeholder,
          disabled: p.disabled,
          autoComplete: "off",
          spellCheck: false,
          "aria-autocomplete": "list",
          "aria-expanded": open,
          "aria-controls": listId,
          "aria-haspopup": "listbox",
          "aria-activedescendant": open && active >= 0 ? auto + "-opt" + active : void 0,
          "aria-describedby": describedBy,
          "aria-invalid": bad || void 0,
          "aria-required": p.required || void 0,
          onChange: (e) => {
            const q = e.target.value;
            setQuery(q);
            setDirty(true);
            setOpenState(true);
            seek.current = true;
          },
          onClick: () => {
            if (!open && !p.disabled) setOpen(true);
          },
          onKeyDown: onKey,
          onBlur: (e) => {
            if (root.current && root.current.contains(e.relatedTarget)) return;
            setOpen(false);
            if (!multi && dirty) {
              if (typed === "" && value) commitValue("");
              setDirty(false);
              if (!inCtrl) setQueryState("");
            }
          }
        }),
        p.clearable && (picked.length > 0 || typed) && !p.disabled ? h("button", {
          type: "button",
          tabIndex: -1,
          className: "ga-combo__clear",
          "aria-label": g.strings.clearSelection,
          onMouseDown: (e) => {
            e.preventDefault();
          },
          onClick: clearAll
        }, CROSS) : null,
        h("span", {
          className: "ga-combo__chevron",
          "aria-hidden": true,
          onMouseDown: (e) => {
            e.preventDefault();
            if (p.disabled) return;
            input.current && input.current.focus();
            if (open) setOpen(false);
            else setOpen(true);
          }
        }, CHEVRON2),
        hidden
      ),
      h(
        "div",
        {
          ref: panel,
          hidden: !open,
          "data-state": open ? "open" : "closed",
          className: cx("ga-combo__panel", !live && "ga-flat"),
          onMouseDown: (e) => {
            e.preventDefault();
          }
        },
        metalCanvas(cvs),
        h("div", {
          ref: list2,
          id: listId,
          role: "listbox",
          "aria-labelledby": labelId,
          "aria-multiselectable": multi || void 0,
          tabIndex: -1,
          className: "ga-combo__list",
          onScroll: bead2.refresh
        }, open ? view.map((i) => {
          const o = opts[i], on = picked.indexOf(o.value) >= 0, act = i === active;
          return h("div", {
            key: o.value,
            id: auto + "-opt" + i,
            role: "option",
            "aria-selected": on,
            "aria-disabled": o.disabled || void 0,
            "data-state": on ? "checked" : "unchecked",
            "data-disabled": o.disabled ? "" : void 0,
            ref: (el) => {
              rows.current[i] = el;
            },
            className: cx("ga-combo__option", act && "is-active", on && "is-selected"),
            onPointerMove: () => {
              if (!act && ok(i)) setActive(i);
            },
            onClick: () => {
              choose(i);
            }
          }, p.renderOption ? p.renderOption(o, { selected: on, active: act }) : [
            h("span", { key: "l", className: "ga-combo__label" }, o.label),
            o.hint ? h("span", { key: "h", className: "ga-combo__hint" }, o.hint) : null
          ]);
        }) : null),
        open && p.loading ? h("div", { className: "ga-combo__loading", role: "status" }, g.strings.loading) : null,
        open && !p.loading && view.length === 0 ? h("div", { className: "ga-combo__empty", role: "status" }, p.emptyText != null ? p.emptyText : g.strings.noOptions) : null
      ),
      note ? h("p", { id: noteId, className: "ga-field__note" }, note) : null
    );
  });

  // src/components/DateRangePicker.ts
  var React44 = __toESM(require_react(), 1);

  // src/components/dayBeads.ts
  var BAND_RADIUS = 10;
  var MAX_BANDS = 6;
  function newBead(k) {
    return { x: new Spring(0, k[0], k[1]), y: new Spring(0, k[0], k[1]), grow: new Spring(0, 300, 0.45), r: 17 };
  }
  function useDayBeads(host) {
    return useModel(() => {
      const beads = [newBead(LEAD), newBead(TRAIL)], flow = new Spring(0, 300, 0.6);
      const rip = [], seed = nextSeed() * 3.7 % 43, bleed = 12;
      let bands = [];
      const M = {
        bleed,
        floorEl: () => host.current,
        aim: (ends, spans, snap) => {
          const hs = host.current;
          if (!hs) return;
          beads.forEach((bd, i) => {
            const el = ends[i];
            if (!el) {
              bd.grow.t = 0;
              return;
            }
            const at2 = offsetWithin(el, hs), x = at2.left + el.offsetWidth / 2, y = at2.top + el.offsetHeight / 2;
            bd.r = Math.min(el.offsetWidth, el.offsetHeight) / 2 - 1;
            if (snap || bd.grow.x < 0.05) {
              bd.x.snap(x);
              bd.y.snap(y);
            } else {
              bd.x.t = x;
              bd.y.t = y;
            }
            bd.grow.t = 1;
          });
          bands = spans.slice(0, MAX_BANDS).map((sp) => {
            const a = offsetWithin(sp.from, hs), b = offsetWithin(sp.to, hs), forward = a.left <= b.left;
            const edge = (at2, el, leading, open) => open ? leading ? at2.left + BAND_RADIUS : at2.left + el.offsetWidth - BAND_RADIUS : at2.left + el.offsetWidth / 2;
            return {
              x0: edge(a, sp.from, forward, sp.continuesBefore),
              x1: edge(b, sp.to, !forward, sp.continuesAfter),
              y: a.top + sp.from.offsetHeight / 2
            };
          });
          flow.t = bands.length ? 1 : 0;
          if (snap) flow.snap(flow.t);
          M.wake && M.wake();
        },
        ripple: (day) => {
          const hs = host.current;
          if (!hs) return;
          const at2 = offsetWithin(day, hs);
          addRipple(rip, bleed + at2.left + day.offsetWidth / 2, bleed + at2.top + day.offsetHeight / 2, 1.4);
          M.wake && M.wake();
        },
        hide: () => {
          beads.forEach((bd) => {
            bd.grow.snap(0);
          });
          flow.snap(0);
          bands = [];
        },
        step: (dt, now) => {
          let moving = flow.step(dt);
          beads.forEach((bd) => {
            const a = bd.x.step(dt), b = bd.y.step(dt), c = bd.grow.step(dt);
            moving = moving || a || b || c;
          });
          return ripplesAlive(rip, now) || moving;
        },
        scene: (w, hh, B) => {
          const prims = [];
          beads.forEach((bd) => {
            const r = bd.r * Math.min(Math.max(0, bd.grow.x), 1.08);
            if (r > 1) prims.push([0, B + bd.x.x, B + bd.y.x, r, r, r, 0.9, 10, 0, 0, 0, 0]);
          });
          const br = BAND_RADIUS * Math.max(0, Math.min(flow.x, 1.1));
          if (br > 1) bands.forEach((bn) => {
            prims.push([1, B + bn.x0, B + bn.y, B + bn.x1, B + bn.y, br, 0.8, br, 0, 0, 0, 0]);
          });
          return { prims, k: 5, ripples: rip, seed, center: [B + w / 2, B + hh / 2], shadow: 0.7 };
        }
      };
      return M;
    });
  }

  // src/components/DateRangePicker.ts
  var R43 = React44;
  var OWN6 = [
    "label",
    "mode",
    "value",
    "defaultValue",
    "onChange",
    "presets",
    "min",
    "max",
    "locale",
    "weekStartsOn",
    "placeholder",
    "hint",
    "error",
    "invalid",
    "disabled",
    "required",
    "name",
    "form",
    "alloy",
    "id",
    "className"
  ];
  var ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
  function parse(s) {
    const m = s ? ISO.exec(s) : null;
    return m ? [+m[1], +m[2], +m[3]] : null;
  }
  function pad(n, w) {
    let s = String(n);
    while (s.length < w) s = "0" + s;
    return s;
  }
  function fromUTC(t) {
    const d = new Date(t);
    return pad(d.getUTCFullYear(), 4) + "-" + pad(d.getUTCMonth() + 1, 2) + "-" + pad(d.getUTCDate(), 2);
  }
  function utc(s) {
    const p = parse(s);
    return Date.UTC(p[0], p[1] - 1, p[2]);
  }
  function addDays(s, n) {
    const p = parse(s);
    return fromUTC(Date.UTC(p[0], p[1] - 1, p[2] + n));
  }
  function addMonths(s, n) {
    const p = parse(s), last = new Date(Date.UTC(p[0], p[1] - 1 + n + 1, 0)).getUTCDate();
    return fromUTC(Date.UTC(p[0], p[1] - 1 + n, Math.min(p[2], last)));
  }
  function dow(s) {
    return new Date(utc(s)).getUTCDay();
  }
  function monthStart(s) {
    return s.slice(0, 8) + "01";
  }
  function todayISO() {
    const d = /* @__PURE__ */ new Date();
    return pad(d.getFullYear(), 4) + "-" + pad(d.getMonth() + 1, 2) + "-" + pad(d.getDate(), 2);
  }
  function isValidISO(s) {
    const p = parse(s);
    if (!p) return false;
    const dt = /* @__PURE__ */ new Date(0);
    dt.setUTCFullYear(p[0], p[1] - 1, p[2]);
    return dt.getUTCFullYear() === p[0] && dt.getUTCMonth() === p[1] - 1 && dt.getUTCDate() === p[2];
  }
  function toRange(v) {
    if (!v) return { start: null, end: null };
    if (typeof v === "string") return isValidISO(v) ? { start: v, end: v } : { start: null, end: null };
    return { start: isValidISO(v.start) ? v.start : null, end: isValidISO(v.end) ? v.end : null };
  }
  function toSingle(v) {
    if (!v) return null;
    if (typeof v === "string") return isValidISO(v) ? v : null;
    return isValidISO(v.start) ? v.start : null;
  }
  var formats = /* @__PURE__ */ new Map();
  function fmt(locale, o) {
    const key = (locale || "") + JSON.stringify(o);
    let f = formats.get(key);
    if (!f) {
      try {
        f = new Intl.DateTimeFormat(locale, Object.assign({ timeZone: "UTC" }, o));
      } catch (e) {
        f = new Intl.DateTimeFormat(void 0, Object.assign({ timeZone: "UTC" }, o));
      }
      formats.set(key, f);
    }
    return f;
  }
  function builtInPresets(range2, s) {
    const t = todayISO();
    if (!range2) return [{ label: s.presetToday, value: t }, { label: s.presetYesterday, value: addDays(t, -1) }];
    return [
      { label: s.presetToday, value: { start: t, end: t } },
      { label: s.presetLast7Days, value: { start: addDays(t, -6), end: t } },
      { label: s.presetLast30Days, value: { start: addDays(t, -29), end: t } },
      { label: s.presetThisMonth, value: { start: monthStart(t), end: t } }
    ];
  }
  var PREV = h(
    "svg",
    { viewBox: "0 0 20 20", width: 18, height: 18, fill: "none", "aria-hidden": true, focusable: "false" },
    h("path", { d: "M12.5 4.5 7 10l5.5 5.5", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
  );
  var NEXT = h(
    "svg",
    { viewBox: "0 0 20 20", width: 18, height: 18, fill: "none", "aria-hidden": true, focusable: "false" },
    h("path", { d: "M7.5 4.5 13 10l-5.5 5.5", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
  );
  var CAL = h(
    "svg",
    { viewBox: "0 0 20 20", width: 18, height: 18, fill: "none", "aria-hidden": true, focusable: "false" },
    h("rect", { x: 3.5, y: 4.5, width: 13, height: 12, rx: 2.5, stroke: "currentColor", strokeWidth: 1.5 }),
    h("path", { d: "M3.5 8.5h13M7 3v3M13 3v3", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" })
  );
  var DateRangePicker = R43.forwardRef(function DateRangePicker2(p, ref) {
    const g = useGallium(), S = g.strings;
    const range2 = p.mode !== "single";
    const min2 = isValidISO(p.min) ? p.min : void 0, max2 = isValidISO(p.max) ? p.max : void 0;
    const inBounds = (d) => !(min2 && d < min2) && !(max2 && d > max2);
    const ctrl = p.value !== void 0;
    const st = R43.useState(() => toRange(p.defaultValue));
    const cur = ctrl ? range2 ? toRange(p.value) : (() => {
      const s = toSingle(p.value);
      return { start: s, end: s };
    })() : st[0];
    const start = cur.start, end = range2 ? cur.end : cur.start;
    const [open, setOpenState] = R43.useState(false);
    const [focus, setFocus] = R43.useState("");
    const [anchor, setAnchor] = R43.useState(null);
    const [hover, setHover] = R43.useState(null);
    const auto = R43.useId();
    const id = p.id || auto + "-trigger", labelId = auto + "-label", valueId = auto + "-value", panelId = auto + "-panel";
    const monthId = auto + "-month", noteId = auto + "-note", statusId = auto + "-status";
    const early = start && min2 && start < min2 || range2 && end && min2 && end < min2 ? min2 : null;
    const late = !early && (start && max2 && start > max2 || range2 && end && max2 && end > max2) ? max2 : null;
    const note = p.error || p.hint, bad = !!(p.error || p.invalid || early || late);
    const root = R43.useRef(null), btn = R43.useRef(null), panel = R43.useRef(null);
    const nativeRef = R43.useRef(null);
    const grid = R43.useRef(null), moved = R43.useRef(false), pr = useLatest(p);
    const calRef = R43.useRef(null), cvs = R43.useRef(null), shownMonth = R43.useRef("");
    const beads = useDayBeads(calRef);
    const alloy = useSurfaceAlloy(p.alloy, beads);
    usePlacement(open, btn, panel, { side: "bottom", align: "start", gap: 6 });
    function disabledDay(d) {
      return !inBounds(d);
    }
    function clamp3(d) {
      if (min2 && d < min2) return min2;
      if (max2 && d > max2) return max2;
      return d;
    }
    function setOpen(v) {
      if (v) {
        setFocus(clamp3(start || todayISO()));
        setAnchor(null);
        setHover(null);
        moved.current = true;
      }
      setOpenState(v);
    }
    function closeToTrigger() {
      setOpen(false);
      btn.current && btn.current.focus();
    }
    function commit(next) {
      if (next.start != null && !(isValidISO(next.start) && inBounds(next.start))) return;
      if (next.end != null && !(isValidISO(next.end) && inBounds(next.end))) return;
      if (!ctrl) st[1](next);
      const q = pr.current;
      if (q.mode === "single") {
        if (q.onChange) q.onChange(next.start);
      } else if (q.onChange) q.onChange(next);
    }
    function presetRange(v) {
      const r = toRange(v), s = r.start, e = range2 ? r.end : r.start;
      if (!s || !e || !inBounds(s) || !inBounds(e)) return null;
      return range2 ? { start: s < e ? s : e, end: s < e ? e : s } : { start: s, end: s };
    }
    function pick(d) {
      if (p.disabled || disabledDay(d)) return;
      setFocus(d);
      if (!range2) {
        commit({ start: d, end: d });
        closeToTrigger();
        return;
      }
      if (!anchor) {
        setAnchor(d);
        const el = dayEl(d);
        el && beads.ripple(el);
        return;
      }
      const a = anchor < d ? anchor : d, b = anchor < d ? d : anchor;
      setAnchor(null);
      setHover(null);
      commit({ start: a, end: b });
      closeToTrigger();
    }
    function choosePreset(v) {
      const r = presetRange(v);
      if (p.disabled || !r) return;
      commit(r);
      closeToTrigger();
    }
    function dayEl(d) {
      return d && grid.current ? grid.current.querySelector('[data-date="' + d + '"]') : null;
    }
    function move(to) {
      moved.current = true;
      setFocus(to);
    }
    function onGridKey(e) {
      const k = e.key, ws = p.weekStartsOn || 0;
      const rtl = !!grid.current && getComputedStyle(grid.current).direction === "rtl";
      let to = null;
      if (k === "ArrowLeft") to = addDays(focus, rtl ? 1 : -1);
      else if (k === "ArrowRight") to = addDays(focus, rtl ? -1 : 1);
      else if (k === "ArrowUp") to = addDays(focus, -7);
      else if (k === "ArrowDown") to = addDays(focus, 7);
      else if (k === "PageUp") to = addMonths(focus, e.shiftKey ? -12 : -1);
      else if (k === "PageDown") to = addMonths(focus, e.shiftKey ? 12 : 1);
      else if (k === "Home") to = addDays(focus, -((dow(focus) - ws + 7) % 7));
      else if (k === "End") to = addDays(focus, 6 - (dow(focus) - ws + 7) % 7);
      else if (k === "Enter" || k === " ") {
        e.preventDefault();
        pick(focus);
        return;
      }
      if (to) {
        e.preventDefault();
        move(to);
        if (anchor) setHover(to);
      }
    }
    useIsoLayoutEffect(() => {
      if (!open || !moved.current || !grid.current) return;
      moved.current = false;
      const el = dayEl(focus);
      el && el.focus();
    }, [open, focus]);
    const tip = anchor ? hover || focus : null;
    const endA = anchor || start, endB = anchor ? tip : end;
    useIsoLayoutEffect(() => {
      const table = grid.current;
      if (!open || !table) {
        beads.hide();
        shownMonth.current = "";
        return;
      }
      const month = focus.slice(0, 7), snap = shownMonth.current !== month;
      shownMonth.current = month;
      const lo = endA && endB && endB < endA ? endB : endA, hi = endA && endB && endB < endA ? endA : endB;
      const spans = [];
      if (range2 && lo && hi && lo < hi) {
        Array.from(table.tBodies[0].rows).forEach((week) => {
          const days = Array.from(week.querySelectorAll("[data-date]")).filter((el) => el.dataset.date >= lo && el.dataset.date <= hi);
          if (!days.length) return;
          const from = days[0], to = days[days.length - 1];
          spans.push({ from, to, continuesBefore: from.dataset.date > lo, continuesAfter: to.dataset.date < hi });
        });
      }
      beads.aim([dayEl(endA), dayEl(range2 ? endB : endA)], spans, snap);
    });
    const live = useMetal(calRef, cvs, beads, [alloy]);
    R43.useEffect(() => {
      if (!open) return;
      function onDoc(e) {
        if (root.current && !root.current.contains(e.target)) setOpen(false);
      }
      document.addEventListener("pointerdown", onDoc);
      return () => {
        document.removeEventListener("pointerdown", onDoc);
      };
    }, [open]);
    R43.useEffect(() => {
      if (p.disabled && open) setOpen(false);
    }, [p.disabled]);
    const dflt = useLatest(p.defaultValue), bump = R43.useState(0)[1];
    useFormReset(btn, () => {
      if (!ctrl) st[1](toRange(dflt.current));
      setOpenState(false);
      bump((n) => n + 1);
    }, [p.form]);
    const dateFmt = fmt(p.locale, { year: "numeric", month: "short", day: "numeric" });
    const show = (s) => dateFmt.format(new Date(utc(s)));
    let text = null;
    if (start && (!range2 || end)) {
      if (!range2 || start === end) text = show(start);
      else {
        const fr = dateFmt.formatRange;
        text = typeof fr === "function" ? fr.call(dateFmt, new Date(utc(start)), new Date(utc(end))) : show(start) + " \u2013 " + show(end);
      }
    }
    const serial = range2 ? start && end ? start + "/" + end : "" : start || "";
    const boundMsg = early ? fillToken(S.dateTooEarly, "date", show(early)) : late ? fillToken(S.dateTooLate, "date", show(late)) : "";
    R43.useEffect(() => {
      const el = nativeRef.current;
      if (!el || typeof el.setCustomValidity !== "function") return;
      el.setCustomValidity(p.disabled ? "" : boundMsg);
    }, [boundMsg, p.disabled, !!(p.name || p.required)]);
    const native = p.name || p.required ? h("input", {
      ref: nativeRef,
      className: "ga-vh ga-date__native",
      "aria-hidden": true,
      tabIndex: -1,
      name: p.name,
      form: p.form,
      required: p.required,
      disabled: p.disabled,
      value: serial,
      onChange: () => {
      },
      onFocus: () => {
        btn.current && btn.current.focus();
      }
    }) : null;
    const ends = p.name && range2 ? [
      h("input", { key: "s", type: "hidden", name: p.name + "Start", form: p.form, value: start && end ? start : "", disabled: p.disabled }),
      h("input", { key: "e", type: "hidden", name: p.name + "End", form: p.form, value: start && end ? end : "", disabled: p.disabled })
    ] : null;
    let cal = null, presetEls = null;
    if (open && focus) {
      const today = todayISO(), ws = p.weekStartsOn || 0;
      const first = monthStart(focus), lead = (dow(first) - ws + 7) % 7, gridStart = addDays(first, -lead);
      const longFmt = fmt(p.locale, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
      const shortDow = fmt(p.locale, { weekday: "short" }), longDow = fmt(p.locale, { weekday: "long" });
      const lo = anchor ? anchor < tip ? anchor : tip : start, hi = anchor ? anchor < tip ? tip : anchor : end;
      const weeks = [];
      for (let w = 0; w < 6; w++) {
        const cells = [];
        for (let d = 0; d < 7; d++) {
          const day = addDays(gridStart, w * 7 + d), off = disabledDay(day), outside = day.slice(0, 7) !== focus.slice(0, 7);
          const sel = range2 ? !!lo && day === lo || !!hi && day === hi : day === start;
          const inRange = range2 && !!lo && !!hi && day > lo && day < hi;
          cells.push(h(
            "td",
            { key: day, role: "gridcell", "aria-selected": sel || inRange || void 0 },
            h("button", {
              type: "button",
              tabIndex: day === focus ? 0 : -1,
              "data-date": day,
              className: cx(
                "ga-date__day",
                day === today && "is-today",
                sel && "is-selected",
                inRange && "is-in-range",
                range2 && lo && day === lo && "is-range-start",
                range2 && hi && day === hi && "is-range-end",
                outside && "is-outside",
                off && "is-disabled"
              ),
              "aria-label": longFmt.format(new Date(utc(day))),
              "aria-current": day === today ? "date" : void 0,
              "aria-disabled": off || void 0,
              onClick: () => {
                pick(day);
              },
              onPointerEnter: () => {
                if (anchor) setHover(day);
              },
              onFocus: () => {
                if (day !== focus) setFocus(day);
              }
            }, String(+day.slice(8)))
          ));
        }
        weeks.push(h("tr", { key: w }, cells));
      }
      const dows = [];
      for (let d = 0; d < 7; d++) {
        const ref0 = addDays("2023-01-01", (d + ws) % 7);
        dows.push(h("th", { key: d, scope: "col", className: "ga-date__dow", abbr: longDow.format(new Date(utc(ref0))) }, shortDow.format(new Date(utc(ref0)))));
      }
      const prevOff = !!min2 && addDays(first, -1) < min2, nextOff = !!max2 && addMonths(first, 1) > max2;
      cal = h(
        "div",
        { ref: calRef, className: cx("ga-date__cal", !live && "ga-flat") },
        metalCanvas(cvs),
        h(
          "div",
          { className: "ga-date__header" },
          h("button", { type: "button", className: "ga-date__nav ga-date__nav--prev", "aria-label": S.previousMonth, disabled: prevOff, onClick: () => {
            setFocus(clamp3(addMonths(focus, -1)));
          } }, PREV),
          h("div", { id: monthId, className: "ga-date__month", "aria-live": "polite" }, fmt(p.locale, { month: "long", year: "numeric" }).format(new Date(utc(first)))),
          h("button", { type: "button", className: "ga-date__nav ga-date__nav--next", "aria-label": S.nextMonth, disabled: nextOff, onClick: () => {
            setFocus(clamp3(addMonths(focus, 1)));
          } }, NEXT)
        ),
        h(
          "table",
          { ref: grid, role: "grid", className: "ga-date__grid", "aria-labelledby": monthId, onKeyDown: onGridKey },
          h("thead", null, h("tr", null, dows)),
          h("tbody", null, weeks)
        ),
        h(
          "div",
          { className: "ga-date__footer" },
          h("span", { id: statusId, className: "ga-date__status", "aria-live": "polite" }, range2 ? anchor ? S.chooseEndDate : S.chooseStartDate : ""),
          start && !p.required ? h("button", { type: "button", className: "ga-date__clear", onClick: () => {
            commit({ start: null, end: null });
            closeToTrigger();
          } }, S.clearDate) : null
        )
      );
      const list2 = p.presets === true ? builtInPresets(range2, S) : Array.isArray(p.presets) ? p.presets : null;
      if (list2 && list2.length) {
        presetEls = h("div", { className: "ga-date__presets", role: "group", "aria-label": S.datePresets }, list2.map((ps) => {
          const r = presetRange(ps.value), on = !!r && !!start && r.start === start && r.end === end;
          return h("button", {
            key: ps.label,
            type: "button",
            className: cx("ga-date__preset", on && "is-active"),
            "aria-pressed": on,
            disabled: !r,
            onClick: () => {
              choosePreset(ps.value);
            }
          }, ps.label);
        }));
      }
    }
    const fork = useForkRef(btn, ref);
    const rest = omit(p, OWN6);
    return h(
      "div",
      Object.assign(rest, {
        ref: root,
        className: cx("ga-field", "ga-date", bad && "is-error", p.disabled && "is-disabled", open && "is-open", p.className),
        "data-state": open ? "open" : "closed",
        "data-disabled": p.disabled ? "" : void 0,
        "data-invalid": bad ? "" : void 0,
        onKeyDown: (e) => {
          if (e.key === "Escape" && open) {
            e.preventDefault();
            e.stopPropagation();
            closeToTrigger();
          }
        },
        onBlur: (e) => {
          if (open && root.current && e.relatedTarget && !root.current.contains(e.relatedTarget)) setOpen(false);
        }
      }),
      h("label", {
        id: labelId,
        htmlFor: id,
        className: "ga-field__label",
        onClick: (e) => {
          e.preventDefault();
          if (!p.disabled && btn.current) btn.current.focus();
        }
      }, p.label, p.required ? h("span", { className: "ga-field__req", "aria-hidden": true }, " *") : null),
      h(
        "button",
        {
          ref: fork,
          id,
          type: "button",
          form: p.form,
          disabled: p.disabled,
          className: "ga-field__input ga-date__trigger",
          "aria-haspopup": "dialog",
          "aria-expanded": open,
          "aria-controls": open ? panelId : void 0,
          "aria-labelledby": labelId + " " + valueId,
          "aria-describedby": note ? noteId : void 0,
          "aria-invalid": bad || void 0,
          "aria-required": p.required || void 0,
          onClick: () => {
            setOpen(!open);
          }
        },
        h("span", { id: valueId, className: cx("ga-date__value", !text && "ga-date__placeholder") }, text || p.placeholder || (range2 ? S.chooseDateRange : S.chooseDate)),
        h("span", { className: "ga-date__icon", "aria-hidden": true }, CAL)
      ),
      native,
      ends,
      h("div", {
        ref: panel,
        id: panelId,
        role: "dialog",
        "aria-labelledby": labelId,
        hidden: !open,
        "data-state": open ? "open" : "closed",
        className: cx("ga-date__panel", presetEls && "has-presets")
      }, presetEls, cal),
      note ? h("p", { id: noteId, className: "ga-field__note" }, note) : null
    );
  });

  // src/components/CommandPalette.ts
  var React45 = __toESM(require_react(), 1);
  var R44 = React45;
  var OWN7 = [
    "open",
    "defaultOpen",
    "onOpenChange",
    "items",
    "shortcut",
    "placeholder",
    "emptyText",
    "label",
    "query",
    "onQueryChange",
    "filter",
    "footer",
    "alloy",
    "className",
    "aria-label"
  ];
  var SEARCH = h(
    "svg",
    { viewBox: "0 0 20 20", width: 18, height: 18, fill: "none", "aria-hidden": true, focusable: "false" },
    h("circle", { cx: 9, cy: 9, r: 5.5, stroke: "currentColor", strokeWidth: 1.5 }),
    h("path", { d: "M13 13l3.5 3.5", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" })
  );
  function matchCommand(it, q) {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return true;
    const hay = [it.label, it.description || "", it.group || ""].concat(it.keywords || []).join(" ").toLowerCase();
    return words.every((w) => hay.indexOf(w) >= 0);
  }
  var CommandPalette = R44.forwardRef(function CommandPalette2(p, ref) {
    const g = useGallium();
    const ctrl = p.open !== void 0;
    const st = R44.useState(!!p.defaultOpen);
    const open = ctrl ? !!p.open : st[0];
    const openRef = useLatest(open), pr = useLatest(p);
    const qCtrl = p.query !== void 0;
    const [qSt, setQSt] = R44.useState("");
    const query = qCtrl ? p.query || "" : qSt;
    const [active, setActive] = R44.useState(-1);
    const auto = R44.useId();
    const listId = auto + "-list", inputId = auto + "-input";
    const dlg = R44.useRef(null), input = R44.useRef(null), list2 = R44.useRef(null);
    const rows = R44.useRef({}), returnTo = R44.useRef(null), down = R44.useRef(false);
    const surface = R44.useRef(null), cvs = R44.useRef(null);
    const bead2 = useRowBead(surface, list2);
    const alloy = useSurfaceAlloy(p.alloy, bead2);
    const setOpen = R44.useCallback((v) => {
      if (v === openRef.current) return;
      const q = pr.current;
      if (v) {
        const a = document.activeElement;
        returnTo.current = a instanceof HTMLElement && a !== document.body ? a : null;
      }
      if (q.open === void 0) st[1](v);
      q.onOpenChange && q.onOpenChange(v);
    }, []);
    function setQuery(v) {
      if (!qCtrl) setQSt(v);
      const c = pr.current.onQueryChange;
      c && c(v);
    }
    const f = p.filter;
    const { groups, flat, sig } = R44.useMemo(() => {
      const matched = (p.items || []).filter((it) => f === false || (f ? f(it, query) : matchCommand(it, query)));
      const groups2 = [];
      const byName = {};
      matched.forEach((it) => {
        const name2 = it.group || "";
        if (!byName[name2]) {
          byName[name2] = { name: name2, items: [] };
          if (name2) groups2.push(byName[name2]);
          else groups2.unshift(byName[name2]);
        }
        byName[name2].items.push(it);
      });
      const flat2 = [];
      groups2.forEach((gr) => {
        gr.items.forEach((it) => {
          flat2.push(it);
        });
      });
      return { groups: groups2, flat: flat2, sig: query + "\0" + flat2.map((it) => it.id).join("\0") };
    }, [p.items, f, query]);
    const ok = (i) => !!flat[i] && !flat[i].disabled;
    function step2(from, d) {
      for (let i = from + d; i >= 0 && i < flat.length; i += d) if (ok(i)) return i;
      return ok(from) ? from : -1;
    }
    const first = () => step2(-1, 1), last = () => step2(flat.length, -1);
    useIsoLayoutEffect(() => {
      setActive(open ? first() : -1);
    }, [sig, open]);
    useIsoLayoutEffect(() => {
      const d = dlg.current;
      if (!d) return;
      if (open) {
        if (!returnTo.current) {
          const a = document.activeElement;
          returnTo.current = a instanceof HTMLElement && a !== document.body && !d.contains(a) ? a : null;
        }
        if (!d.open) {
          try {
            d.showModal();
          } catch (e) {
            d.setAttribute("open", "");
          }
        }
        trackModal(d);
        if (!qCtrl) setQSt("");
        input.current && input.current.focus();
      } else if (d.open || d.hasAttribute("open")) {
        d.close();
        releaseModal(d);
        const r = returnTo.current;
        returnTo.current = null;
        const a = document.activeElement;
        if (r && r.isConnected && (!a || a === document.body || d.contains(a))) r.focus();
      }
    }, [open]);
    R44.useEffect(() => {
      const d = dlg.current;
      if (!d) return;
      function onCancel(e) {
        e.preventDefault();
        setOpen(false);
      }
      function onClose() {
        releaseModal(d);
        if (openRef.current) setOpen(false);
      }
      d.addEventListener("cancel", onCancel);
      d.addEventListener("close", onClose);
      return () => {
        d.removeEventListener("cancel", onCancel);
        d.removeEventListener("close", onClose);
        releaseModal(d);
      };
    }, []);
    R44.useEffect(() => {
      if (p.shortcut === false) return;
      function onKey2(e) {
        if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && (e.key === "k" || e.key === "K")) {
          e.preventDefault();
          setOpen(!openRef.current);
        }
      }
      document.addEventListener("keydown", onKey2);
      return () => {
        document.removeEventListener("keydown", onKey2);
      };
    }, [p.shortcut]);
    const activeItem = flat[active];
    useIsoLayoutEffect(() => {
      const sc = list2.current, el = activeItem ? rows.current[activeItem.id] : null;
      if (!sc || !el) return;
      if (el.offsetTop < sc.scrollTop) sc.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > sc.scrollTop + sc.clientHeight) sc.scrollTop = el.offsetTop + el.offsetHeight - sc.clientHeight;
    }, [active]);
    useIsoLayoutEffect(() => {
      if (!open) bead2.hide();
      else bead2.follow(activeItem ? activeItem.id : null, activeItem ? rows.current[activeItem.id] : null);
    });
    const live = useMetal(surface, cvs, bead2, [alloy]);
    function run(it) {
      if (!it || it.disabled) return;
      setOpen(false);
      it.onSelect();
    }
    function onKey(e) {
      const k = e.key;
      if (k === "ArrowDown") {
        e.preventDefault();
        setActive(active < 0 ? first() : step2(active, 1));
      } else if (k === "ArrowUp") {
        e.preventDefault();
        setActive(active < 0 ? last() : step2(active, -1));
      } else if (k === "Home" && flat.length) {
        e.preventDefault();
        setActive(first());
      } else if (k === "End" && flat.length) {
        e.preventDefault();
        setActive(last());
      } else if (k === "Enter") {
        e.preventDefault();
        run(activeItem);
      } else if (k === "Escape") {
        e.preventDefault();
        setOpen(false);
      }
    }
    const fork = useForkRef(dlg, ref);
    const name = p["aria-label"] || p.label || g.strings.commandPalette;
    const rest = omit(p, OWN7);
    let n = -1;
    const body = open ? h(
      "div",
      { ref: surface, className: cx("ga-cmd__surface", !live && "ga-flat") },
      metalCanvas(cvs),
      h(
        "div",
        { className: "ga-cmd__search" },
        h("span", { className: "ga-cmd__search-icon", "aria-hidden": true }, SEARCH),
        h("input", {
          ref: input,
          id: inputId,
          type: "text",
          className: "ga-cmd__input",
          role: "combobox",
          value: query,
          placeholder: p.placeholder || g.strings.searchCommands,
          autoComplete: "off",
          spellCheck: false,
          "aria-label": name,
          "aria-autocomplete": "list",
          "aria-expanded": true,
          "aria-controls": listId,
          "aria-activedescendant": activeItem ? auto + "-" + activeItem.id : void 0,
          onChange: (e) => {
            setQuery(e.target.value);
          },
          onKeyDown: onKey
        })
      ),
      h(
        "div",
        { ref: list2, id: listId, role: "listbox", "aria-label": name, className: "ga-cmd__list", onScroll: bead2.refresh },
        groups.map((gr) => {
          const items = gr.items.map((it) => {
            const i = ++n, on = i === active;
            return h(
              "div",
              {
                key: it.id,
                id: auto + "-" + it.id,
                role: "option",
                "aria-selected": on,
                "aria-disabled": it.disabled || void 0,
                "data-disabled": it.disabled ? "" : void 0,
                ref: (el) => {
                  rows.current[it.id] = el;
                },
                className: cx("ga-cmd__item", on && "is-active"),
                onPointerMove: () => {
                  if (!on && ok(i)) setActive(i);
                },
                onMouseDown: (e) => {
                  e.preventDefault();
                },
                onClick: () => {
                  run(it);
                }
              },
              it.icon ? h("span", { className: "ga-cmd__icon", "aria-hidden": true }, it.icon) : null,
              h(
                "span",
                { className: "ga-cmd__text" },
                h("span", { className: "ga-cmd__label" }, it.label),
                it.description ? h("span", { className: "ga-cmd__desc" }, it.description) : null
              ),
              it.shortcut ? h("kbd", { className: "ga-cmd__shortcut" }, it.shortcut) : null
            );
          });
          if (!gr.name) return h(R44.Fragment, { key: "__ungrouped" }, items);
          const gid = auto + "-g-" + gr.name.replace(/\s+/g, "-");
          return h(
            "div",
            { key: "g:" + gr.name, role: "group", "aria-labelledby": gid, className: "ga-cmd__group" },
            h("div", { id: gid, className: "ga-cmd__group-label" }, gr.name),
            items
          );
        })
      ),
      !flat.length ? h("div", { className: "ga-cmd__empty", role: "status" }, p.emptyText != null ? p.emptyText : g.strings.noCommands) : null,
      p.footer != null ? h("div", { className: "ga-cmd__footer" }, p.footer) : null
    ) : null;
    return h("dialog", Object.assign(rest, {
      ref: fork,
      className: cx("ga-cmd", open && "is-open", p.className),
      "aria-label": name,
      "data-state": open ? "open" : "closed",
      onPointerDown: chain((e) => {
        down.current = e.target === dlg.current;
      }, p.onPointerDown),
      onClick: chain((e) => {
        const hit = e.target === dlg.current && down.current;
        down.current = false;
        if (hit) setOpen(false);
      }, p.onClick)
    }), body);
  });

  // src/components/AppShell.ts
  var React46 = __toESM(require_react(), 1);
  var R45 = React46;
  function len2(v) {
    return typeof v === "number" ? v + "px" : v;
  }
  function Chevron() {
    return h(
      "svg",
      { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", "aria-hidden": true, focusable: "false" },
      h("path", { d: "M10 3.5 5.5 8l4.5 4.5", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" })
    );
  }
  var AppShell = R45.forwardRef(function AppShell2(p, ref) {
    const strings = useGallium().strings;
    const ctrl = p.collapsed !== void 0;
    const [own, setOwn] = R45.useState(!!p.defaultCollapsed);
    const collapsible = !!p.collapsible;
    const collapsed = collapsible && (ctrl ? !!p.collapsed : own);
    const mainId = p.mainId || "ga-main";
    const sideId = R45.useId() + "side";
    const mainRef = R45.useRef(null);
    const hasSidebar = p.sidebar != null || p.sidebarHeader != null || p.sidebarFooter != null;
    const hasMobile = p.mobileNav != null && p.mobileNav !== false;
    function toggle() {
      const next = !collapsed;
      if (!ctrl) setOwn(next);
      if (p.onCollapsedChange) p.onCollapsedChange(next);
    }
    const style = Object.assign({
      "--ga-shell-sidebar-width": len2(p.sidebarWidth != null ? p.sidebarWidth : 248),
      "--ga-shell-collapsed-width": len2(p.collapsedWidth != null ? p.collapsedWidth : 68)
    }, p.style);
    const rest = omit(p, [
      "sidebar",
      "sidebarHeader",
      "sidebarFooter",
      "sidebarLabel",
      "header",
      "mobileNav",
      "collapsible",
      "collapsed",
      "defaultCollapsed",
      "onCollapsedChange",
      "collapseLabel",
      "skipLabel",
      "mainId",
      "sidebarWidth",
      "collapsedWidth",
      "children",
      "className",
      "style"
    ]);
    const toggleBtn = collapsible ? h("button", {
      type: "button",
      className: "ga-shell__collapse",
      "aria-label": p.collapseLabel || strings.toggleSidebar,
      "aria-expanded": !collapsed,
      "aria-controls": sideId,
      onClick: toggle
    }, h(Chevron)) : null;
    const aside = hasSidebar ? h(
      "aside",
      { id: sideId, className: "ga-shell__sidebar", "aria-label": p.sidebarLabel || strings.sidebar },
      p.sidebarHeader != null || toggleBtn ? h(
        "div",
        { className: "ga-shell__sidebar-header" },
        p.sidebarHeader != null ? h("div", { className: "ga-shell__brand" }, p.sidebarHeader) : null,
        toggleBtn
      ) : null,
      h("div", { className: "ga-shell__sidebar-body" }, p.sidebar),
      p.sidebarFooter != null ? h("div", { className: "ga-shell__sidebar-footer" }, p.sidebarFooter) : null
    ) : null;
    return h(
      "div",
      Object.assign(rest, {
        ref,
        style,
        className: cx("ga-shell", !hasSidebar && "ga-shell--no-sidebar", hasMobile && "ga-shell--mobile-nav", p.className),
        "data-collapsed": collapsed ? "" : void 0
      }),
      h(
        "a",
        { className: "ga-shell__skip", href: "#" + mainId, onClick: () => {
          if (mainRef.current) mainRef.current.focus();
        } },
        p.skipLabel || strings.skipToMain
      ),
      aside,
      h(
        "div",
        { className: "ga-shell__body" },
        p.header != null ? h("header", { className: "ga-shell__header" }, p.header) : null,
        h("main", { ref: mainRef, id: mainId, tabIndex: -1, className: "ga-shell__main" }, p.children)
      ),
      hasMobile ? h("div", { className: "ga-shell__mobile-nav" }, p.mobileNav) : null
    );
  });

  // src/components/Stat.ts
  var React47 = __toESM(require_react(), 1);
  var R46 = React47;
  var ARROWS = {
    up: "M3.5 9.5 8 5l4.5 4.5",
    down: "M3.5 6.5 8 11l4.5-4.5",
    flat: "M3.5 8h9"
  };
  var Stat = R46.forwardRef(function Stat2(p, ref) {
    const size3 = p.size || "md", tone3 = p.deltaTone || "neutral", loading = !!p.loading;
    const labelId = R46.useId() + "label";
    const hasDelta = p.delta != null && p.delta !== false;
    const hasHint = p.hint != null && p.hint !== false;
    const rest = omit(p, ["label", "value", "delta", "deltaTone", "deltaDirection", "hint", "icon", "chart", "loading", "size", "className"]);
    const arrow3 = p.deltaDirection ? h("svg", {
      className: "ga-stat__arrow",
      width: 14,
      height: 14,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": true,
      focusable: "false"
    }, h("path", { d: ARROWS[p.deltaDirection], stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" })) : null;
    const foot = loading ? hasDelta || hasHint ? h("div", { className: "ga-stat__foot" }, h(Skeleton, { width: "60%" })) : null : hasDelta || hasHint ? h(
      "div",
      { className: "ga-stat__foot" },
      hasDelta ? h("span", { className: "ga-stat__delta", "data-tone": tone3, "data-direction": p.deltaDirection }, arrow3, h("span", null, p.delta)) : null,
      hasDelta && hasHint ? " " : null,
      hasHint ? h("span", { className: "ga-stat__hint" }, p.hint) : null
    ) : null;
    return h(
      "div",
      Object.assign({ role: "group", "aria-labelledby": labelId }, rest, {
        ref,
        className: cx("ga-stat", "ga-stat--" + size3, p.className),
        "data-size": size3,
        "aria-busy": loading ? true : rest["aria-busy"]
      }),
      h(
        "div",
        { className: "ga-stat__head" },
        h("span", { id: labelId, className: "ga-stat__label" }, p.label),
        p.icon != null ? h("span", { className: "ga-stat__icon", "aria-hidden": true }, p.icon) : null
      ),
      loading ? h("div", { className: "ga-stat__value" }, h(Skeleton, { variant: "rect", className: "ga-stat__skeleton", width: "50%" })) : h("div", { className: "ga-stat__value" }, p.value),
      foot,
      p.chart != null && p.chart !== false ? h("div", { className: "ga-stat__chart" }, p.chart) : null
    );
  });

  // src/components/EmptyState.ts
  var React48 = __toESM(require_react(), 1);
  var R47 = React48;
  var EmptyState = R47.forwardRef(function EmptyState2(p, ref) {
    const tone3 = p.tone || "neutral", level = p.headingLevel || 3;
    const hasAction = p.action != null && p.action !== false, hasSecondary = p.secondaryAction != null && p.secondaryAction !== false;
    const rest = omit(p, ["title", "description", "icon", "action", "secondaryAction", "tone", "compact", "headingLevel", "className"]);
    return h(
      "div",
      Object.assign({ role: tone3 === "rust" ? "alert" : void 0 }, rest, {
        ref,
        className: cx("ga-empty", p.compact && "ga-empty--compact", p.className),
        "data-tone": tone3
      }),
      p.icon != null ? h("div", { className: "ga-empty__icon", "aria-hidden": true }, p.icon) : null,
      h("h" + level, { className: "ga-empty__title" }, p.title),
      p.description != null && p.description !== false ? h("div", { className: "ga-empty__desc" }, p.description) : null,
      hasAction || hasSecondary ? h(
        "div",
        { className: "ga-empty__actions" },
        hasAction ? p.action : null,
        hasSecondary ? p.secondaryAction : null
      ) : null
    );
  });
  return __toCommonJS(src_exports);
})();
