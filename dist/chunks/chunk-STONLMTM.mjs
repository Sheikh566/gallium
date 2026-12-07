"use client";
import {
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/renderer/place.ts
import * as React from "react";
import { computePosition, autoUpdate, flip, shift, offset, arrow, size } from "@floating-ui/dom";
var R = React;
function placementOf(side, align) {
  return align === "center" ? side : side + "-" + align;
}
function usePlacement(open, anchor, floating, o) {
  const want = { side: o.side || "bottom", align: o.align || "center" };
  const [placed, setPlaced] = R.useState(want);
  const opts = useLatest(o);
  useIsoLayoutEffect(() => {
    const a = anchor.current, f = floating.current;
    if (!open || !a || !f) return;
    let alive = true;
    f.style.position = "fixed";
    const update = () => {
      const q = opts.current, pad = q.padding == null ? 8 : q.padding;
      const mw = [offset(q.gap == null ? 8 : q.gap), flip({ padding: pad }), shift({ padding: pad })];
      if (q.matchWidth || q.fitHeight) {
        mw.push(size({
          padding: pad,
          apply({ rects, availableHeight }) {
            if (q.matchWidth) f.style.minWidth = rects.reference.width + "px";
            if (q.fitHeight) f.style.maxHeight = Math.max(120, Math.floor(availableHeight)) + "px";
          }
        }));
      }
      const ar = q.arrow && q.arrow.current;
      if (ar) mw.push(arrow({ element: ar, padding: 14 }));
      computePosition(a, f, { strategy: "fixed", placement: placementOf(q.side || "bottom", q.align || "center"), middleware: mw }).then((r) => {
        if (!alive) return;
        f.style.left = Math.round(r.x) + "px";
        f.style.top = Math.round(r.y) + "px";
        const parts = r.placement.split("-"), side = parts[0], align = parts[1] || "center";
        const ad = r.middlewareData.arrow, av = ad ? side === "top" || side === "bottom" ? ad.x : ad.y : void 0;
        const arrowPx = av == null ? void 0 : Math.round(av);
        setPlaced((prev) => prev.side === side && prev.align === align && prev.arrow === arrowPx ? prev : { side, align, arrow: arrowPx });
      });
    };
    const stop = autoUpdate(a, f, update);
    return () => {
      alive = false;
      stop();
    };
  }, [open, o.side, o.align, o.gap, o.padding, o.matchWidth, o.fitHeight]);
  return placed;
}

export {
  usePlacement
};
//# sourceMappingURL=chunk-STONLMTM.mjs.map