"use client";
import {
  Spinner
} from "./chunk-4KJ3XK7N.mjs";
import {
  PRESS,
  RM,
  Spring,
  addRipple,
  metalCanvas,
  ripplesAlive,
  useMetal,
  useModel,
  useReducedMotion
} from "./chunk-FXQP2AB4.mjs";
import {
  useGallium
} from "./chunk-I4LJLY42.mjs";
import {
  chain,
  cx,
  h,
  hoverPointer,
  localPoint,
  nextSeed,
  omit,
  useForkRef,
  useInheritedDisabled,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Button.ts
import * as React from "react";
var R = React;
var OWN = ["variant", "size", "alloy", "shape", "className", "children", "loading", "loadingText", "iconStart", "iconEnd", "disabled", "type", "href", "onClick"];
var HANDLED = ["onPointerDown", "onPointerUp", "onPointerLeave", "onPointerEnter", "onPointerCancel", "onKeyDown", "onKeyUp", "onBlur"];
function useShell(p, liquidPulse, inherited) {
  const g = useGallium();
  const link = p.href != null;
  const busy = !!p.loading;
  const off = !!p.disabled;
  const dim = off || inherited && !link;
  const inert = dim || busy;
  function onClick(e) {
    if (inert) {
      e.preventDefault();
      return;
    }
    p.onClick && p.onClick(e);
  }
  const attrs = {
    "aria-busy": busy || void 0,
    "data-loading": busy ? "" : void 0,
    "data-disabled": dim ? "" : void 0,
    onClick
  };
  if (link) {
    attrs.href = off ? void 0 : p.href;
    attrs.role = off ? "link" : void 0;
    attrs["aria-disabled"] = inert || void 0;
  } else {
    attrs.type = p.type || "button";
    attrs.disabled = off;
    attrs["aria-disabled"] = busy && !off ? true : void 0;
  }
  const spin = busy && !liquidPulse ? h("span", { className: "ga-btn__icon ga-btn__spinner", "aria-hidden": true }, h(Spinner, { size: 18, alloy: p.alloy })) : null;
  const icon = (n, end) => n == null || n === false ? null : h("span", { className: cx("ga-btn__icon", end && "ga-btn__icon--end"), "aria-hidden": true }, n);
  const label = h(
    "span",
    { className: "ga-btn__label" },
    spin || icon(p.iconStart),
    p.children,
    icon(p.iconEnd, true),
    busy ? h("span", { className: "ga-vh" }, ", " + (p.loadingText || g.strings.loading)) : null
  );
  const tag = link ? "a" : "button";
  const size = p.size || g.size || "md";
  return { g, link, busy, off, dim, inert, attrs, label, tag, size, alloy: p.alloy || g.alloy };
}
function QuietButton({ p, fref }) {
  const host = R.useRef(null), fork = useForkRef(host, fref);
  const s = useShell(p, false, useInheritedDisabled(host));
  return h(s.tag, Object.assign(omit(p, OWN), s.attrs, {
    ref: fork,
    className: cx("ga-btn", "ga-btn--quiet", "ga-btn--" + s.size, p.shape === "circle" && "ga-btn--circle", p.className)
  }), s.label);
}
function MetalButton({ p, fref }) {
  const host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
  const g = useGallium();
  const M = useModel(() => {
    const M2 = {
      bleed: 22,
      spread: new Spring(0, PRESS[0], PRESS[1]),
      swell: new Spring(1, 220, 0.5),
      rip: [],
      seed: nextSeed() * 13.7 % 97,
      busy: false,
      nextPulse: 0,
      alloy: void 0,
      step: (dt, now) => {
        const a = M2.spread.step(dt), b = M2.swell.step(dt);
        let d = false;
        if (M2.busy && !RM) {
          d = true;
          if (now >= M2.nextPulse) {
            const el = host.current;
            if (el) addRipple(M2.rip, M2.bleed + el.offsetWidth / 2, M2.bleed + el.offsetHeight / 2, 1.4);
            M2.nextPulse = now + 900;
          }
        }
        const c = ripplesAlive(M2.rip, now);
        return a || b || c || d;
      },
      scene: (w, hh, B, now) => {
        const q = pr.current, s2 = M2.spread.x, x = B + w / 2, y = B + hh / 2, r = q.shape === "rect" ? 14 : hh / 2;
        const breathe = M2.busy && !RM ? 1 + 0.07 * Math.sin(now / 1e3 * 5.2) : 1;
        const dim = q.disabled || M2.off ? 0.45 : M2.busy ? 0.8 : 1;
        return {
          prims: [[0, x, y, w / 2 + s2, hh / 2 + s2 * 0.5, r + s2 * 0.5, 0.95 * M2.swell.x * breathe, 12, 0, 0.18, 0, 0]],
          k: 8,
          ripples: M2.rip,
          wobble: 0.9,
          seed: M2.seed,
          sag: 22e-5,
          center: [x, y],
          alpha: dim,
          alloy: q.alloy || M2.alloy
        };
      }
    };
    return M2;
  });
  M.alloy = g.alloy;
  const busy = !!p.loading;
  if (M.busy !== busy) {
    M.busy = busy;
    M.nextPulse = 0;
    if (busy) {
      M.spread.t = 0;
      M.swell.t = 1;
    }
    M.wake && M.wake();
  }
  const inherited = useInheritedDisabled(host);
  M.off = inherited && p.href == null;
  const live = useMetal(host, cvs, M, [p.disabled, M.off, p.alloy || g.alloy, p.shape, busy]);
  const rm = useReducedMotion();
  const s = useShell(p, live && !rm, inherited);
  const fork = useForkRef(host, fref);
  const quietPress = s.inert;
  function local(e) {
    const l = localPoint(host.current, e);
    return [l[0] + M.bleed, l[1] + M.bleed];
  }
  function press(x, y) {
    addRipple(M.rip, x, y, 2.4);
    M.spread.t = 2.6;
    M.wake && M.wake();
  }
  function release() {
    M.spread.t = 0;
    M.wake && M.wake();
  }
  const activates = (k) => k === "Enter" || !s.link && k === " ";
  return h(s.tag, Object.assign(omit(p, OWN.concat(HANDLED)), s.attrs, {
    ref: fork,
    className: cx("ga-btn", "ga-btn--liquid", "ga-btn--" + s.size, p.shape === "rect" && "ga-btn--rect", p.shape === "circle" && "ga-btn--circle", !live && "ga-flat", p.className),
    onPointerDown: chain((e) => {
      if (!quietPress) {
        const l = local(e);
        press(l[0], l[1]);
      }
    }, p.onPointerDown),
    onPointerUp: chain(() => {
      release();
    }, p.onPointerUp),
    onPointerCancel: chain(() => {
      release();
      M.swell.t = 1;
    }, p.onPointerCancel),
    onPointerLeave: chain(() => {
      release();
      M.swell.t = 1;
      M.wake && M.wake();
    }, p.onPointerLeave),
    onBlur: chain(() => {
      release();
    }, p.onBlur),
    onPointerEnter: chain((e) => {
      if (!quietPress && hoverPointer(e)) {
        M.swell.t = 1.14;
        M.wake && M.wake();
      }
    }, p.onPointerEnter),
    onKeyDown: chain((e) => {
      if (!quietPress && !e.repeat && activates(e.key)) {
        const el = host.current;
        press(M.bleed + el.offsetWidth / 2, M.bleed + el.offsetHeight / 2);
      }
    }, p.onKeyDown),
    onKeyUp: chain(() => {
      release();
    }, p.onKeyUp)
  }), metalCanvas(cvs), s.label);
}
var Button = R.forwardRef(function Button2(p, ref) {
  return p.variant === "quiet" ? h(QuietButton, { p, fref: ref }) : h(MetalButton, { p, fref: ref });
});

export {
  Button
};
//# sourceMappingURL=chunk-FALO2J4T.mjs.map