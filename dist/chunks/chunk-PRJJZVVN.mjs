"use client";
import {
  E,
  RM,
  Spring,
  addRipple,
  metalCanvas,
  ripplesAlive,
  useMetal,
  useModel
} from "./chunk-UQTPIMLU.mjs";
import {
  useGallium
} from "./chunk-I4LJLY42.mjs";
import {
  cx,
  h,
  localPoint,
  nextSeed,
  omit,
  rnd,
  useForkRef,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Pool.ts
import * as React from "react";
var R = React;
var PULL = 9;
var Pool = R.forwardRef(function Pool2(p, ref) {
  const g = useGallium();
  const host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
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
        return { prims, k: 10, ripples: M2.rip, wobble: 1.5, seed: M2.seed, sag: 6e-5, center: [B + w / 2, B + hh / 2], alloy: q.alloy || M2.alloy };
      }
    };
    M2.fit();
    return M2;
  });
  R.useEffect(() => {
    M.drops = null;
    M.fit();
  }, [p.seed, p.droplets]);
  M.alloy = g.alloy;
  const live = useMetal(host, cvs, M, [p.alloy || g.alloy, p.seed, p.droplets]);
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

export {
  Pool
};
//# sourceMappingURL=chunk-PRJJZVVN.mjs.map