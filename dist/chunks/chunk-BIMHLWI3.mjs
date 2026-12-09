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
} from "./chunk-6RA65QUN.mjs";
import {
  chain,
  cx,
  h,
  nextSeed,
  omit,
  useForkRef,
  useFormReset,
  useInheritedDisabled,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Toggle.ts
import * as React from "react";
var R = React;
var Toggle = R.forwardRef(function Toggle2(p, ref) {
  const ctrl = p.checked !== void 0;
  const st = R.useState(!!p.defaultChecked);
  const on = ctrl ? !!p.checked : st[0];
  const host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
  const M = useModel(() => {
    const x0 = 16, x1 = 40;
    const M2 = {
      bleed: 18,
      liveFloor: true,
      x0,
      x1,
      on,
      pressed: false,
      rip: [],
      seed: nextSeed() * 7.1 % 91,
      L: new Spring(on ? x1 : x0, LEAD[0], LEAD[1]),
      Rr: new Spring(on ? x1 : x0, TRAIL[0], TRAIL[1]),
      floorEl: () => host.current,
      aim: (dirChanged) => {
        const e = M2.pressed ? 7 : 0;
        if (dirChanged) {
          if (M2.on) {
            M2.Rr.set(LEAD[0], LEAD[1]);
            M2.L.set(TRAIL[0], TRAIL[1]);
          } else {
            M2.L.set(LEAD[0], LEAD[1]);
            M2.Rr.set(TRAIL[0], TRAIL[1]);
          }
        }
        if (M2.on) {
          M2.L.t = M2.x1 - e;
          M2.Rr.t = M2.x1;
        } else {
          M2.L.t = M2.x0;
          M2.Rr.t = M2.x0 + e;
        }
        M2.wake && M2.wake();
      },
      step: (dt, now) => {
        const a = M2.L.step(dt), b = M2.Rr.step(dt), c = ripplesAlive(M2.rip, now);
        return a || b || c;
      },
      scene: (w, hh, B) => {
        const l = Math.min(M2.L.x, M2.Rr.x), r = Math.max(M2.L.x, M2.Rr.x), len = r - l, y = B + hh / 2;
        const thin = 1 / (1 + len / 24 * 0.55);
        return {
          prims: [[1, B + l, y, B + r, y, 12, 1 * thin, 12, 0, 0, 0, 0]],
          k: 6,
          ripples: M2.rip,
          wobble: 0.25,
          seed: M2.seed,
          center: [B + (l + r) / 2, y],
          shadow: 0.9,
          indicator: true,
          alpha: pr.current.disabled || M2.off ? 0.45 : 1
        };
      }
    };
    return M2;
  });
  if (M.on !== on) {
    M.on = on;
    M.aim(true);
  }
  const btn = R.useRef(null), fork = useForkRef(btn, ref);
  const inherited = useInheritedDisabled(btn), off = !!p.disabled || inherited;
  M.off = off;
  const live = useMetal(host, cvs, M, [off]);
  function flip() {
    if (off || p.readOnly) return;
    const v = !on;
    if (!ctrl) st[1](v);
    p.onChange && p.onChange(v);
  }
  function setPressed(v) {
    if (off || p.readOnly) return;
    M.pressed = v;
    M.aim(false);
  }
  const carrier = R.useRef(null), bump = R.useState(0)[1];
  useFormReset(carrier, () => {
    if (!ctrl) st[1](!!p.defaultChecked);
    bump((n) => n + 1);
  }, [p.form, p.name, p.required]);
  const rest = omit(p, [
    "checked",
    "defaultChecked",
    "onChange",
    "children",
    "className",
    "name",
    "value",
    "form",
    "required",
    "invalid",
    "readOnly",
    "onClick",
    "onPointerDown",
    "onPointerUp",
    "onPointerLeave",
    "onPointerCancel",
    "onBlur"
  ]);
  const button = h(
    "button",
    Object.assign(rest, {
      ref: fork,
      type: "button",
      role: "switch",
      "aria-checked": on,
      disabled: p.disabled,
      "aria-label": p.children ? void 0 : p["aria-label"],
      "aria-required": p.required || void 0,
      "aria-invalid": p.invalid || p["aria-invalid"] || void 0,
      "aria-readonly": p.readOnly || void 0,
      "data-state": on ? "checked" : "unchecked",
      "data-disabled": off ? "" : void 0,
      className: cx("ga-toggle", on && "is-on", p.invalid && "is-invalid", p.className),
      onClick: chain(flip, p.onClick),
      onPointerDown: chain(() => {
        if (off) return;
        setPressed(true);
        addRipple(M.rip, M.bleed + (on ? M.x1 : M.x0), M.bleed + 16, 1.2);
      }, p.onPointerDown),
      onPointerUp: chain(() => {
        setPressed(false);
      }, p.onPointerUp),
      onPointerLeave: chain(() => {
        setPressed(false);
      }, p.onPointerLeave),
      onPointerCancel: chain(() => {
        setPressed(false);
      }, p.onPointerCancel),
      onBlur: chain(() => {
        setPressed(false);
      }, p.onBlur)
    }),
    h("span", { ref: host, className: cx("ga-toggle__track", !live && "ga-flat") }, metalCanvas(cvs)),
    p.children ? h("span", { className: "ga-toggle__label" }, p.children) : null
  );
  if (!p.name && !p.required) return button;
  return h(
    R.Fragment,
    null,
    button,
    h("input", {
      ref: carrier,
      type: "checkbox",
      className: "ga-vh",
      tabIndex: -1,
      "aria-hidden": true,
      name: p.name,
      value: p.value == null ? "on" : p.value,
      form: p.form,
      disabled: p.disabled,
      required: p.required,
      checked: on,
      onChange: () => {
      },
      onFocus: () => {
        const b = btn.current;
        b && b.focus();
      }
    })
  );
});

export {
  Toggle
};
//# sourceMappingURL=chunk-BIMHLWI3.mjs.map