import type { HTMLAttributes, ReactNode } from 'react';
import * as React from 'react';
import { h, useForkRef, useFormReset, useLatest, useIsoLayoutEffect, useMetal, metalCanvas } from '../renderer/hooks';
import { usePlacement } from '../renderer/place';
import { cx, omit } from '../renderer/util';
import { useGallium, fillToken, type GalliumStrings } from '../provider';
import { useDayBeads, type DaySpan } from './dayBeads';
import type { Alloy } from '../types';
import { useSurfaceAlloy } from './surfaceAlloy';

const R = React;

/** A range of ISO dates ("YYYY-MM-DD"); either end may be open while it is being picked. */
export interface DateRange { start: string | null; end: string | null }

export interface DatePreset { label: string; value: DateRange | string }

interface DateRangePickerBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children' | 'placeholder'> {
  label: ReactNode;
  /**
   * Quick picks beside the calendar. true shows the built-in ones (Today, Last 7 days, Last 30 days, This month; Today
   * and Yesterday in single mode). A preset outside min and max is disabled.
   */
  presets?: boolean | DatePreset[];
  /** Earliest and latest pickable dates, ISO. Nothing outside them is committed, and a value outside them fails form validation. */
  min?: string;
  max?: string;
  /** BCP 47 locale for month, weekday and date names. Default: the browser's. */
  locale?: string;
  /** First day of the week: 0 Sunday (default) or 1 Monday. */
  weekStartsOn?: 0 | 1;
  placeholder?: string;
  hint?: ReactNode;
  /** Replaces the hint; turns the border and note rust. */
  error?: ReactNode;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  /**
   * Submits the value under this name: the ISO date in single mode; in range mode the ISO interval "start/end", plus
   * name + "Start" and name + "End".
   */
  name?: string;
  form?: string;
  /** The alloy of the beads on the picked days. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
  alloy?: Alloy;
  /** The trigger's id. */
  id?: string;
}

export interface DateRangePickerSingleProps extends DateRangePickerBaseProps {
  /** Picks one date. */
  mode: 'single';
  /** An ISO date ("YYYY-MM-DD"). Strings that are not real calendar dates count as empty. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with the picked ISO date, or null when cleared. */
  onChange?: (next: string | null) => void;
}

export interface DateRangePickerRangeProps extends DateRangePickerBaseProps {
  /** Picks a start and an end (the default). */
  mode?: 'range';
  /** Ends that are not real calendar dates count as empty. */
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  /** Called with a complete DateRange, or both ends null when cleared. */
  onChange?: (next: DateRange) => void;
}

export type DateRangePickerProps = DateRangePickerSingleProps | DateRangePickerRangeProps;

const OWN = ['label', 'mode', 'value', 'defaultValue', 'onChange', 'presets', 'min', 'max', 'locale', 'weekStartsOn', 'placeholder', 'hint',
  'error', 'invalid', 'disabled', 'required', 'name', 'form', 'alloy', 'id', 'className'];

type YMD = [number, number, number];
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
function parse(s: string | null | undefined): YMD | null {
  const m = s ? ISO.exec(s) : null;
  return m ? [+m[1], +m[2], +m[3]] : null;
}
function pad(n: number, w: number) { let s = String(n); while (s.length < w) s = '0' + s; return s; }
function fromUTC(t: number): string { const d = new Date(t); return pad(d.getUTCFullYear(), 4) + '-' + pad(d.getUTCMonth() + 1, 2) + '-' + pad(d.getUTCDate(), 2); }
function utc(s: string): number { const p = parse(s)!; return Date.UTC(p[0], p[1] - 1, p[2]); }
export function addDays(s: string, n: number): string { const p = parse(s)!; return fromUTC(Date.UTC(p[0], p[1] - 1, p[2] + n)); }
export function addMonths(s: string, n: number): string {
  const p = parse(s)!, last = new Date(Date.UTC(p[0], p[1] - 1 + n + 1, 0)).getUTCDate();
  return fromUTC(Date.UTC(p[0], p[1] - 1 + n, Math.min(p[2], last)));
}
function dow(s: string): number { return new Date(utc(s)).getUTCDay(); }
function monthStart(s: string): string { return s.slice(0, 8) + '01'; }
export function todayISO(): string { const d = new Date(); return pad(d.getFullYear(), 4) + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2); }

export function isValidISO(s: string | null | undefined): s is string {
  const p = parse(s);
  if (!p) return false;
  const dt = new Date(0);
  dt.setUTCFullYear(p[0], p[1] - 1, p[2]); // unlike Date.UTC, keeps years below 100
  return dt.getUTCFullYear() === p[0] && dt.getUTCMonth() === p[1] - 1 && dt.getUTCDate() === p[2];
}

