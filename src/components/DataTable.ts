import type { HTMLAttributes, ReactElement, ReactNode } from 'react';
import * as React from 'react';
import { h, useLatest, useIsoLayoutEffect } from '../renderer/domHooks';
import { cx, omit } from '../renderer/util';
import { useGallium, fillToken } from '../provider';
import { Checkbox } from './Checkbox';
import { Pagination } from './Pagination';

const R = React;

export type DataTableSortDirection = 'asc' | 'desc';
export interface DataTableSort { key: string; direction: DataTableSortDirection }

export interface DataTableColumn<T> {
  /** Unique per column; also the sort key. */
  key: string;
  header: ReactNode;
  /** A field of the row, or a function that renders the cell. Default: the field named by key. */
  accessor?: keyof T | ((row: T) => ReactNode);
  /** The value client-side sorting compares. Default: the field, or the accessor's result when it is a string or number. */
  sortValue?: (row: T) => string | number | Date | null | undefined;
  sortable?: boolean;
  align?: 'start' | 'end' | 'center';
  width?: string | number;
  /** Keeps the column at the inline start (an id, say) or end (row actions) while the table scrolls sideways. */
  pinned?: 'start' | 'end';
  /** The header's text when header is not a string: names the sort button. */
  headerLabel?: string;
}

export interface DataTablePagination {
  /** The current page, from 1. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Shown before the page controls, e.g. "1–20 of 312". */
  summary?: ReactNode;
}

export interface DataTableVirtualize {
  /** Every row's height, px. Rows must not wrap. */
  rowHeight: number;
  /** Rows rendered above and below the visible ones. Default 6. */
  overscan?: number;
  /** The scroll area's height, px. Default 480. */
  maxHeight?: number;
}

export interface DataTableProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onSelect'> {
  columns: Array<DataTableColumn<T>>;
  data: T[];
  /** Default: row.id, else the index. */
  getRowId?: (row: T, index: number) => string;
  /** Names the table. */
  caption?: ReactNode;
  /** Keeps the caption for assistive technology only. */
  hideCaption?: boolean;
  /** Controls the sort. null is unsorted. */
  sort?: DataTableSort | null;
  defaultSort?: DataTableSort | null;
  /** Called with the next sort as a header is pressed (ascending, descending, unsorted). The table still sorts its rows unless manualSort is set. */
  onSortChange?: (next: DataTableSort | null) => void;
  /** The data arrives sorted (server-side sorting): the table only shows the sort in its headers. Default false. */
  manualSort?: boolean;
  /** @deprecated Use manualSort. false is the same as manualSort. */
  clientSort?: boolean;
  /** Adds a checkbox to every row and a select-all checkbox to the header. */
  selectable?: boolean;
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Names a row's checkbox. Default: the provider's selectRow string ("Select row {n}", with the row id). */
  rowLabel?: (row: T, id: string) => string;
  /** Filters, search and other controls above the table. */
  toolbar?: ReactNode;
  /** Shown in the toolbar while rows are selected. */
  bulkActions?: (selectedIds: string[], clear: () => void) => ReactNode;
  /** Keeps the header row in view while the body scrolls. */
  stickyHeader?: boolean;
  /** Default: the provider's density, else "comfortable". */
  density?: 'comfortable' | 'compact';
  /** Shows skeleton rows and marks the table busy. */
  loading?: boolean;
  /** Skeleton rows while loading. Default 5. */
  loadingRows?: number;
  /** Shown when there are no rows. Default: the provider's noResults string. */
  emptyState?: ReactNode;
  pagination?: DataTablePagination;
  /** Renders only the rows in view (plus overscan), for long lists. */
  virtualize?: DataTableVirtualize;
  onRowClick?: (row: T, id: string) => void;
}

const OWN = ['columns', 'data', 'getRowId', 'caption', 'hideCaption', 'sort', 'defaultSort', 'onSortChange', 'manualSort', 'clientSort', 'selectable',
  'selectedIds', 'defaultSelectedIds', 'onSelectionChange', 'rowLabel', 'toolbar', 'bulkActions', 'stickyHeader', 'density', 'loading',
  'loadingRows', 'emptyState', 'pagination', 'virtualize', 'onRowClick', 'className', 'aria-label'];

