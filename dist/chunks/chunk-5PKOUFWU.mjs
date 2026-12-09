"use client";
import {
  LEAD,
  Spring,
  TRAIL,
  addRipple,
  metalCanvas,
  ripplesAlive,
  useMetal,
  useModel
} from "./chunk-FXQP2AB4.mjs";
import {
  useGallium
} from "./chunk-I4LJLY42.mjs";
import {
  cx,
  h,
  hoverPointer,
  localPoint,
  nextSeed,
  omit,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Tabs.ts
import * as React from "react";
var R = React;
var PAD = 14;
var TH = 2.6;
var LEAN = 14;
var Tabs = R.forwardRef(function Tabs2(p, ref) {
  const g = useGallium();
  const tabs = p.tabs || [];
  const manual = p.activation === "manual";
  const firstOn = tabs.findIndex((t) => !t.disabled);
  const ctrl = p.value !== void 0;
  const st = R.useState(p.defaultValue !== void 0 ? p.defaultValue : firstOn >= 0 ? tabs[firstOn].value : void 0);
  const val = ctrl ? p.value : st[0];
  const sel = tabs.findIndex((t) => t.value === val);
  const stop = sel >= 0 && !tabs[sel].disabled ? sel : firstOn;
  const alloy = p.alloy || g.alloy;
  const base = R.useId();
  const host = R.useRef(null), cvs = R.useRef(null), btns = R.useRef([]);
  const pr = useLatest({ alloy });
  const M = useModel(() => {
    const M2 = {
      bleed: 16,
      rip: [],
      seed: nextSeed() * 3.7 % 53,
      idx: -2,
      lean: -1,
      cy: 40,
      rest: 1,
      on: false,
      L: new Spring(0, LEAD[0], LEAD[1]),
      Rr: new Spring(0, TRAIL[0], TRAIL[1]),
      span: (i) => {
        const b = btns.current[i];
        if (!b) return null;
        const l = b.offsetLeft + PAD + TH;
        return [l, Math.max(l, b.offsetLeft + b.offsetWidth - PAD - TH)];
      },
      measure: (snap) => {
        const el = host.current, s = M2.idx >= 0 ? M2.span(M2.idx) : null;
        M2.on = !!(s && el);
        if (!s || !el) {
          M2.wake && M2.wake();
          return;
        }
        const b = btns.current[M2.idx];
        M2.cy = b.offsetTop + b.offsetHeight + 5;
        let l = s[0], r = s[1];
        M2.rest = r - l;
        const t = M2.lean >= 0 && M2.lean !== M2.idx ? M2.span(M2.lean) : null;
        if (t) {
          if (t[0] > r) r += Math.min(LEAN, t[0] - r);
          else if (t[1] < l) l -= Math.min(LEAN, l - t[1]);
        }
        if (snap) {
          M2.L.snap(l);
          M2.Rr.snap(r);
        } else {
          if (l + r > M2.L.t + M2.Rr.t) {
            M2.Rr.set(LEAD[0], LEAD[1]);
            M2.L.set(TRAIL[0], TRAIL[1]);
          } else {
            M2.L.set(LEAD[0], LEAD[1]);
            M2.Rr.set(TRAIL[0], TRAIL[1]);
          }
          M2.L.t = l;
          M2.Rr.t = r;
        }
        M2.wake && M2.wake();
      },
      setLean: (i) => {
        if (M2.lean !== i) {
          M2.lean = i;
          M2.measure(false);
        }
      },
      onResize: () => {
        M2.measure(true);
      },
      step: (dt, now) => {
        const a = M2.L.step(dt), b = M2.Rr.step(dt), c = ripplesAlive(M2.rip, now);
        return a || b || c;
      },
      scene: (w, hh, B) => {
        if (!M2.on) return { prims: [] };
        const l = Math.min(M2.L.x, M2.Rr.x), r = Math.max(M2.L.x, M2.Rr.x), y = B + M2.cy;
        const thin = Math.sqrt(Math.min(1, (M2.rest + 2 * TH) / Math.max(r - l + 2 * TH, 1))), rad = TH * Math.max(0.55, thin);
        return {
          prims: [[1, B + l, y, B + r, y, rad, 0.9, rad, 0, 0, 0, 0]],
          k: 4,
          ripples: M2.rip,
          wobble: 0.3,
          seed: M2.seed,
          shadow: 0.5,
          small: true,
          tint: 0.4,
          center: [B + (l + r) / 2, y],
          alloy: pr.current.alloy
        };
      }
    };
    return M2;
  });
  useIsoLayoutEffect(() => {
    if (M.idx !== sel || M.idx === -2) {
      const first = M.idx === -2 || !M.on;
      M.idx = sel;
      M.measure(first);
      M.rk = "";
    }
    const b = M.idx >= 0 ? btns.current[M.idx] : null, rk = b ? b.offsetLeft + "," + b.offsetTop + "," + b.offsetWidth : "";
    if (M.rk && rk !== M.rk) M.measure(false);
    M.rk = rk;
  });
  const live = useMetal(host, cvs, M, [alloy]);
  function choose(i) {
    const t = tabs[i];
    if (!t || t.disabled || i === sel) return;
    if (!ctrl) st[1](t.value);
    p.onChange && p.onChange(t.value);
  }
  function next(from, d) {
    const n = tabs.length;
    for (let k = 1; k <= n; k++) {
      const i = ((from + d * k) % n + n) % n;
      if (!tabs[i].disabled) return i;
    }
    return -1;
  }
  function onKey(e) {
    const i = btns.current.indexOf(e.target);
    if (i < 0) return;
    const rtl = !!host.current && getComputedStyle(host.current).direction === "rtl";
    const fwd = rtl ? "ArrowLeft" : "ArrowRight", back = rtl ? "ArrowRight" : "ArrowLeft";
    let to;
    if (e.key === fwd) to = next(i, 1);
    else if (e.key === back) to = next(i, -1);
    else if (e.key === "Home") to = next(-1, 1);
    else if (e.key === "End") to = next(tabs.length, -1);
    else return;
    e.preventDefault();
    if (to < 0) return;
    btns.current[to] && btns.current[to].focus();
    if (!manual) choose(to);
  }
  const size = (p.size || g.size) === "sm" ? "sm" : "md";
  const tabId = (i) => base + "-tab-" + i, panelId = (i) => base + "-panel-" + i;
  const rest = omit(p, ["tabs", "value", "defaultValue", "onChange", "activation", "aria-label", "aria-labelledby", "size", "keepMounted", "alloy", "className"]);
  return h(
    "div",
    Object.assign(rest, { ref, className: cx("ga-tabs", size === "sm" && "ga-tabs--sm", p.className) }),
    h("div", {
      ref: host,
      role: "tablist",
      "aria-label": p["aria-label"],
      "aria-labelledby": p["aria-labelledby"],
      onKeyDown: onKey,
      className: cx("ga-tabs__list", !live && "ga-flat")
    }, metalCanvas(cvs), tabs.map((t, i) => {
      const on = i === sel;
      return h("button", {
        key: t.value,
        id: tabId(i),
        type: "button",
        role: "tab",
        "aria-selected": on,
        "aria-controls": panelId(i),
        tabIndex: i === stop ? 0 : -1,
        disabled: t.disabled,
        "data-state": on ? "active" : "inactive",
        "data-disabled": t.disabled ? "" : void 0,
        ref: (el) => {
          btns.current[i] = el;
        },
        className: cx("ga-tabs__tab", on && "is-selected"),
        onClick: () => {
          choose(i);
        },
        onPointerDown: (e) => {
          if (!host.current) return;
          const l = localPoint(host.current, e);
          addRipple(M.rip, l[0] + M.bleed, M.cy + M.bleed, 0.8);
          M.wake && M.wake();
        },
        onPointerEnter: (e) => {
          if (hoverPointer(e) && !t.disabled) M.setLean(i);
        },
        onPointerLeave: () => {
          M.setLean(-1);
        },
        onFocus: () => {
          if (manual) M.setLean(i);
        },
        onBlur: () => {
          if (manual) M.setLean(-1);
        }
      }, t.label);
    })),
    tabs.map((t, i) => {
      const on = i === sel;
      return h("div", {
        key: t.value,
        id: panelId(i),
        role: "tabpanel",
        "aria-labelledby": tabId(i),
        tabIndex: 0,
        hidden: !on,
        "data-state": on ? "active" : "inactive",
        className: "ga-tabs__panel"
      }, on || p.keepMounted ? t.content : null);
    })
  );
});

export {
  Tabs
};
//# sourceMappingURL=chunk-5PKOUFWU.mjs.map