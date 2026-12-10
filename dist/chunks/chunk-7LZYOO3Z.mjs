"use client";
import {
  offsetWithin
} from "./chunk-AO6XFMYG.mjs";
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
} from "./chunk-CJBKECV2.mjs";
import {
  fillToken,
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  cx,
  h,
  nextSeed,
  omit,
  useForkRef,
  useFormReset,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/DateRangePicker.ts
import * as React from "react";

// src/components/dayBeads.ts
var BAND_RADIUS = 10;
var MAX_BANDS = 6;
function newBead(k) {
  return { x: new Spring(0, k[0], k[1]), y: new Spring(0, k[0], k[1]), grow: new Spring(0, 300, 0.45), r: 17 };
}
function useDayBeads(host) {
  return useModel(() => {
    const beads = [newBead(LEAD), newBead(TRAIL)], flow = new Spring(0, 300, 0.6);
    const rip = [], seed = nextSeed() * 3.7 % 43, bleed = 12;
    let bands = [];
    const M = {
      bleed,
      floorEl: () => host.current,
      aim: (ends, spans, snap) => {
        const hs = host.current;
        if (!hs) return;
        beads.forEach((bd, i) => {
          const el = ends[i];
          if (!el) {
            bd.grow.t = 0;
            return;
          }
          const at = offsetWithin(el, hs), x = at.left + el.offsetWidth / 2, y = at.top + el.offsetHeight / 2;
          bd.r = Math.min(el.offsetWidth, el.offsetHeight) / 2 - 1;
          if (snap || bd.grow.x < 0.05) {
            bd.x.snap(x);
            bd.y.snap(y);
          } else {
            bd.x.t = x;
            bd.y.t = y;
          }
          bd.grow.t = 1;
        });
        bands = spans.slice(0, MAX_BANDS).map((sp) => {
          const a = offsetWithin(sp.from, hs), b = offsetWithin(sp.to, hs), forward = a.left <= b.left;
          const edge = (at, el, leading, open) => open ? leading ? at.left + BAND_RADIUS : at.left + el.offsetWidth - BAND_RADIUS : at.left + el.offsetWidth / 2;
          return {
            x0: edge(a, sp.from, forward, sp.continuesBefore),
            x1: edge(b, sp.to, !forward, sp.continuesAfter),
            y: a.top + sp.from.offsetHeight / 2
          };
        });
        flow.t = bands.length ? 1 : 0;
        if (snap) flow.snap(flow.t);
        M.wake && M.wake();
      },
      ripple: (day) => {
        const hs = host.current;
        if (!hs) return;
        const at = offsetWithin(day, hs);
        addRipple(rip, bleed + at.left + day.offsetWidth / 2, bleed + at.top + day.offsetHeight / 2, 1.4);
        M.wake && M.wake();
      },
      hide: () => {
        beads.forEach((bd) => {
          bd.grow.snap(0);
        });
        flow.snap(0);
        bands = [];
      },
      step: (dt, now) => {
        let moving = flow.step(dt);
        beads.forEach((bd) => {
          const a = bd.x.step(dt), b = bd.y.step(dt), c = bd.grow.step(dt);
          moving = moving || a || b || c;
        });
        return ripplesAlive(rip, now) || moving;
      },
      scene: (w, hh, B) => {
        const prims = [];
        beads.forEach((bd) => {
          const r = bd.r * Math.min(Math.max(0, bd.grow.x), 1.08);
          if (r > 1) prims.push([0, B + bd.x.x, B + bd.y.x, r, r, r, 0.9, 10, 0, 0, 0, 0]);
        });
        const br = BAND_RADIUS * Math.max(0, Math.min(flow.x, 1.1));
        if (br > 1) bands.forEach((bn) => {
          prims.push([1, B + bn.x0, B + bn.y, B + bn.x1, B + bn.y, br, 0.8, br, 0, 0, 0, 0]);
        });
        return { prims, k: 5, ripples: rip, seed, center: [B + w / 2, B + hh / 2], shadow: 0.7 };
      }
    };
    return M;
  });
}

// src/components/DateRangePicker.ts
var R = React;
var OWN = [
  "label",
  "mode",
  "value",
  "defaultValue",
  "onChange",
  "presets",
  "min",
  "max",
  "locale",
  "weekStartsOn",
  "placeholder",
  "hint",
  "error",
  "invalid",
  "disabled",
  "required",
  "name",
  "form",
  "alloy",
  "id",
  "className"
];
var ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
function parse(s) {
  const m = s ? ISO.exec(s) : null;
  return m ? [+m[1], +m[2], +m[3]] : null;
}
function pad(n, w) {
  let s = String(n);
  while (s.length < w) s = "0" + s;
  return s;
}
function fromUTC(t) {
  const d = new Date(t);
  return pad(d.getUTCFullYear(), 4) + "-" + pad(d.getUTCMonth() + 1, 2) + "-" + pad(d.getUTCDate(), 2);
}
function utc(s) {
  const p = parse(s);
  return Date.UTC(p[0], p[1] - 1, p[2]);
}
function addDays(s, n) {
  const p = parse(s);
  return fromUTC(Date.UTC(p[0], p[1] - 1, p[2] + n));
}
function addMonths(s, n) {
  const p = parse(s), last = new Date(Date.UTC(p[0], p[1] - 1 + n + 1, 0)).getUTCDate();
  return fromUTC(Date.UTC(p[0], p[1] - 1 + n, Math.min(p[2], last)));
}
function dow(s) {
  return new Date(utc(s)).getUTCDay();
}
function monthStart(s) {
  return s.slice(0, 8) + "01";
}
function todayISO() {
  const d = /* @__PURE__ */ new Date();
  return pad(d.getFullYear(), 4) + "-" + pad(d.getMonth() + 1, 2) + "-" + pad(d.getDate(), 2);
}
function isValidISO(s) {
  const p = parse(s);
  if (!p) return false;
  const dt = /* @__PURE__ */ new Date(0);
  dt.setUTCFullYear(p[0], p[1] - 1, p[2]);
  return dt.getUTCFullYear() === p[0] && dt.getUTCMonth() === p[1] - 1 && dt.getUTCDate() === p[2];
}
function toRange(v) {
  if (!v) return { start: null, end: null };
  if (typeof v === "string") return isValidISO(v) ? { start: v, end: v } : { start: null, end: null };
  return { start: isValidISO(v.start) ? v.start : null, end: isValidISO(v.end) ? v.end : null };
}
function toSingle(v) {
  if (!v) return null;
  if (typeof v === "string") return isValidISO(v) ? v : null;
  return isValidISO(v.start) ? v.start : null;
}
var formats = /* @__PURE__ */ new Map();
function fmt(locale, o) {
  const key = (locale || "") + JSON.stringify(o);
  let f = formats.get(key);
  if (!f) {
    try {
      f = new Intl.DateTimeFormat(locale, Object.assign({ timeZone: "UTC" }, o));
    } catch (e) {
      f = new Intl.DateTimeFormat(void 0, Object.assign({ timeZone: "UTC" }, o));
    }
    formats.set(key, f);
  }
  return f;
}
function builtInPresets(range, s) {
  const t = todayISO();
  if (!range) return [{ label: s.presetToday, value: t }, { label: s.presetYesterday, value: addDays(t, -1) }];
  return [
    { label: s.presetToday, value: { start: t, end: t } },
    { label: s.presetLast7Days, value: { start: addDays(t, -6), end: t } },
    { label: s.presetLast30Days, value: { start: addDays(t, -29), end: t } },
    { label: s.presetThisMonth, value: { start: monthStart(t), end: t } }
  ];
}
var PREV = h(
  "svg",
  { viewBox: "0 0 20 20", width: 18, height: 18, fill: "none", "aria-hidden": true, focusable: "false" },
  h("path", { d: "M12.5 4.5 7 10l5.5 5.5", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
);
var NEXT = h(
  "svg",
  { viewBox: "0 0 20 20", width: 18, height: 18, fill: "none", "aria-hidden": true, focusable: "false" },
  h("path", { d: "M7.5 4.5 13 10l-5.5 5.5", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
);
var CAL = h(
  "svg",
  { viewBox: "0 0 20 20", width: 18, height: 18, fill: "none", "aria-hidden": true, focusable: "false" },
  h("rect", { x: 3.5, y: 4.5, width: 13, height: 12, rx: 2.5, stroke: "currentColor", strokeWidth: 1.5 }),
  h("path", { d: "M3.5 8.5h13M7 3v3M13 3v3", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" })
);
var DateRangePicker = R.forwardRef(function DateRangePicker2(p, ref) {
  const g = useGallium(), S = g.strings;
  const range = p.mode !== "single";
  const min = isValidISO(p.min) ? p.min : void 0, max = isValidISO(p.max) ? p.max : void 0;
  const inBounds = (d) => !(min && d < min) && !(max && d > max);
  const ctrl = p.value !== void 0;
  const st = R.useState(() => toRange(p.defaultValue));
  const cur = ctrl ? range ? toRange(p.value) : (() => {
    const s = toSingle(p.value);
    return { start: s, end: s };
  })() : st[0];
  const start = cur.start, end = range ? cur.end : cur.start;
  const [open, setOpenState] = R.useState(false);
  const [focus, setFocus] = R.useState("");
  const [anchor, setAnchor] = R.useState(null);
  const [hover, setHover] = R.useState(null);
  const auto = R.useId();
  const id = p.id || auto + "-trigger", labelId = auto + "-label", valueId = auto + "-value", panelId = auto + "-panel";
  const monthId = auto + "-month", noteId = auto + "-note", statusId = auto + "-status";
  const early = start && min && start < min || range && end && min && end < min ? min : null;
  const late = !early && (start && max && start > max || range && end && max && end > max) ? max : null;
  const note = p.error || p.hint, bad = !!(p.error || p.invalid || early || late);
  const root = R.useRef(null), btn = R.useRef(null), panel = R.useRef(null);
  const nativeRef = R.useRef(null);
  const grid = R.useRef(null), moved = R.useRef(false), pr = useLatest(p);
  const calRef = R.useRef(null), cvs = R.useRef(null), shownMonth = R.useRef("");
  const beads = useDayBeads(calRef);
  const alloy = useSurfaceAlloy(p.alloy, beads);
  usePlacement(open, btn, panel, { side: "bottom", align: "start", gap: 6 });
  function disabledDay(d) {
    return !inBounds(d);
  }
  function clamp(d) {
    if (min && d < min) return min;
    if (max && d > max) return max;
    return d;
  }
  function setOpen(v) {
    if (v) {
      setFocus(clamp(start || todayISO()));
      setAnchor(null);
      setHover(null);
      moved.current = true;
    }
    setOpenState(v);
  }
  function closeToTrigger() {
    setOpen(false);
    btn.current && btn.current.focus();
  }
  function commit(next) {
    if (next.start != null && !(isValidISO(next.start) && inBounds(next.start))) return;
    if (next.end != null && !(isValidISO(next.end) && inBounds(next.end))) return;
    if (!ctrl) st[1](next);
    const q = pr.current;
    if (q.mode === "single") {
      if (q.onChange) q.onChange(next.start);
    } else if (q.onChange) q.onChange(next);
  }
  function presetRange(v) {
    const r = toRange(v), s = r.start, e = range ? r.end : r.start;
    if (!s || !e || !inBounds(s) || !inBounds(e)) return null;
    return range ? { start: s < e ? s : e, end: s < e ? e : s } : { start: s, end: s };
  }
  function pick(d) {
    if (p.disabled || disabledDay(d)) return;
    setFocus(d);
    if (!range) {
      commit({ start: d, end: d });
      closeToTrigger();
      return;
    }
    if (!anchor) {
      setAnchor(d);
      const el = dayEl(d);
      el && beads.ripple(el);
      return;
    }
    const a = anchor < d ? anchor : d, b = anchor < d ? d : anchor;
    setAnchor(null);
    setHover(null);
    commit({ start: a, end: b });
    closeToTrigger();
  }
  function choosePreset(v) {
    const r = presetRange(v);
    if (p.disabled || !r) return;
    commit(r);
    closeToTrigger();
  }
  function dayEl(d) {
    return d && grid.current ? grid.current.querySelector('[data-date="' + d + '"]') : null;
  }
  function move(to) {
    moved.current = true;
    setFocus(to);
  }
  function onGridKey(e) {
    const k = e.key, ws = p.weekStartsOn || 0;
    const rtl = !!grid.current && getComputedStyle(grid.current).direction === "rtl";
    let to = null;
    if (k === "ArrowLeft") to = addDays(focus, rtl ? 1 : -1);
    else if (k === "ArrowRight") to = addDays(focus, rtl ? -1 : 1);
    else if (k === "ArrowUp") to = addDays(focus, -7);
    else if (k === "ArrowDown") to = addDays(focus, 7);
    else if (k === "PageUp") to = addMonths(focus, e.shiftKey ? -12 : -1);
    else if (k === "PageDown") to = addMonths(focus, e.shiftKey ? 12 : 1);
    else if (k === "Home") to = addDays(focus, -((dow(focus) - ws + 7) % 7));
    else if (k === "End") to = addDays(focus, 6 - (dow(focus) - ws + 7) % 7);
    else if (k === "Enter" || k === " ") {
      e.preventDefault();
      pick(focus);
      return;
    }
    if (to) {
      e.preventDefault();
      move(to);
      if (anchor) setHover(to);
    }
  }
  useIsoLayoutEffect(() => {
    if (!open || !moved.current || !grid.current) return;
    moved.current = false;
    const el = dayEl(focus);
    el && el.focus();
  }, [open, focus]);
  const tip = anchor ? hover || focus : null;
  const endA = anchor || start, endB = anchor ? tip : end;
  useIsoLayoutEffect(() => {
    const table = grid.current;
    if (!open || !table) {
      beads.hide();
      shownMonth.current = "";
      return;
    }
    const month = focus.slice(0, 7), snap = shownMonth.current !== month;
    shownMonth.current = month;
    const lo = endA && endB && endB < endA ? endB : endA, hi = endA && endB && endB < endA ? endA : endB;
    const spans = [];
    if (range && lo && hi && lo < hi) {
      Array.from(table.tBodies[0].rows).forEach((week) => {
        const days = Array.from(week.querySelectorAll("[data-date]")).filter((el) => el.dataset.date >= lo && el.dataset.date <= hi);
        if (!days.length) return;
        const from = days[0], to = days[days.length - 1];
        spans.push({ from, to, continuesBefore: from.dataset.date > lo, continuesAfter: to.dataset.date < hi });
      });
    }
    beads.aim([dayEl(endA), dayEl(range ? endB : endA)], spans, snap);
  });
  const live = useMetal(calRef, cvs, beads, [alloy]);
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
  const dflt = useLatest(p.defaultValue), bump = R.useState(0)[1];
  useFormReset(btn, () => {
    if (!ctrl) st[1](toRange(dflt.current));
    setOpenState(false);
    bump((n) => n + 1);
  }, [p.form]);
  const dateFmt = fmt(p.locale, { year: "numeric", month: "short", day: "numeric" });
  const show = (s) => dateFmt.format(new Date(utc(s)));
  let text = null;
  if (start && (!range || end)) {
    if (!range || start === end) text = show(start);
    else {
      const fr = dateFmt.formatRange;
      text = typeof fr === "function" ? fr.call(dateFmt, new Date(utc(start)), new Date(utc(end))) : show(start) + " \u2013 " + show(end);
    }
  }
  const serial = range ? start && end ? start + "/" + end : "" : start || "";
  const boundMsg = early ? fillToken(S.dateTooEarly, "date", show(early)) : late ? fillToken(S.dateTooLate, "date", show(late)) : "";
  R.useEffect(() => {
    const el = nativeRef.current;
    if (!el || typeof el.setCustomValidity !== "function") return;
    el.setCustomValidity(p.disabled ? "" : boundMsg);
  }, [boundMsg, p.disabled, !!(p.name || p.required)]);
  const native = p.name || p.required ? h("input", {
    ref: nativeRef,
    className: "ga-vh ga-date__native",
    "aria-hidden": true,
    tabIndex: -1,
    name: p.name,
    form: p.form,
    required: p.required,
    disabled: p.disabled,
    value: serial,
    onChange: () => {
    },
    onFocus: () => {
      btn.current && btn.current.focus();
    }
  }) : null;
  const ends = p.name && range ? [
    h("input", { key: "s", type: "hidden", name: p.name + "Start", form: p.form, value: start && end ? start : "", disabled: p.disabled }),
    h("input", { key: "e", type: "hidden", name: p.name + "End", form: p.form, value: start && end ? end : "", disabled: p.disabled })
  ] : null;
  let cal = null, presetEls = null;
  if (open && focus) {
    const today = todayISO(), ws = p.weekStartsOn || 0;
    const first = monthStart(focus), lead = (dow(first) - ws + 7) % 7, gridStart = addDays(first, -lead);
    const longFmt = fmt(p.locale, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    const shortDow = fmt(p.locale, { weekday: "short" }), longDow = fmt(p.locale, { weekday: "long" });
    const lo = anchor ? anchor < tip ? anchor : tip : start, hi = anchor ? anchor < tip ? tip : anchor : end;
    const weeks = [];
    for (let w = 0; w < 6; w++) {
      const cells = [];
      for (let d = 0; d < 7; d++) {
        const day = addDays(gridStart, w * 7 + d), off = disabledDay(day), outside = day.slice(0, 7) !== focus.slice(0, 7);
        const sel = range ? !!lo && day === lo || !!hi && day === hi : day === start;
        const inRange = range && !!lo && !!hi && day > lo && day < hi;
        cells.push(h(
          "td",
          { key: day, role: "gridcell", "aria-selected": sel || inRange || void 0 },
          h("button", {
            type: "button",
            tabIndex: day === focus ? 0 : -1,
            "data-date": day,
            className: cx(
              "ga-date__day",
              day === today && "is-today",
              sel && "is-selected",
              inRange && "is-in-range",
              range && lo && day === lo && "is-range-start",
              range && hi && day === hi && "is-range-end",
              outside && "is-outside",
              off && "is-disabled"
            ),
            "aria-label": longFmt.format(new Date(utc(day))),
            "aria-current": day === today ? "date" : void 0,
            "aria-disabled": off || void 0,
            onClick: () => {
              pick(day);
            },
            onPointerEnter: () => {
              if (anchor) setHover(day);
            },
            onFocus: () => {
              if (day !== focus) setFocus(day);
            }
          }, String(+day.slice(8)))
        ));
      }
      weeks.push(h("tr", { key: w }, cells));
    }
    const dows = [];
    for (let d = 0; d < 7; d++) {
      const ref0 = addDays("2023-01-01", (d + ws) % 7);
      dows.push(h("th", { key: d, scope: "col", className: "ga-date__dow", abbr: longDow.format(new Date(utc(ref0))) }, shortDow.format(new Date(utc(ref0)))));
    }
    const prevOff = !!min && addDays(first, -1) < min, nextOff = !!max && addMonths(first, 1) > max;
    cal = h(
      "div",
      { ref: calRef, className: cx("ga-date__cal", !live && "ga-flat") },
      metalCanvas(cvs),
      h(
        "div",
        { className: "ga-date__header" },
        h("button", { type: "button", className: "ga-date__nav ga-date__nav--prev", "aria-label": S.previousMonth, disabled: prevOff, onClick: () => {
          setFocus(clamp(addMonths(focus, -1)));
        } }, PREV),
        h("div", { id: monthId, className: "ga-date__month", "aria-live": "polite" }, fmt(p.locale, { month: "long", year: "numeric" }).format(new Date(utc(first)))),
        h("button", { type: "button", className: "ga-date__nav ga-date__nav--next", "aria-label": S.nextMonth, disabled: nextOff, onClick: () => {
          setFocus(clamp(addMonths(focus, 1)));
        } }, NEXT)
      ),
      h(
        "table",
        { ref: grid, role: "grid", className: "ga-date__grid", "aria-labelledby": monthId, onKeyDown: onGridKey },
        h("thead", null, h("tr", null, dows)),
        h("tbody", null, weeks)
      ),
      h(
        "div",
        { className: "ga-date__footer" },
        h("span", { id: statusId, className: "ga-date__status", "aria-live": "polite" }, range ? anchor ? S.chooseEndDate : S.chooseStartDate : ""),
        start && !p.required ? h("button", { type: "button", className: "ga-date__clear", onClick: () => {
          commit({ start: null, end: null });
          closeToTrigger();
        } }, S.clearDate) : null
      )
    );
    const list = p.presets === true ? builtInPresets(range, S) : Array.isArray(p.presets) ? p.presets : null;
    if (list && list.length) {
      presetEls = h("div", { className: "ga-date__presets", role: "group", "aria-label": S.datePresets }, list.map((ps) => {
        const r = presetRange(ps.value), on = !!r && !!start && r.start === start && r.end === end;
        return h("button", {
          key: ps.label,
          type: "button",
          className: cx("ga-date__preset", on && "is-active"),
          "aria-pressed": on,
          disabled: !r,
          onClick: () => {
            choosePreset(ps.value);
          }
        }, ps.label);
      }));
    }
  }
  const fork = useForkRef(btn, ref);
  const rest = omit(p, OWN);
  return h(
    "div",
    Object.assign(rest, {
      ref: root,
      className: cx("ga-field", "ga-date", bad && "is-error", p.disabled && "is-disabled", open && "is-open", p.className),
      "data-state": open ? "open" : "closed",
      "data-disabled": p.disabled ? "" : void 0,
      "data-invalid": bad ? "" : void 0,
      onKeyDown: (e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          e.stopPropagation();
          closeToTrigger();
        }
      },
      onBlur: (e) => {
        if (open && root.current && e.relatedTarget && !root.current.contains(e.relatedTarget)) setOpen(false);
      }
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
      "button",
      {
        ref: fork,
        id,
        type: "button",
        form: p.form,
        disabled: p.disabled,
        className: "ga-field__input ga-date__trigger",
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        "aria-controls": open ? panelId : void 0,
        "aria-labelledby": labelId + " " + valueId,
        "aria-describedby": note ? noteId : void 0,
        "aria-invalid": bad || void 0,
        "aria-required": p.required || void 0,
        onClick: () => {
          setOpen(!open);
        }
      },
      h("span", { id: valueId, className: cx("ga-date__value", !text && "ga-date__placeholder") }, text || p.placeholder || (range ? S.chooseDateRange : S.chooseDate)),
      h("span", { className: "ga-date__icon", "aria-hidden": true }, CAL)
    ),
    native,
    ends,
    h("div", {
      ref: panel,
      id: panelId,
      role: "dialog",
      "aria-labelledby": labelId,
      hidden: !open,
      "data-state": open ? "open" : "closed",
      className: cx("ga-date__panel", presetEls && "has-presets")
    }, presetEls, cal),
    note ? h("p", { id: noteId, className: "ga-field__note" }, note) : null
  );
});

export {
  DateRangePicker
};
//# sourceMappingURL=chunk-7LZYOO3Z.mjs.map