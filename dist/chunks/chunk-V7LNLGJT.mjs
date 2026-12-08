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
} from "./chunk-B6YBZJ62.mjs";
import {
  useGallium
} from "./chunk-DGWLZX2Y.mjs";
import {
  cx,
  h,
  hoverPointer,
  localPoint,
  nextSeed,
  omit,
  useForkRef,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/NavList.ts
import * as React from "react";
var R = React;
var TH = 2.6;
var INSET = 5;
var PAD_COL = 10;
var PAD_ROW = 14;
var LEAN = 10;
var itemKey = (it) => it.value != null ? it.value : it.href;
var NavList = R.forwardRef(function NavList2(p, ref) {
  const g = useGallium();
  const items = p.items || [];
  const sel = p.value == null ? -1 : items.findIndex((it) => itemKey(it) === p.value);
  const alloy = p.alloy || g.alloy;
  const vertical = p.orientation !== "horizontal";
  const stacked = !vertical && p.layout === "stacked";
  const host = R.useRef(null), cvs = R.useRef(null), lis = R.useRef([]);
  const setHost = useForkRef(host, ref);
  const pr = useLatest({ alloy, vertical });
  const M = useModel(() => {
    const M2 = {
      bleed: 16,
      rip: [],
      seed: nextSeed() * 5.3 % 61,
      idx: -2,
      lean: -1,
      on: false,
      row: false,
      rest: 1,
      rk: "",
      ax: new Spring(0, LEAD[0], LEAD[1]),
      ay: new Spring(0, LEAD[0], LEAD[1]),
      bx: new Spring(0, TRAIL[0], TRAIL[1]),
      by: new Spring(0, TRAIL[0], TRAIL[1]),
      box: (i) => {
        const li = lis.current[i];
        if (!li || !li.offsetWidth) return null;
        return [li.offsetLeft, li.offsetTop, li.offsetWidth, li.offsetHeight];
      },
      isRow: () => {
        const a = M2.box(0), b = M2.box(1);
        return a && b ? Math.abs(a[1] - b[1]) < 1 : !pr.current.vertical;
      },
      ends: (i) => {
        const r = M2.box(i);
        if (!r) return null;
        const [x, y, w, hh] = r;
        if (M2.row) {
          const cy = y + hh - INSET, l = x + PAD_ROW + TH;
          return [l, cy, Math.max(l, x + w - PAD_ROW - TH), cy];
        }
        const cx0 = M2.rtl ? x + w - INSET : x + INSET, t = y + PAD_COL + TH;
        return [cx0, t, cx0, Math.max(t, y + hh - PAD_COL - TH)];
      },
      measure: (snap) => {
        const el = host.current;
        if (el) {
          M2.rtl = getComputedStyle(el).direction === "rtl";
          M2.row = M2.isRow();
          el.setAttribute("data-axis", M2.row ? "row" : "column");
        }
        const e = M2.idx >= 0 ? M2.ends(M2.idx) : null;
        M2.on = !!(e && el);
        if (!e) {
          M2.wake && M2.wake();
          return;
        }
        let [ax, ay, bx, by] = e;
        const main = M2.row ? 0 : 1;
        M2.rest = M2.row ? bx - ax : by - ay;
        const t = M2.lean >= 0 && M2.lean !== M2.idx ? M2.ends(M2.lean) : null;
        if (t) {
          const a = main ? ay : ax, b = main ? by : bx, ta = main ? t[1] : t[0], tb = main ? t[3] : t[2];
          if (ta > b) {
            const d = Math.min(LEAN, ta - b);
            if (main) by += d;
            else bx += d;
          } else if (tb < a) {
            const d = Math.min(LEAN, a - tb);
            if (main) ay -= d;
            else ax -= d;
          }
        }
        if (snap) {
          M2.ax.snap(ax);
          M2.ay.snap(ay);
          M2.bx.snap(bx);
          M2.by.snap(by);
        } else {
          const fwd = main ? ay + by > M2.ay.t + M2.by.t : ax + bx > M2.ax.t + M2.bx.t;
          const lead = fwd ? [M2.bx, M2.by] : [M2.ax, M2.ay], trail = fwd ? [M2.ax, M2.ay] : [M2.bx, M2.by];
          for (const s of lead) s.set(LEAD[0], LEAD[1]);
          for (const s of trail) s.set(TRAIL[0], TRAIL[1]);
          if (main) {
            if (M2.ax.t !== ax || M2.bx.t !== bx) {
              M2.ax.snap(ax);
              M2.bx.snap(bx);
            }
          } else if (M2.ay.t !== ay || M2.by.t !== by) {
            M2.ay.snap(ay);
            M2.by.snap(by);
          }
          M2.ax.t = ax;
          M2.ay.t = ay;
          M2.bx.t = bx;
          M2.by.t = by;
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
        let moving = false;
        for (const s of [M2.ax, M2.ay, M2.bx, M2.by]) moving = s.step(dt) || moving;
        return ripplesAlive(M2.rip, now) || moving;
      },
      scene: (w, hh, B) => {
        if (!M2.on) return { prims: [] };
        const ax = M2.ax.x, ay = M2.ay.x, bx = M2.bx.x, by = M2.by.x;
        const len = Math.hypot(bx - ax, by - ay);
        const thin = Math.sqrt(Math.min(1, (M2.rest + 2 * TH) / Math.max(len + 2 * TH, 1))), rad = TH * Math.max(0.55, thin);
        return {
          prims: [[1, B + ax, B + ay, B + bx, B + by, rad, 0.9, rad, 0, 0, 0, 0]],
          k: 4,
          ripples: M2.rip,
          wobble: 0.3,
          seed: M2.seed,
          shadow: 0.5,
          small: true,
          tint: 0.4,
          center: [B + (ax + bx) / 2, B + (ay + by) / 2],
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
    const r = M.idx >= 0 ? M.box(M.idx) : null, rk = r ? r.join(",") : "";
    if (M.rk && rk !== M.rk) M.measure(false);
    M.rk = rk;
  });
  const live = useMetal(host, cvs, M, [alloy]);
  function ripple(e) {
    if (!host.current) return;
    const l = localPoint(host.current, e);
    addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, 0.6);
    M.wake && M.wake();
  }
  function item(it, i) {
    const on = i === sel, off = !!it.disabled;
    const hasCount = it.count != null && it.count !== "";
    const said = hasCount && it.countLabel ? h(R.Fragment, null, " ", h("span", { className: "ga-vh" }, it.countLabel)) : null;
    const onIcon = stacked && it.icon != null;
    const count = hasCount ? h("span", { className: "ga-nav__count", "aria-hidden": onIcon ? true : void 0 }, it.count, onIcon ? null : said) : null;
    const icon = it.icon != null ? h(
      "span",
      { className: "ga-nav__icon" },
      h("span", { className: "ga-nav__glyph", "aria-hidden": true }, it.icon),
      onIcon ? count : null
    ) : null;
    const children = [
      icon,
      h("span", { className: "ga-nav__label" }, it.label),
      hasCount ? " " : null,
      onIcon ? hasCount ? h("span", { className: "ga-vh" }, String(it.count), said) : null : count
    ];
    const common = {
      className: cx("ga-nav__link", on && "is-current"),
      "data-state": on ? "active" : "inactive",
      onPointerDown: (e) => {
        if (!off) ripple(e);
      },
      onPointerEnter: (e) => {
        if (hoverPointer(e) && !off) M.setLean(i);
      },
      onPointerLeave: () => {
        M.setLean(-1);
      }
    };
    let el;
    if (off) {
      el = h("a", Object.assign({}, common, {
        role: "link",
        "aria-disabled": true,
        "data-disabled": "",
        "aria-current": on ? "page" : void 0
      }), ...children);
    } else if (it.href != null) {
      const props = Object.assign({}, common, {
        href: it.href,
        "aria-current": on ? "page" : void 0,
        onClick: it.onClick,
        children: h(R.Fragment, null, ...children)
      });
      el = p.renderLink ? p.renderLink(it, props) : h("a", omit(props, ["children"]), props.children);
    } else {
      el = h("button", Object.assign({}, common, { type: "button", onClick: it.onClick, "aria-current": on ? "page" : void 0 }), ...children);
    }
    return h("li", { key: itemKey(it) != null ? itemKey(it) : i, className: "ga-nav__item", ref: (n) => {
      lis.current[i] = n;
    } }, el);
  }
  const rest = omit(p, ["items", "value", "orientation", "layout", "renderLink", "alloy", "className"]);
  lis.current.length = items.length;
  return h("nav", Object.assign(rest, {
    ref: setHost,
    className: cx("ga-nav", vertical ? "ga-nav--vertical" : "ga-nav--horizontal", stacked && "ga-nav--stacked", !live && "ga-flat", p.className),
    "data-orientation": vertical ? "vertical" : "horizontal"
  }), metalCanvas(cvs), h("ul", { className: "ga-nav__list" }, items.map(item)));
});

export {
  NavList
};
//# sourceMappingURL=chunk-V7LNLGJT.mjs.map