"use client";
import {
  Spinner
} from "./chunk-PUT2FLZL.mjs";
import {
  useSurfaceAlloy
} from "./chunk-R5ZV37IA.mjs";
import {
  Spring,
  addRipple,
  animating,
  metalCanvas,
  ripplesAlive,
  useConst,
  useMetal,
  useModel
} from "./chunk-6RA65QUN.mjs";
import {
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  chain,
  cx,
  h,
  nextSeed,
  omit,
  useForkRef,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Toast.ts
import * as React from "react";
var R = React;
function useCountdown(open, duration, tone, fire) {
  const T = useConst(() => ({ left: 0, at: 0, id: null, hover: false, focus: false, hidden: false, on: false }));
  const fr = useLatest(fire);
  const stop = () => {
    if (T.id) {
      clearTimeout(T.id);
      T.id = null;
      T.left -= Date.now() - T.at;
    }
  };
  const sync = () => {
    if (!T.on || T.hover || T.focus || T.hidden) {
      stop();
      return;
    }
    if (T.id) return;
    T.at = Date.now();
    T.id = setTimeout(() => {
      T.id = null;
      T.on = false;
      fr.current();
    }, Math.max(0, T.left));
  };
  R.useEffect(() => {
    if (T.id) {
      clearTimeout(T.id);
      T.id = null;
    }
    T.on = open && typeof duration === "number" && duration > 0 && isFinite(duration);
    T.left = duration || 0;
    sync();
    return () => {
      if (T.id) {
        clearTimeout(T.id);
        T.id = null;
      }
    };
  }, [open, duration, tone]);
  R.useEffect(() => {
    const doc = document;
    const vis = () => {
      T.hidden = doc.visibilityState === "hidden";
      sync();
    };
    vis();
    doc.addEventListener("visibilitychange", vis);
    return () => doc.removeEventListener("visibilitychange", vis);
  }, []);
  return {
    hover: (v) => {
      T.hover = v;
      sync();
    },
    focus: (v) => {
      T.focus = v;
      sync();
    }
  };
}
var closeIcon = () => h(
  "svg",
  { viewBox: "0 0 16 16", width: 16, height: 16, "aria-hidden": true },
  h("path", { d: "M4 4l8 8M12 4l-8 8", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", fill: "none" })
);
var Toast = R.forwardRef(function Toast2(p, ref) {
  const g = useGallium();
  const open = p.open !== false;
  const tone = p.tone || "neutral";
  const [shown, setShown] = R.useState(open);
  const host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
  const fork = useForkRef(host, ref);
  const M = useModel(() => {
    const M2 = {
      bleed: 26,
      open,
      rip: [],
      seed: nextSeed() * 3.3 % 47,
      fired: !open,
      tone,
      spread: new Spring(0, 150, 0.5),
      pending: () => !M2.open && !M2.fired,
      land: () => {
        const el = host.current;
        if (el) addRipple(M2.rip, M2.bleed + el.offsetHeight / 2, M2.bleed + el.offsetHeight / 2, 2.2);
      },
      step: (dt, now) => {
        const a = M2.spread.step(dt), b = ripplesAlive(M2.rip, now);
        if (!M2.open && !a && !M2.fired && M2.spread.x <= 1e-3) {
          M2.fired = true;
          setTimeout(() => {
            if (M2.open) {
              M2.fired = false;
              return;
            }
            setShown(false);
            pr.current.onClosed && pr.current.onClosed();
          }, 0);
        }
        return a || b;
      },
      scene: (w, hh, B) => {
        const e = Math.max(0, M2.spread.x), e1 = Math.min(e, 1), y = B + hh / 2, r0 = 8 * Math.min(1, e * 6);
        const x0 = B + hh / 2, cx0 = x0 + (B + w / 2 - x0) * e1;
        const hx = r0 + (w / 2 - r0) * e, hy = r0 + (hh / 2 - r0) * Math.min(e, 1.06);
        if (r0 < 0.3) return { prims: [] };
        return {
          prims: [[0, cx0, y, hx, hy, hy, 0.95, 12, 0, 0.12, 0, 0]],
          k: 6,
          ripples: M2.rip,
          wobble: 0.8,
          seed: M2.seed,
          sag: 2e-4,
          center: [B + w / 2, y]
        };
      }
    };
    return M2;
  });
  const alloy = useSurfaceAlloy(p.alloy, M);
  if (M.open !== open) {
    M.open = open;
    if (open) {
      M.fired = false;
      if (!shown) setShown(true);
      M.land();
    }
    M.spread.t = open ? 1 : 0;
    M.wake && M.wake();
  }
  R.useEffect(() => {
    if (open) {
      M.spread.t = 1;
      M.land();
      M.wake && M.wake();
    }
  }, []);
  R.useEffect(() => {
    if (M.tone === tone) return;
    M.tone = tone;
    if (M.open) {
      M.land();
      M.wake && M.wake();
    }
  }, [tone]);
  const live = useMetal(host, cvs, M, [alloy]);
  R.useEffect(() => {
    if (!open && !M.fired && !animating(live)) {
      M.fired = true;
      M.spread.snap(0);
      setShown(false);
      pr.current.onClosed && pr.current.onClosed();
    }
  }, [open, live]);
  const timer = useCountdown(open, p.duration, tone, () => {
    pr.current.onDismiss && pr.current.onDismiss();
  });
  const rest = omit(p, [
    "children",
    "open",
    "onDismiss",
    "onClosed",
    "action",
    "duration",
    "tone",
    "dismissible",
    "alloy",
    "className",
    "onPointerEnter",
    "onPointerLeave",
    "onFocus",
    "onBlur"
  ]);
  const err = tone === "error";
  const mark = tone === "loading" ? h("span", { className: "ga-toast__mark ga-toast__spin", "aria-hidden": true }, h(Spinner, { size: 22, alloy: p.alloy })) : tone !== "neutral" ? h("span", { className: "ga-toast__mark ga-toast__dot", "aria-hidden": true }) : null;
  return h(
    "div",
    Object.assign(rest, {
      ref: fork,
      role: err ? "alert" : "status",
      "aria-live": err ? "assertive" : "polite",
      "aria-atomic": true,
      "data-state": open ? "open" : "closed",
      "data-tone": tone,
      className: cx("ga-toast", "ga-toast--" + tone, open && "is-open", !open && !shown && "is-closed", !live && "ga-flat", p.className),
      onPointerEnter: chain(() => timer.hover(true), p.onPointerEnter),
      onPointerLeave: chain(() => timer.hover(false), p.onPointerLeave),
      onFocus: chain(() => timer.focus(true), p.onFocus),
      onBlur: chain((e) => {
        const to = e.relatedTarget;
        if (!to || !e.currentTarget.contains(to)) timer.focus(false);
      }, p.onBlur)
    }),
    metalCanvas(cvs),
    h(
      "div",
      { className: "ga-toast__body" },
      mark,
      h("span", { className: "ga-toast__msg" }, p.children),
      p.action || null,
      p.onDismiss && p.dismissible !== false ? h("button", { type: "button", className: "ga-toast__close", "aria-label": g.strings.dismiss, onClick: p.onDismiss }, closeIcon()) : null
    )
  );
});

export {
  Toast
};
//# sourceMappingURL=chunk-FXS6YENR.mjs.map