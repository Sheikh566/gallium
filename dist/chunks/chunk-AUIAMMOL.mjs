"use client";
import {
  metalCanvas,
  useMetal,
  useModel
} from "./chunk-LVU572H3.mjs";
import {
  cx,
  h,
  nextSeed,
  omit
} from "./chunk-L5JDR3PL.mjs";

// src/components/Badge.ts
import * as React from "react";
var R = React;
var Badge = R.forwardRef(function Badge2(p, ref) {
  const host = R.useRef(null), cvs = R.useRef(null);
  const M = useModel(() => ({
    bleed: 8,
    seed: nextSeed() * 2.7 % 71,
    floorEl: () => host.current && host.current.parentElement,
    scene: (w, hh, B) => {
      const x = B + w / 2, y = B + hh / 2;
      return { prims: [[1, x, y, x, y, w / 2, 1, w / 2, 0, 0, 0, 0]], k: 1, center: [x, y], shadow: 0.7, small: true, tint: 0.6 };
    }
  }));
  const tone = p.tone || "neutral";
  const live = useMetal(host, cvs, M, [tone], true);
  return h(
    "span",
    Object.assign(omit(p, ["tone", "children", "className"]), { ref, className: cx("ga-badge", "ga-badge--" + tone, p.className), "data-tone": tone }),
    h("span", { ref: host, className: cx("ga-badge__bead", !live && "ga-flat"), "aria-hidden": true }, metalCanvas(cvs)),
    p.children
  );
});

export {
  Badge
};
//# sourceMappingURL=chunk-AUIAMMOL.mjs.map