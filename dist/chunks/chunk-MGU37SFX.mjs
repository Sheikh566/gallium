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
  omit,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Card.ts
import * as React from "react";
var R = React;
function Accent(p) {
  const host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
  const M = useModel(() => ({
    bleed: 12,
    seed: nextSeed() * 8.3 % 59,
    floorEl: () => host.current && host.current.parentElement,
    scene: (w, hh, B) => {
      const s = Math.min(w, hh), x = B + w / 2, y = B + hh / 2;
      return {
        prims: [[6, x, y + s * 0.08, s * 0.25, s * 0.07, s * 0.46, 0.85, -s * 0.4, 0, 0, 0, 0]],
        k: 2,
        center: [x, y],
        shadow: 0.7,
        small: true,
        tint: 0.5,
        alloy: pr.current.alloy
      };
    }
  }));
  const live = useMetal(host, cvs, M, [p.alloy], true);
  return h("span", { ref: host, className: cx("ga-card__accent", !live && "ga-flat"), "aria-hidden": true }, metalCanvas(cvs));
}
var Card = R.forwardRef(function Card2(p, ref) {
  const g = useGallium();
  const titled = p.title != null && p.title !== false;
  const Root = p.as || (titled ? "section" : "div");
  const level = p.headingLevel || 3;
  const link = !!p.href && titled;
  const interactive = !!(p.interactive || link);
  const rest = omit(p, ["title", "headingLevel", "description", "media", "actions", "children", "as", "href", "interactive", "accent", "alloy", "className"]);
  const title = titled ? h(
    "h" + level,
    { className: "ga-card__title" },
    p.href ? h("a", { href: p.href, className: "ga-card__link" }, p.title) : p.title
  ) : null;
  return h(
    Root,
    Object.assign(rest, {
      ref,
      className: cx("ga-card", interactive && "ga-card--interactive", link && "ga-card--link", p.media && "ga-card--media", p.className)
    }),
    p.accent ? h(Accent, { alloy: p.alloy || g.alloy }) : null,
    p.media ? h("div", { className: "ga-card__media" }, p.media) : null,
    titled || p.description || p.children != null ? h(
      "div",
      { className: "ga-card__body" },
      title,
      p.description ? h("p", { className: "ga-card__desc" }, p.description) : null,
      p.children != null && p.children !== false ? h("div", { className: "ga-card__content" }, p.children) : null
    ) : null,
    p.actions ? h("div", { className: "ga-card__actions" }, p.actions) : null
  );
});

export {
  Card
};
//# sourceMappingURL=chunk-MGU37SFX.mjs.map