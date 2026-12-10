"use client";
import {
  usePlacement
} from "./chunk-STONLMTM.mjs";
import {
  Button
} from "./chunk-C3OVBC4B.mjs";
import {
  useSurfaceAlloy
} from "./chunk-R5ZV37IA.mjs";
import {
  LEAD,
  RM,
  Spring,
  TRAIL,
  addRipple,
  metalCanvas,
  ripplesAlive,
  useConst,
  useMetal,
  useModel
} from "./chunk-JRF33ZPT.mjs";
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
  useIsoLayoutEffect
} from "./chunk-L5JDR3PL.mjs";

// src/components/Menu.ts
import * as React from "react";
var R = React;
function useTypeahead() {
  const buf = R.useRef(""), timer = R.useRef(0);
  R.useEffect(() => () => {
    clearTimeout(timer.current);
  }, []);
  return useConst(() => ({
    typing: () => buf.current !== "",
    match: (ch, texts, from, ok) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        buf.current = "";
      }, 500);
      const s = buf.current += ch.toLowerCase();
      const same = s.split("").every((c) => c === s[0]), q = same ? s[0] : s, n = texts.length;
      const start = same || from < 0 ? from + 1 : from;
      for (let k = 0; k < n; k++) {
        const i = ((start + k) % n + n) % n;
        if (ok(i) && (texts[i] || "").trim().toLowerCase().indexOf(q) === 0) return i;
      }
      return -1;
    }
  }));
}
function printable(e) {
  return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
}
var CHECK = h(
  "svg",
  { viewBox: "0 0 16 16", width: 16, height: 16, fill: "none", "aria-hidden": true, focusable: "false" },
  h("path", { d: "M3.5 8.5l3 3 6-7", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" })
);
var DOT = h(
  "svg",
  { viewBox: "0 0 16 16", width: 16, height: 16, "aria-hidden": true, focusable: "false" },
  h("circle", { cx: 8, cy: 8, r: 3.5, fill: "currentColor" })
);
function isRow(it) {
  return !!it && !("separator" in it) && !("group" in it);
}
var PANEL_OPEN = { display: "flex", flexDirection: "column" };
var LIST = { position: "relative", zIndex: 1, flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain" };
function rowBox(el, sc) {
  let top = 0, left = 0, n = el;
  while (n && n !== sc) {
    top += n.offsetTop;
    left += n.offsetLeft;
    const next = n.offsetParent;
    if (!next || !sc.contains(next)) {
      top -= sc.offsetTop;
      left -= sc.offsetLeft;
      break;
    }
    n = next;
  }
  return { top, left };
}
var Menu = R.forwardRef(function Menu2(p, ref) {
  const g = useGallium();
  const items = p.items || [];
  const ctrl = p.open !== void 0;
  const st = R.useState(!!p.defaultOpen);
  const open = ctrl ? !!p.open : st[0];
  const [active, setActive] = R.useState(-1);
  const baseId = R.useId();
  const wrap = R.useRef(null), trig = R.useRef(null), host = R.useRef(null), cvs = R.useRef(null);
  const list = R.useRef(null);
  const rows = R.useRef([]), picking = R.useRef(0), pending = R.useRef(null);
  const ta = useTypeahead();
  const M = useModel(() => {
    const M2 = {
      bleed: 12,
      rip: [],
      seed: nextSeed() * 2.3 % 41,
      idx: -1,
      top: new Spring(0, LEAD[0], LEAD[1]),
      bot: new Spring(0, TRAIL[0], TRAIL[1]),
      grow: new Spring(0, 300, 0.45),
      x0: 6,
      x1: 100,
      v0: 0,
      v1: 1e5,
      floorEl: () => host.current,
      aim: (i, snap) => {
        const el = rows.current[i], sc = list.current;
        if (!el || !sc) {
          M2.grow.t = 0;
          M2.wake && M2.wake();
          return;
        }
        const r = rowBox(el, sc), t = sc.offsetTop - sc.scrollTop + r.top, b = t + el.offsetHeight;
        M2.v0 = sc.offsetTop;
        M2.v1 = sc.offsetTop + (sc.clientHeight || 1e5);
        M2.x0 = sc.offsetLeft + r.left;
        M2.x1 = M2.x0 + el.offsetWidth;
        if (snap || M2.grow.x < 0.05) {
          M2.top.snap(t);
          M2.bot.snap(b);
        } else if (t > M2.top.t) {
          M2.bot.set(LEAD[0], LEAD[1]);
          M2.top.set(TRAIL[0], TRAIL[1]);
          M2.top.t = t;
          M2.bot.t = b;
        } else {
          M2.top.set(LEAD[0], LEAD[1]);
          M2.bot.set(TRAIL[0], TRAIL[1]);
          M2.top.t = t;
          M2.bot.t = b;
        }
        M2.grow.t = 1;
        M2.wake && M2.wake();
      },
      onResize: () => {
        if (M2.idx >= 0) M2.aim(M2.idx, true);
      },
      step: (dt, now) => {
        const a = M2.top.step(dt), b = M2.bot.step(dt), c = M2.grow.step(dt), d = ripplesAlive(M2.rip, now);
        return a || b || c || d;
      },
      scene: (w, hh, B) => {
        const gr = Math.max(0, M2.grow.x);
        if (gr < 0.02) return { prims: [] };
        const t = Math.max(M2.v0, Math.min(M2.top.x, M2.bot.x)), b = Math.min(M2.v1, Math.max(M2.top.x, M2.bot.x));
        if (b - t < 4) return { prims: [] };
        const cy = B + (t + b) / 2, hy = (b - t) / 2 * Math.min(gr, 1.1), hx = (M2.x1 - M2.x0) / 2 * Math.min(1, 0.6 + 0.4 * gr);
        const rest2 = (rows.current[M2.idx] ? rows.current[M2.idx].offsetHeight : 36) / 2, thin = Math.sqrt(Math.min(1, rest2 / Math.max(hy, 1)));
        return { prims: [[0, B + (M2.x0 + M2.x1) / 2, cy, hx, hy, Math.min(hy, 14), 0.9 * Math.max(0.6, thin), 10, 0, 0, 0, 0]], k: 4, ripples: M2.rip, seed: M2.seed, center: [B + w / 2, cy], shadow: 0.7 };
      }
    };
    return M2;
  });
  const alloy = useSurfaceAlloy(p.alloy, M);
  const placed = usePlacement(open, trig, host, { side: p.side || "bottom", align: p.align === "end" ? "end" : "start", gap: 10, fitHeight: true });
  useIsoLayoutEffect(() => {
    if (!open) {
      M.idx = -1;
      M.grow.snap(0);
      if (active !== -1) setActive(-1);
      return;
    }
    const sc = list.current, el = rows.current[active];
    if (sc && el) {
      const top = rowBox(el, sc).top;
      if (top < sc.scrollTop) sc.scrollTop = top;
      else if (top + el.offsetHeight > sc.scrollTop + sc.clientHeight) sc.scrollTop = top + el.offsetHeight - sc.clientHeight;
    }
    if (M.idx !== active) {
      const first = M.idx < 0;
      M.idx = active;
      M.aim(active, first);
    }
  });
  function setOpen(v) {
    if (v === open) return;
    if (!ctrl) st[1](v);
    p.onOpenChange && p.onOpenChange(v);
  }
  R.useEffect(() => {
    if (!open) return;
    function onDoc(e) {
      if (!wrap.current || wrap.current.contains(e.target)) return;
      if (picking.current) {
        clearTimeout(picking.current);
        picking.current = 0;
        const f = pending.current;
        pending.current = null;
        close(false);
        if (f) f();
        return;
      }
      close(false);
    }
    document.addEventListener("pointerdown", onDoc);
    return () => {
      document.removeEventListener("pointerdown", onDoc);
    };
  });
  R.useEffect(() => {
    if (open && active >= 0 && rows.current[active]) rows.current[active].focus({ preventScroll: true });
  }, [open, active]);
  R.useEffect(() => () => {
    clearTimeout(picking.current);
  }, []);
  R.useEffect(() => {
    if (open || !picking.current) return;
    clearTimeout(picking.current);
    picking.current = 0;
    const f = pending.current;
    pending.current = null;
    if (f) f();
  }, [open]);
  const live = useMetal(host, cvs, M, [alloy]);
  function enabled(i) {
    const it = items[i];
    return isRow(it) && !it.disabled;
  }
  function move(from, d) {
    const n = items.length;
    for (let k = 1; k <= n; k++) {
      const i = (from + d * k + n * 4) % n;
      if (enabled(i)) return i;
    }
    return enabled(from) ? from : -1;
  }
  function trigEl() {
    return trig.current && trig.current.querySelector("[aria-haspopup]");
  }
  function openWith(i) {
    setOpen(true);
    setActive(i);
  }
  function close(refocus) {
    setOpen(false);
    setActive(-1);
    const b = refocus && trigEl();
    if (b) b.focus();
  }
  function pick(i) {
    if (!enabled(i) || picking.current) return;
    const it = items[i];
    const el = rows.current[i];
    const sc = list.current;
    if (el && sc) {
      const r = rowBox(el, sc);
      addRipple(M.rip, M.bleed + sc.offsetLeft + r.left + el.offsetWidth / 2, M.bleed + sc.offsetTop - sc.scrollTop + r.top + el.offsetHeight / 2, 1.6);
      M.wake && M.wake();
    }
    const checkable = it.type === "checkbox" || it.type === "radio";
    const fire = () => {
      if (it.type === "checkbox") it.onCheckedChange && it.onCheckedChange(!it.checked);
      else if (it.type === "radio" && !it.checked) it.onCheckedChange && it.onCheckedChange(true);
      it.onSelect && it.onSelect();
    };
    if (!(it.closeOnSelect != null ? it.closeOnSelect : !checkable)) {
      fire();
      return;
    }
    pending.current = fire;
    picking.current = setTimeout(() => {
      picking.current = 0;
      pending.current = null;
      close(true);
      fire();
    }, RM ? 0 : 140);
  }
  function texts() {
    return items.map((it, i) => {
      if (!isRow(it)) return "";
      if (it.textValue != null) return it.textValue;
      if (typeof it.label === "string" || typeof it.label === "number") return String(it.label);
      const el = rows.current[i], lab = el && (el.querySelector(".ga-menu__label") || el);
      return lab && lab.textContent && lab.textContent.trim() || "";
    });
  }
  function onTrigKey(e) {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      close(true);
    } else if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openWith(move(-1, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openWith(move(0, -1));
    }
  }
  function onTrigClick() {
    if (open) close(false);
    else openWith(-1);
  }
  function onMenuKey(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive(move(active, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(move(active, -1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(move(-1, 1));
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(move(0, -1));
    } else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") {
      close(false);
    } else if (e.key === "Enter" || e.key === " " && !ta.typing()) {
      e.preventDefault();
      pick(active);
    } else if (printable(e)) {
      e.preventDefault();
      const i = ta.match(e.key, texts(), active, enabled);
      if (i >= 0) setActive(i);
    }
  }
  const own = p.trigger;
  const trigId = own && own.props && own.props.id || baseId + "-trigger";
  const aria = { id: trigId, "aria-haspopup": "menu", "aria-expanded": open, "aria-controls": baseId };
  const trigger = own ? R.cloneElement(own, Object.assign({}, aria, { onClick: chain(onTrigClick, own.props.onClick), onKeyDown: chain(onTrigKey, own.props.onKeyDown) })) : h(Button, Object.assign({ variant: p.variant || "liquid", size: p.size || g.size, onClick: onTrigClick, onKeyDown: onTrigKey }, aria), p.label);
  const named = p["aria-label"] || (typeof p.label === "string" ? p.label : void 0);
  const checks = items.some((it) => isRow(it) && (it.type === "checkbox" || it.type === "radio"));
  function row(it, i) {
    const role = it.type === "checkbox" ? "menuitemcheckbox" : it.type === "radio" ? "menuitemradio" : "menuitem";
    const checkable = role !== "menuitem";
    return h("div", {
      key: i,
      id: baseId + "-i" + i,
      role,
      tabIndex: -1,
      "aria-disabled": it.disabled || void 0,
      "aria-checked": checkable ? !!it.checked : void 0,
      "data-state": checkable ? it.checked ? "checked" : "unchecked" : void 0,
      "data-disabled": it.disabled ? "" : void 0,
      ref: (el) => {
        rows.current[i] = el;
      },
      className: cx("ga-menu__item", i === active && "is-active", it.tone === "rust" && "ga-menu__item--rust"),
      onPointerMove: () => {
        if (i !== active && enabled(i)) setActive(i);
      },
      onClick: () => {
        pick(i);
      }
    }, p.renderItem ? p.renderItem(it, { active: i === active, checked: !!it.checked }) : [
      checks ? h("span", { key: "c", className: "ga-menu__check", "aria-hidden": true }, it.checked ? it.type === "radio" ? DOT : it.type === "checkbox" ? CHECK : null : null) : null,
      it.icon ? h("span", { key: "i", className: "ga-menu__icon", "aria-hidden": true }, it.icon) : null,
      h("span", { key: "l", className: "ga-menu__label" }, it.label),
      it.hint ? h("span", { key: "h", className: "ga-menu__hint" }, it.hint) : null
    ]);
  }
  const body = [];
  let grp = null;
  const flush = () => {
    if (!grp) return;
    body.push(h(
      "div",
      { key: grp.id, role: "group", "aria-labelledby": grp.id, className: "ga-menu__groupbox" },
      h("div", { id: grp.id, className: "ga-menu__group", "aria-hidden": true }, grp.label),
      grp.kids
    ));
    grp = null;
  };
  items.forEach((it, i) => {
    if ("separator" in it) {
      flush();
      body.push(h("div", { key: "sep" + i, role: "separator", className: "ga-menu__sep" }));
    } else if ("group" in it) {
      flush();
      grp = { id: baseId + "-g" + i, label: it.group, kids: [] };
    } else {
      const r = row(it, i);
      if (grp) grp.kids.push(r);
      else body.push(r);
    }
  });
  flush();
  const fork = useForkRef(wrap, ref);
  const rest = omit(p, ["label", "trigger", "items", "variant", "size", "align", "side", "open", "defaultOpen", "onOpenChange", "alloy", "className", "aria-label", "renderItem"]);
  return h(
    "div",
    Object.assign(rest, { ref: fork, className: cx("ga-menu", p.className), "data-state": open ? "open" : "closed" }),
    h("span", { ref: trig, className: "ga-menu__trigger" }, trigger),
    h(
      "div",
      {
        ref: host,
        id: baseId,
        role: "menu",
        "aria-label": named,
        "aria-labelledby": named ? void 0 : trigId,
        hidden: !open,
        "data-state": open ? "open" : "closed",
        "data-side": placed.side,
        style: open ? PANEL_OPEN : void 0,
        className: cx("ga-menu__panel", !live && "ga-flat"),
        onKeyDown: onMenuKey
      },
      metalCanvas(cvs),
      h("div", { ref: list, role: "none", className: "ga-menu__list", style: LIST, onScroll: () => {
        if (M.idx >= 0) M.aim(M.idx, true);
      } }, body)
    )
  );
});

export {
  useTypeahead,
  printable,
  Menu
};
//# sourceMappingURL=chunk-6VRLUOP5.mjs.map