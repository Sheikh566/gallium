"use client";
import {
  Toast
} from "./chunk-MQR2ZGTE.mjs";
import {
  MODAL_CLOSE,
  MODAL_OPEN,
  getActiveModal
} from "./chunk-IKS4OKJ2.mjs";
import {
  Button
} from "./chunk-PY555GEJ.mjs";
import {
  useGallium
} from "./chunk-DGWLZX2Y.mjs";
import {
  cx,
  h,
  omit,
  useForkRef,
  useIsoLayoutEffect
} from "./chunk-L5JDR3PL.mjs";

// src/components/toastStore.ts
var list = [];
var counter = 0;
var listeners = /* @__PURE__ */ new Set();
function emit() {
  listeners.forEach((fn) => fn());
}
function set(next) {
  list = next;
  emit();
}
function subscribe(fn) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function getToasts() {
  return list;
}
var EMPTY = [];
function getServerToasts() {
  return EMPTY;
}
function durationFor(r) {
  if (r.duration !== void 0) return r.duration;
  return r.tone === "loading" ? Infinity : r.tone === "error" ? 8e3 : 5e3;
}
function patch(r, o) {
  const n = Object.assign({}, r);
  if ("message" in o) n.message = o.message;
  if (o.tone !== void 0) n.tone = o.tone;
  if ("duration" in o) n.duration = o.duration;
  if ("action" in o) n.action = o.action;
  if ("onDismiss" in o) n.onDismiss = o.onDismiss;
  if (o.dismissible !== void 0) n.dismissible = o.dismissible;
  return n;
}
function add(message, o = {}) {
  const id = o.id != null ? String(o.id) : "ga-toast-" + ++counter;
  if (typeof document === "undefined") return id;
  const old = list.find((r2) => r2.id === id);
  if (old) {
    set(list.map((r2) => r2.id === id ? Object.assign(patch(r2, Object.assign({}, o, { message })), { open: true }) : r2));
    return id;
  }
  const r = {
    id,
    message,
    tone: o.tone || "neutral",
    duration: o.duration,
    action: o.action,
    onDismiss: o.onDismiss,
    dismissible: o.dismissible !== false,
    open: true
  };
  set(list.concat(r));
  return id;
}
var maxShown = 0;
function setMaxShown(n) {
  maxShown = n;
  if (n === 0 && list.some((r) => !r.open)) set(list.filter((r) => r.open));
}
function dismiss(id) {
  const vis = Math.min(list.length, maxShown);
  const fire = [];
  const next = [];
  list.forEach((r, i) => {
    if (id !== void 0 && r.id !== id) {
      next.push(r);
      return;
    }
    if (!r.open) {
      next.push(r);
      return;
    }
    if (r.onDismiss) fire.push(r.onDismiss);
    if (i < vis) next.push(Object.assign({}, r, { open: false }));
  });
  if (fire.length || next.length !== list.length || next.some((r, i) => r !== list[i])) set(next);
  fire.forEach((fn) => fn());
}
function remove(id) {
  if (list.some((r) => r.id === id)) set(list.filter((r) => r.id !== id));
}
function update(id, o) {
  if (!list.some((r) => r.id === id)) return;
  set(list.map((r) => r.id === id ? patch(r, o) : r));
}
var tone = (t) => (m, o) => add(m, Object.assign({}, o, { tone: t }));
var toast = Object.assign((message, opts) => add(message, opts), {
  success: tone("success"),
  error: tone("error"),
  warning: tone("warning"),
  loading: tone("loading"),
  update,
  dismiss,
  promise(promise, msgs, opts = {}) {
    const id = add(msgs.loading, Object.assign({}, opts, { tone: "loading", duration: void 0 }));
    const say = (m, v) => typeof m === "function" ? m(v) : m;
    promise.then(
      (v) => update(id, { message: say(msgs.success, v), tone: "success", duration: opts.duration }),
      (e) => update(id, { message: say(msgs.error, e), tone: "error", duration: opts.duration })
    );
    return promise;
  }
});

// src/components/Toaster.ts
import * as React from "react";
import { createPortal } from "react-dom";
var R = React;
var Toaster = R.forwardRef(function Toaster2(p, ref) {
  const g = useGallium();
  const list2 = R.useSyncExternalStore(subscribe, getToasts, getServerToasts);
  const max = Math.max(1, Math.floor(p.max == null ? 3 : p.max));
  const placement = p.placement || "bottom-end";
  useIsoLayoutEffect(() => {
    setMaxShown(max);
  }, [max]);
  R.useEffect(() => () => {
    setMaxShown(0);
  }, []);
  const sec = R.useRef(null), fork = useForkRef(sec, ref);
  const [modal, setModal] = R.useState(null);
  useIsoLayoutEffect(() => {
    const sync = () => {
      setModal(getActiveModal());
    };
    sync();
    document.addEventListener(MODAL_OPEN, sync);
    document.addEventListener(MODAL_CLOSE, sync);
    return () => {
      document.removeEventListener(MODAL_OPEN, sync);
      document.removeEventListener(MODAL_CLOSE, sync);
    };
  }, []);
  useIsoLayoutEffect(() => {
    const el = sec.current;
    if (!el || typeof el.showPopover !== "function") return;
    el.setAttribute("popover", "manual");
    const raise = () => {
      try {
        if (el.matches(":popover-open")) el.hidePopover();
        el.showPopover();
      } catch (e) {
      }
    };
    raise();
    document.addEventListener(MODAL_OPEN, raise);
    return () => {
      document.removeEventListener(MODAL_OPEN, raise);
      try {
        el.hidePopover();
      } catch (e) {
      }
    };
  }, [modal]);
  const shown = list2.slice(0, max);
  R.useEffect(() => {
    getToasts().slice(max).forEach((r) => {
      if (!r.open) remove(r.id);
    });
  }, [list2, max]);
  const rest = omit(p, ["placement", "max", "gap", "alloy", "className", "style"]);
  const region = h(
    "section",
    Object.assign(rest, {
      ref: fork,
      "aria-label": p["aria-label"] || g.strings.notifications,
      "data-placement": placement,
      className: cx("ga-toaster", "ga-toaster--" + placement, p.className),
      style: Object.assign({ "--ga-toaster-gap": (p.gap == null ? 12 : p.gap) + "px" }, p.style)
    }),
    h("ol", { className: "ga-toaster__list" }, shown.map((r) => h(
      "li",
      { key: r.id, className: "ga-toaster__item", "data-toast-id": r.id },
      h(Toast, {
        children: r.message,
        open: r.open,
        tone: r.tone,
        duration: durationFor(r),
        alloy: p.alloy,
        dismissible: r.dismissible,
        onDismiss: () => dismiss(r.id),
        onClosed: () => remove(r.id),
        action: r.action ? h(Button, {
          variant: "quiet",
          size: "sm",
          className: "ga-toast__action",
          children: r.action.label,
          onClick: () => {
            const a = r.action;
            a && a.onClick();
            dismiss(r.id);
          }
        }) : null
      })
    )))
  );
  return modal && modal.isConnected ? createPortal(region, modal) : region;
});

export {
  toast,
  Toaster
};
//# sourceMappingURL=chunk-CQZQ7RT6.mjs.map