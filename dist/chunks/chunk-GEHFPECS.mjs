"use client";
import {
  metalCanvas,
  useMetal,
  useModel
} from "./chunk-YDQZWHW4.mjs";
import {
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  cx,
  h,
  nextSeed,
  omit,
  useIsoLayoutEffect
} from "./chunk-L5JDR3PL.mjs";

// src/components/Avatar.ts
import * as React from "react";
var R = React;
var SIZES = { sm: 28, md: 40, lg: 56 };
function initials(name) {
  const words = (name || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "";
  const first = Array.from(words[0])[0] || "", last = words.length > 1 ? Array.from(words[words.length - 1])[0] || "" : "";
  return (first + last).toLocaleUpperCase();
}
function StatusBead(p) {
  const host = R.useRef(null), cvs = R.useRef(null);
  const M = useModel(() => {
    const M2 = {
      bleed: 8,
      seed: nextSeed() * 3.9 % 53,
      status: p.status,
      floorEl: () => host.current && host.current.parentElement,
      scene: (w, hh, B) => {
        const x = B + w / 2, y = B + hh / 2, r = w / 2;
        return { prims: [[1, x, y, x, y, r, 1, r, 0, 0, 0, 0]], k: 1, center: [x, y], shadow: 0.6, small: true, tint: 0.6, alpha: M2.status === "offline" ? 0.55 : 1 };
      }
    };
    return M2;
  });
  useIsoLayoutEffect(() => {
    M.status = p.status;
  });
  const live = useMetal(host, cvs, M, [p.status], true);
  return h(
    "span",
    { className: "ga-avatar__status", "data-status": p.status },
    h("span", { ref: host, className: cx("ga-avatar__bead", !live && "ga-flat"), "aria-hidden": true }, metalCanvas(cvs)),
    h("span", { className: "ga-avatar__sr" }, p.label)
  );
}
var Avatar = R.forwardRef(function Avatar2(p, ref) {
  const g = useGallium();
  const [failedSrc, setFailedSrc] = R.useState(null);
  const failed = !!p.src && failedSrc === p.src;
  const img = R.useRef(null);
  R.useEffect(() => {
    const el = img.current;
    if (el && p.src && el.complete && el.naturalWidth === 0) setFailedSrc(p.src);
  }, [p.src]);
  const size = p.size == null ? g.size || "md" : p.size;
  const px = typeof size === "number" ? size : SIZES[size] || SIZES.md;
  const shape = p.shape || "circle", showImg = !!p.src && !failed;
  const decorative = p.alt === "";
  const style = Object.assign({ width: px, height: px, fontSize: Math.max(10, Math.round(px * 0.38)) }, p.style);
  const rest = omit(p, ["src", "alt", "name", "size", "shape", "status", "statusLabel", "className", "style", "children", "imgProps"]);
  const face = showImg ? h("img", Object.assign({}, p.imgProps, {
    key: p.src,
    ref: img,
    src: p.src,
    alt: p.alt,
    className: "ga-avatar__img",
    draggable: false,
    onError: (e) => {
      setFailedSrc(p.src || null);
      p.imgProps && p.imgProps.onError && p.imgProps.onError(e);
    }
  })) : h(
    "span",
    decorative ? { className: "ga-avatar__initials", "aria-hidden": true } : { className: "ga-avatar__initials", role: "img", "aria-label": p.alt },
    initials(p.name || p.alt)
  );
  return h("span", Object.assign(rest, {
    ref,
    style,
    className: cx("ga-avatar", "ga-avatar--" + shape, typeof size === "string" && "ga-avatar--" + size, p.className),
    "data-shape": shape,
    "data-status": p.status,
    "data-state": showImg ? "image" : "fallback"
  }), face, p.status ? h(StatusBead, { status: p.status, label: p.statusLabel || g.strings[p.status] || p.status }) : null);
});

export {
  Avatar
};
//# sourceMappingURL=chunk-GEHFPECS.mjs.map