function toRange(v: DateRange | string | null | undefined): DateRange {
  if (!v) return { start: null, end: null };
  if (typeof v === 'string') return isValidISO(v) ? { start: v, end: v } : { start: null, end: null };
  return { start: isValidISO(v.start) ? v.start : null, end: isValidISO(v.end) ? v.end : null };
}
function toSingle(v: DateRange | string | null | undefined): string | null {
  if (!v) return null;
  if (typeof v === 'string') return isValidISO(v) ? v : null;
  return isValidISO(v.start) ? v.start : null;
}

const formats = new Map<string, Intl.DateTimeFormat>();

function fmt(locale: string | undefined, o: Intl.DateTimeFormatOptions) {
  const key = (locale || '') + JSON.stringify(o);
  let f = formats.get(key);
  if (!f) {
    try { f = new Intl.DateTimeFormat(locale, Object.assign({ timeZone: 'UTC' }, o)); } catch (e) { f = new Intl.DateTimeFormat(undefined, Object.assign({ timeZone: 'UTC' }, o)); }
    formats.set(key, f);
  }
  return f;
}

function builtInPresets(range: boolean, s: GalliumStrings): DatePreset[] {
  const t = todayISO();
  if (!range) return [{ label: s.presetToday, value: t }, { label: s.presetYesterday, value: addDays(t, -1) }];
  return [
    { label: s.presetToday, value: { start: t, end: t } },
    { label: s.presetLast7Days, value: { start: addDays(t, -6), end: t } },
    { label: s.presetLast30Days, value: { start: addDays(t, -29), end: t } },
    { label: s.presetThisMonth, value: { start: monthStart(t), end: t } }
  ];
}

const PREV = h('svg', { viewBox: '0 0 20 20', width: 18, height: 18, fill: 'none', 'aria-hidden': true, focusable: 'false' },
  h('path', { d: 'M12.5 4.5 7 10l5.5 5.5', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }));
const NEXT = h('svg', { viewBox: '0 0 20 20', width: 18, height: 18, fill: 'none', 'aria-hidden': true, focusable: 'false' },
  h('path', { d: 'M7.5 4.5 13 10l-5.5 5.5', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }));
const CAL = h('svg', { viewBox: '0 0 20 20', width: 18, height: 18, fill: 'none', 'aria-hidden': true, focusable: 'false' },
  h('rect', { x: 3.5, y: 4.5, width: 13, height: 12, rx: 2.5, stroke: 'currentColor', strokeWidth: 1.5 }),
  h('path', { d: 'M3.5 8.5h13M7 3v3M13 3v3', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }));

/**
 * A date or date-range picker: a field-like button that opens a matte calendar (an APG date grid) with optional
 * presets. A gallium bead sits on each picked day, and the two ends of a range are joined by metal. Arrow keys move by a day or a week, Page Up and Page Down by a month (with Shift, a year), Home and End to
 * the week's ends; Enter or Space picks, Escape closes and returns focus. Values are ISO dates ("YYYY-MM-DD"), free of
 * time zones. ref reaches the trigger button; other attributes go on the outer element.
 */
