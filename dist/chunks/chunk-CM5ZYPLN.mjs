"use client";
import {
  useGallium
} from "./chunk-I4LJLY42.mjs";
import {
  chain,
  cx,
  h,
  omit,
  useForkRef,
  useFormReset,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/NumberInput.ts
import * as React from "react";
var R = React;
var cache = {};
function syntax(locale) {
  const key = locale || "";
  if (cache[key]) return cache[key];
  let group = ",", decimal = ".";
  const digits = {};
  try {
    const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
    parts.forEach((x) => {
      if (x.type === "group") group = x.value;
      else if (x.type === "decimal") decimal = x.value;
    });
    const nf = new Intl.NumberFormat(locale, { useGrouping: false });
    for (let d = 0; d <= 9; d++) digits[nf.format(d)] = String(d);
  } catch (e) {
  }
  return cache[key] = { group, decimal, digits };
}
var SPACE = /\s/;
function parseNumber(text, locale, format) {
  const s = syntax(locale);
  const chars = [];
  for (const ch of text.trim()) chars.push(s.digits[ch] !== void 0 ? s.digits[ch] : ch);
  const digit = (ch) => ch >= "0" && ch <= "9";
  const point = (ch) => ch === s.decimal || ch === "." && s.group !== ".";
  const group = (ch) => ch === s.group || SPACE.test(ch);
  let a = -1, b = -1;
  for (let i = 0; i < chars.length; i++) if (digit(chars[i])) {
    if (a < 0) a = i;
    b = i;
  }
  if (a < 0) return NaN;
  if (a > 0 && point(chars[a - 1])) a--;
  if (b + 1 < chars.length && point(chars[b + 1])) b++;
  let out = "", dot = false;
  for (let i = a; i <= b; i++) {
    const ch = chars[i];
    if (digit(ch)) out += ch;
    else if (point(ch)) {
      if (dot) return NaN;
      dot = true;
      out += ".";
    } else if (group(ch)) {
      if (dot || !out) return NaN;
    } else return NaN;
  }
  if (a > 0 && point(chars[a - 1]) || b + 1 < chars.length && point(chars[b + 1])) return NaN;
  let neg = 0;
  for (let i = 0; i < chars.length; i++) {
    if (i >= a && i <= b) continue;
    const ch = chars[i];
    if (ch === "-" || ch === "\u2212" || i < a && ch === "(") neg++;
  }
  if (neg > 1) return NaN;
  let n = parseFloat(out) * (neg ? -1 : 1);
  if (!isFinite(n)) return NaN;
  if (format && format.style === "percent") n = n / 100;
  return n;
}
function decimals(n) {
  if (!isFinite(n)) return 0;
  const s = String(n), e = s.indexOf("e-");
  if (e >= 0) return parseInt(s.slice(e + 2), 10);
  const d = s.indexOf(".");
  return d < 0 ? 0 : s.length - d - 1;
}
var NumberInput = R.forwardRef(function NumberInput2(p, ref) {
  const g = useGallium();
  const auto = R.useId();
  const id = p.id || auto, note = p.error || p.hint;
  const ctrl = p.value !== void 0;
  const st = R.useState(p.defaultValue == null ? null : p.defaultValue);
  const value = ctrl ? p.value == null ? null : p.value : st[0];
  const [draft, setDraft] = R.useState(null);
  const malformed = draft !== null && draft.trim() !== "" && isNaN(parseNumber(draft, p.locale, p.format));
  const bad = !!(p.error || p.invalid || malformed);
  const inp = R.useRef(null), fork = useForkRef(inp, ref);
  const dflt = useLatest(p.defaultValue == null ? null : p.defaultValue), bump = R.useState(0)[1];
  useFormReset(inp, () => {
    if (!ctrl) st[1](dflt.current);
    setDraft(null);
    bump((n) => n + 1);
  }, [p.form, p.name]);
  const step = p.step && p.step > 0 ? p.step : 1, large = p.largeStep && p.largeStep > 0 ? p.largeStep : step * 10;
  const min = p.min, max = p.max, locked = !!(p.disabled || p.readOnly);
  const nf = R.useMemo(() => {
    try {
      return new Intl.NumberFormat(p.locale, p.format);
    } catch (e) {
      return new Intl.NumberFormat();
    }
  }, [p.locale, p.format && JSON.stringify(p.format)]);
  const fmt = (v) => v == null ? "" : nf.format(v);
  const places = Math.max(decimals(step), decimals(min == null ? 0 : min));
  function clamp(v) {
    if (min != null && v < min) v = min;
    if (max != null && v > max) v = max;
    return v;
  }
  function round(v) {
    return parseFloat(v.toFixed(Math.min(20, places + 2)));
  }
  function settle(text) {
    if (!text.trim()) return null;
    const n = parseNumber(text, p.locale, p.format);
    return isNaN(n) ? value : clamp(n);
  }
  function commit(v) {
    setDraft(null);
    if (v === value) return;
    if (!ctrl) st[1](v);
    p.onChange && p.onChange(v);
  }
  function current() {
    return draft === null ? value : settle(draft);
  }
  function stepBy(d) {
    if (locked) return;
    const c = current();
    commit(c == null ? clamp(0) : clamp(round(c + d)));
  }
  function onKey(e) {
    let to;
    const c = current();
    switch (e.key) {
      case "ArrowUp":
        to = c == null ? clamp(0) : clamp(round(c + step));
        break;
      case "ArrowDown":
        to = c == null ? clamp(0) : clamp(round(c - step));
        break;
      case "PageUp":
        to = c == null ? clamp(0) : clamp(round(c + large));
        break;
      case "PageDown":
        to = c == null ? clamp(0) : clamp(round(c - large));
        break;
      case "Home":
        if (min == null) return;
        to = min;
        break;
      case "End":
        if (max == null) return;
        to = max;
        break;
      case "Enter":
        if (draft !== null && !malformed) commit(settle(draft));
        return;
      default:
        return;
    }
    e.preventDefault();
    if (!locked) commit(to);
  }
  const byTouch = R.useRef(false);
  function press(d) {
    stepBy(d);
    const touch = byTouch.current;
    byTouch.current = false;
    if (!touch && inp.current && document.activeElement !== inp.current) inp.current.focus();
  }
  const shown = draft !== null ? draft : fmt(value);
  const raw = malformed ? null : current();
  const invalidMsg = p.invalidMessage || g.strings.invalidNumber;
  useIsoLayoutEffect(() => {
    const el = inp.current;
    if (el && el.setCustomValidity) el.setCustomValidity(malformed ? invalidMsg : "");
  }, [malformed, invalidMsg]);
  const atMin = value != null && min != null && value <= min, atMax = value != null && max != null && value >= max;
  const rest = omit(p, [
    "label",
    "hint",
    "error",
    "invalid",
    "className",
    "id",
    "style",
    "value",
    "defaultValue",
    "onChange",
    "min",
    "max",
    "step",
    "largeStep",
    "format",
    "locale",
    "name",
    "form",
    "incrementLabel",
    "decrementLabel",
    "invalidMessage",
    "onKeyDown",
    "onBlur"
  ]);
  const own = p["aria-describedby"];
  const stepper = (d, label, off, glyph, cls) => h("button", {
    type: "button",
    tabIndex: -1,
    "aria-label": label,
    "aria-controls": id,
    disabled: locked || off,
    className: cx("ga-number__step", cls),
    onPointerDown: (e) => {
      byTouch.current = e.pointerType === "touch";
    },
    onMouseDown: (e) => {
      e.preventDefault();
    },
    onClick: () => {
      press(d);
    }
  }, h("span", { "aria-hidden": true }, glyph));
  const input = h("input", Object.assign({ autoComplete: "off" }, rest, {
    ref: fork,
    id,
    form: p.form,
    type: "text",
    inputMode: "decimal",
    role: "spinbutton",
    className: "ga-field__input ga-number__input",
    value: shown,
    spellCheck: false,
    autoCorrect: "off",
    "aria-valuenow": value == null ? void 0 : value,
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-valuetext": value == null ? void 0 : fmt(value),
    "aria-invalid": bad || void 0,
    "aria-describedby": cx(own, note && id + "-note") || void 0,
    onChange: (e) => {
      if (!p.readOnly) setDraft(e.target.value);
    },
    onKeyDown: chain(onKey, p.onKeyDown),
    onBlur: chain(() => {
      if (draft !== null) commit(settle(draft));
    }, p.onBlur)
  }));
  return h(
    "div",
    {
      className: cx("ga-field", "ga-number", bad && "is-error", p.disabled && "is-disabled", p.className),
      style: p.style,
      "data-invalid": bad ? "" : void 0,
      "data-disabled": p.disabled ? "" : void 0
    },
    h("label", { htmlFor: id, className: "ga-field__label" }, p.label, p.required ? h("span", { className: "ga-field__req", "aria-hidden": true }, " *") : null),
    h(
      "div",
      { className: "ga-field__box ga-number__box" },
      stepper(-step, p.decrementLabel || g.strings.decrease, atMin, "\u2212", "ga-number__step--down"),
      input,
      stepper(step, p.incrementLabel || g.strings.increase, atMax, "+", "ga-number__step--up")
    ),
    note ? h("p", { id: id + "-note", className: "ga-field__note" }, note) : null,
    p.name ? h("input", { type: "hidden", name: p.name, form: p.form, value: raw == null ? "" : String(raw), disabled: p.disabled }) : null
  );
});

export {
  NumberInput
};
//# sourceMappingURL=chunk-CM5ZYPLN.mjs.map