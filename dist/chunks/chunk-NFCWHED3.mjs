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
} from "./chunk-FXQP2AB4.mjs";
import {
  fill,
  useGallium
} from "./chunk-I4LJLY42.mjs";
import {
  cx,
  h,
  localPoint,
  nextSeed,
  omit,
  useForkRef,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Pagination.ts
import * as React from "react";
var R = React;
function range(a, b) {
  const r = [];
  for (let i = a; i <= b; i++) r.push(i);
  return r;
}
function pageItems(page, count, siblings = 1, boundaries = 1) {
  if (count < 1) return [];
  const start = range(1, Math.min(boundaries, count));
  const end = range(Math.max(count - boundaries + 1, boundaries + 1), count);
  const sibStart = Math.max(Math.min(page - siblings, count - boundaries - siblings * 2 - 1), boundaries + 2);
  const sibEnd = Math.min(Math.max(page + siblings, boundaries + siblings * 2 + 2), end.length > 0 ? end[0] - 2 : count - 1);
  const out = start.slice();
  if (sibStart > boundaries + 2) out.push("start-ellipsis");
  else if (boundaries + 1 < count - boundaries) out.push(boundaries + 1);
  out.push(...range(sibStart, sibEnd));
  if (sibEnd < count - boundaries - 1) out.push("end-ellipsis");
  else if (count - boundaries > boundaries) out.push(count - boundaries);
  out.push(...end);
  const seen = {};
  return out.filter((x) => seen[x] ? false : seen[x] = true);
}
var Pagination = R.forwardRef(function Pagination2(p, ref) {
  const g = useGallium();
  const count = Math.max(0, Math.floor(p.count || 0));
  const ctrl = p.page !== void 0;
  const st = R.useState(p.defaultPage || 1);
  const page = Math.max(1, Math.min(count || 1, ctrl ? p.page : st[0]));
  const items = pageItems(page, count, p.siblings == null ? 1 : Math.max(0, p.siblings), p.boundaries == null ? 1 : Math.max(0, p.boundaries));
  const host = R.useRef(null), cvs = R.useRef(null), cur = R.useRef(null), pr = useLatest(p);
  const M = useModel(() => {
    const M2 = {
      bleed: 16,
      rip: [],
      seed: nextSeed() * 6.7 % 83,
      page: -1,
      cy: 18,
      r: 18,
      rest: 1,
      has: false,
      L: new Spring(0, LEAD[0], LEAD[1]),
      Rr: new Spring(0, TRAIL[0], TRAIL[1]),
      measure: (snap) => {
        const b = cur.current, hs = host.current;
        if (!b || !hs) {
          M2.has = false;
          M2.wake && M2.wake();
          return;
        }
        let x = 0, y = 0, n = b;
        while (n && n !== hs) {
          x += n.offsetLeft;
          y += n.offsetTop;
          n = n.offsetParent;
          if (n && !hs.contains(n)) break;
        }
        M2.r = b.offsetHeight / 2;
        M2.cy = y + M2.r;
        const l = x + M2.r, r = x + b.offsetWidth - M2.r;
        M2.rest = Math.max(1, r - l);
        if (snap || !M2.has) {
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
        M2.has = true;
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
        if (!M2.has || !M2.r) return { prims: [] };
        const l = M2.L.x, r = Math.max(M2.Rr.x, l), len = r - l + 2 * M2.r, rest2 = M2.rest + 2 * M2.r;
        const thin = Math.sqrt(Math.min(1, rest2 / Math.max(len, 1)));
        return {
          prims: [[1, B + l, B + M2.cy, B + r, B + M2.cy, M2.r, 0.9 * Math.max(0.55, thin), Math.min(12, M2.r * 0.42), 0, 0.1, 0, 0]],
          k: 6,
          ripples: M2.rip,
          wobble: 0.5,
          seed: M2.seed,
          sag: 2e-4,
          center: [B + (l + r) / 2, B + M2.cy],
          shadow: 0.8,
          alloy: pr.current.alloy || M2.alloy
        };
      }
    };
    return M2;
  });
  M.alloy = g.alloy;
  useIsoLayoutEffect(() => {
    const first = M.page < 0;
    if (M.page !== page || first) {
      M.page = page;
      M.measure(first);
    }
  });
  const live = useMetal(host, cvs, M, [p.alloy || g.alloy]);
  function go(n) {
    if (n < 1 || n > count || n === page) return;
    if (!ctrl) st[1](n);
    p.onChange && p.onChange(n);
  }
  function ripple(e) {
    if (!host.current) return;
    const l = localPoint(host.current, e);
    addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, 1.2);
    M.wake && M.wake();
  }
  const pageLabel = p.pageLabel || ((n) => fill(g.strings.page, n));
  function control(n, key, content, label, cls, current, off) {
    const props = {
      key,
      className: cx("ga-pagination__btn", cls, current && "is-current"),
      "aria-label": label,
      "aria-current": current ? "page" : void 0,
      "data-state": current ? "active" : void 0,
      onPointerDown: ripple
    };
    if (current) props.ref = (el) => {
      cur.current = el;
    };
    if (p.href) {
      if (off) return h("a", Object.assign(props, { role: "link", "aria-disabled": true, "data-disabled": "" }), content);
      return h("a", Object.assign(props, { href: p.href(n), onClick: () => {
        go(n);
      } }), content);
    }
    return h("button", Object.assign(props, { type: "button", disabled: off || void 0, "data-disabled": off ? "" : void 0, onClick: () => {
      go(n);
    } }), content);
  }
  const prevLabel = p.previousLabel || g.strings.previousPage, nextLabel = p.nextLabel || g.strings.nextPage;
  const chevron = (d) => h(
    "svg",
    { className: "ga-pagination__chevron", width: 20, height: 20, viewBox: "0 0 20 20", "aria-hidden": true, focusable: "false" },
    h("path", { d: d === "prev" ? "M12.5 4.5 7 10l5.5 5.5" : "M7.5 4.5 13 10l-5.5 5.5", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
  );
  const fork = useForkRef(host, ref);
  if (!items.length) cur.current = null;
  const rest = omit(p, [
    "page",
    "defaultPage",
    "onChange",
    "count",
    "siblings",
    "boundaries",
    "href",
    "previousLabel",
    "nextLabel",
    "pageLabel",
    "alloy",
    "className",
    "aria-label"
  ]);
  return h(
    "nav",
    Object.assign(rest, {
      ref: fork,
      "aria-label": p["aria-label"] || g.strings.pagination,
      className: cx("ga-pagination", !live && "ga-flat", p.className)
    }),
    metalCanvas(cvs),
    h(
      "ul",
      { className: "ga-pagination__list" },
      h("li", { key: "prev", className: "ga-pagination__item" }, control(page - 1, "prev", chevron("prev"), prevLabel, "ga-pagination__btn--prev", false, page <= 1)),
      items.map((it) => typeof it === "number" ? h("li", { key: it, className: "ga-pagination__item" }, control(it, "p" + it, it, pageLabel(it), "ga-pagination__btn--page", it === page, false)) : h("li", { key: it, className: "ga-pagination__item ga-pagination__item--gap", "aria-hidden": true }, h("span", { className: "ga-pagination__gap" }, "\u2026"))),
      h("li", { key: "next", className: "ga-pagination__item" }, control(page + 1, "next", chevron("next"), nextLabel, "ga-pagination__btn--next", false, page >= count))
    )
  );
});

export {
  Pagination
};
//# sourceMappingURL=chunk-NFCWHED3.mjs.map