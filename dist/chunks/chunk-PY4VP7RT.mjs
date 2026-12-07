"use client";
import {
  ownLabelTypes
} from "./chunk-ANCQKYCK.mjs";
import {
  cx,
  h,
  omit
} from "./chunk-L5JDR3PL.mjs";

// src/components/Field.ts
import * as React from "react";
var R = React;
var Field = R.forwardRef(function Field2(p, ref) {
  const child = R.Children.only(p.children);
  const cp = child.props || {};
  const auto = R.useId();
  const id = p.id || cp.id || auto, labelId = id + "-label", noteId = id + "-note";
  const note = p.error || p.hint, bad = !!(p.error || p.invalid);
  const native = typeof child.type === "string";
  const extra = {
    id,
    "aria-describedby": cx(cp["aria-describedby"], note && noteId) || void 0,
    "aria-invalid": bad || cp["aria-invalid"] || void 0
  };
  if (!cp["aria-label"] && !cp["aria-labelledby"]) {
    const own = !native && cp.children != null && cp.children !== false;
    if (!own) extra["aria-labelledby"] = labelId;
    else if (typeof child.type !== "object" || child.type === null || !ownLabelTypes.has(child.type)) extra["aria-labelledby"] = labelId + " " + id;
  }
  if (p.required) extra.required = true;
  if (bad && !native) extra.invalid = true;
  const rest = omit(p, ["label", "hint", "error", "invalid", "required", "children", "id", "className"]);
  return h(
    "div",
    Object.assign(rest, {
      ref,
      className: cx("ga-field", bad && "is-error", cp.disabled && "is-disabled", p.className),
      "data-invalid": bad ? "" : void 0
    }),
    h("label", { id: labelId, htmlFor: id, className: "ga-field__label" }, p.label, p.required ? h("span", { className: "ga-field__req", "aria-hidden": true }, " *") : null),
    R.cloneElement(child, extra),
    note ? h("p", { id: noteId, className: "ga-field__note" }, note) : null
  );
});

export {
  Field
};
//# sourceMappingURL=chunk-PY4VP7RT.mjs.map