"use client";
import {
  useModalShell,
  withTrigger
} from "./chunk-XG5T5S6L.mjs";
import {
  useSurfaceAlloy
} from "./chunk-R5ZV37IA.mjs";
import {
  LEAD,
  RM,
  Spring,
  TRAIL,
  addRipple,
  animating,
  init,
  metalCanvas,
  ripplesAlive,
  useMetal,
  useModel
} from "./chunk-JZFT6VS2.mjs";
import {
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  cx,
  h,
  nextSeed,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Drawer.ts
import * as React from "react";
var R = React;
var SLIDE_MS = 260;
var POUR_DELAY_MS = 180;
var Drawer = R.forwardRef(function Drawer2(p, ref) {
  const g = useGallium();
  const side = p.side || "end", across = side === "start" || side === "end";
  const shell = useModalShell(p, ref, true);
  const host = R.useRef(null), cvs = R.useRef(null), panel = R.useRef(null);
  const fin = useLatest(shell.finish), openRef = useLatest(shell.open);
  const [entered, setEntered] = R.useState(false);
  const timers = R.useRef([]);
  function later(fn, ms) {
    timers.current.push(setTimeout(fn, ms));
  }
  function clearTimers() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }
  function slideOut() {
    if (openRef.current) return;
    setEntered(false);
    later(() => {
      fin.current();
    }, RM ? 0 : SLIDE_MS);
  }
  const slideRef = useLatest(slideOut);
  const M = useModel(() => {
    const M2 = {
      bleed: 26,
      rip: [],
      seed: nextSeed() * 6.7 % 53,
      closing: false,
      across,
      a: new Spring(0, LEAD[0], LEAD[1]),
      b: new Spring(0, TRAIL[0], TRAIL[1]),
      floorEl: () => panel.current,
      pending: () => M2.closing,
      step: (dt, now) => {
        const x = M2.a.step(dt), y = M2.b.step(dt), r = ripplesAlive(M2.rip, now);
        if (M2.closing && !x && !y && Math.max(M2.a.x, M2.b.x) <= 1e-3) {
          M2.closing = false;
          later(() => {
            slideRef.current();
          }, 0);
        }
        return x || y || r;
      },
      scene: (w, hh, B) => {
        const e = Math.max(0, M2.a.x, M2.b.x);
        if (e < 0.01) return { prims: [] };
        const len = M2.across ? hh : w, thick = M2.across ? w : hh, r = thick / 2 * Math.min(1, e * 5), half = Math.max(0, len / 2 - thick / 2);
        const c = B + len / 2, o = B + thick / 2, p0 = c - half * Math.max(0, M2.a.x), p1 = c + half * Math.max(0, M2.b.x);
        const prim = M2.across ? [1, o, p0, o, p1, r, 0.95, r, 0, 0.03, 0, 0] : [1, p0, o, p1, o, r, 0.95, r, 0, 0.03, 0, 0];
        return {
          prims: [prim],
          k: 4,
          ripples: M2.rip,
          wobble: 0.25,
          seed: M2.seed,
          center: [B + w / 2, B + hh / 2],
          shadow: 0.7,
          small: true,
          tint: 0.5
        };
      }
    };
    return M2;
  });
  const alloy = useSurfaceAlloy(p.alloy, M);
  M.across = across;
  const live = useMetal(host, cvs, M, [alloy, side, p.size], true);
  const liveRef = useLatest(live);
  function pour() {
    if (!openRef.current) return;
    const el = host.current;
    if (el) addRipple(M.rip, M.bleed + el.offsetWidth / 2, M.bleed + el.offsetHeight / 2, 1.4);
    M.a.t = M.b.t = 1;
    M.wake && M.wake();
  }
  R.useEffect(() => {
    clearTimers();
    if (shell.open) {
      M.closing = false;
      const d = shell.ref.current;
      if (d) void d.offsetWidth;
      setEntered(true);
      const canAnimate = liveRef.current && init();
      if (canAnimate) later(pour, RM ? 0 : POUR_DELAY_MS);
    } else if (shell.mounted) {
      if (liveRef.current && init() && Math.max(M.a.x, M.b.x, M.a.t, M.b.t) > 1e-3) {
        M.closing = true;
        M.a.t = M.b.t = 0;
        M.wake && M.wake();
      } else {
        M.closing = false;
        M.a.snap(0);
        M.b.snap(0);
        M.wake && M.wake();
        slideOut();
      }
    }
  }, [shell.open]);
  R.useEffect(() => {
    if (!shell.open && M.closing && !animating(live)) {
      M.closing = false;
      M.a.snap(0);
      M.b.snap(0);
      slideOut();
    }
  }, [live]);
  R.useEffect(() => () => {
    clearTimers();
  }, []);
  const ids = shell.ids;
  const frameStyle = p.size != null ? across ? { width: p.size } : { height: p.size } : void 0;
  const kids = p.children != null && p.children !== false;
  return withTrigger(shell, h(
    "dialog",
    shell.attrs({
      className: cx("ga-drawer", "ga-drawer--" + side, entered && "is-open", p.className),
      "data-side": side
    }),
    h(
      "div",
      { className: "ga-drawer__frame", style: frameStyle },
      h(
        "div",
        { ref: panel, className: "ga-drawer__panel" },
        h(
          "div",
          { className: "ga-drawer__head" },
          p.title ? h("h2", { id: ids.title, className: "ga-drawer__title" }, p.title) : null,
          h(
            "button",
            { type: "button", className: "ga-drawer__close", "aria-label": g.strings.close, onClick: shell.close },
            h(
              "svg",
              { viewBox: "0 0 16 16", width: 16, height: 16, "aria-hidden": true, focusable: "false" },
              h("path", { d: "M4 4l8 8M12 4l-8 8", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", fill: "none" })
            )
          )
        ),
        p.description ? h("p", { id: ids.desc, className: "ga-drawer__desc" }, p.description) : null,
        kids ? h("div", {
          id: ids.content,
          className: "ga-drawer__content",
          onScroll: (e) => e.currentTarget.toggleAttribute("data-scrolled", e.currentTarget.scrollTop > 0)
        }, shell.slot(p.children)) : null,
        p.actions ? h("div", { className: "ga-drawer__actions" }, shell.slot(p.actions)) : null
      ),
      h("div", { ref: host, className: cx("ga-drawer__edge", !live && "ga-flat"), "aria-hidden": true }, metalCanvas(cvs))
    )
  ));
});

export {
  Drawer
};
//# sourceMappingURL=chunk-ORDXULFZ.mjs.map