"use client";
import {
  printable,
  useTypeahead
} from "./chunk-WX3X7MDF.mjs";
import {
  usePlacement
} from "./chunk-STONLMTM.mjs";
import {
  useSurfaceAlloy
} from "./chunk-R5ZV37IA.mjs";
import {
  LEAD,
  Spring,
  TRAIL,
  addRipple,
  metalCanvas,
  ripplesAlive,
  useMetal,
  useModel
} from "./chunk-6RA65QUN.mjs";
import {
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  cx,
  h,
  nextSeed,
  normOpts,
  omit,
  useForkRef,
  useFormReset,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Select.ts
import * as React from "react";
var R = React;
var CHEVRON = h(
  "svg",
  { viewBox: "0 0 20 20", width: 20, height: 20, fill: "none", "aria-hidden": true, focusable: "false" },
  h("path", { d: "M5.5 8l4.5 4.5L14.5 8", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
);
var CHECK = h(
  "svg",
  { viewBox: "0 0 16 16", width: 16, height: 16, fill: "none", "aria-hidden": true, focusable: "false" },
  h("path", { d: "M3.5 8.5l3 3 6-7", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" })
);
var Select = R.forwardRef(function Select2(p, ref) {
  const g = useGallium();
  const opts = normOpts(p.options);
  const ctrl = p.value !== void 0;
  const st = R.useState(p.defaultValue);
  const ctrlRef = useLatest(ctrl);
  const val = ctrl ? p.value : st[0];
  const sel = opts.findIndex((o) => o.value === val);
  const [open, setOpenState] = R.useState(false);
  const [active, setActive] = R.useState(-1);
  const auto = R.useId();
  const id = auto + "-trigger", labelId = auto + "-label", listId = auto + "-list", noteId = auto + "-note";
  const note = p.error || p.hint, bad = !!(p.error || p.invalid);
  const root = R.useRef(null), btn = R.useRef(null), host = R.useRef(null);
  const cvs = R.useRef(null), list = R.useRef(null), rows = R.useRef([]);
  const ta = useTypeahead();
  const M = useModel(() => {
    const M2 = {
      bleed: 12,
      rip: [],
      seed: nextSeed() * 3.1 % 53,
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
        const off = sc.offsetTop - sc.scrollTop, t = off + el.offsetTop, b = t + el.offsetHeight;
        M2.v0 = sc.offsetTop;
        M2.v1 = sc.offsetTop + (sc.clientHeight || 1e5);
        M2.x0 = sc.offsetLeft + el.offsetLeft;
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
        const t = Math.max(M2.v0, Math.min(M2.top.x, M2.bot.x)), b = Math.min(M2.v1, Math.max(M2.top.x, M2.bot.x));
        if (gr < 0.02 || b - t < 4) return { prims: [] };
        const cy = B + (t + b) / 2, hy = (b - t) / 2 * Math.min(gr, 1.1), hx = (M2.x1 - M2.x0) / 2 * Math.min(1, 0.6 + 0.4 * gr);
        const rest2 = (rows.current[M2.idx] ? rows.current[M2.idx].offsetHeight : 36) / 2, thin = Math.sqrt(Math.min(1, rest2 / Math.max(hy, 1)));
        return { prims: [[0, B + (M2.x0 + M2.x1) / 2, cy, hx, hy, Math.min(hy, 14), 0.9 * Math.max(0.6, thin), 10, 0, 0, 0, 0]], k: 4, ripples: M2.rip, seed: M2.seed, center: [B + w / 2, cy], shadow: 0.7 };
      }
    };
    return M2;
  });
  const alloy = useSurfaceAlloy(p.alloy, M);
  const placed = usePlacement(open, btn, host, { side: p.side || "bottom", align: "start", gap: 6, matchWidth: true, fitHeight: true });
  useIsoLayoutEffect(() => {
    if (!open) {
      M.idx = -1;
      M.grow.snap(0);
      return;
    }
    const sc = list.current, el = rows.current[active];
    if (sc && el) {
      if (el.offsetTop < sc.scrollTop) sc.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > sc.scrollTop + sc.clientHeight) sc.scrollTop = el.offsetTop + el.offsetHeight - sc.clientHeight;
    }
    if (M.idx !== active) {
      const first2 = M.idx < 0;
      M.idx = active;
      M.aim(active, first2);
    }
  });
  R.useEffect(() => {
    if (!open) return;
    function onDoc(e) {
      if (root.current && !root.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", onDoc);
    return () => {
      document.removeEventListener("pointerdown", onDoc);
    };
  }, [open]);
  const live = useMetal(host, cvs, M, [alloy]);
  R.useEffect(() => {
    if (p.disabled && open) setOpen(false);
  }, [p.disabled]);
  const nat = R.useRef(null), dflt = useLatest(p.defaultValue), bump = R.useState(0)[1];
  useFormReset(nat, () => {
    if (!ctrlRef.current) st[1](dflt.current);
    bump((n) => n + 1);
  }, [p.form, p.name, p.required]);
  function ok(i) {
    return !!opts[i] && !opts[i].disabled;
  }
  function step(from, d) {
    for (let i = from + d; i >= 0 && i < opts.length; i += d) if (ok(i)) return i;
    return ok(from) ? from : -1;
  }
  const first = () => step(-1, 1), last = () => step(opts.length, -1);
  function setOpen(v, at) {
    setOpenState(v);
    setActive(v ? at == null ? -1 : at : -1);
  }
  function commit(i) {
    if (p.disabled || !ok(i)) return;
    const v = opts[i].value;
    if (v !== val) {
      if (!ctrl) st[1](v);
      p.onChange && p.onChange(v);
    }
  }
  function choose(i) {
    const el = rows.current[i];
    if (el && list.current) {
      const sc = list.current;
      addRipple(M.rip, M.bleed + sc.offsetLeft + el.offsetLeft + el.offsetWidth / 2, M.bleed + sc.offsetTop - sc.scrollTop + el.offsetTop + el.offsetHeight / 2, 1.6);
      M.wake && M.wake();
    }
    commit(i);
    setOpen(false);
  }
  function texts() {
    return opts.map((o, i) => {
      if (o.textValue != null) return o.textValue;
      if (typeof o.label === "string" || typeof o.label === "number") return String(o.label);
      const el = rows.current[i], lab = el && (el.querySelector(".ga-select__label") || el);
      return lab && lab.textContent && lab.textContent.trim() || o.value;
    });
  }
  function onKey(e) {
    if (p.disabled) return;
    const k = e.key;
    if (!open) {
      if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " " && !ta.typing()) {
        e.preventDefault();
        setOpen(true, ok(sel) ? sel : first());
      } else if (k === "Home") {
        e.preventDefault();
        setOpen(true, first());
      } else if (k === "End") {
        e.preventDefault();
        setOpen(true, last());
      } else if (printable(e)) {
        e.preventDefault();
        const i = ta.match(k, texts(), sel, ok);
        if (i >= 0) commit(i);
      }
      return;
    }
    if (k === "ArrowDown") {
      e.preventDefault();
      setActive(step(active, 1));
    } else if (k === "ArrowUp" && e.altKey) {
      e.preventDefault();
      choose(active);
    } else if (k === "ArrowUp") {
      e.preventDefault();
      setActive(active < 0 ? last() : step(active, -1));
    } else if (k === "Home") {
      e.preventDefault();
      setActive(first());
    } else if (k === "End") {
      e.preventDefault();
      setActive(last());
    } else if (k === "PageDown") {
      e.preventDefault();
      let i = active;
      for (let n = 0; n < 10; n++) i = step(i, 1);
      setActive(i);
    } else if (k === "PageUp") {
      e.preventDefault();
      let i = active;
      for (let n = 0; n < 10; n++) i = step(i, -1);
      setActive(i);
    } else if (k === "Enter" || k === " " && !ta.typing()) {
      e.preventDefault();
      choose(active);
    } else if (k === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (k === "Tab") {
      commit(active);
      setOpen(false);
    } else if (printable(e)) {
      e.preventDefault();
      const i = ta.match(k, texts(), active, ok);
      if (i >= 0) setActive(i);
    }
  }
  const fork = useForkRef(btn, ref);
  const size = p.size || (g.size === "sm" ? "sm" : "md");
  const shown = sel >= 0 ? opts[sel] : null;
  const rest = omit(p, [
    "options",
    "value",
    "defaultValue",
    "onChange",
    "label",
    "hint",
    "error",
    "placeholder",
    "disabled",
    "size",
    "side",
    "alloy",
    "name",
    "form",
    "required",
    "invalid",
    "className",
    "aria-describedby",
    "renderOption"
  ]);
  const native = p.name || p.required ? h("select", {
    ref: nat,
    className: "ga-select__native",
    "aria-hidden": true,
    tabIndex: -1,
    name: p.name,
    form: p.form,
    required: p.required,
    disabled: p.disabled,
    value: shown ? shown.value : "",
    onChange: (e) => {
      const i = opts.findIndex((o) => o.value === e.target.value);
      if (i >= 0) commit(i);
    },
    onFocus: () => {
      btn.current && btn.current.focus();
    }
  }, h("option", { value: "" }), opts.map((o) => h("option", { key: o.value, value: o.value, disabled: o.disabled }, o.textValue || (typeof o.label === "string" ? o.label : o.value)))) : null;
  return h(
    "div",
    Object.assign(rest, {
      ref: root,
      className: cx("ga-field", "ga-select", size === "sm" && "ga-select--sm", bad && "is-error", p.disabled && "is-disabled", open && "is-open", p.className),
      "data-state": open ? "open" : "closed",
      "data-disabled": p.disabled ? "" : void 0,
      "data-invalid": bad ? "" : void 0
    }),
    h("label", {
      id: labelId,
      htmlFor: id,
      className: "ga-field__label",
      onClick: (e) => {
        e.preventDefault();
        if (!p.disabled && btn.current) btn.current.focus();
      }
    }, p.label, p.required ? h("span", { className: "ga-field__req", "aria-hidden": true }, " *") : null),
    h(
      "div",
      { className: "ga-select__anchor" },
      h(
        "button",
        {
          ref: fork,
          id,
          type: "button",
          role: "combobox",
          disabled: p.disabled,
          "aria-haspopup": "listbox",
          "aria-expanded": open,
          "aria-controls": listId,
          "aria-labelledby": labelId,
          "aria-activedescendant": open && active >= 0 ? auto + "-opt" + active : void 0,
          "aria-describedby": cx(p["aria-describedby"], note && noteId) || void 0,
          "aria-invalid": bad || void 0,
          "aria-required": p.required || void 0,
          className: cx("ga-field__input", "ga-select__trigger"),
          onClick: () => {
            btn.current && btn.current.focus();
            if (open) setOpen(false);
            else setOpen(true, ok(sel) ? sel : first());
          },
          onKeyDown: onKey,
          onBlur: (e) => {
            if (open && !(root.current && root.current.contains(e.relatedTarget))) setOpen(false);
          }
        },
        h("span", { className: cx("ga-select__value", !shown && "ga-select__placeholder") }, shown ? shown.label : p.placeholder),
        h("span", { className: "ga-select__chevron", "aria-hidden": true }, CHEVRON)
      ),
      native
    ),
    h(
      "div",
      {
        ref: host,
        hidden: !open,
        "data-state": open ? "open" : "closed",
        "data-side": placed.side,
        className: cx("ga-select__panel", !live && "ga-flat"),
        onMouseDown: (e) => {
          e.preventDefault();
        }
      },
      metalCanvas(cvs),
      h("div", {
        ref: list,
        id: listId,
        role: "listbox",
        "aria-labelledby": labelId,
        tabIndex: -1,
        className: "ga-select__list",
        onScroll: () => {
          if (M.idx >= 0) M.aim(M.idx, true);
        }
      }, opts.map((o, i) => {
        const on = i === sel;
        return h(
          "div",
          {
            key: o.value,
            id: auto + "-opt" + i,
            role: "option",
            "aria-selected": on,
            "aria-disabled": o.disabled || void 0,
            "data-state": on ? "checked" : "unchecked",
            "data-disabled": o.disabled ? "" : void 0,
            ref: (el) => {
              rows.current[i] = el;
            },
            className: cx("ga-select__option", i === active && "is-active", on && "is-selected"),
            onPointerMove: () => {
              if (i !== active && ok(i)) setActive(i);
            },
            onClick: () => {
              if (ok(i)) choose(i);
            }
          },
          p.renderOption ? p.renderOption(o, { selected: on, active: i === active }) : [
            h("span", { key: "l", className: "ga-select__label" }, o.label),
            o.hint ? h("span", { key: "h", className: "ga-select__hint" }, o.hint) : null,
            h("span", { key: "c", className: "ga-select__check", "aria-hidden": true }, on ? CHECK : null)
          ]
        );
      }))
    ),
    note ? h("p", { id: noteId, className: "ga-field__note" }, note) : null
  );
});

export {
  Select
};
//# sourceMappingURL=chunk-KQNGK6RG.mjs.map