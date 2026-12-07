"use client";
import {
  cx,
  h,
  omit
} from "./chunk-L5JDR3PL.mjs";

// src/components/Skeleton.ts
import * as React from "react";
var R = React;
function len(v) {
  return v == null ? void 0 : typeof v === "number" ? v + "px" : v;
}
var Skeleton = R.forwardRef(function Skeleton2(p, ref) {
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

export {
  Skeleton
};
//# sourceMappingURL=chunk-ZCOR22DJ.mjs.map