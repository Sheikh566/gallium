"use client";
import {
  Spring,
  addRipple,
  metalCanvas,
  ripplesAlive,
  useMetal,
  useModel
} from "./chunk-B6YBZJ62.mjs";
import {
  useGallium
} from "./chunk-DGWLZX2Y.mjs";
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
  }), metalCanvas(cvs));
});

export {
  Glyph
};
//# sourceMappingURL=chunk-MS2RSTBG.mjs.map