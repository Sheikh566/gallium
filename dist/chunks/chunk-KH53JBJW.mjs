"use client";
import {
  cx,
  h,
  omit
} from "./chunk-L5JDR3PL.mjs";

// src/components/TextField.ts
import * as React from "react";
var R = React;
var TextField = R.forwardRef(function TextField2(p, ref) {
  const auto = R.useId();
  const id = p.id || auto, note = p.error || p.hint, bad = !!(p.error || p.invalid);
  const rest = omit(p, ["label", "hint", "error", "invalid", "prefix", "suffix", "className", "id", "style"]);
  const own = p["aria-describedby"];
  const input = h("input", Object.assign({ type: "text" }, rest, {
    ref,
    id,
    className: "ga-field__input",
    "aria-invalid": bad || void 0,
    "aria-describedby": cx(own, note && id + "-note") || void 0
  }));
  return h(
    "div",
    { className: cx("ga-field", bad && "is-error", p.disabled && "is-disabled", p.className), style: p.style, "data-invalid": bad ? "" : void 0 },
    h("label", { htmlFor: id, className: "ga-field__label" }, p.label, p.required ? h("span", { className: "ga-field__req", "aria-hidden": true }, " *") : null),
    p.prefix || p.suffix ? h(
      "div",
      { className: "ga-field__box" },
      p.prefix ? h("span", { className: "ga-field__affix ga-field__affix--start" }, p.prefix) : null,
      input,
      p.suffix ? h("span", { className: "ga-field__affix ga-field__affix--end" }, p.suffix) : null
    ) : input,
    note ? h("p", { id: id + "-note", className: "ga-field__note" }, note) : null
  );
});

export {
  TextField
};
//# sourceMappingURL=chunk-KH53JBJW.mjs.map