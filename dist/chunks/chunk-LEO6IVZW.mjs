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
} from "./chunk-I5HBUJE3.mjs";
import {
  chain,
  cx,
  h,
  localPoint,
  nextSeed,
  normOpts,
  omit,
  useForkRef,
  useFormReset,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Segmented.ts
import * as React from "react";
var R = React;
var Segmented = R.forwardRef(function Segmented2(p, ref) {
  const opts = normOpts(p.options).map((o) => p.disabled ? Object.assign({}, o, { disabled: true }) : o);
  const firstOn = opts.find((o) => !o.disabled);
  const ctrl = p.value !== void 0;
  const st = R.useState(p.defaultValue !== void 0 ? p.defaultValue : (firstOn || opts[0] || { value: void 0 }).value);
  const val = ctrl ? p.value : st[0];
  const found = opts.findIndex((o) => o.value === val);
  const idx = found >= 0 ? found : Math.max(0, opts.indexOf(firstOn));
  const stop = opts[idx] && !opts[idx].disabled ? idx : opts.indexOf(firstOn);
  const host = R.useRef(null), cvs = R.useRef(null), btns = R.useRef([]);
  const M = useModel(() => {
    const M2 = {
      bleed: 18,
      rip: [],
      seed: nextSeed() * 5.3 % 89,
      idx: -1,
      cy: 22,
      r: 18,
      rest: 1,
      L: new Spring(0, LEAD[0], LEAD[1]),
      Rr: new Spring(0, TRAIL[0], TRAIL[1]),
      measure: (snap) => {
        const b = btns.current[M2.idx];
        if (!b) return;
        M2.r = b.offsetHeight / 2;
        M2.cy = b.offsetTop + M2.r;
        const l = b.offsetLeft + M2.r, r = b.offsetLeft + b.offsetWidth - M2.r;
        M2.rest = Math.max(1, r - l);
        if (snap) {
          M2.L.snap(l);
          M2.Rr.snap(r);
        } else {
          if (l > M2.L.x) {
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
      onResize: () => {
        M2.measure(true);
      },
      step: (dt, now) => {
        const a = M2.L.step(dt), b = M2.Rr.step(dt), c = ripplesAlive(M2.rip, now);
        return a || b || c;
      },
      scene: (w, hh, B) => {
        const l = M2.L.x, r = Math.max(M2.Rr.x, l), len = r - l + 2 * M2.r, rest2 = M2.rest + 2 * M2.r;
        const thin = Math.sqrt(Math.min(1, rest2 / Math.max(len, 1)));
        return {
          prims: [[1, B + l, B + M2.cy, B + r, B + M2.cy, M2.r, 0.9 * Math.max(0.55, thin), 12, 0, 0.1, 0, 0]],
          k: 6,
          ripples: M2.rip,
          wobble: 0.5,
          seed: M2.seed,
          sag: 2e-4,
          center: [B + (l + r) / 2, B + M2.cy],
          shadow: 0.8
        };
      }
    };
    return M2;
  });
  useIsoLayoutEffect(() => {
    const first = M.idx < 0;
    if (M.idx !== idx || first) {
      M.idx = idx;
      M.measure(first);
    }
  });
  const live = useMetal(host, cvs, M);
  function choose(i, focus) {
    const o = opts[i];
    if (!o || o.disabled) return;
    if (!ctrl) st[1](o.value);
    p.onChange && p.onChange(o.value);
    if (focus && btns.current[i]) btns.current[i].focus();
  }
  function next(from, d) {
    const n = opts.length;
    for (let k = 1; k <= n; k++) {
      const i = ((from + d * k) % n + n) % n;
      if (!opts[i].disabled) return i;
    }
    return -1;
  }
  function onKey(e) {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    let to = -1;
    if (e.key === "Home") to = next(-1, 1);
    else if (e.key === "End") to = next(opts.length, -1);
    else if (d) to = next(stop >= 0 ? stop : idx, d);
    else return;
    e.preventDefault();
    if (to >= 0) choose(to, true);
  }
  const fork = useForkRef(host, ref);
  const dflt = useLatest(p.defaultValue !== void 0 ? p.defaultValue : (firstOn || opts[0] || { value: void 0 }).value), bump = R.useState(0)[1];
  useFormReset(host, () => {
    if (!ctrl) st[1](dflt.current);
    bump((n) => n + 1);
  }, [p.form, p.name], p.form);
  const rest = omit(p, ["options", "value", "defaultValue", "onChange", "size", "className", "name", "form", "required", "invalid", "disabled", "onKeyDown"]);
  return h("div", Object.assign(rest, {
    ref: fork,
    role: "radiogroup",
    onKeyDown: chain(onKey, p.onKeyDown),
    "aria-disabled": p.disabled || void 0,
    "aria-required": p.required || void 0,
    "aria-invalid": p.invalid || p["aria-invalid"] || void 0,
    "data-disabled": p.disabled ? "" : void 0,
    className: cx("ga-seg", !live && "ga-flat", p.size === "sm" && "ga-seg--sm", p.invalid && "is-invalid", p.className)
  }), metalCanvas(cvs), p.name || p.required ? h("input", {
    className: "ga-vh",
    tabIndex: -1,
    "aria-hidden": true,
    name: p.name,
    form: p.form,
    required: p.required,
    disabled: p.disabled,
    value: found >= 0 && val != null ? String(val) : "",
    onChange: () => {
    },
    onFocus: () => {
      const b = btns.current[stop >= 0 ? stop : 0];
      b && b.focus();
    }
  }) : null, opts.map((o, i) => {
    const sel = i === idx && found >= 0;
    return h("button", {
      key: String(o.value),
      type: "button",
      role: "radio",
      "aria-checked": sel,
      tabIndex: i === stop ? 0 : -1,
      disabled: o.disabled,
      "data-state": sel ? "on" : "off",
      ref: (el) => {
        btns.current[i] = el;
      },
      className: cx("ga-seg__opt", sel && "is-selected"),
      onPointerDown: (e) => {
        const l = localPoint(host.current, e);
        addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, sel ? 1.6 : 0.9);
        M.wake && M.wake();
      },
      onClick: () => {
        choose(i, false);
      }
    }, o.label);
  }));
});

export {
  Segmented
};
//# sourceMappingURL=chunk-LEO6IVZW.mjs.map