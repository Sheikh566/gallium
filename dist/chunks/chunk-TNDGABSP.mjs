"use client";
import {
  LEAD,
  Spring,
  TRAIL,
  metalCanvas,
  ripplesAlive,
  useMetal,
  useModel
} from "./chunk-JZFT6VS2.mjs";
import {
  cx,
  h,
  nextSeed,
  normOpts,
  omit,
  useForkRef,
  useFormReset,
  useInheritedDisabled,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/RadioGroup.ts
import * as React from "react";
var R = React;
var RadioGroup = R.forwardRef(function RadioGroup2(p, ref) {
  const opts = normOpts(p.options).map((o) => p.disabled ? Object.assign({}, o, { disabled: true }) : o);
  const ctrl = p.value !== void 0;
  const st = R.useState(p.defaultValue);
  const val = ctrl ? p.value : st[0];
  const idx = opts.findIndex((o) => o.value === val);
  const autoName = R.useId();
  const name = p.name || autoName;
  const host = R.useRef(null), cvs = R.useRef(null), wells = R.useRef([]);
  const radio0 = R.useRef(null), dflt = useLatest(p.defaultValue), bump = R.useState(0)[1];
  useFormReset(radio0, () => {
    if (!ctrl) st[1](dflt.current);
    bump((n) => n + 1);
  }, [p.form, name, opts.length]);
  const M = useModel(() => {
    const M2 = {
      bleed: 14,
      idx: -2,
      r: 6.5,
      rip: [],
      seed: nextSeed() * 6.7 % 61,
      lx: new Spring(0, LEAD[0], LEAD[1]),
      ly: new Spring(0, LEAD[0], LEAD[1]),
      tx: new Spring(0, TRAIL[0], TRAIL[1]),
      ty: new Spring(0, TRAIL[0], TRAIL[1]),
      grow: new Spring(0, 260, 0.4),
      floorEl: () => wells.current[0] || host.current,
      measure: (snap) => {
        const el = wells.current[M2.idx], hostEl = host.current;
        if (!el || !hostEl) {
          M2.grow.t = 0;
          M2.wake && M2.wake();
          return;
        }
        const hr = hostEl.getBoundingClientRect(), wr = el.getBoundingClientRect();
        let sc = hostEl.offsetWidth ? hr.width / hostEl.offsetWidth : 1;
        sc = sc || 1;
        const x = (wr.left - hr.left + wr.width / 2) / sc, y = (wr.top - hr.top + wr.height / 2) / sc;
        M2.r = wr.width / sc / 2 - 3.5;
        if (snap || M2.grow.x < 0.05) {
          M2.lx.snap(x);
          M2.ly.snap(y);
          M2.tx.snap(x);
          M2.ty.snap(y);
          if (snap) M2.grow.snap(1);
        } else {
          M2.lx.t = M2.tx.t = x;
          M2.ly.t = M2.ty.t = y;
        }
        M2.grow.t = 1;
        M2.wake && M2.wake();
      },
      onResize: () => {
        M2.measure(true);
      },
      step: (dt, now) => {
        const a = M2.lx.step(dt), b = M2.ly.step(dt), c = M2.tx.step(dt), d = M2.ty.step(dt), e = M2.grow.step(dt), f = ripplesAlive(M2.rip, now);
        return a || b || c || d || e || f;
      },
      scene: (w, hh, B) => {
        const g = Math.max(0, M2.grow.x), base = { k: 4, ripples: M2.rip, seed: M2.seed, shadow: 0.6, small: true, center: [B + M2.lx.x, B + M2.ly.x], alpha: M2.dim ? 0.45 : 1 };
        if (g < 0.02) {
          base.prims = [];
          return base;
        }
        const len = Math.hypot(M2.lx.x - M2.tx.x, M2.ly.x - M2.ty.x), r = M2.r * Math.min(g, 1.15), thin = 1 / (1 + len / (2 * M2.r) * 0.5);
        base.prims = [[1, B + M2.tx.x, B + M2.ty.x, B + M2.lx.x, B + M2.ly.x, r, thin, r, 0, 0, 0, 0]];
        return base;
      }
    };
    return M2;
  });
  const inherited = useInheritedDisabled(radio0);
  const dim = inherited || !!(opts[idx] && opts[idx].disabled);
  useIsoLayoutEffect(() => {
    M.dim = dim;
    if (M.idx !== idx) {
      const first = M.idx === -2;
      M.idx = idx;
      M.measure(first);
    }
  });
  const live = useMetal(host, cvs, M, [dim]);
  function choose(i) {
    const o = opts[i];
    if (!o || o.disabled) return;
    if (!ctrl) st[1](o.value);
    p.onChange && p.onChange(o.value);
  }
  const fork = useForkRef(host, ref);
  const rest = omit(p, ["options", "value", "defaultValue", "onChange", "direction", "name", "form", "required", "invalid", "disabled", "className"]);
  return h("div", Object.assign(rest, {
    ref: fork,
    role: "radiogroup",
    "aria-required": p.required || void 0,
    "aria-invalid": p.invalid || void 0,
    "aria-disabled": p.disabled || inherited || void 0,
    "data-disabled": p.disabled || inherited ? "" : void 0,
    className: cx("ga-radios", p.direction === "row" && "ga-radios--row", p.invalid && "is-invalid", !live && "ga-flat", p.className)
  }), metalCanvas(cvs), opts.map((o, i) => {
    const sel = i === idx;
    return h(
      "label",
      { key: String(o.value), className: cx("ga-radio", sel && "is-selected", (o.disabled || inherited) && "is-disabled"), "data-state": sel ? "checked" : "unchecked" },
      h(
        "span",
        { className: "ga-radio__well", ref: (el) => {
          wells.current[i] = el;
        } },
        h("input", {
          ref: i === 0 ? radio0 : void 0,
          type: "radio",
          name,
          value: String(o.value),
          checked: sel,
          disabled: o.disabled,
          className: "ga-radio__input",
          form: p.form,
          required: p.required,
          onChange: () => {
            choose(i);
          }
        })
      ),
      h("span", { className: "ga-radio__label" }, o.label),
      o.hint ? h("span", { className: "ga-radio__hint" }, o.hint) : null
    );
  }));
});

export {
  RadioGroup
};
//# sourceMappingURL=chunk-TNDGABSP.mjs.map