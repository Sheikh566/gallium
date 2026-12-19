"use client";
import {
  useSurfaceAlloy
} from "./chunk-R5ZV37IA.mjs";
import {
  RM,
  Spring,
  metalCanvas,
  useMetal,
  useModel
} from "./chunk-MJ3QD2AX.mjs";
import {
  cx,
  h,
  nextSeed,
  omit,
  smooth01,
  useIsoLayoutEffect
} from "./chunk-L5JDR3PL.mjs";

// src/components/Progress.ts
import * as React from "react";
var R = React;
var Progress = R.forwardRef(function Progress2(p, ref) {
  const max = p.max == null ? 100 : p.max;
  const indet = p.value == null;
  const frac = indet ? 0 : Math.max(0, Math.min(1, p.value / max));
  const host = R.useRef(null), cvs = R.useRef(null), groove = R.useRef(null);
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
  const labelId = R.useId() + "-l";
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
      "aria-valuemax": indet ? void 0 : max,
      "aria-valuenow": indet ? void 0 : p.value,
      "aria-valuetext": p.format && !indet ? shown : void 0,
      style: { "--ga-p": frac }
    }, h("div", { ref: groove, className: "ga-progress__groove" }), metalCanvas(cvs))
  );
});

export {
  Progress
};
//# sourceMappingURL=chunk-IZKQMHGI.mjs.map