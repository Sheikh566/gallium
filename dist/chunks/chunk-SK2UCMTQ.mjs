"use client";
import {
  usePlacement
} from "./chunk-STONLMTM.mjs";
import {
  useSurfaceAlloy
} from "./chunk-R5ZV37IA.mjs";
import {
  Spring,
  animating,
  metalCanvas,
  useMetal,
  useModel
} from "./chunk-JRF33ZPT.mjs";
import {
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  chain,
  cx,
  getElementRef,
  h,
  nextSeed,
  omit,
  useForkRef,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Popover.ts
import * as React from "react";
var R = React;
var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
var Popover = R.forwardRef(function Popover2(p, ref) {
  const g = useGallium();
  const st = R.useState(!!p.defaultOpen);
  const open = p.open !== void 0 ? !!p.open : st[0];
  const [shown, setShown] = R.useState(open);
  const vis = open || shown;
  const pr = useLatest(p), openRef = useLatest(open);
  const baseId = R.useId(), panelId = p.id || baseId + "-panel", titleId = baseId + "-title";
  const trig = R.useRef(null), host = R.useRef(null), cvs = R.useRef(null);
  const arrowEl = R.useRef(null), wasOpen = R.useRef(open);
  const child = p.trigger;
  const trigFork = useForkRef(trig, getElementRef(child));
  const fork = useForkRef(host, ref);
  const placed = usePlacement(vis, trig, host, { side: p.side || "bottom", align: p.align || "center", gap: p.gap == null ? 16 : p.gap, arrow: arrowEl });
  const M = useModel(() => {
    const M2 = {
      bleed: 30,
      seed: nextSeed() * 4.7 % 53,
      side: "bottom",
      arrow: null,
      closing: false,
      grow: new Spring(0, 260, 0.42),
      floorEl: () => host.current,
      pending: () => M2.closing,
      step: (dt) => {
        const a = M2.grow.step(dt);
        if (M2.closing && !a && M2.grow.x <= 1e-3) {
          M2.closing = false;
          setTimeout(() => {
            if (!openRef.current) setShown(false);
          }, 0);
        }
        return a;
      },
      scene: (w, hh, B) => {
        const gr = Math.max(0, M2.grow.x), g1 = Math.min(gr, 1);
        if (gr < 0.02) return { prims: [] };
        const s = M2.side, along2 = s === "top" || s === "bottom", len = along2 ? w : hh;
        const lo = Math.min(len / 2, 26), a = M2.arrow == null ? len / 2 : Math.max(lo, Math.min(len - lo, M2.arrow));
        const nx = s === "left" ? 1 : s === "right" ? -1 : 0, ny = s === "top" ? 1 : s === "bottom" ? -1 : 0;
        const ex = B + (along2 ? a : s === "left" ? w : 0), ey = B + (along2 ? s === "top" ? hh : 0 : a);
        const run = 5 + 4 * g1, thick = 0.6 + 2.4 * g1;
        const lens = [0, ex, ey, along2 ? run : thick, along2 ? thick : run, thick, 0.6, thick, 0, 0, 0, 0];
        const out = 2.5 + 6.5 * gr, r = 5 * Math.min(1, gr * 1.3), bx = ex + nx * out, by = ey + ny * out;
        return {
          prims: [lens, [1, bx, by, bx, by, r, 1, r, 0, 0, 0, 0]],
          k: 6,
          seed: M2.seed,
          center: [bx, by],
          shadow: 0.6,
          small: true,
          tint: 0.35
        };
      }
    };
    return M2;
  });
  const alloy = useSurfaceAlloy(p.alloy, M);
  const live = useMetal(host, cvs, M, [alloy]);
  function request(v) {
    if (v === openRef.current) return;
    if (pr.current.open === void 0) {
      st[1](v);
      openRef.current = v;
    }
    pr.current.onOpenChange && pr.current.onOpenChange(v);
  }
  useIsoLayoutEffect(() => {
    const el = host.current;
    if (open) {
      M.closing = false;
      if (!shown) setShown(true);
      if (el) el.removeAttribute("inert");
      M.grow.t = 1;
      M.wake && M.wake();
    } else if (shown) {
      if (el && trig.current && el.contains(document.activeElement)) trig.current.focus({ preventScroll: true });
      if (el) el.setAttribute("inert", "");
      M.closing = true;
      M.grow.t = 0;
      M.wake && M.wake();
    }
  }, [open]);
  R.useEffect(() => {
    if (!open && shown && !animating(live)) {
      M.closing = false;
      M.grow.snap(0);
      setShown(false);
    }
  }, [open, shown, live]);
  useIsoLayoutEffect(() => {
    M.side = placed.side;
    M.arrow = placed.arrow == null ? null : placed.arrow;
    M.wake && M.wake();
  }, [placed.side, placed.arrow]);
  R.useEffect(() => {
    const was = wasOpen.current;
    wasOpen.current = open;
    const el = host.current;
    if (!open || was || !el) return;
    const cands = Array.prototype.slice.call(el.querySelectorAll(FOCUSABLE));
    for (const c of cands) {
      if (c.disabled) continue;
      c.focus({ preventScroll: true });
      if (document.activeElement === c) return;
    }
    el.focus({ preventScroll: true });
  }, [open]);
  R.useEffect(() => {
    if (!open) return;
    function onDown(e) {
      const t = e.target;
      if (host.current && host.current.contains(t) || trig.current && trig.current.contains(t)) return;
      request(false);
    }
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);
  function onKey(e) {
    if (e.key === "Escape" && openRef.current) {
      e.preventDefault();
      e.stopPropagation();
      request(false);
    }
  }
  function onBlur(e) {
    const to = e.relatedTarget;
    if (!to || host.current && host.current.contains(to) || trig.current && trig.current.contains(to)) return;
    request(false);
  }
  const tp = child && child.props || {};
  const state = open ? "open" : "closed";
  const trigger = R.cloneElement(child, {
    ref: trigFork,
    "aria-haspopup": "dialog",
    "aria-expanded": open,
    "aria-controls": panelId,
    "data-state": state,
    onClick: chain(() => {
      request(!openRef.current);
    }, tp.onClick),
    onKeyDown: chain(onKey, tp.onKeyDown),
    onBlur: chain(onBlur, tp.onBlur)
  });
  const along = placed.side === "top" || placed.side === "bottom";
  const arrowStyle = placed.arrow == null ? void 0 : along ? { left: placed.arrow } : { top: placed.arrow };
  const rest = omit(p, [
    "trigger",
    "children",
    "title",
    "open",
    "defaultOpen",
    "onOpenChange",
    "side",
    "align",
    "gap",
    "showClose",
    "alloy",
    "className",
    "id",
    "onKeyDown",
    "onBlur"
  ]);
  return h(
    R.Fragment,
    null,
    trigger,
    h(
      "div",
      Object.assign(rest, {
        ref: fork,
        id: panelId,
        role: "dialog",
        tabIndex: -1,
        hidden: !vis,
        "aria-labelledby": p.title ? titleId : p["aria-labelledby"],
        "aria-label": p.title ? void 0 : p["aria-label"],
        "data-state": state,
        "data-side": placed.side,
        "data-align": placed.align,
        className: cx("ga-popover", !live && "ga-flat", p.className),
        onKeyDown: chain(onKey, p.onKeyDown),
        onBlur: chain(onBlur, p.onBlur)
      }),
      metalCanvas(cvs),
      h("span", { ref: arrowEl, className: "ga-popover__arrow", "aria-hidden": true, style: arrowStyle }),
      h(
        "div",
        { className: cx("ga-popover__surface", p.showClose && "has-close") },
        p.title ? h("h2", { id: titleId, className: "ga-popover__title" }, p.title) : null,
        h("div", { className: "ga-popover__content" }, p.children),
        p.showClose ? h(
          "button",
          { type: "button", className: "ga-popover__close", "aria-label": g.strings.close, onClick: () => {
            request(false);
          } },
          h(
            "svg",
            { viewBox: "0 0 16 16", width: 16, height: 16, "aria-hidden": true },
            h("path", { d: "M4 4l8 8M12 4l-8 8", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", fill: "none" })
          )
        ) : null
      )
    )
  );
});

export {
  Popover
};
//# sourceMappingURL=chunk-SK2UCMTQ.mjs.map