const SORT_ICON = h('svg', { className: 'ga-table__sort-icon', viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', 'aria-hidden': true, focusable: 'false' },
  h('path', { className: 'ga-table__sort-up', d: 'M5 6.5 8 3.5l3 3', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }),
  h('path', { className: 'ga-table__sort-down', d: 'M5 9.5 8 12.5l3-3', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }));

function defaultId(row: any, i: number): string {
  return row && row.id != null ? String(row.id) : String(i);
}

function cellOf<T>(c: DataTableColumn<T>, row: T): ReactNode {
  const a = c.accessor;
  if (typeof a === 'function') return a(row);
  const v = (row as any)[a != null ? (a as string) : c.key];
  return v instanceof Date ? v.toLocaleDateString() : v;
}

function sortValueOf<T>(c: DataTableColumn<T>, row: T): unknown {
  if (c.sortValue) return c.sortValue(row);
  const a = c.accessor;
  if (typeof a === 'function') { const v = a(row); return typeof v === 'string' || typeof v === 'number' ? v : null; }
  return (row as any)[a != null ? (a as string) : c.key];
}

const collator = typeof Intl !== 'undefined' ? new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }) : null;

function compare(a: unknown, b: unknown): number {
  const na = a == null || a === '', nb = b == null || b === '';
  if (na || nb) return na === nb ? 0 : na ? 1 : -1;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return a === b ? 0 : a ? -1 : 1;
  const sa = String(a), sb = String(b);
  return collator ? collator.compare(sa, sb) : sa < sb ? -1 : sa > sb ? 1 : 0;
}

function nextSort(cur: DataTableSort | null, key: string): DataTableSort | null {
  if (!cur || cur.key !== key) return { key, direction: 'asc' };
  return cur.direction === 'asc' ? { key, direction: 'desc' } : null;
}

function pin<T>(c: DataTableColumn<T>): string | null {
  return c.pinned === 'start' ? 'ga-table__pin-start' : c.pinned === 'end' ? 'ga-table__pin-end' : null;
}

function interactive(target: EventTarget | null, row: HTMLElement): boolean {
  let n = target as HTMLElement | null;
  while (n && n !== row) {
    if (/^(A|BUTTON|INPUT|SELECT|TEXTAREA|LABEL)$/.test(n.tagName) || n.isContentEditable) return true;
    n = n.parentElement;
  }
  return false;
}

/**
 * A matte data table for dashboards on a native <table>: sortable headers (buttons inside the header cells, with
 * aria-sort), row selection with a select-all checkbox, a toolbar for filters and bulk actions, skeleton loading, an
 * empty state, pagination and built-in windowing for long lists. Sorting is client-side unless manualSort says the
 * data arrives sorted. ref and other attributes reach the outer wrapper.
 */
