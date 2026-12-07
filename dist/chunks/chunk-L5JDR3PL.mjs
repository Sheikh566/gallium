"use client";

// src/renderer/domHooks.ts
import * as React from "react";
var R = React;
var h = React.createElement;
var useIsoLayoutEffect = typeof window !== "undefined" ? R.useLayoutEffect : R.useEffect;
function useLatest(v) {
  const r = R.useRef(v);
  r.current = v;
  return r;
}
function useFormReset(el, fn, deps, formId) {
  const cb = useLatest(fn);
  R.useEffect(() => {
    const n = el.current;
    if (!n) return;
    let f;
    if (n.form !== void 0) f = n.form;
    else if (formId) {
      const root = n.getRootNode(), named = root.getElementById ? root.getElementById(formId) : null;
      f = named && named.tagName === "FORM" ? named : null;
    } else f = n.closest("form");
    if (!f) return;
    let t;
    function onReset(e) {
      if (t) clearTimeout(t);
      t = setTimeout(() => {
        if (!e.defaultPrevented) cb.current();
      }, 0);
    }
    f.addEventListener("reset", onReset);
    return () => {
      f.removeEventListener("reset", onReset);
      if (t) clearTimeout(t);
    };
  }, deps);
}
function useForkRef(...refs) {
  return R.useCallback((el) => {
    for (const r of refs) {
      if (typeof r === "function") r(el);
      else if (r) r.current = el;
    }
  }, refs);
}
function hoverPointer(e) {
  return e.pointerType !== "touch";
}

// src/renderer/util.ts
import * as React2 from "react";
function cx(...names) {
  return names.filter(Boolean).join(" ");
}
function localPoint(el, e) {
  const r = el.getBoundingClientRect(), sx = el.offsetWidth ? r.width / el.offsetWidth : 1, sy = el.offsetHeight ? r.height / el.offsetHeight : 1;
  return [(e.clientX - r.left) / (sx || 1), (e.clientY - r.top) / (sy || 1)];
}
function omit(o, keys) {
  const r = {};
  for (const k in o) if (keys.indexOf(k) < 0) r[k] = o[k];
  return r;
}
function rnd(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = s * 16807 % 2147483647;
    return (s - 1) / 2147483646;
  };
}
var seedCounter = 1;
function nextSeed() {
  return seedCounter++;
}
function normOpts(o) {
  return (o || []).map((x) => typeof x === "string" ? { value: x, label: x } : x);
}
function smooth01(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
function getElementRef(el) {
  if (!el || typeof el !== "object") return void 0;
  const props = el.props;
  const own = props && typeof props === "object" ? Object.getOwnPropertyDescriptor(props, "ref") : void 0;
  if (own && "value" in own && own.value != null) return own.value;
  const desc = Object.getOwnPropertyDescriptor(el, "ref");
  if (desc && "value" in desc && desc.value != null) return desc.value;
  return void 0;
}
function isDisabledEl(el, propDisabled) {
  if (propDisabled) return true;
  if (!el || typeof el.closest !== "function") return false;
  try {
    if (el.matches(":disabled")) return true;
  } catch (e) {
  }
  let fs;
  try {
    fs = el.closest("fieldset[disabled]");
  } catch (e) {
    return false;
  }
  while (fs) {
    let legend = null;
    for (let c = fs.firstElementChild; c; c = c.nextElementSibling) if (c.tagName === "LEGEND") {
      legend = c;
      break;
    }
    if (!(legend && legend.contains(el))) return true;
    fs = fs.parentElement ? fs.parentElement.closest("fieldset[disabled]") : null;
  }
  return false;
}
var useLayout = typeof window !== "undefined" ? React2.useLayoutEffect : React2.useEffect;
function useInheritedDisabled(ref) {
  const [off, setOff] = React2.useState(false);
  const check = () => {
    const v = isDisabledEl(ref.current);
    setOff((o) => o === v ? o : v);
  };
  useLayout(check);
  React2.useEffect(() => {
    const el = ref.current;
    if (!el || typeof MutationObserver === "undefined") return;
    const mo = new MutationObserver(check);
    for (let f = el.closest("fieldset"); f; f = f.parentElement && f.parentElement.closest("fieldset")) mo.observe(f, { attributes: true, attributeFilter: ["disabled"] });
    return () => {
      mo.disconnect();
    };
  }, []);
  return off;
}
function chain(own, theirs) {
  return (e) => {
    own(e);
    if (theirs) theirs(e);
  };
}

export {
  h,
  useIsoLayoutEffect,
  useLatest,
  useFormReset,
  useForkRef,
  hoverPointer,
  cx,
  localPoint,
  omit,
  rnd,
  nextSeed,
  normOpts,
  smooth01,
  getElementRef,
  useInheritedDisabled,
  chain
};
//# sourceMappingURL=chunk-L5JDR3PL.mjs.map