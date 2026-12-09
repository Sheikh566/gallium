"use client";
import {
  Spring,
  addRipple,
  metalCanvas,
  ripplesAlive,
  useMetal,
  useModel
} from "./chunk-FXQP2AB4.mjs";
import {
  useGallium
} from "./chunk-I4LJLY42.mjs";
import {
  chain,
  cx,
  h,
  hoverPointer,
  localPoint,
  nextSeed,
  omit,
  useForkRef,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Glyph.ts
import * as React from "react";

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
function star(points, outer, inner, join, turn = 0) {
  const step = Math.PI / points;
  let d = "M" + at(outer, turn);
  for (let i = 0; i < points; i++) d += join + at(inner, turn + (2 * i + 1) * step) + (join === "Q" ? " " : "L") + at(outer, turn + (2 * i + 2) * step);
  return d + "Z";
}
function ellipse(cx2, cy, rx, ry, a) {
  const ux = Math.cos(a) * rx, uy = Math.sin(a) * rx, deg = n2(a * 180 / Math.PI), arc = "A" + n2(rx) + " " + n2(ry) + " " + deg + " 1 0 ";
  return "M" + n2(cx2 - ux) + " " + n2(cy - uy) + arc + n2(cx2 + ux) + " " + n2(cy + uy) + arc + n2(cx2 - ux) + " " + n2(cy - uy) + "Z";
}
function capsule(x0, y0, x1, y1, half) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / len * half, ny = (x1 - x0) / len * half;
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
var R = React;
var Glyph = R.forwardRef(function Glyph2(p, ref) {
  const gal = useGallium();
  const host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
  const size = p.size || 64;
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
        return { prims, k: g.k, ripples: M2.rip, wobble: 0, seed: q.seed != null ? q.seed : M2.seed, center: [B + w / 2, B + hh / 2], alloy: q.alloy || M2.alloy, shadow: 0.8, ceiling: [1.1, 3.4], studio: true };
      }
    };
    return M2;
  });
  M.alloy = gal.alloy;
  const live = useMetal(host, cvs, M, [p.shape, p.points, p.rotate, p.alloy || gal.alloy, p.seed]);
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
    style: Object.assign({ width: size, height: size }, p.style),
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

export {
  Glyph
};
//# sourceMappingURL=chunk-ZRH45HNA.mjs.map