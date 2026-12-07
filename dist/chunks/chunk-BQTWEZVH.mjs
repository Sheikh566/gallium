"use client";
import {
  Skeleton
} from "./chunk-ZCOR22DJ.mjs";
import {
  cx,
  h,
  omit
} from "./chunk-L5JDR3PL.mjs";

// src/components/Stat.ts
import * as React from "react";
var R = React;
var ARROWS = {
  up: "M3.5 9.5 8 5l4.5 4.5",
  down: "M3.5 6.5 8 11l4.5-4.5",
  flat: "M3.5 8h9"
};
var Stat = R.forwardRef(function Stat2(p, ref) {
  const size = p.size || "md", tone = p.deltaTone || "neutral", loading = !!p.loading;
  const labelId = R.useId() + "label";
  const hasDelta = p.delta != null && p.delta !== false;
  const hasHint = p.hint != null && p.hint !== false;
  const rest = omit(p, ["label", "value", "delta", "deltaTone", "deltaDirection", "hint", "icon", "chart", "loading", "size", "className"]);
  const arrow = p.deltaDirection ? h("svg", {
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
    hasDelta ? h("span", { className: "ga-stat__delta", "data-tone": tone, "data-direction": p.deltaDirection }, arrow, h("span", null, p.delta)) : null,
    hasDelta && hasHint ? " " : null,
    hasHint ? h("span", { className: "ga-stat__hint" }, p.hint) : null
  ) : null;
  return h(
    "div",
    Object.assign({ role: "group", "aria-labelledby": labelId }, rest, {
      ref,
      className: cx("ga-stat", "ga-stat--" + size, p.className),
      "data-size": size,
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

export {
  Stat
};
//# sourceMappingURL=chunk-BQTWEZVH.mjs.map