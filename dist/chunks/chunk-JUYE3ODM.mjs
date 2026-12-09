"use client";
import {
  useSurfaceAlloy
} from "./chunk-R5ZV37IA.mjs";
import {
  Spring,
  addRipple,
  metalCanvas,
  ripplesAlive,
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
  useForkRef,
  useIsoLayoutEffect
} from "./chunk-L5JDR3PL.mjs";

// src/components/Stepper.ts
import * as React from "react";
var R = React;
function offsetIn(el, host) {
  let x = 0, y = 0, n = el;
  while (n && n !== host) {
    x += n.offsetLeft;
    y += n.offsetTop;
    const next = n.offsetParent;
    if (next && next !== host && !host.contains(next)) break;
    n = next;
  }
  return [x, y];
}
var Stepper = R.forwardRef(function Stepper2(p, ref) {
  const g = useGallium();
  const steps = p.steps || [];
  const n = steps.length;
  const current = Math.max(0, Math.min(n, Math.floor(p.current || 0)));
  const vertical = p.orientation === "vertical";
  const done = current >= n;
  const host = R.useRef(null), cvs = R.useRef(null), marks = R.useRef([]);
  const M = useModel(() => {
    const M2 = {
      bleed: 20,
      rip: [],
      seed: nextSeed() * 4.7 % 61,
      cur: -1,
      has: false,
      sx: 0,
      sy: 0,
      r: 16,
      bead: true,
      ex: new Spring(0, 110, 0.78),
      ey: new Spring(0, 110, 0.78),
      grow: new Spring(0, 300, 0.45),
      measure: (snap) => {
        const hs = host.current, a = marks.current[0], idx = Math.min(M2.cur, marks.current.length - 1), b = idx >= 0 ? marks.current[idx] : null;
        if (!hs || !a || !b) {
          M2.has = false;
          M2.wake && M2.wake();
          return;
        }
        const pa = offsetIn(a, hs), pb = offsetIn(b, hs);
        M2.r = b.offsetHeight / 2;
        M2.sx = pa[0] + a.offsetWidth / 2;
        M2.sy = pa[1] + a.offsetHeight / 2;
        const tx = pb[0] + b.offsetWidth / 2, ty = pb[1] + b.offsetHeight / 2;
        if (snap || !M2.has) {
          M2.ex.snap(tx);
          M2.ey.snap(ty);
        } else {
          M2.ex.t = tx;
          M2.ey.t = ty;
        }
        M2.grow.t = M2.bead ? 1 : 0;
        if (snap || !M2.has) M2.grow.snap(M2.grow.t);
        M2.has = true;
        M2.wake && M2.wake();
      },
      onResize: () => {
        M2.measure(true);
      },
      step: (dt, now) => {
        const a = M2.ex.step(dt), b = M2.ey.step(dt), c = M2.grow.step(dt), d = ripplesAlive(M2.rip, now);
        return a || b || c || d;
      },
      scene: (w, hh, B) => {
        if (!M2.has || !M2.r) return { prims: [] };
        const ex = B + M2.ex.x, ey = B + M2.ey.x, sx = B + M2.sx, sy = B + M2.sy, tr = Math.max(2.5, M2.r * 0.2);
        const prims = [[1, sx, sy, ex, ey, tr, 0.8, tr, 0, 0, 0, 0]];
        const gr = Math.max(0, M2.grow.x);
        if (gr > 0.02) {
          const r = M2.r * Math.min(1.08, gr);
          prims.push([1, ex, ey, ex, ey, r, 0.95, Math.min(10, r * 0.42), 0, 0.15, 0, 0]);
        }
        return {
          prims,
          k: 7,
          ripples: M2.rip,
          wobble: 0.4,
          seed: M2.seed,
          center: [ex, ey],
          shadow: 0.75,
          indicator: true,
          alpha: 1
        };
      }
    };
    return M2;
  });
  const alloy = useSurfaceAlloy(p.alloy, M);
  useIsoLayoutEffect(() => {
    const first = M.cur < 0;
    const target = done ? n - 1 : current, bead = !done;
    const moved = M.cur !== target || M.bead !== bead;
    if (moved || first) {
      M.cur = target;
      M.bead = bead;
      M.measure(first);
      if (!first && M.has && bead) addRipple(M.rip, M.bleed + M.ex.t, M.bleed + M.ey.t, 1.1);
    }
  });
  useIsoLayoutEffect(() => {
    if (M.cur >= 0) M.measure(true);
  }, [vertical, n]);
  const live = useMetal(host, cvs, M, [alloy]);
  const completedLabel = p.completedLabel || g.strings.completed;
  const check = h(
    "svg",
    { className: "ga-stepper__check", width: 16, height: 16, viewBox: "0 0 16 16", "aria-hidden": true, focusable: "false" },
    h("path", { d: "M3.5 8.5 6.5 11.5 12.5 4.5", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" })
  );
  const fork = useForkRef(host, ref);
  marks.current.length = n;
  const rest = omit(p, ["steps", "current", "orientation", "onStepClick", "alloy", "completedLabel", "className", "aria-label", "aria-labelledby"]);
  return h(
    "div",
    Object.assign(rest, {
      ref: fork,
      "data-orientation": vertical ? "vertical" : "horizontal",
      className: cx("ga-stepper", vertical ? "ga-stepper--vertical" : "ga-stepper--horizontal", !live && "ga-flat", p.className)
    }),
    metalCanvas(cvs),
    h("ol", { className: "ga-stepper__list", "aria-label": p["aria-label"], "aria-labelledby": p["aria-labelledby"] }, steps.map((s, i) => {
      const state = i < current ? "complete" : i === current ? "current" : "upcoming";
      const marker = h("span", {
        ref: (el) => {
          marks.current[i] = el;
        },
        className: "ga-stepper__marker",
        "aria-hidden": true
      }, state === "complete" ? check : String(i + 1));
      const text = h(
        "span",
        { className: "ga-stepper__text" },
        h("span", { className: "ga-stepper__label" }, s.label),
        state === "complete" ? h("span", { className: "ga-stepper__sr" }, ", " + completedLabel) : null,
        s.description ? h("span", { className: "ga-stepper__desc" }, s.description) : null
      );
      const body = state === "complete" && p.onStepClick ? h("button", { type: "button", className: "ga-stepper__hit", onClick: () => {
        p.onStepClick(i);
      } }, marker, text) : h("span", { className: "ga-stepper__hit" }, marker, text);
      return h("li", {
        key: i,
        className: cx("ga-stepper__step", "is-" + state),
        "data-state": state,
        "aria-current": state === "current" ? "step" : void 0
      }, body);
    }))
  );
});

export {
  Stepper
};
//# sourceMappingURL=chunk-JUYE3ODM.mjs.map