export const DateRangePicker = R.forwardRef<HTMLButtonElement, DateRangePickerProps>(function DateRangePicker(p, ref) {
  const g = useGallium(), S = g.strings;
  const range = p.mode !== 'single';
  const min = isValidISO(p.min) ? p.min : undefined, max = isValidISO(p.max) ? p.max : undefined;
  const inBounds = (d: string) => !(min && d < min) && !(max && d > max);
  const ctrl = p.value !== undefined;
  const st = R.useState<DateRange>(() => toRange(p.defaultValue));
  const cur: DateRange = ctrl ? (range ? toRange(p.value) : (() => { const s = toSingle(p.value); return { start: s, end: s }; })()) : st[0];
  const start = cur.start, end = range ? cur.end : cur.start;

  const [open, setOpenState] = R.useState(false);
  const [focus, setFocus] = R.useState<string>('');
  const [anchor, setAnchor] = R.useState<string | null>(null);
  const [hover, setHover] = R.useState<string | null>(null);

  const auto = R.useId();
  const id = p.id || auto + '-trigger', labelId = auto + '-label', valueId = auto + '-value', panelId = auto + '-panel';
  const monthId = auto + '-month', noteId = auto + '-note', statusId = auto + '-status';
  const early = (start && min && start < min) || (range && end && min && end < min) ? min : null;
  const late = !early && ((start && max && start > max) || (range && end && max && end > max)) ? max : null;
  const note = p.error || p.hint, bad = !!(p.error || p.invalid || early || late);
  const root = R.useRef<HTMLDivElement>(null), btn = R.useRef<HTMLButtonElement>(null), panel = R.useRef<HTMLDivElement>(null);
  const nativeRef = R.useRef<HTMLInputElement>(null);
  const grid = R.useRef<HTMLTableElement>(null), moved = R.useRef(false), pr = useLatest(p);
  const calRef = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), shownMonth = R.useRef('');
  const beads = useDayBeads(calRef);
  const alloy = useSurfaceAlloy(p.alloy, beads);

  usePlacement(open, btn, panel, { side: 'bottom', align: 'start', gap: 6 });

  function disabledDay(d: string): boolean { return !inBounds(d); }
  function clamp(d: string): string { if (min && d < min) return min; if (max && d > max) return max; return d; }

  function setOpen(v: boolean) {
    if (v) {
      setFocus(clamp(start || todayISO()));
      setAnchor(null); setHover(null);
      moved.current = true;
    }
    setOpenState(v);
  }
  function closeToTrigger() { setOpen(false); btn.current && btn.current.focus(); }

  function commit(next: DateRange) {
    if (next.start != null && !(isValidISO(next.start) && inBounds(next.start))) return;
    if (next.end != null && !(isValidISO(next.end) && inBounds(next.end))) return;
    if (!ctrl) st[1](next);
    const q = pr.current;
    if (q.mode === 'single') { if (q.onChange) q.onChange(next.start); }
    else if (q.onChange) q.onChange(next);
  }
  function presetRange(v: DateRange | string): DateRange | null {
    const r = toRange(v), s = r.start, e = range ? r.end : r.start;
    if (!s || !e || !inBounds(s) || !inBounds(e)) return null;
    return range ? { start: s < e ? s : e, end: s < e ? e : s } : { start: s, end: s };
  }
  function pick(d: string) {
    if (p.disabled || disabledDay(d)) return;
    setFocus(d);
    if (!range) { commit({ start: d, end: d }); closeToTrigger(); return; }
    if (!anchor) { setAnchor(d); const el = dayEl(d); el && beads.ripple(el); return; }
    const a = anchor < d ? anchor : d, b = anchor < d ? d : anchor;
    setAnchor(null); setHover(null);
    commit({ start: a, end: b });
    closeToTrigger();
  }
  function choosePreset(v: DateRange | string) {
    const r = presetRange(v);
    if (p.disabled || !r) return;
    commit(r);
    closeToTrigger();
  }
  function dayEl(d: string | null): HTMLElement | null {
    return d && grid.current ? grid.current.querySelector<HTMLElement>('[data-date="' + d + '"]') : null;
  }
  function move(to: string) { moved.current = true; setFocus(to); }

  function onGridKey(e: React.KeyboardEvent) {
    const k = e.key, ws = p.weekStartsOn || 0;
    const rtl = !!grid.current && getComputedStyle(grid.current).direction === 'rtl';
    let to: string | null = null;
    if (k === 'ArrowLeft') to = addDays(focus, rtl ? 1 : -1);
    else if (k === 'ArrowRight') to = addDays(focus, rtl ? -1 : 1);
    else if (k === 'ArrowUp') to = addDays(focus, -7);
    else if (k === 'ArrowDown') to = addDays(focus, 7);
    else if (k === 'PageUp') to = addMonths(focus, e.shiftKey ? -12 : -1);
    else if (k === 'PageDown') to = addMonths(focus, e.shiftKey ? 12 : 1);
    else if (k === 'Home') to = addDays(focus, -((dow(focus) - ws + 7) % 7));
    else if (k === 'End') to = addDays(focus, 6 - (dow(focus) - ws + 7) % 7);
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); pick(focus); return; }
    if (to) { e.preventDefault(); move(to); if (anchor) setHover(to); }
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
    if (!open || !table) { beads.hide(); shownMonth.current = ''; return; }
    const month = focus.slice(0, 7), snap = shownMonth.current !== month;
    shownMonth.current = month;
    const lo = endA && endB && endB < endA ? endB : endA, hi = endA && endB && endB < endA ? endA : endB;
    const spans: DaySpan[] = [];
    if (range && lo && hi && lo < hi) {
      Array.from(table.tBodies[0].rows).forEach((week) => {
        const days = Array.from(week.querySelectorAll<HTMLElement>('[data-date]')).filter((el) => el.dataset.date! >= lo && el.dataset.date! <= hi);
        if (!days.length) return;
        const from = days[0], to = days[days.length - 1];
        spans.push({ from, to, continuesBefore: from.dataset.date! > lo, continuesAfter: to.dataset.date! < hi });
      });
    }
    beads.aim([dayEl(endA), dayEl(range ? endB : endA)], spans, snap);
  });
  const live = useMetal(calRef, cvs, beads, [alloy]);
  R.useEffect(() => {
    if (!open) return;
    function onDoc(e: PointerEvent) { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); }
    document.addEventListener('pointerdown', onDoc);
    return () => { document.removeEventListener('pointerdown', onDoc); };
  }, [open]);
  R.useEffect(() => { if (p.disabled && open) setOpen(false); }, [p.disabled]);

  const dflt = useLatest(p.defaultValue), bump = R.useState(0)[1];
  useFormReset(btn, () => { if (!ctrl) st[1](toRange(dflt.current)); setOpenState(false); bump((n) => n + 1); }, [p.form]);

  const dateFmt = fmt(p.locale, { year: 'numeric', month: 'short', day: 'numeric' });
  const show = (s: string) => dateFmt.format(new Date(utc(s)));
  let text: string | null = null;
  if (start && (!range || end)) {
    if (!range || start === end) text = show(start);
    else {
      const fr = (dateFmt as any).formatRange;
      text = typeof fr === 'function' ? fr.call(dateFmt, new Date(utc(start)), new Date(utc(end!))) : show(start) + ' – ' + show(end!);
    }
  }

  const serial = range ? (start && end ? start + '/' + end : '') : start || '';
  const boundMsg = early ? fillToken(S.dateTooEarly, 'date', show(early)) : late ? fillToken(S.dateTooLate, 'date', show(late)) : '';
  R.useEffect(() => {
    const el = nativeRef.current; if (!el || typeof el.setCustomValidity !== 'function') return;
    el.setCustomValidity(p.disabled ? '' : boundMsg);
  }, [boundMsg, p.disabled, !!(p.name || p.required)]);
  const native = p.name || p.required ? h('input', {
    ref: nativeRef, className: 'ga-vh ga-date__native', 'aria-hidden': true, tabIndex: -1, name: p.name, form: p.form, required: p.required,
    disabled: p.disabled, value: serial, onChange: () => {}, onFocus: () => { btn.current && btn.current.focus(); }
  }) : null;
  const ends = p.name && range ? [
    h('input', { key: 's', type: 'hidden', name: p.name + 'Start', form: p.form, value: start && end ? start : '', disabled: p.disabled }),
    h('input', { key: 'e', type: 'hidden', name: p.name + 'End', form: p.form, value: start && end ? end : '', disabled: p.disabled })
  ] : null;

  let cal: ReactNode = null, presetEls: ReactNode = null;
  if (open && focus) {
    const today = todayISO(), ws = p.weekStartsOn || 0;
    const first = monthStart(focus), lead = (dow(first) - ws + 7) % 7, gridStart = addDays(first, -lead);
    const longFmt = fmt(p.locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const shortDow = fmt(p.locale, { weekday: 'short' }), longDow = fmt(p.locale, { weekday: 'long' });
    const lo = anchor ? (anchor < tip! ? anchor : tip) : start, hi = anchor ? (anchor < tip! ? tip : anchor) : end;
    const weeks: ReactNode[] = [];
    for (let w = 0; w < 6; w++) {
      const cells: ReactNode[] = [];
      for (let d = 0; d < 7; d++) {
        const day = addDays(gridStart, w * 7 + d), off = disabledDay(day), outside = day.slice(0, 7) !== focus.slice(0, 7);
        const sel = range ? (!!lo && day === lo) || (!!hi && day === hi) : day === start;
        const inRange = range && !!lo && !!hi && day > lo && day < hi;
        cells.push(h('td', { key: day, role: 'gridcell', 'aria-selected': sel || inRange || undefined },
          h('button', {
            type: 'button', tabIndex: day === focus ? 0 : -1, 'data-date': day,
            className: cx('ga-date__day', day === today && 'is-today', sel && 'is-selected', inRange && 'is-in-range',
              range && lo && day === lo && 'is-range-start', range && hi && day === hi && 'is-range-end', outside && 'is-outside', off && 'is-disabled'),
            'aria-label': longFmt.format(new Date(utc(day))), 'aria-current': day === today ? 'date' : undefined,
            'aria-disabled': off || undefined,
            onClick: () => { pick(day); },
            onPointerEnter: () => { if (anchor) setHover(day); },
            onFocus: () => { if (day !== focus) setFocus(day); }
          }, String(+day.slice(8)))));
      }
      weeks.push(h('tr', { key: w }, cells));
    }
    const dows: ReactNode[] = [];
    for (let d = 0; d < 7; d++) {
      const ref0 = addDays('2023-01-01', (d + ws) % 7);
      dows.push(h('th', { key: d, scope: 'col', className: 'ga-date__dow', abbr: longDow.format(new Date(utc(ref0))) }, shortDow.format(new Date(utc(ref0)))));
    }
    const prevOff = !!min && addDays(first, -1) < min, nextOff = !!max && addMonths(first, 1) > max;
    cal = h('div', { ref: calRef, className: cx('ga-date__cal', !live && 'ga-flat') },
      metalCanvas(cvs),
      h('div', { className: 'ga-date__header' },
        h('button', { type: 'button', className: 'ga-date__nav ga-date__nav--prev', 'aria-label': S.previousMonth, disabled: prevOff, onClick: () => { setFocus(clamp(addMonths(focus, -1))); } }, PREV),
        h('div', { id: monthId, className: 'ga-date__month', 'aria-live': 'polite' }, fmt(p.locale, { month: 'long', year: 'numeric' }).format(new Date(utc(first)))),
        h('button', { type: 'button', className: 'ga-date__nav ga-date__nav--next', 'aria-label': S.nextMonth, disabled: nextOff, onClick: () => { setFocus(clamp(addMonths(focus, 1))); } }, NEXT)),
      h('table', { ref: grid, role: 'grid', className: 'ga-date__grid', 'aria-labelledby': monthId, onKeyDown: onGridKey },
        h('thead', null, h('tr', null, dows)),
        h('tbody', null, weeks)),
      h('div', { className: 'ga-date__footer' },
        h('span', { id: statusId, className: 'ga-date__status', 'aria-live': 'polite' }, range ? (anchor ? S.chooseEndDate : S.chooseStartDate) : ''),
        start && !p.required ? h('button', { type: 'button', className: 'ga-date__clear', onClick: () => { commit({ start: null, end: null }); closeToTrigger(); } }, S.clearDate) : null));

    const list = p.presets === true ? builtInPresets(range, S) : Array.isArray(p.presets) ? p.presets : null;
    if (list && list.length) {
      presetEls = h('div', { className: 'ga-date__presets', role: 'group', 'aria-label': S.datePresets }, list.map((ps) => {
        const r = presetRange(ps.value), on = !!r && !!start && r.start === start && r.end === end;
        return h('button', {
          key: ps.label, type: 'button', className: cx('ga-date__preset', on && 'is-active'), 'aria-pressed': on, disabled: !r,
          onClick: () => { choosePreset(ps.value); }
        }, ps.label);
      }));
    }
  }

  const fork = useForkRef(btn, ref);
  const rest = omit(p, OWN);
  return h('div', Object.assign(rest, {
    ref: root, className: cx('ga-field', 'ga-date', bad && 'is-error', p.disabled && 'is-disabled', open && 'is-open', p.className),
    'data-state': open ? 'open' : 'closed', 'data-disabled': p.disabled ? '' : undefined, 'data-invalid': bad ? '' : undefined,
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); closeToTrigger(); } },
    onBlur: (e: React.FocusEvent) => { if (open && root.current && e.relatedTarget && !root.current.contains(e.relatedTarget as Node)) setOpen(false); }
  }),
    h('label', {
      id: labelId, htmlFor: id, className: 'ga-field__label',
      onClick: (e: React.MouseEvent) => { e.preventDefault(); if (!p.disabled && btn.current) btn.current.focus(); }
    }, p.label, p.required ? h('span', { className: 'ga-field__req', 'aria-hidden': true }, ' *') : null),
    h('button', {
      ref: fork, id, type: 'button', form: p.form, disabled: p.disabled, className: 'ga-field__input ga-date__trigger',
      'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': open ? panelId : undefined,
      'aria-labelledby': labelId + ' ' + valueId, 'aria-describedby': note ? noteId : undefined,
      'aria-invalid': bad || undefined, 'aria-required': p.required || undefined,
      onClick: () => { setOpen(!open); }
    },
      h('span', { id: valueId, className: cx('ga-date__value', !text && 'ga-date__placeholder') }, text || p.placeholder || (range ? S.chooseDateRange : S.chooseDate)),
      h('span', { className: 'ga-date__icon', 'aria-hidden': true }, CAL)),
    native, ends,
    h('div', {
      ref: panel, id: panelId, role: 'dialog', 'aria-labelledby': labelId, hidden: !open, 'data-state': open ? 'open' : 'closed',
      className: cx('ga-date__panel', presetEls && 'has-presets')
    }, presetEls, cal),
    note ? h('p', { id: noteId, className: 'ga-field__note' }, note) : null);
});
