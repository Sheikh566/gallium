"use client";
import {
  useRowBead
} from "./chunk-C6XBXX2E.mjs";
import {
  releaseModal,
  trackModal
} from "./chunk-XG5T5S6L.mjs";
import {
  useSurfaceAlloy
} from "./chunk-R5ZV37IA.mjs";
import {
  metalCanvas,
  useMetal
} from "./chunk-YDQZWHW4.mjs";
import {
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  chain,
  cx,
  h,
  omit,
  useForkRef,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/CommandPalette.ts
import * as React from "react";
var R = React;
var OWN = [
  "open",
  "defaultOpen",
  "onOpenChange",
  "items",
  "shortcut",
  "placeholder",
  "emptyText",
  "label",
  "query",
  "onQueryChange",
  "filter",
  "footer",
  "alloy",
  "className",
  "aria-label"
];
var SEARCH = h(
  "svg",
  { viewBox: "0 0 20 20", width: 18, height: 18, fill: "none", "aria-hidden": true, focusable: "false" },
  h("circle", { cx: 9, cy: 9, r: 5.5, stroke: "currentColor", strokeWidth: 1.5 }),
  h("path", { d: "M13 13l3.5 3.5", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" })
);
function matchCommand(it, q) {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = [it.label, it.description || "", it.group || ""].concat(it.keywords || []).join(" ").toLowerCase();
  return words.every((w) => hay.indexOf(w) >= 0);
}
var CommandPalette = R.forwardRef(function CommandPalette2(p, ref) {
  const g = useGallium();
  const ctrl = p.open !== void 0;
  const st = R.useState(!!p.defaultOpen);
  const open = ctrl ? !!p.open : st[0];
  const openRef = useLatest(open), pr = useLatest(p);
  const qCtrl = p.query !== void 0;
  const [qSt, setQSt] = R.useState("");
  const query = qCtrl ? p.query || "" : qSt;
  const [active, setActive] = R.useState(-1);
  const auto = R.useId();
  const listId = auto + "-list", inputId = auto + "-input";
  const dlg = R.useRef(null), input = R.useRef(null), list = R.useRef(null);
  const rows = R.useRef({}), returnTo = R.useRef(null), down = R.useRef(false);
  const surface = R.useRef(null), cvs = R.useRef(null);
  const bead = useRowBead(surface, list);
  const alloy = useSurfaceAlloy(p.alloy, bead);
  const setOpen = R.useCallback((v) => {
    if (v === openRef.current) return;
    const q = pr.current;
    if (v) {
      const a = document.activeElement;
      returnTo.current = a instanceof HTMLElement && a !== document.body ? a : null;
    }
    if (q.open === void 0) st[1](v);
    q.onOpenChange && q.onOpenChange(v);
  }, []);
  function setQuery(v) {
    if (!qCtrl) setQSt(v);
    const c = pr.current.onQueryChange;
    c && c(v);
  }
  const f = p.filter;
  const { groups, flat, sig } = R.useMemo(() => {
    const matched = (p.items || []).filter((it) => f === false || (f ? f(it, query) : matchCommand(it, query)));
    const groups2 = [];
    const byName = {};
    matched.forEach((it) => {
      const name2 = it.group || "";
      if (!byName[name2]) {
        byName[name2] = { name: name2, items: [] };
        if (name2) groups2.push(byName[name2]);
        else groups2.unshift(byName[name2]);
      }
      byName[name2].items.push(it);
    });
    const flat2 = [];
    groups2.forEach((gr) => {
      gr.items.forEach((it) => {
        flat2.push(it);
      });
    });
    return { groups: groups2, flat: flat2, sig: query + "\0" + flat2.map((it) => it.id).join("\0") };
  }, [p.items, f, query]);
  const ok = (i) => !!flat[i] && !flat[i].disabled;
  function step(from, d) {
    for (let i = from + d; i >= 0 && i < flat.length; i += d) if (ok(i)) return i;
    return ok(from) ? from : -1;
  }
  const first = () => step(-1, 1), last = () => step(flat.length, -1);
  useIsoLayoutEffect(() => {
    setActive(open ? first() : -1);
  }, [sig, open]);
  useIsoLayoutEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open) {
      if (!returnTo.current) {
        const a = document.activeElement;
        returnTo.current = a instanceof HTMLElement && a !== document.body && !d.contains(a) ? a : null;
      }
      if (!d.open) {
        try {
          d.showModal();
        } catch (e) {
          d.setAttribute("open", "");
        }
      }
      trackModal(d);
      if (!qCtrl) setQSt("");
      input.current && input.current.focus();
    } else if (d.open || d.hasAttribute("open")) {
      d.close();
      releaseModal(d);
      const r = returnTo.current;
      returnTo.current = null;
      const a = document.activeElement;
      if (r && r.isConnected && (!a || a === document.body || d.contains(a))) r.focus();
    }
  }, [open]);
  R.useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    function onCancel(e) {
      e.preventDefault();
      setOpen(false);
    }
    function onClose() {
      releaseModal(d);
      if (openRef.current) setOpen(false);
    }
    d.addEventListener("cancel", onCancel);
    d.addEventListener("close", onClose);
    return () => {
      d.removeEventListener("cancel", onCancel);
      d.removeEventListener("close", onClose);
      releaseModal(d);
    };
  }, []);
  R.useEffect(() => {
    if (p.shortcut === false) return;
    function onKey2(e) {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        setOpen(!openRef.current);
      }
    }
    document.addEventListener("keydown", onKey2);
    return () => {
      document.removeEventListener("keydown", onKey2);
    };
  }, [p.shortcut]);
  const activeItem = flat[active];
  useIsoLayoutEffect(() => {
    const sc = list.current, el = activeItem ? rows.current[activeItem.id] : null;
    if (!sc || !el) return;
    if (el.offsetTop < sc.scrollTop) sc.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > sc.scrollTop + sc.clientHeight) sc.scrollTop = el.offsetTop + el.offsetHeight - sc.clientHeight;
  }, [active]);
  useIsoLayoutEffect(() => {
    if (!open) bead.hide();
    else bead.follow(activeItem ? activeItem.id : null, activeItem ? rows.current[activeItem.id] : null);
  });
  const live = useMetal(surface, cvs, bead, [alloy]);
  function run(it) {
    if (!it || it.disabled) return;
    setOpen(false);
    it.onSelect();
  }
  function onKey(e) {
    const k = e.key;
    if (k === "ArrowDown") {
      e.preventDefault();
      setActive(active < 0 ? first() : step(active, 1));
    } else if (k === "ArrowUp") {
      e.preventDefault();
      setActive(active < 0 ? last() : step(active, -1));
    } else if (k === "Home" && flat.length) {
      e.preventDefault();
      setActive(first());
    } else if (k === "End" && flat.length) {
      e.preventDefault();
      setActive(last());
    } else if (k === "Enter") {
      e.preventDefault();
      run(activeItem);
    } else if (k === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  }
  const fork = useForkRef(dlg, ref);
  const name = p["aria-label"] || p.label || g.strings.commandPalette;
  const rest = omit(p, OWN);
  let n = -1;
  const body = open ? h(
    "div",
    { ref: surface, className: cx("ga-cmd__surface", !live && "ga-flat") },
    metalCanvas(cvs),
    h(
      "div",
      { className: "ga-cmd__search" },
      h("span", { className: "ga-cmd__search-icon", "aria-hidden": true }, SEARCH),
      h("input", {
        ref: input,
        id: inputId,
        type: "text",
        className: "ga-cmd__input",
        role: "combobox",
        value: query,
        placeholder: p.placeholder || g.strings.searchCommands,
        autoComplete: "off",
        spellCheck: false,
        "aria-label": name,
        "aria-autocomplete": "list",
        "aria-expanded": true,
        "aria-controls": listId,
        "aria-activedescendant": activeItem ? auto + "-" + activeItem.id : void 0,
        onChange: (e) => {
          setQuery(e.target.value);
        },
        onKeyDown: onKey
      })
    ),
    h(
      "div",
      { ref: list, id: listId, role: "listbox", "aria-label": name, className: "ga-cmd__list", onScroll: bead.refresh },
      groups.map((gr) => {
        const items = gr.items.map((it) => {
          const i = ++n, on = i === active;
          return h(
            "div",
            {
              key: it.id,
              id: auto + "-" + it.id,
              role: "option",
              "aria-selected": on,
              "aria-disabled": it.disabled || void 0,
              "data-disabled": it.disabled ? "" : void 0,
              ref: (el) => {
                rows.current[it.id] = el;
              },
              className: cx("ga-cmd__item", on && "is-active"),
              onPointerMove: () => {
                if (!on && ok(i)) setActive(i);
              },
              onMouseDown: (e) => {
                e.preventDefault();
              },
              onClick: () => {
                run(it);
              }
            },
            it.icon ? h("span", { className: "ga-cmd__icon", "aria-hidden": true }, it.icon) : null,
            h(
              "span",
              { className: "ga-cmd__text" },
              h("span", { className: "ga-cmd__label" }, it.label),
              it.description ? h("span", { className: "ga-cmd__desc" }, it.description) : null
            ),
            it.shortcut ? h("kbd", { className: "ga-cmd__shortcut" }, it.shortcut) : null
          );
        });
        if (!gr.name) return h(R.Fragment, { key: "__ungrouped" }, items);
        const gid = auto + "-g-" + gr.name.replace(/\s+/g, "-");
        return h(
          "div",
          { key: "g:" + gr.name, role: "group", "aria-labelledby": gid, className: "ga-cmd__group" },
          h("div", { id: gid, className: "ga-cmd__group-label" }, gr.name),
          items
        );
      })
    ),
    !flat.length ? h("div", { className: "ga-cmd__empty", role: "status" }, p.emptyText != null ? p.emptyText : g.strings.noCommands) : null,
    p.footer != null ? h("div", { className: "ga-cmd__footer" }, p.footer) : null
  ) : null;
  return h("dialog", Object.assign(rest, {
    ref: fork,
    className: cx("ga-cmd", open && "is-open", p.className),
    "aria-label": name,
    "data-state": open ? "open" : "closed",
    onPointerDown: chain((e) => {
      down.current = e.target === dlg.current;
    }, p.onPointerDown),
    onClick: chain((e) => {
      const hit = e.target === dlg.current && down.current;
      down.current = false;
      if (hit) setOpen(false);
    }, p.onClick)
  }), body);
});

export {
  CommandPalette
};
//# sourceMappingURL=chunk-3CFSFA6B.mjs.map