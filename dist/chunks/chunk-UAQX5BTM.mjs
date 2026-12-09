"use client";
import {
  metalCanvas,
  useMetal,
  useModel
} from "./chunk-5UEDGJKB.mjs";
import {
  useGallium
} from "./chunk-I4LJLY42.mjs";
import {
  cx,
  h,
  nextSeed,
  omit
} from "./chunk-L5JDR3PL.mjs";

// src/components/Alert.ts
import * as React from "react";
var R = React;
var URGENT = { error: true, warning: true };
var Alert = R.forwardRef(function Alert2(p, ref) {
  const g = useGallium();
  const host = R.useRef(null), cvs = R.useRef(null);
  const M = useModel(() => ({
    bleed: 8,
    seed: nextSeed() * 3.1 % 61,
    floorEl: () => host.current && host.current.parentElement,
    scene: (w, hh, B) => {
      const x = B + w / 2, y = B + hh / 2;
      return { prims: [[1, x, y, x, y, w / 2, 1, w / 2, 0, 0, 0, 0]], k: 1, center: [x, y], shadow: 0.7, small: true, tint: 0.6 };
    }
  }));
  const tone = p.tone || "info";
  const live = useMetal(host, cvs, M, [tone], true);
  const rest = omit(p, ["tone", "title", "children", "action", "onDismiss", "className", "role"]);
  return h(
    "div",
    Object.assign(rest, {
      ref,
      role: p.role || (URGENT[tone] ? "alert" : "status"),
      "data-tone": tone,
      className: cx("ga-alert", "ga-alert--" + tone, p.onDismiss && "ga-alert--dismissible", p.className)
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

export {
  Alert
};
//# sourceMappingURL=chunk-UAQX5BTM.mjs.map