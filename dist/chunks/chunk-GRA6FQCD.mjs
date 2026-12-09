"use client";
import {
  fill,
  useGallium
} from "./chunk-I4LJLY42.mjs";
import {
  cx,
  h,
  omit,
  useIsoLayoutEffect
} from "./chunk-L5JDR3PL.mjs";

// src/components/Breadcrumbs.ts
import * as React from "react";
var R = React;
var Breadcrumbs = R.forwardRef(function Breadcrumbs2(p, ref) {
  const g = useGallium();
  const items = p.items || [];
  const [expanded, setExpanded] = R.useState(false);
  const links = R.useRef([]), focusTo = R.useRef(-1);
  const max = p.maxItems == null ? Infinity : Math.max(2, Math.floor(p.maxItems));
  const collapse = !expanded && items.length > max;
  const tail = collapse ? max - 1 : 0;
  const hiddenFrom = 1, hiddenTo = items.length - tail;
  useIsoLayoutEffect(() => {
    if (focusTo.current >= 0) {
      const el = links.current[focusTo.current];
      focusTo.current = -1;
      if (el) el.focus();
    }
  });
  function crumb(it, i) {
    const last = i === items.length - 1;
    const setRef = (el) => {
      links.current[i] = el;
    };
    let inner;
    if (last) inner = h("span", { ref: setRef, className: "ga-crumbs__current", "aria-current": "page" }, it.label);
    else if (it.href != null) inner = h("a", { ref: setRef, href: it.href, onClick: it.onClick, className: "ga-crumbs__link" }, it.label);
    else if (it.onClick) inner = h("button", { ref: setRef, type: "button", onClick: it.onClick, className: "ga-crumbs__link ga-crumbs__link--button" }, it.label);
    else inner = h("span", { ref: setRef, className: "ga-crumbs__text", tabIndex: -1 }, it.label);
    return h("li", { key: i, className: "ga-crumbs__item", "data-state": last ? "current" : void 0 }, inner);
  }
  const list = [];
  items.forEach((it, i) => {
    if (collapse && i >= hiddenFrom && i < hiddenTo) {
      if (i === hiddenFrom) {
        const n = hiddenTo - hiddenFrom;
        list.push(h(
          "li",
          { key: "more", className: "ga-crumbs__item ga-crumbs__item--more" },
          h("button", {
            type: "button",
            className: "ga-crumbs__more",
            "aria-expanded": false,
            "aria-label": p.expandLabel ? p.expandLabel : fill(g.strings.showMore, n),
            onClick: () => {
              focusTo.current = hiddenFrom;
              setExpanded(true);
            }
          }, h("span", { "aria-hidden": true }, "\u2026"))
        ));
      }
      return;
    }
    list.push(crumb(it, i));
  });
  const rest = omit(p, ["items", "maxItems", "expandLabel", "className", "aria-label"]);
  return h(
    "nav",
    Object.assign(rest, { ref, "aria-label": p["aria-label"] || g.strings.breadcrumb, className: cx("ga-crumbs", p.className) }),
    h("ol", { className: "ga-crumbs__list" }, list)
  );
});

export {
  Breadcrumbs
};
//# sourceMappingURL=chunk-GRA6FQCD.mjs.map