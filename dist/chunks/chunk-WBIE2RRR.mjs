"use client";
import {
  cx,
  h,
  omit
} from "./chunk-L5JDR3PL.mjs";

// src/components/EmptyState.ts
import * as React from "react";
var R = React;
var EmptyState = R.forwardRef(function EmptyState2(p, ref) {
  const tone = p.tone || "neutral", level = p.headingLevel || 3;
  const hasAction = p.action != null && p.action !== false, hasSecondary = p.secondaryAction != null && p.secondaryAction !== false;
  const rest = omit(p, ["title", "description", "icon", "action", "secondaryAction", "tone", "compact", "headingLevel", "className"]);
  return h(
    "div",
    Object.assign({ role: tone === "rust" ? "alert" : void 0 }, rest, {
      ref,
      className: cx("ga-empty", p.compact && "ga-empty--compact", p.className),
      "data-tone": tone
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

export {
  EmptyState
};
//# sourceMappingURL=chunk-WBIE2RRR.mjs.map