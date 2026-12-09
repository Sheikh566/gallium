"use client";
import {
  useSurfaceAlloy
} from "./chunk-R5ZV37IA.mjs";
import {
  RM,
  metalCanvas,
  useMetal,
  useModel
} from "./chunk-YDQZWHW4.mjs";
import {
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  cx,
  h,
  nextSeed,
  omit,
  useForkRef
} from "./chunk-L5JDR3PL.mjs";

// src/components/Spinner.ts
import * as React from "react";
var R = React;
var Spinner = R.forwardRef(function Spinner2(p, ref) {
  const g = useGallium();
  const size = p.size || 40;
  const host = R.useRef(null), cvs = R.useRef(null);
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
    style: Object.assign({ width: size, height: size }, p.style)
  }), metalCanvas(cvs));
});

export {
  Spinner
};
//# sourceMappingURL=chunk-3KFAV6RI.mjs.map