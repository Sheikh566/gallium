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
} from "./chunk-JZFT6VS2.mjs";
import {
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  chain,
  cx,
  h,
  hoverPointer,
  nextSeed,
  omit,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Accordion.ts
import * as React from "react";
var R = React;
function Bead(p) {
  const host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
  const M = useModel(() => {
    const M2 = {
      bleed: 14,
      open: p.open,
      rip: [],
      seed: nextSeed() * 2.9 % 37,
      drip: new Spring(p.open ? 1 : 0, 190, 0.34),
      step: (dt, now) => {
        const a = M2.drip.step(dt), b = ripplesAlive(M2.rip, now);
        return a || b;
      },
      scene: (w, hh, B) => {
        const d = Math.max(-0.3, Math.min(1.4, M2.drip.x)), e = Math.max(0, Math.min(1, d));
        const x = B + w / 2, top = B + hh / 2 - 5 * e, rTop = 5.6 - 1 * e;
        const prims = [[1, x, top, x, top, rTop, 1, rTop, 0, 0, 0, 0]];
        if (d > 0.03) {
          const y2 = top + 14 * d, rd = 4 * Math.min(1, d * 1.6);
          prims.push([1, x, top, x, y2, 1.8, 0.85, 1.8, 0, 0, 0, 0], [1, x, y2, x, y2, rd, 1, rd, 0, 0, 0, 0]);
        }
        return {
          prims,
          k: 3,
          ripples: M2.rip,
          seed: M2.seed,
          shadow: 0.5,
          small: true,
          center: [x, top + 6 * e],
          alpha: pr.current.disabled ? 0.45 : 1
        };
      }
    };
    return M2;
  });
  useIsoLayoutEffect(() => {
    if (M.open === p.open) return;
    M.open = p.open;
    M.drip.t = p.open ? 1 : 0;
    const el = host.current;
    if (el) addRipple(M.rip, M.bleed + el.offsetWidth / 2, M.bleed + el.offsetHeight / 2, 0.6);
    M.wake && M.wake();
  });
  p.api.poke = () => {
    if (!pr.current.disabled) {
      M.drip.v += 1.4;
      M.wake && M.wake();
    }
  };
  const alloy = useSurfaceAlloy(p.alloy, M);
  const live = useMetal(host, cvs, M, [p.disabled, alloy]);
  return h("span", { ref: host, className: cx("ga-acc__bead", !live && "ga-flat"), "aria-hidden": true }, metalCanvas(cvs));
}
var Accordion = R.forwardRef(function Accordion2(p, ref) {
  const g = useGallium();
  const items = p.items || [];
  const multi = p.type === "multiple";
  const collapsible = p.collapsible !== false;
  const clean = (v) => {
    const out = [];
    (v || []).forEach((x) => {
      if (out.indexOf(x) < 0) out.push(x);
    });
    return multi ? out : out.slice(0, 1);
  };
  const ctrl = p.value !== void 0;
  const st = R.useState(() => clean(p.defaultValue));
  const open = clean(ctrl ? p.value : st[0]);
  const level = p.headingLevel && p.headingLevel >= 2 && p.headingLevel <= 6 ? p.headingLevel : 3;
  const alloy = p.alloy || g.alloy;
  const base = R.useId();
  const btns = R.useRef([]), apis = R.useRef({});
  function toggle(i) {
    const it = items[i];
    if (!it || it.disabled) return;
    const isOpen = open.indexOf(it.value) >= 0;
    let nextVals;
    if (multi) nextVals = items.filter((x) => x.value === it.value ? !isOpen : open.indexOf(x.value) >= 0).map((x) => x.value);
    else {
      if (isOpen && !collapsible) return;
      nextVals = isOpen ? [] : [it.value];
    }
    if (!ctrl) st[1](nextVals);
    p.onChange && p.onChange(nextVals);
  }
  function next(from, d) {
    const n = items.length;
    for (let k = 1; k <= n; k++) {
      const i = ((from + d * k) % n + n) % n;
      if (!items[i].disabled) return i;
    }
    return -1;
  }
  function onKey(e) {
    const i = btns.current.indexOf(e.target);
    if (i < 0) return;
    let to;
    if (e.key === "ArrowDown") to = next(i, 1);
    else if (e.key === "ArrowUp") to = next(i, -1);
    else if (e.key === "Home") to = next(-1, 1);
    else if (e.key === "End") to = next(items.length, -1);
    else return;
    e.preventDefault();
    if (to >= 0 && btns.current[to]) btns.current[to].focus();
  }
  const rest = omit(p, ["items", "type", "collapsible", "value", "defaultValue", "onChange", "headingLevel", "alloy", "className", "onKeyDown"]);
  return h("div", Object.assign(rest, { ref, onKeyDown: chain(onKey, p.onKeyDown), className: cx("ga-acc", p.className) }), items.map((it, i) => {
    const isOpen = open.indexOf(it.value) >= 0, hid = base + "-h-" + i, pid = base + "-p-" + i;
    const api = apis.current[it.value] || (apis.current[it.value] = {});
    const locked = isOpen && !multi && !collapsible;
    const state = isOpen ? "open" : "closed";
    return h(
      "div",
      { key: it.value, className: "ga-acc__item", "data-state": state, "data-disabled": it.disabled ? "" : void 0 },
      h(
        "h" + level,
        { className: "ga-acc__heading" },
        h(
          "button",
          {
            id: hid,
            type: "button",
            "aria-expanded": isOpen,
            "aria-controls": pid,
            disabled: it.disabled,
            "aria-disabled": locked || void 0,
            "data-state": state,
            ref: (el) => {
              btns.current[i] = el;
            },
            className: "ga-acc__trigger",
            onClick: () => {
              toggle(i);
            },
            onPointerEnter: (e) => {
              if (hoverPointer(e) && api.poke) api.poke();
            }
          },
          h("span", { className: "ga-acc__title" }, it.title),
          h(Bead, { open: isOpen, disabled: it.disabled, alloy, api })
        )
      ),
      h("div", {
        id: pid,
        role: "region",
        "aria-labelledby": hid,
        hidden: !isOpen,
        "data-state": state,
        className: "ga-acc__panel"
      }, it.content)
    );
  }));
});

export {
  Accordion
};
//# sourceMappingURL=chunk-PNPMDMY3.mjs.map