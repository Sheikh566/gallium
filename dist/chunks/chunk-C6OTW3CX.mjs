"use client";
import {
  usePlacement
} from "./chunk-STONLMTM.mjs";
import {
  Spring,
  metalCanvas,
  useConst,
  useMetal,
  useModel
} from "./chunk-OBRHDKUD.mjs";
import {
  chain,
  cx,
  h,
  hoverPointer,
  nextSeed,
  omit,
  useForkRef,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Tooltip.ts
import * as React from "react";
var R = React;
var WARM_MS = 500;
var warmth = { open: 0, closedAt: -Infinity, current: null };
function warm() {
  return warmth.open > 0 || Date.now() - warmth.closedAt < WARM_MS;
}
var GAP = 14;
var Tooltip = R.forwardRef(function Tooltip2(p, ref) {
  const st = R.useState(false);
  const open = !p.disabled && (p.open != null ? !!p.open : st[0]);
  const pr = useLatest(p), openRef = useLatest(open);
  const id = R.useId() + "-tip";
  const wrap = R.useRef(null), host = R.useRef(null), cvs = R.useRef(null);
  const arrowEl = R.useRef(null), timer = R.useRef(0);
  const byUser = R.useRef(false), counted = R.useRef(false), pressed = R.useRef(false);
  const fork = useForkRef(wrap, ref);
  const placed = usePlacement(open, wrap, host, { side: p.side || "top", align: p.align || "center", gap: GAP, arrow: arrowEl });
  const M = useModel(() => {
    const M2 = {
      bleed: 16,
      seed: nextSeed() * 1.9 % 37,
      spread: new Spring(0, 220, 0.5),
      side: "top",
      arrow: null,
      step: (dt) => M2.spread.step(dt),
      scene: (w, hh, B) => {
        const e = Math.max(0, M2.spread.x), e1 = Math.min(e, 1), r0 = 5 * Math.min(1, e * 6);
        if (r0 < 0.3) return { prims: [] };
        const s = M2.side, along = s === "top" || s === "bottom", len = along ? w : hh;
        const lo = Math.min(len / 2, 16), a = M2.arrow == null ? len / 2 : Math.max(lo, Math.min(len - lo, M2.arrow));
        const sx = along ? a : s === "left" ? w - r0 : r0, sy = along ? s === "top" ? hh - r0 : r0 : a;
        const cx0 = B + sx + (w / 2 - sx) * e1, cy0 = B + sy + (hh / 2 - sy) * e1;
        const hx = r0 + (w / 2 - r0) * e, hy = r0 + (hh / 2 - r0) * Math.min(e, 1.05);
        const prims = [[0, cx0, cy0, hx, hy, hy, 0.9, 8, 0, 0, 0, 0]];
        const tail = 3.4 * e1;
        if (tail > 0.5) {
          const tx = B + (along ? a : s === "left" ? w + 6 : -6), ty = B + (along ? s === "top" ? hh + 6 : -6 : a);
          prims.push([1, tx, ty, tx, ty, tail, 1, tail, 0, 0, 0, 0]);
        }
        return { prims, k: 5, seed: M2.seed, center: [cx0, cy0], shadow: 0.7 };
      }
    };
    return M2;
  });
  const live = useMetal(host, cvs, M);
  const me = useConst(() => ({ close: () => {
  } }));
  function request(v) {
    clearTimeout(timer.current);
    if (v === openRef.current) return;
    if (pr.current.open == null) {
      st[1](v);
      openRef.current = v;
    }
    pr.current.onOpenChange && pr.current.onOpenChange(v);
  }
  me.close = () => {
    request(false);
  };
  function showNow() {
    if (pr.current.disabled) return;
    byUser.current = true;
    request(true);
  }
  function showSoon() {
    if (pr.current.disabled) return;
    clearTimeout(timer.current);
    const d = pr.current.delay == null ? 350 : pr.current.delay;
    if (d <= 0 || warm()) showNow();
    else timer.current = setTimeout(showNow, d);
  }
  function hideSoon() {
    clearTimeout(timer.current);
    const d = pr.current.closeDelay || 0;
    if (d > 0 && openRef.current) timer.current = setTimeout(() => {
      request(false);
    }, d);
    else request(false);
  }
  useIsoLayoutEffect(() => {
    M.spread.t = open ? 1 : 0;
    M.wake && M.wake();
    if (open && byUser.current && !counted.current) {
      counted.current = true;
      warmth.open++;
      if (warmth.current && warmth.current !== me) warmth.current.close();
      warmth.current = me;
    }
    if (!open) {
      byUser.current = false;
      if (counted.current) {
        counted.current = false;
        warmth.open--;
        warmth.closedAt = Date.now();
      }
      if (warmth.current === me) warmth.current = null;
    }
  }, [open]);
  useIsoLayoutEffect(() => {
    M.side = placed.side;
    M.arrow = placed.arrow == null ? null : placed.arrow;
    M.wake && M.wake();
  }, [placed.side, placed.arrow]);
  R.useEffect(() => () => {
    clearTimeout(timer.current);
    if (counted.current) {
      warmth.open--;
      warmth.closedAt = Date.now();
    }
    if (warmth.current === me) warmth.current = null;
  }, []);
  R.useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === "Escape") request(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  R.useEffect(() => {
    if (p.disabled) clearTimeout(timer.current);
  }, [p.disabled]);
  const child = R.Children.only(p.children);
  const own = child.props && child.props["aria-describedby"];
  const anchor = p.disabled ? child : R.cloneElement(child, { "aria-describedby": own ? own + " " + id : id });
  const state = open ? "open" : "closed";
  const rest = omit(p, [
    "content",
    "children",
    "delay",
    "closeDelay",
    "open",
    "onOpenChange",
    "disabled",
    "side",
    "align",
    "className",
    "onPointerEnter",
    "onPointerLeave",
    "onPointerDown",
    "onFocus",
    "onBlur"
  ]);
  return h(
    "span",
    Object.assign(rest, {
      ref: fork,
      className: cx("ga-tipwrap", p.className),
      "data-state": state,
      "data-disabled": p.disabled ? "" : void 0,
      onPointerEnter: chain((e) => {
        if (hoverPointer(e)) showSoon();
      }, p.onPointerEnter),
      onPointerLeave: chain((e) => {
        if (hoverPointer(e)) hideSoon();
      }, p.onPointerLeave),
      onPointerDown: chain((e) => {
        if (host.current && host.current.contains(e.target)) return;
        pressed.current = true;
        request(false);
        const end = () => {
          setTimeout(() => {
            pressed.current = false;
          }, 0);
          document.removeEventListener("pointerup", end, true);
          document.removeEventListener("pointercancel", end, true);
        };
        document.addEventListener("pointerup", end, true);
        document.addEventListener("pointercancel", end, true);
      }, p.onPointerDown),
      onFocus: chain(() => {
        if (!pressed.current) showNow();
      }, p.onFocus),
      onBlur: chain(() => {
        pressed.current = false;
        request(false);
      }, p.onBlur)
    }),
    anchor,
    h(
      "span",
      {
        ref: host,
        id,
        role: "tooltip",
        className: cx("ga-tip", open && "is-open", !live && "ga-flat"),
        "data-state": state,
        "data-side": placed.side,
        "data-align": placed.align
      },
      metalCanvas(cvs),
      h("span", { ref: arrowEl, className: "ga-tip__arrow", "aria-hidden": true }),
      h("span", { className: "ga-tip__text" }, p.content)
    )
  );
});

export {
  Tooltip
};
//# sourceMappingURL=chunk-C6OTW3CX.mjs.map