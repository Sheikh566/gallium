"use client";
import {
  useModalShell,
  withTrigger
} from "./chunk-XG5T5S6L.mjs";
import {
  RM,
  Spring,
  addRipple,
  animating,
  metalCanvas,
  ripplesAlive,
  useMetal,
  useModel
} from "./chunk-I5HBUJE3.mjs";
import {
  useGallium
} from "./chunk-DGWLZX2Y.mjs";
import {
  cx,
  h,
  nextSeed,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Dialog.ts
import * as React from "react";
var R = React;
function dialogFrame(p, shell, surface) {
  const size = p.size || "md";
  return withTrigger(shell, h("dialog", shell.attrs({
    className: cx("ga-dialog", "ga-dialog--" + size, shell.open && "is-open", p.className),
    "data-size": size
  }), surface));
}
function surfaceStyle(p) {
  return p.width != null ? { width: p.width } : void 0;
}
function dialogBody(p, shell) {
  const ids = shell.ids;
  return h(
    "div",
    { className: "ga-dialog__body" },
    p.title ? h("h2", { id: ids.title, className: "ga-dialog__title" }, p.title) : null,
    p.description ? h("p", { id: ids.desc, className: "ga-dialog__desc" }, p.description) : null,
    p.children != null && p.children !== false ? h("div", {
      id: ids.content,
      className: "ga-dialog__content",
      onScroll: (e) => e.currentTarget.toggleAttribute("data-scrolled", e.currentTarget.scrollTop > 0)
    }, shell.slot(p.children)) : null,
    p.actions ? h("div", { className: "ga-dialog__actions" }, shell.slot(p.actions)) : null
  );
}
function LiquidDialog(p) {
  const g = useGallium();
  const host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
  const shell = useModalShell(p, p.fref, true);
  const fin = useLatest(shell.finish);
  const M = useModel(() => {
    const M2 = {
      bleed: 30,
      rip: [],
      seed: nextSeed() * 5.9 % 43,
      open: false,
      closing: false,
      spread: new Spring(0, 140, 0.5),
      pending: () => M2.closing,
      step: (dt, now) => {
        const a = M2.spread.step(dt), b = ripplesAlive(M2.rip, now);
        if (M2.closing && !a && M2.spread.x <= 1e-3) {
          M2.closing = false;
          setTimeout(() => {
            fin.current();
          }, 0);
        }
        return a || b;
      },
      scene: (w, hh, B) => {
        const e = Math.max(0, M2.spread.x), e1 = Math.min(e, 1), r0 = 10 * Math.min(1, e * 6);
        if (r0 < 0.3) return { prims: [] };
        const hx = r0 + (w / 2 - r0) * e, hy = r0 + (hh / 2 - r0) * Math.min(e, 1.04), cx0 = B + w / 2, cy0 = B + hh / 2;
        return {
          prims: [[0, cx0, cy0, hx, hy, Math.min(28, hy) * (0.6 + 0.4 * e1) + (1 - e1) * r0, 0.85, 16, 0, 0.16, 0, 0]],
          k: 8,
          ripples: M2.rip,
          wobble: 1.3,
          seed: M2.seed,
          sag: 5e-5,
          center: [cx0, cy0],
          alloy: pr.current.alloy || M2.alloy
        };
      }
    };
    return M2;
  });
  M.alloy = g.alloy;
  if (M.open !== shell.open) {
    M.open = shell.open;
    M.closing = !shell.open && shell.mounted;
    M.spread.t = shell.open ? 1 : 0;
    if (!shell.open && !shell.mounted) M.spread.snap(0);
    M.wake && M.wake();
  }
  R.useEffect(() => {
    if (shell.open && host.current && M.spread.x < 0.01) {
      addRipple(M.rip, M.bleed + host.current.offsetWidth / 2, M.bleed + host.current.offsetHeight / 2, 2.6);
      M.spread.t = 1;
      M.wake && M.wake();
    }
  }, [shell.open]);
  const live = useMetal(host, cvs, M, [p.alloy || g.alloy, p.size, p.width]);
  R.useEffect(() => {
    if (!shell.open && shell.mounted && !animating(live)) {
      M.closing = false;
      M.spread.snap(0);
      fin.current();
    }
  }, [shell.open, shell.mounted, live]);
  return dialogFrame(p, shell, h(
    "div",
    { ref: host, className: cx("ga-dialog__surface", "ga-dialog__surface--liquid", !live && "ga-flat"), style: surfaceStyle(p) },
    metalCanvas(cvs),
    dialogBody(p, shell)
  ));
}
function MatteDialog(p) {
  const shell = useModalShell(p, p.fref, true);
  const fin = useLatest(shell.finish);
  R.useEffect(() => {
    if (!shell.open && shell.mounted) {
      const t = setTimeout(() => {
        fin.current();
      }, RM ? 0 : 220);
      return () => {
        clearTimeout(t);
      };
    }
  }, [shell.open]);
  return dialogFrame(p, shell, h("div", { className: "ga-dialog__surface ga-dialog__surface--matte", style: surfaceStyle(p) }, dialogBody(p, shell)));
}
var Dialog = R.forwardRef(function Dialog2(p, ref) {
  const inner = Object.assign({}, p, { fref: ref });
  return p.surface === "matte" ? h(MatteDialog, inner) : h(LiquidDialog, inner);
});

export {
  Dialog
};
//# sourceMappingURL=chunk-LPZAUAVO.mjs.map