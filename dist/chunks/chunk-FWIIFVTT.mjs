"use client";
import {
  useRowBead
} from "./chunk-SVFWLBHT.mjs";
import {
  usePlacement
} from "./chunk-STONLMTM.mjs";
import {
  useSurfaceAlloy
} from "./chunk-R5ZV37IA.mjs";
import {
  metalCanvas,
  useMetal
} from "./chunk-JRF33ZPT.mjs";
import {
  fillToken,
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  cx,
  h,
  omit,
  useForkRef,
  useFormReset,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/Combobox.ts
import * as React from "react";
var R = React;
var OWN = [
  "label",
  "options",
  "multiple",
  "value",
  "defaultValue",
  "onChange",
  "values",
  "defaultValues",
  "onValuesChange",
  "inputValue",
  "onInputChange",
  "filter",
  "loading",
  "emptyText",
  "clearable",
  "renderOption",
  "name",
  "form",
  "required",
  "requiredMessage",
  "disabled",
  "invalid",
  "hint",
  "error",
  "placeholder",
  "alloy",
  "id",
  "aria-describedby",
  "className"
];
var CHEVRON = h(
  "svg",
  { viewBox: "0 0 20 20", width: 20, height: 20, fill: "none", "aria-hidden": true, focusable: "false" },
  h("path", { d: "M5.5 8l4.5 4.5L14.5 8", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
);
var CROSS = h(
  "svg",
  { viewBox: "0 0 16 16", width: 14, height: 14, fill: "none", "aria-hidden": true, focusable: "false" },
  h("path", { d: "M4.5 4.5l7 7M11.5 4.5l-7 7", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" })
);
function optionText(o) {
  if (o.textValue != null) return o.textValue;
  if (typeof o.label === "string" || typeof o.label === "number") return String(o.label);
  return o.value;
}
function contains(o, q) {
  return optionText(o).toLowerCase().indexOf(q.trim().toLowerCase()) >= 0;
}
var Combobox = R.forwardRef(function Combobox2(p, ref) {
  const g = useGallium();
  const opts = (p.options || []).map((o) => typeof o === "string" ? { value: o, label: o } : o);
  const multi = !!p.multiple;
  const valCtrl = p.value !== void 0, valsCtrl = p.values !== void 0;
  const valSt = R.useState(p.defaultValue || ""), valsSt = R.useState(p.defaultValues || []);
  const value = valCtrl ? p.value || "" : valSt[0];
  const values = valsCtrl ? p.values : valsSt[0];
  const picked = multi ? values : value ? [value] : [];
  const selectedOpt = !multi ? opts.find((o) => o.value === value) : void 0;
  const inCtrl = p.inputValue !== void 0;
  const [query, setQueryState] = R.useState("");
  const [dirty, setDirty] = R.useState(false);
  const [open, setOpenState] = R.useState(false);
  const [active, setActive] = R.useState(-1);
  const auto = R.useId();
  const id = p.id || auto + "-input", labelId = auto + "-label", listId = auto + "-list", noteId = auto + "-note";
  const note = p.error || p.hint, bad = !!(p.error || p.invalid);
  const root = R.useRef(null), control = R.useRef(null), panel = R.useRef(null);
  const input = R.useRef(null), list = R.useRef(null), rows = R.useRef({});
  const cvs = R.useRef(null);
  const pr = useLatest(p);
  const bead = useRowBead(panel, list);
  const alloy = useSurfaceAlloy(p.alloy, bead);
  const typed = inCtrl ? p.inputValue || "" : query;
  const shownText = inCtrl ? typed : multi ? query : dirty ? query : selectedOpt ? optionText(selectedOpt) : value;
  const filtering = multi || inCtrl ? typed !== "" : dirty && typed !== "";
  const f = p.filter;
  const view = [];
  opts.forEach((o, i) => {
    if (f === false || !filtering || (f ? f(o, typed) : contains(o, typed))) view.push(i);
  });
  usePlacement(open, control, panel, { side: "bottom", align: "start", gap: 6, matchWidth: true, fitHeight: true });
  function ok(i) {
    return i >= 0 && !!opts[i] && !opts[i].disabled;
  }
  function step(from, d) {
    const at = view.indexOf(from);
    for (let k = (at < 0 ? d > 0 ? -1 : view.length : at) + d; k >= 0 && k < view.length; k += d) if (ok(view[k])) return view[k];
    return ok(from) && at >= 0 ? from : -1;
  }
  const first = () => step(-1, 1), last = () => {
    for (let k = view.length - 1; k >= 0; k--) if (ok(view[k])) return view[k];
    return -1;
  };
  function setQuery(q) {
    if (!inCtrl) setQueryState(q);
    const c = pr.current.onInputChange;
    c && c(q);
  }
  function setOpen(v, at) {
    setOpenState(v);
    setActive(v ? at == null ? -1 : at : -1);
  }
  function commitValue(v) {
    if (v === value) return;
    if (!valCtrl) valSt[1](v);
    p.onChange && p.onChange(v);
  }
  function commitValues(vs) {
    if (!valsCtrl) valsSt[1](vs);
    p.onValuesChange && p.onValuesChange(vs);
  }
  function choose(i) {
    if (p.disabled || !ok(i)) return;
    const o = opts[i];
    if (multi) {
      commitValues(values.indexOf(o.value) >= 0 ? values.filter((x) => x !== o.value) : values.concat(o.value));
      if (typed) setQuery("");
      setActive(i);
      bead.ripple();
    } else {
      commitValue(o.value);
      setDirty(false);
      if (!inCtrl) setQueryState("");
      if (pr.current.onInputChange) pr.current.onInputChange(optionText(o));
      setOpen(false);
    }
  }
  function removeValue(v) {
    if (p.disabled) return;
    commitValues(values.filter((x) => x !== v));
  }
  function clearAll() {
    if (p.disabled) return;
    if (multi) commitValues([]);
    else commitValue("");
    setDirty(false);
    setQuery("");
    input.current && input.current.focus();
  }
  function onKey(e) {
    if (p.disabled) return;
    const k = e.key;
    if (k === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        const s = !multi && selectedOpt ? opts.indexOf(selectedOpt) : -1;
        setOpen(true, view.indexOf(s) >= 0 && ok(s) ? s : first());
      } else setActive(active < 0 ? first() : step(active, 1));
    } else if (k === "ArrowUp") {
      e.preventDefault();
      if (e.altKey) {
        setOpen(false);
        return;
      }
      if (!open) setOpen(true, last());
      else setActive(active < 0 ? last() : step(active, -1));
    } else if ((k === "Home" || k === "End") && open) {
      e.preventDefault();
      setActive(k === "Home" ? first() : last());
    } else if (k === "Enter") {
      if (open && active >= 0) {
        e.preventDefault();
        choose(active);
      }
    } else if (k === "Escape") {
      if (open) {
        e.preventDefault();
        setOpen(false);
      } else if (!multi && dirty) {
        e.preventDefault();
        setDirty(false);
        if (!inCtrl) setQueryState("");
      }
    } else if (k === "Backspace") {
      if (multi && typed === "" && values.length) {
        e.preventDefault();
        removeValue(values[values.length - 1]);
      }
    } else if (k === "Tab") {
      if (open) setOpen(false);
    }
  }
  useIsoLayoutEffect(() => {
    const sc = list.current, el = rows.current[active];
    if (!open || !sc || !el) return;
    if (el.offsetTop < sc.scrollTop) sc.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > sc.scrollTop + sc.clientHeight) sc.scrollTop = el.offsetTop + el.offsetHeight - sc.clientHeight;
  }, [open, active]);
  useIsoLayoutEffect(() => {
    if (!open) bead.hide();
    else bead.follow(active >= 0 ? active : null, rows.current[active] || null);
  });
  const live = useMetal(panel, cvs, bead, [alloy]);
  const seek = R.useRef(false);
  useIsoLayoutEffect(() => {
    if (seek.current) {
      seek.current = false;
      const i = typed ? first() : -1;
      if (i !== active) setActive(i);
    } else if (active >= 0 && view.indexOf(active) < 0) setActive(-1);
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
  R.useEffect(() => {
    if (p.disabled && open) setOpen(false);
  }, [p.disabled]);
  const missing = !!p.required && !p.disabled && picked.length === 0;
  R.useEffect(() => {
    const el = input.current;
    if (!el || typeof el.setCustomValidity !== "function") return;
    el.setCustomValidity(missing ? p.requiredMessage || g.strings.selectOption : "");
  }, [missing, p.requiredMessage, g.strings.selectOption]);
  const dflt = useLatest({ v: p.defaultValue || "", vs: p.defaultValues || [] });
  useFormReset(input, () => {
    if (!valCtrl) valSt[1](dflt.current.v);
    if (!valsCtrl) valsSt[1](dflt.current.vs);
    setDirty(false);
    if (!inCtrl) setQueryState("");
    setOpen(false);
  }, [p.form]);
  const fork = useForkRef(input, ref);
  const label = (v) => {
    const o = opts.find((x) => x.value === v);
    return o ? o : { value: v, label: v };
  };
  const hidden = p.name ? (multi ? values : [value]).map((v, i) => h("input", { key: i + ":" + v, type: "hidden", name: p.name, form: p.form, value: v, disabled: p.disabled })) : null;
  const describedBy = cx(p["aria-describedby"], note && noteId) || void 0;
  const rest = omit(p, OWN);
  return h(
    "div",
    Object.assign(rest, {
      ref: root,
      className: cx("ga-field", "ga-combo", multi && "ga-combo--multiple", bad && "is-error", p.disabled && "is-disabled", open && "is-open", p.className),
      "data-state": open ? "open" : "closed",
      "data-disabled": p.disabled ? "" : void 0,
      "data-invalid": bad ? "" : void 0
    }),
    h("label", { id: labelId, htmlFor: id, className: "ga-field__label" }, p.label, p.required ? h("span", { className: "ga-field__req", "aria-hidden": true }, " *") : null),
    h(
      "div",
      {
        ref: control,
        className: "ga-field__input ga-combo__control",
        onMouseDown: (e) => {
          if (e.target !== input.current && !e.target.closest("button")) {
            e.preventDefault();
            input.current && input.current.focus();
          }
        }
      },
      multi && values.length ? h("span", { className: "ga-combo__tags" }, values.map((v) => {
        const o = label(v), text = optionText(o);
        return h(
          "span",
          { key: v, className: "ga-combo__tag", "data-value": v },
          h("span", { className: "ga-combo__tag-label" }, o.label),
          h("button", {
            type: "button",
            tabIndex: -1,
            className: "ga-combo__tag-remove",
            "aria-label": fillToken(g.strings.removeItem, "item", text),
            disabled: p.disabled,
            onMouseDown: (e) => {
              e.preventDefault();
            },
            onClick: () => {
              removeValue(v);
              input.current && input.current.focus();
            }
          }, CROSS)
        );
      })) : null,
      h("input", {
        ref: fork,
        id,
        type: "text",
        role: "combobox",
        className: "ga-combo__input",
        value: shownText,
        form: p.form,
        placeholder: multi && values.length ? void 0 : p.placeholder,
        disabled: p.disabled,
        autoComplete: "off",
        spellCheck: false,
        "aria-autocomplete": "list",
        "aria-expanded": open,
        "aria-controls": listId,
        "aria-haspopup": "listbox",
        "aria-activedescendant": open && active >= 0 ? auto + "-opt" + active : void 0,
        "aria-describedby": describedBy,
        "aria-invalid": bad || void 0,
        "aria-required": p.required || void 0,
        onChange: (e) => {
          const q = e.target.value;
          setQuery(q);
          setDirty(true);
          setOpenState(true);
          seek.current = true;
        },
        onClick: () => {
          if (!open && !p.disabled) setOpen(true);
        },
        onKeyDown: onKey,
        onBlur: (e) => {
          if (root.current && root.current.contains(e.relatedTarget)) return;
          setOpen(false);
          if (!multi && dirty) {
            if (typed === "" && value) commitValue("");
            setDirty(false);
            if (!inCtrl) setQueryState("");
          }
        }
      }),
      p.clearable && (picked.length > 0 || typed) && !p.disabled ? h("button", {
        type: "button",
        tabIndex: -1,
        className: "ga-combo__clear",
        "aria-label": g.strings.clearSelection,
        onMouseDown: (e) => {
          e.preventDefault();
        },
        onClick: clearAll
      }, CROSS) : null,
      h("span", {
        className: "ga-combo__chevron",
        "aria-hidden": true,
        onMouseDown: (e) => {
          e.preventDefault();
          if (p.disabled) return;
          input.current && input.current.focus();
          if (open) setOpen(false);
          else setOpen(true);
        }
      }, CHEVRON),
      hidden
    ),
    h(
      "div",
      {
        ref: panel,
        hidden: !open,
        "data-state": open ? "open" : "closed",
        className: cx("ga-combo__panel", !live && "ga-flat"),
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
        "aria-multiselectable": multi || void 0,
        tabIndex: -1,
        className: "ga-combo__list",
        onScroll: bead.refresh
      }, open ? view.map((i) => {
        const o = opts[i], on = picked.indexOf(o.value) >= 0, act = i === active;
        return h("div", {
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
          className: cx("ga-combo__option", act && "is-active", on && "is-selected"),
          onPointerMove: () => {
            if (!act && ok(i)) setActive(i);
          },
          onClick: () => {
            choose(i);
          }
        }, p.renderOption ? p.renderOption(o, { selected: on, active: act }) : [
          h("span", { key: "l", className: "ga-combo__label" }, o.label),
          o.hint ? h("span", { key: "h", className: "ga-combo__hint" }, o.hint) : null
        ]);
      }) : null),
      open && p.loading ? h("div", { className: "ga-combo__loading", role: "status" }, g.strings.loading) : null,
      open && !p.loading && view.length === 0 ? h("div", { className: "ga-combo__empty", role: "status" }, p.emptyText != null ? p.emptyText : g.strings.noOptions) : null
    ),
    note ? h("p", { id: noteId, className: "ga-field__note" }, note) : null
  );
});

export {
  Combobox
};
//# sourceMappingURL=chunk-FWIIFVTT.mjs.map