export const DataTable = R.forwardRef(function DataTable<T>(p: DataTableProps<T>, ref: React.Ref<HTMLDivElement>) {
  const g = useGallium();
  const getId = p.getRowId || defaultId;
  const cols = p.columns;

  const sortCtrl = p.sort !== undefined;
  const sortSt = R.useState<DataTableSort | null>(p.defaultSort || null);
  const sort = sortCtrl ? p.sort || null : sortSt[0];
  const clientSort = !p.manualSort && p.clientSort !== false;

  const selCtrl = p.selectedIds !== undefined;
  const selSt = R.useState<string[]>(p.defaultSelectedIds || []);
  const selected = selCtrl ? p.selectedIds! : selSt[0];
  const pr = useLatest(p);

  const rows = R.useMemo(() => {
    const list = p.data.map((row, i) => ({ row, id: getId(row, i) }));
    if (!clientSort || !sort) return list;
    const col = cols.find((c) => c.key === sort.key);
    if (!col) return list;
    const dir = sort.direction === 'desc' ? -1 : 1;
    return list.map((r, i) => ({ r, i, v: sortValueOf(col, r.row) })).sort((a, b) => {
      const ea = a.v == null || a.v === '', eb = b.v == null || b.v === '';
      if (ea || eb) return ea === eb ? a.i - b.i : ea ? 1 : -1;
      return compare(a.v, b.v) * dir || a.i - b.i;
    }).map((x) => x.r);
  }, [p.data, cols, sort && sort.key, sort && sort.direction, clientSort, getId]);

  function setSort(key: string) {
    const next = nextSort(sort, key);
    if (!sortCtrl) sortSt[1](next);
    p.onSortChange && p.onSortChange(next);
  }
  function setSelected(ids: string[]) {
    if (!selCtrl) selSt[1](ids);
    const q = pr.current; q.onSelectionChange && q.onSelectionChange(ids);
  }
  const clear = () => { setSelected([]); };
  const { selSet, pageIds, nOn } = R.useMemo(() => {
    const selSet: Record<string, true> = {};
    selected.forEach((id) => { selSet[id] = true; });
    const pageIds = rows.map((r) => r.id);
    return { selSet, pageIds, nOn: pageIds.filter((id) => selSet[id]).length };
  }, [rows, selected]);
  const all = pageIds.length > 0 && nOn === pageIds.length, some = nOn > 0 && !all;
  function toggleAll(on: boolean) {
    if (on) setSelected(selected.concat(pageIds.filter((id) => !selSet[id])));
    else { const drop: Record<string, true> = {}; pageIds.forEach((id) => { drop[id] = true; }); setSelected(selected.filter((id) => !drop[id])); }
  }
  function toggleRow(id: string, on: boolean) {
    setSelected(on ? (selSet[id] ? selected : selected.concat(id)) : selected.filter((x) => x !== id));
  }

  const v = p.virtualize;
  const scroll = R.useRef<HTMLDivElement>(null);
  const [view, setView] = R.useState({ first: 0, partial: false });
  const [viewH, setViewH] = R.useState(0);
  R.useEffect(() => {
    const el = scroll.current; if (!v || !el) return;
    const measure = () => { setViewH(el.clientHeight); };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => { ro.disconnect(); };
  }, [!!v]);
  let start = 0, end = rows.length, padTop = 0, padBottom = 0;
  if (v && !p.loading) {
    const rh = Math.max(1, v.rowHeight), over = v.overscan == null ? 6 : Math.max(0, v.overscan);
    const height = viewH || (v.maxHeight == null ? 480 : v.maxHeight);
    start = Math.max(0, view.first - over);
    end = Math.min(rows.length, view.first + Math.ceil(height / rh) + (view.partial ? 1 : 0) + over);
    padTop = start * rh; padBottom = (rows.length - end) * rh;
  }

  const focusedRow = R.useRef<string | null>(null);
  useIsoLayoutEffect(() => {
    const id = focusedRow.current, sc = scroll.current;
    if (id == null || !sc) return;
    const a = document.activeElement;
    if (a && a !== document.body) { if (!sc.contains(a)) focusedRow.current = null; return; }
    focusedRow.current = null;
    const still = Array.prototype.some.call(sc.querySelectorAll('tr[data-row-id]'), (tr: Element) => tr.getAttribute('data-row-id') === id);
    if (v && !still) sc.focus({ preventScroll: true });
  });
  function onBodyFocus(e: React.FocusEvent) {
    const tr = (e.target as HTMLElement).closest ? (e.target as HTMLElement).closest('tr[data-row-id]') : null;
    focusedRow.current = tr ? tr.getAttribute('data-row-id') : null;
  }
  function onBodyBlur(e: React.FocusEvent) {
    const to = e.relatedTarget as Node | null, tbody = e.currentTarget as HTMLElement, from = e.target as Node;
    if (to) { if (!tbody.contains(to)) focusedRow.current = null; return; }
    Promise.resolve().then(() => {
      if (from.isConnected && !tbody.contains(document.activeElement)) focusedRow.current = null;
    });
  }

  const span = cols.length + (p.selectable ? 1 : 0);
  const density = p.density || (g as { density?: 'comfortable' | 'compact' }).density || 'comfortable';
  const align = (c: DataTableColumn<T>) => c.align ? { textAlign: c.align === 'center' ? 'center' : c.align } as React.CSSProperties : undefined;
  const rowLabel = p.rowLabel || ((_row: T, id: string) => fillToken(g.strings.selectRow, 'n', id));

  const head = h('thead', null, h('tr', { className: 'ga-table__tr', 'aria-rowindex': v ? 1 : undefined },
    p.selectable ? h('th', { key: '__select', scope: 'col', className: 'ga-table__th ga-table__select' },
      h(Checkbox, { checked: all, indeterminate: some, disabled: !pageIds.length || p.loading, onChange: toggleAll, 'aria-label': g.strings.selectAllRows })) : null,
    cols.map((c) => {
      const on = sort && sort.key === c.key ? sort.direction : null;
      const style = Object.assign({}, align(c), c.width != null ? { width: c.width } : null);
      return h('th', {
        key: c.key, scope: 'col', style, 'data-align': c.align,
        'aria-sort': c.sortable ? (on === 'asc' ? 'ascending' : on === 'desc' ? 'descending' : 'none') : undefined,
        className: cx('ga-table__th', pin(c))
      }, c.sortable
        ? h('button', {
          type: 'button', className: 'ga-table__sort', 'data-direction': on || undefined,
          'aria-label': c.headerLabel, onClick: () => { setSort(c.key); }
        }, c.header, SORT_ICON)
        : c.header);
    })));

  let body: ReactNode;
  if (p.loading) {
    const n = Math.max(1, p.loadingRows == null ? 5 : p.loadingRows);
    const skel = [];
    for (let i = 0; i < n; i++) {
      skel.push(h('tr', { key: 'l' + i, className: 'ga-table__tr ga-table__loading', 'aria-hidden': true },
        p.selectable ? h('td', { className: 'ga-table__td ga-table__select' }) : null,
        cols.map((c) => h('td', { key: c.key, className: cx('ga-table__td', pin(c)) },
          h('span', { className: 'ga-table__skeleton ga-skeleton' })))));
    }
    body = skel;
  } else if (!rows.length) {
    body = h('tr', { className: 'ga-table__tr' }, h('td', { className: 'ga-table__td ga-table__empty', colSpan: span }, p.emptyState != null ? p.emptyState : g.strings.noResults));
  } else {
    const out: ReactNode[] = [];
    if (padTop > 0) out.push(h('tr', { key: '__top', className: 'ga-table__spacer', 'aria-hidden': true }, h('td', { colSpan: span, style: { height: padTop, padding: 0, border: 0 } })));
    for (let i = start; i < end; i++) {
      const r = rows[i], on = !!selSet[r.id];
      const click = p.onRowClick;
      out.push(h('tr', {
        key: r.id, className: cx('ga-table__tr', on && 'is-selected', click && 'is-clickable'), 'data-row-id': r.id,
        'data-state': on ? 'selected' : undefined, 'aria-rowindex': v ? i + 2 : undefined,
        style: v ? { height: v.rowHeight } : undefined,
        tabIndex: click ? 0 : undefined,
        onClick: click ? (e: React.MouseEvent<HTMLTableRowElement>) => { if (!interactive(e.target, e.currentTarget)) click(r.row, r.id); } : undefined,
        onKeyDown: click ? (e: React.KeyboardEvent<HTMLTableRowElement>) => {
          if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); click(r.row, r.id); }
        } : undefined
      },
        p.selectable ? h('td', { className: 'ga-table__td ga-table__select' },
          h(Checkbox, { checked: on, onChange: (next: boolean) => { toggleRow(r.id, next); }, 'aria-label': rowLabel(r.row, r.id) })) : null,
        cols.map((c) => h('td', {
          key: c.key, style: align(c), 'data-align': c.align,
          className: cx('ga-table__td', pin(c))
        }, cellOf(c, r.row)))));
    }
    if (padBottom > 0) out.push(h('tr', { key: '__bottom', className: 'ga-table__spacer', 'aria-hidden': true }, h('td', { colSpan: span, style: { height: padBottom, padding: 0, border: 0 } })));
    body = out;
  }

  const bulk = p.bulkActions && selected.length ? p.bulkActions(selected, clear) : null;
  const toolbar = p.toolbar != null || bulk
    ? h('div', { className: 'ga-table-toolbar', 'data-selected': selected.length || undefined }, p.toolbar, bulk ? h('div', { className: 'ga-table-toolbar__bulk' }, bulk) : null)
    : null;
  const pg = p.pagination;
  const footer = pg ? h('div', { className: 'ga-table__footer' },
    pg.summary != null ? h('div', { className: 'ga-table__summary' }, pg.summary) : null,
    pg.pageCount > 1 ? h(Pagination, { page: pg.page, count: pg.pageCount, onChange: pg.onPageChange }) : null) : null;

  const scrollStyle = v ? { maxHeight: v.maxHeight == null ? 480 : v.maxHeight, overflow: 'auto' } : undefined;
  const name = typeof p.caption === 'string' ? p.caption : p['aria-label'];
  const rest = omit(p, OWN);
  return h('div', Object.assign(rest, { ref, className: cx('ga-table-wrap', p.className) }),
    toolbar,
    h('div', {
      ref: scroll, className: 'ga-table-scroll', style: scrollStyle,
      tabIndex: v ? 0 : undefined, role: v && name ? 'region' : undefined, 'aria-label': v && name ? name : undefined,
      onScroll: v ? (e: React.UIEvent<HTMLDivElement>) => {
        const rows = e.currentTarget.scrollTop / Math.max(1, v.rowHeight), first = Math.floor(rows), partial = rows > first;
        setView((was) => was.first === first && was.partial === partial ? was : { first, partial });
      } : undefined
    },
      h('table', {
        className: cx('ga-table', density === 'compact' && 'ga-table--compact', p.stickyHeader && 'ga-table--sticky'),
        'aria-busy': p.loading || undefined, 'aria-rowcount': v ? rows.length + 1 : undefined,
        'aria-label': p.caption == null ? p['aria-label'] : undefined
      },
        p.caption != null ? h('caption', { className: cx('ga-table__caption', p.hideCaption && 'ga-vh') }, p.caption) : null,
        head,
        h('tbody', { onFocus: onBodyFocus, onBlur: onBodyBlur }, body))),
    p.loading ? h('span', { className: 'ga-vh', role: 'status' }, g.strings.loadingTable) : null,
    footer);
}) as <T>(p: DataTableProps<T> & { ref?: React.Ref<HTMLDivElement> }) => ReactElement | null;
