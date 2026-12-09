"use client";
import {
  Pagination
} from "./chunk-FGUGAZML.mjs";
import {
  Checkbox
} from "./chunk-WWR5GZDF.mjs";
import {
  fillToken,
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  cx,
  h,
  omit,
  useIsoLayoutEffect,
  useLatest
} from "./chunk-L5JDR3PL.mjs";

// src/components/DataTable.ts
import * as React from "react";
var R = React;
var OWN = [
  "columns",
  "data",
  "getRowId",
  "caption",
  "hideCaption",
  "sort",
  "defaultSort",
  "onSortChange",
  "manualSort",
  "clientSort",
  "selectable",
  "selectedIds",
  "defaultSelectedIds",
  "onSelectionChange",
  "rowLabel",
  "toolbar",
  "bulkActions",
  "stickyHeader",
  "density",
  "loading",
  "loadingRows",
  "emptyState",
  "pagination",
  "virtualize",
  "onRowClick",
  "className",
  "aria-label"
];
var SORT_ICON = h(
  "svg",
  { className: "ga-table__sort-icon", viewBox: "0 0 16 16", width: 14, height: 14, fill: "none", "aria-hidden": true, focusable: "false" },
  h("path", { className: "ga-table__sort-up", d: "M5 6.5 8 3.5l3 3", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" }),
  h("path", { className: "ga-table__sort-down", d: "M5 9.5 8 12.5l3-3", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
);
function defaultId(row, i) {
  return row && row.id != null ? String(row.id) : String(i);
}
function cellOf(c, row) {
  const a = c.accessor;
  if (typeof a === "function") return a(row);
  const v = row[a != null ? a : c.key];
  return v instanceof Date ? v.toLocaleDateString() : v;
}
function sortValueOf(c, row) {
  if (c.sortValue) return c.sortValue(row);
  const a = c.accessor;
  if (typeof a === "function") {
    const v = a(row);
    return typeof v === "string" || typeof v === "number" ? v : null;
  }
  return row[a != null ? a : c.key];
}
var collator = typeof Intl !== "undefined" ? new Intl.Collator(void 0, { numeric: true, sensitivity: "base" }) : null;
function compare(a, b) {
  const na = a == null || a === "", nb = b == null || b === "";
  if (na || nb) return na === nb ? 0 : na ? 1 : -1;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return a === b ? 0 : a ? -1 : 1;
  const sa = String(a), sb = String(b);
  return collator ? collator.compare(sa, sb) : sa < sb ? -1 : sa > sb ? 1 : 0;
}
function nextSort(cur, key) {
  if (!cur || cur.key !== key) return { key, direction: "asc" };
  return cur.direction === "asc" ? { key, direction: "desc" } : null;
}
function pin(c) {
  return c.pinned === "start" ? "ga-table__pin-start" : c.pinned === "end" ? "ga-table__pin-end" : null;
}
function interactive(target, row) {
  let n = target;
  while (n && n !== row) {
    if (/^(A|BUTTON|INPUT|SELECT|TEXTAREA|LABEL)$/.test(n.tagName) || n.isContentEditable) return true;
    n = n.parentElement;
  }
  return false;
}
var DataTable = R.forwardRef(function DataTable2(p, ref) {
  const g = useGallium();
  const getId = p.getRowId || defaultId;
  const cols = p.columns;
  const sortCtrl = p.sort !== void 0;
  const sortSt = R.useState(p.defaultSort || null);
  const sort = sortCtrl ? p.sort || null : sortSt[0];
  const clientSort = !p.manualSort && p.clientSort !== false;
  const selCtrl = p.selectedIds !== void 0;
  const selSt = R.useState(p.defaultSelectedIds || []);
  const selected = selCtrl ? p.selectedIds : selSt[0];
  const pr = useLatest(p);
  const rows = R.useMemo(() => {
    const list = p.data.map((row, i) => ({ row, id: getId(row, i) }));
    if (!clientSort || !sort) return list;
    const col = cols.find((c) => c.key === sort.key);
    if (!col) return list;
    const dir = sort.direction === "desc" ? -1 : 1;
    return list.map((r, i) => ({ r, i, v: sortValueOf(col, r.row) })).sort((a, b) => {
      const ea = a.v == null || a.v === "", eb = b.v == null || b.v === "";
      if (ea || eb) return ea === eb ? a.i - b.i : ea ? 1 : -1;
      return compare(a.v, b.v) * dir || a.i - b.i;
    }).map((x) => x.r);
  }, [p.data, cols, sort && sort.key, sort && sort.direction, clientSort, getId]);
  function setSort(key) {
    const next = nextSort(sort, key);
    if (!sortCtrl) sortSt[1](next);
    p.onSortChange && p.onSortChange(next);
  }
  function setSelected(ids) {
    if (!selCtrl) selSt[1](ids);
    const q = pr.current;
    q.onSelectionChange && q.onSelectionChange(ids);
  }
  const clear = () => {
    setSelected([]);
  };
  const { selSet, pageIds, nOn } = R.useMemo(() => {
    const selSet2 = {};
    selected.forEach((id) => {
      selSet2[id] = true;
    });
    const pageIds2 = rows.map((r) => r.id);
    return { selSet: selSet2, pageIds: pageIds2, nOn: pageIds2.filter((id) => selSet2[id]).length };
  }, [rows, selected]);
  const all = pageIds.length > 0 && nOn === pageIds.length, some = nOn > 0 && !all;
  function toggleAll(on) {
    if (on) setSelected(selected.concat(pageIds.filter((id) => !selSet[id])));
    else {
      const drop = {};
      pageIds.forEach((id) => {
        drop[id] = true;
      });
      setSelected(selected.filter((id) => !drop[id]));
    }
  }
  function toggleRow(id, on) {
    setSelected(on ? selSet[id] ? selected : selected.concat(id) : selected.filter((x) => x !== id));
  }
  const v = p.virtualize;
  const scroll = R.useRef(null);
  const [view, setView] = R.useState({ first: 0, partial: false });
  const [viewH, setViewH] = R.useState(0);
  R.useEffect(() => {
    const el = scroll.current;
    if (!v || !el) return;
    const measure = () => {
      setViewH(el.clientHeight);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
    };
  }, [!!v]);
  let start = 0, end = rows.length, padTop = 0, padBottom = 0;
  if (v && !p.loading) {
    const rh = Math.max(1, v.rowHeight), over = v.overscan == null ? 6 : Math.max(0, v.overscan);
    const height = viewH || (v.maxHeight == null ? 480 : v.maxHeight);
    start = Math.max(0, view.first - over);
    end = Math.min(rows.length, view.first + Math.ceil(height / rh) + (view.partial ? 1 : 0) + over);
    padTop = start * rh;
    padBottom = (rows.length - end) * rh;
  }
  const focusedRow = R.useRef(null);
  useIsoLayoutEffect(() => {
    const id = focusedRow.current, sc = scroll.current;
    if (id == null || !sc) return;
    const a = document.activeElement;
    if (a && a !== document.body) {
      if (!sc.contains(a)) focusedRow.current = null;
      return;
    }
    focusedRow.current = null;
    const still = Array.prototype.some.call(sc.querySelectorAll("tr[data-row-id]"), (tr) => tr.getAttribute("data-row-id") === id);
    if (v && !still) sc.focus({ preventScroll: true });
  });
  function onBodyFocus(e) {
    const tr = e.target.closest ? e.target.closest("tr[data-row-id]") : null;
    focusedRow.current = tr ? tr.getAttribute("data-row-id") : null;
  }
  function onBodyBlur(e) {
    const to = e.relatedTarget, tbody = e.currentTarget, from = e.target;
    if (to) {
      if (!tbody.contains(to)) focusedRow.current = null;
      return;
    }
    Promise.resolve().then(() => {
      if (from.isConnected && !tbody.contains(document.activeElement)) focusedRow.current = null;
    });
  }
  const span = cols.length + (p.selectable ? 1 : 0);
  const density = p.density || g.density || "comfortable";
  const align = (c) => c.align ? { textAlign: c.align === "center" ? "center" : c.align } : void 0;
  const rowLabel = p.rowLabel || ((_row, id) => fillToken(g.strings.selectRow, "n", id));
  const head = h("thead", null, h(
    "tr",
    { className: "ga-table__tr", "aria-rowindex": v ? 1 : void 0 },
    p.selectable ? h(
      "th",
      { key: "__select", scope: "col", className: "ga-table__th ga-table__select" },
      h(Checkbox, { checked: all, indeterminate: some, disabled: !pageIds.length || p.loading, onChange: toggleAll, "aria-label": g.strings.selectAllRows })
    ) : null,
    cols.map((c) => {
      const on = sort && sort.key === c.key ? sort.direction : null;
      const style = Object.assign({}, align(c), c.width != null ? { width: c.width } : null);
      return h("th", {
        key: c.key,
        scope: "col",
        style,
        "data-align": c.align,
        "aria-sort": c.sortable ? on === "asc" ? "ascending" : on === "desc" ? "descending" : "none" : void 0,
        className: cx("ga-table__th", pin(c))
      }, c.sortable ? h("button", {
        type: "button",
        className: "ga-table__sort",
        "data-direction": on || void 0,
        "aria-label": c.headerLabel,
        onClick: () => {
          setSort(c.key);
        }
      }, c.header, SORT_ICON) : c.header);
    })
  ));
  let body;
  if (p.loading) {
    const n = Math.max(1, p.loadingRows == null ? 5 : p.loadingRows);
    const skel = [];
    for (let i = 0; i < n; i++) {
      skel.push(h(
        "tr",
        { key: "l" + i, className: "ga-table__tr ga-table__loading", "aria-hidden": true },
        p.selectable ? h("td", { className: "ga-table__td ga-table__select" }) : null,
        cols.map((c) => h(
          "td",
          { key: c.key, className: cx("ga-table__td", pin(c)) },
          h("span", { className: "ga-table__skeleton ga-skeleton" })
        ))
      ));
    }
    body = skel;
  } else if (!rows.length) {
    body = h("tr", { className: "ga-table__tr" }, h("td", { className: "ga-table__td ga-table__empty", colSpan: span }, p.emptyState != null ? p.emptyState : g.strings.noResults));
  } else {
    const out = [];
    if (padTop > 0) out.push(h("tr", { key: "__top", className: "ga-table__spacer", "aria-hidden": true }, h("td", { colSpan: span, style: { height: padTop, padding: 0, border: 0 } })));
    for (let i = start; i < end; i++) {
      const r = rows[i], on = !!selSet[r.id];
      const click = p.onRowClick;
      out.push(h(
        "tr",
        {
          key: r.id,
          className: cx("ga-table__tr", on && "is-selected", click && "is-clickable"),
          "data-row-id": r.id,
          "data-state": on ? "selected" : void 0,
          "aria-rowindex": v ? i + 2 : void 0,
          style: v ? { height: v.rowHeight } : void 0,
          tabIndex: click ? 0 : void 0,
          onClick: click ? (e) => {
            if (!interactive(e.target, e.currentTarget)) click(r.row, r.id);
          } : void 0,
          onKeyDown: click ? (e) => {
            if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              click(r.row, r.id);
            }
          } : void 0
        },
        p.selectable ? h(
          "td",
          { className: "ga-table__td ga-table__select" },
          h(Checkbox, { checked: on, onChange: (next) => {
            toggleRow(r.id, next);
          }, "aria-label": rowLabel(r.row, r.id) })
        ) : null,
        cols.map((c) => h("td", {
          key: c.key,
          style: align(c),
          "data-align": c.align,
          className: cx("ga-table__td", pin(c))
        }, cellOf(c, r.row)))
      ));
    }
    if (padBottom > 0) out.push(h("tr", { key: "__bottom", className: "ga-table__spacer", "aria-hidden": true }, h("td", { colSpan: span, style: { height: padBottom, padding: 0, border: 0 } })));
    body = out;
  }
  const bulk = p.bulkActions && selected.length ? p.bulkActions(selected, clear) : null;
  const toolbar = p.toolbar != null || bulk ? h("div", { className: "ga-table-toolbar", "data-selected": selected.length || void 0 }, p.toolbar, bulk ? h("div", { className: "ga-table-toolbar__bulk" }, bulk) : null) : null;
  const pg = p.pagination;
  const footer = pg ? h(
    "div",
    { className: "ga-table__footer" },
    pg.summary != null ? h("div", { className: "ga-table__summary" }, pg.summary) : null,
    pg.pageCount > 1 ? h(Pagination, { page: pg.page, count: pg.pageCount, onChange: pg.onPageChange }) : null
  ) : null;
  const scrollStyle = v ? { maxHeight: v.maxHeight == null ? 480 : v.maxHeight, overflow: "auto" } : void 0;
  const name = typeof p.caption === "string" ? p.caption : p["aria-label"];
  const rest = omit(p, OWN);
  return h(
    "div",
    Object.assign(rest, { ref, className: cx("ga-table-wrap", p.className) }),
    toolbar,
    h(
      "div",
      {
        ref: scroll,
        className: "ga-table-scroll",
        style: scrollStyle,
        tabIndex: v ? 0 : void 0,
        role: v && name ? "region" : void 0,
        "aria-label": v && name ? name : void 0,
        onScroll: v ? (e) => {
          const rows2 = e.currentTarget.scrollTop / Math.max(1, v.rowHeight), first = Math.floor(rows2), partial = rows2 > first;
          setView((was) => was.first === first && was.partial === partial ? was : { first, partial });
        } : void 0
      },
      h(
        "table",
        {
          className: cx("ga-table", density === "compact" && "ga-table--compact", p.stickyHeader && "ga-table--sticky"),
          "aria-busy": p.loading || void 0,
          "aria-rowcount": v ? rows.length + 1 : void 0,
          "aria-label": p.caption == null ? p["aria-label"] : void 0
        },
        p.caption != null ? h("caption", { className: cx("ga-table__caption", p.hideCaption && "ga-vh") }, p.caption) : null,
        head,
        h("tbody", { onFocus: onBodyFocus, onBlur: onBodyBlur }, body)
      )
    ),
    p.loading ? h("span", { className: "ga-vh", role: "status" }, g.strings.loadingTable) : null,
    footer
  );
});

export {
  DataTable
};
//# sourceMappingURL=chunk-LCVIV3HZ.mjs.map