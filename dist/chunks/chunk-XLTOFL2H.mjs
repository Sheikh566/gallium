"use client";
import {
  Spring,
  addRipple,
  metalCanvas,
  ripplesAlive,
  useMetal,
  useModel
} from "./chunk-5UEDGJKB.mjs";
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
  useForkRef,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/NavList.ts
import * as React from "react";
var R = React;
var LEAN = 6;
var RADIUS = 14;
var LEAD = [420, 0.82];
var TRAIL = [230, 0.78];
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
      near: 0,
      far: 0,
      rad: RADIUS,
      a: new Spring(0, LEAD[0], LEAD[1]),
      b: new Spring(0, TRAIL[0], TRAIL[1]),
      box: (i) => {
        const li = lis.current[i];
        if (!li || !li.offsetWidth) return null;
        return [li.offsetLeft, li.offsetTop, li.offsetWidth, li.offsetHeight];
      },
      isRow: () => {
        const a = M2.box(0), b = M2.box(1);
        return a && b ? Math.abs(a[1] - b[1]) < 1 : !pr.current.vertical;
      },
      span: (i) => {
        const r = M2.box(i);
        if (!r) return null;
        return M2.row ? [r[0], r[0] + r[2], r[1], r[1] + r[3]] : [r[1], r[1] + r[3], r[0], r[0] + r[2]];
      },
      radius: (i) => {
        const li = lis.current[i], link = li && li.firstElementChild;
        const r = link ? parseFloat(getComputedStyle(link).borderTopLeftRadius) : NaN;
        return r >= 0 ? r : RADIUS;
      },
      measure: (snap) => {
        const el = host.current, was = M2.row;
        if (el) {
          M2.row = M2.isRow();
          el.setAttribute("data-axis", M2.row ? "row" : "column");
        }
        const s = M2.idx >= 0 ? M2.span(M2.idx) : null;
        M2.on = !!(s && el);
        if (!s) {
          M2.wake && M2.wake();
          return;
        }
        let [a, b] = s;
        const turned = was !== M2.row || !M2.far;
        M2.rest = b - a;
        M2.near = s[2];
        M2.far = s[3];
        M2.rad = M2.radius(M2.idx);
        const t = M2.lean >= 0 && M2.lean !== M2.idx ? M2.span(M2.lean) : null;
        if (t && t[2] < s[3] && t[3] > s[2]) {
          if (t[0] >= b) b += Math.min(LEAN, t[0] - b);
          else if (t[1] <= a) a -= Math.min(LEAN, a - t[1]);
        }
        if (snap || turned) {
          M2.a.snap(a);
          M2.b.snap(b);
        } else {
          const fwd = a + b > M2.a.t + M2.b.t;
          (fwd ? M2.b : M2.a).set(LEAD[0], LEAD[1]);
          (fwd ? M2.a : M2.b).set(TRAIL[0], TRAIL[1]);
          M2.a.t = a;
          M2.b.t = b;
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
        const a = M2.a.step(dt), b = M2.b.step(dt);
        return ripplesAlive(M2.rip, now) || a || b;
      },
      scene: (w, hh, B) => {
        if (!M2.on) return { prims: [] };
        const a = M2.a.x, b = Math.max(M2.b.x, a + 2), len = b - a, half = len / 2, cross = (M2.far - M2.near) / 2;
        const thin = Math.sqrt(Math.min(1, M2.rest / Math.max(len, 1)));
        const main = B + a + half, mid = B + M2.near + cross, rad = Math.min(M2.rad, half, cross);
        const x = M2.row ? main : mid, y = M2.row ? mid : main;
        return {
          prims: [[0, x, y, M2.row ? half : cross, M2.row ? cross : half, rad, 0.9 * Math.max(0.6, thin), 12, 0, 0.14, 0, 0]],
          k: 6,
          ripples: M2.rip,
          wobble: 0.35,
          seed: M2.seed,
          sag: 2e-4,
          shadow: 0.7,
          center: [x, y],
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
//# sourceMappingURL=chunk-XLTOFL2H.mjs.map