"use client";
import {
  Spring,
  addRipple,
  metalCanvas,
  ripplesAlive,
  useMetal,
  useModel
} from "./chunk-CJBKECV2.mjs";
import {
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  cx,
  h,
  localPoint,
  nextSeed,
  omit,
  useForkRef,
  useFormReset,
  useInheritedDisabled,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Slider.ts
import * as React from "react";
var R = React;
var OWN = [
  "value",
  "defaultValue",
  "onChange",
  "onChangeEnd",
  "min",
  "max",
  "step",
  "label",
  "format",
  "disabled",
  "marks",
  "snapToMarks",
  "thumbLabels",
  "name",
  "form",
  "required",
  "invalid",
  "className",
  "id",
  "aria-label",
  "aria-labelledby",
  "aria-describedby",
  "aria-invalid"
];
function same(a, b) {
  return Array.isArray(a) && Array.isArray(b) ? a[0] === b[0] && a[1] === b[1] : a === b;
}
function bead() {
  return { lead: new Spring(0, 560, 0.55), trail: new Spring(0, 170, 0.44) };
}
function SliderImpl(p, ref) {
  const g = useGallium();
  const min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max, step = p.step == null ? 1 : p.step;
  const range = Array.isArray(p.value !== void 0 ? p.value : p.defaultValue);
  const ctrl = p.value !== void 0;
  const st = R.useState(() => p.defaultValue != null ? p.defaultValue : min);
  const cur = ctrl ? p.value : st[0];
  const vals = range ? Array.isArray(cur) ? [cur[0], cur[1]] : [cur, cur] : [Array.isArray(cur) ? cur[0] : cur];
  const fracOf = (v) => max > min ? Math.max(0, Math.min(1, (v - min) / (max - min))) : 0;
  const fracs = vals.map(fracOf);
  const auto = R.useId();
  const id = p.id || auto, ids = range ? [id, id + "-2"] : [id], labelId = id + "-label";
  const marks = (p.marks || []).map((m) => typeof m === "number" ? { value: m } : m).filter((m) => m.value >= min && m.value <= max);
  const host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
  const inputs = R.useRef([]);
  const dflt = useLatest(p.defaultValue != null ? p.defaultValue : min), bump = R.useState(0)[1];
  const first = R.useMemo(() => ({ get current() {
    return inputs.current[0];
  } }), []);
  useFormReset(first, () => {
    if (!ctrl) st[1](dflt.current);
    bump((n) => n + 1);
  }, [p.form, p.name]);
  const M = useModel(() => {
    const M2 = {
      bleed: 18,
      rip: [],
      seed: nextSeed() * 3.9 % 83,
      r: 11,
      fracs,
      n: fracs.length,
      first: true,
      beads: [bead(), bead()],
      target: (w, f) => M2.r + (w - 2 * M2.r) * f,
      aim: () => {
        const el = host.current;
        if (!el) return;
        for (let i = 0; i < M2.n; i++) {
          const x = M2.target(el.offsetWidth, M2.fracs[i]), b = M2.beads[i];
          if (M2.first) {
            b.lead.snap(x);
            b.trail.snap(x);
          } else {
            b.lead.t = x;
            b.trail.t = x;
          }
        }
        M2.first = false;
        M2.wake && M2.wake();
      },
      onResize: () => {
        M2.first = true;
        M2.aim();
      },
      step: (dt, now) => {
        let moving = ripplesAlive(M2.rip, now);
        for (let i = 0; i < M2.n; i++) {
          const b = M2.beads[i], a = b.lead.step(dt), c = b.trail.step(dt);
          moving = moving || a || c;
        }
        return moving;
      },
      scene: (w, hh, B) => {
        const y = B + hh / 2, prims = [], ends = [];
        for (let i = 0; i < M2.n; i++) {
          const b = M2.beads[i], a = Math.min(b.lead.x, b.trail.x), c = Math.max(b.lead.x, b.trail.x);
          const thin = 1 / (1 + (c - a) / 22 * 0.5);
          prims.push([1, B + a, y, B + c, y, M2.r, 1 * thin, M2.r, 0, 0, 0, 0]);
          ends.push([a, c]);
        }
        if (M2.n === 1) {
          const a = ends[0][0];
          if (a > M2.r + 1) prims.push([1, B + M2.r * 0.6, y, B + a, y, 3.2, 0.95, 3.2, 0, 0, 0, 0]);
        } else {
          const a = Math.min(ends[0][1], ends[1][0]), c = Math.max(ends[0][1], ends[1][0]);
          if (c - a > 1) prims.push([1, B + a, y, B + c, y, 3.2, 0.95, 3.2, 0, 0, 0, 0]);
        }
        const lo = ends[0][0], hi = ends[M2.n - 1][1];
        return { prims, k: 7, ripples: M2.rip, wobble: 0.15, seed: M2.seed, center: [B + (lo + hi) / 2, y], shadow: 0.9, indicator: true, alpha: pr.current.disabled || M2.off ? 0.45 : 1 };
      }
    };
    return M2;
  });
  const fkey = fracs.join(",");
  useIsoLayoutEffect(() => {
    if (M.n !== fracs.length) {
      M.n = fracs.length;
      M.first = true;
    }
    if (M.first || M.fracs.join(",") !== fkey) {
      M.fracs = fracs;
      M.aim();
    }
  }, [fkey]);
  const inherited = useInheritedDisabled(first), off = !!p.disabled || inherited;
  M.off = off;
  const live = useMetal(host, cvs, M, [off]);
  const latest = R.useRef(cur), committed = R.useRef(cur), kbd = R.useRef(false), timer = R.useRef(0);
  latest.current = cur;
  const emitted = R.useRef(cur);
  if (!same(cur, emitted.current)) {
    if (same(emitted.current, committed.current)) committed.current = cur;
    emitted.current = cur;
  }
  function commit() {
    const v = latest.current, q = pr.current;
    if (same(v, committed.current)) return;
    committed.current = v;
    q.onChangeEnd && q.onChangeEnd(v);
  }
  R.useEffect(() => {
    const els = inputs.current.slice(0, range ? 2 : 1);
    const on = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(commit, 0);
    };
    els.forEach((el) => el && el.addEventListener("change", on));
    return () => {
      els.forEach((el) => el && el.removeEventListener("change", on));
    };
  }, [range]);
  R.useEffect(() => () => {
    clearTimeout(timer.current);
  }, []);
  function snap(nv, from) {
    if (!p.snapToMarks || !marks.length) return nv;
    let pool = marks.map((m) => m.value);
    if (kbd.current && nv !== from) pool = pool.filter((v) => nv > from ? v > from : v < from);
    if (!pool.length) return from;
    return pool.reduce((best, v) => Math.abs(v - nv) < Math.abs(best - nv) ? v : best, pool[0]);
  }
  function onChange(i, e) {
    const nv = snap(parseFloat(e.target.value), vals[i]);
    let next;
    if (!range) next = nv;
    else next = i === 0 ? [Math.min(nv, vals[1]), vals[1]] : [vals[0], Math.max(nv, vals[0])];
    if (same(next, cur)) return;
    latest.current = next;
    emitted.current = next;
    if (!ctrl) st[1](next);
    p.onChange && p.onChange(next);
  }
  function ripple(e) {
    const el = host.current, l = localPoint(el, e);
    addRipple(M.rip, M.bleed + Math.max(M.r, Math.min(el.offsetWidth - M.r, l[0])), M.bleed + el.offsetHeight / 2, 1.3);
    M.wake && M.wake();
  }
  const valueText = (v) => {
    if (p.format) return p.format(v);
    const m = marks.find((k) => k.value === v && typeof k.label === "string");
    return m ? m.label : void 0;
  };
  const fmt = (v) => p.format ? p.format(v) : String(v);
  const shown = range ? fmt(vals[0]) + " \u2013 " + fmt(vals[1]) : fmt(vals[0]);
  const thumbs = p.thumbLabels || [g.strings.minimum, g.strings.maximum];
  const ai = p["aria-invalid"], bad = !!p.invalid || ai === true || ai === "true";
  const setFirst = R.useCallback((el) => {
    inputs.current[0] = el;
  }, []);
  const fork = useForkRef(setFirst, ref);
  const loOnTop = range && fracs[0] > 0.5;
  const input = (i) => h("input", {
    key: i,
    ref: i === 0 ? fork : (el) => {
      inputs.current[1] = el;
    },
    id: ids[i],
    type: "range",
    min,
    max,
    step,
    value: vals[i],
    disabled: p.disabled,
    name: p.name,
    form: p.form,
    required: p.required,
    "aria-invalid": bad || void 0,
    "aria-label": range ? thumbs[i] : p.label ? void 0 : p["aria-label"],
    "aria-labelledby": range ? void 0 : p["aria-labelledby"],
    "aria-describedby": p["aria-describedby"],
    "aria-valuetext": valueText(vals[i]),
    className: "ga-slider__input",
    style: range ? { zIndex: i === 0 === loOnTop ? 3 : 2 } : void 0,
    onChange: (e) => onChange(i, e),
    onPointerDown: (e) => {
      kbd.current = false;
      if (!M.off) ripple(e);
    },
    onPointerUp: commit,
    onKeyDown: () => {
      kbd.current = true;
    },
    onKeyUp: commit
  });
  const ring = (i) => h("span", { key: "r" + i, className: "ga-slider__ring", "aria-hidden": true, style: range ? { "--ga-p": fracs[i] } : void 0 });
  const rest = omit(p, OWN);
  const groupLabel = range ? p.label ? { "aria-labelledby": cx(labelId, p["aria-labelledby"]) } : { "aria-label": p["aria-label"], "aria-labelledby": p["aria-labelledby"] } : {};
  return h(
    "div",
    Object.assign(rest, range ? { role: "group" } : {}, groupLabel, {
      className: cx("ga-slider", range && "ga-slider--range", marks.some((m) => m.label != null) && "ga-slider--scaled", bad && "is-invalid", p.className),
      "data-disabled": off ? "" : void 0
    }),
    p.label ? h(
      "div",
      { className: "ga-slider__head" },
      range ? h("span", { id: labelId, className: "ga-slider__label" }, p.label) : h("label", { htmlFor: id, className: "ga-slider__label" }, p.label),
      h("output", { htmlFor: ids.join(" "), className: "ga-slider__value" }, shown)
    ) : null,
    h(
      "div",
      { ref: host, className: cx("ga-slider__rail", !live && "ga-flat"), style: { "--ga-p": fracs[fracs.length - 1] } },
      h("div", { className: "ga-slider__groove" }),
      marks.length ? h(
        "div",
        { className: "ga-slider__marks", "aria-hidden": true },
        marks.map((m) => h("span", { key: m.value, className: "ga-slider__tick", style: { "--ga-m": fracOf(m.value) } }))
      ) : null,
      metalCanvas(cvs),
      range ? [input(0), ring(0), input(1), ring(1)] : [input(0), ring(0)]
    ),
    marks.some((m) => m.label != null) ? h(
      "div",
      { className: "ga-slider__scale", "aria-hidden": true },
      marks.map((m) => m.label == null ? null : h("span", { key: m.value, className: "ga-slider__mark-label", style: { "--ga-m": fracOf(m.value) } }, m.label))
    ) : null
  );
}
var Slider = R.forwardRef(SliderImpl);

export {
  Slider
};
//# sourceMappingURL=chunk-PY6AGUJC.mjs.map