import * as React from 'react';
import { h, useForkRef, useFormReset, useLatest, useIsoLayoutEffect } from '../renderer/domHooks';
import { cx, omit, chain } from '../renderer/util';
import { useGallium } from '../provider';
import type { NumberInputProps } from '../types';

const R = React;

interface Syntax { group: string; decimal: string; digits: Record<string, string> }
const cache: Record<string, Syntax> = {};
function syntax(locale: string | undefined): Syntax {
  const key = locale || '';
  if (cache[key]) return cache[key];
  let group = ',', decimal = '.';
  const digits: Record<string, string> = {};
  try {
    const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
    parts.forEach((x) => { if (x.type === 'group') group = x.value; else if (x.type === 'decimal') decimal = x.value; });
    const nf = new Intl.NumberFormat(locale, { useGrouping: false });
    for (let d = 0; d <= 9; d++) digits[nf.format(d)] = String(d);
  } catch (e) {}
  return (cache[key] = { group, decimal, digits });
}

const SPACE = /\s/;

export function parseNumber(text: string, locale?: string, format?: Intl.NumberFormatOptions): number {
  const s = syntax(locale);
  const chars: string[] = [];
  for (const ch of text.trim()) chars.push(s.digits[ch] !== undefined ? s.digits[ch] : ch);
  const digit = (ch: string) => ch >= '0' && ch <= '9';
  const point = (ch: string) => ch === s.decimal || (ch === '.' && s.group !== '.');
  const group = (ch: string) => ch === s.group || SPACE.test(ch);
  let a = -1, b = -1;
  for (let i = 0; i < chars.length; i++) if (digit(chars[i])) { if (a < 0) a = i; b = i; }
  if (a < 0) return NaN;
  if (a > 0 && point(chars[a - 1])) a--;
  if (b + 1 < chars.length && point(chars[b + 1])) b++;
  let out = '', dot = false;
  for (let i = a; i <= b; i++) {
    const ch = chars[i];
    if (digit(ch)) out += ch;
    else if (point(ch)) { if (dot) return NaN; dot = true; out += '.'; }
    else if (group(ch)) { if (dot || !out) return NaN; }
    else return NaN;
  }
  if ((a > 0 && point(chars[a - 1])) || (b + 1 < chars.length && point(chars[b + 1]))) return NaN;
  let neg = 0;
  for (let i = 0; i < chars.length; i++) {
    if (i >= a && i <= b) continue;
    const ch = chars[i];
    if (ch === '-' || ch === '−' || (i < a && ch === '(')) neg++;
  }
  if (neg > 1) return NaN;
  let n = parseFloat(out) * (neg ? -1 : 1);
  if (!isFinite(n)) return NaN;
  if (format && format.style === 'percent') n = n / 100;
  return n;
}

function decimals(n: number): number {
  if (!isFinite(n)) return 0;
  const s = String(n), e = s.indexOf('e-');
  if (e >= 0) return parseInt(s.slice(e + 2), 10);
  const d = s.indexOf('.');
  return d < 0 ? 0 : s.length - d - 1;
}

/**
 * A matte number field following the spinbutton pattern: arrow keys step, Page Up and Page Down take a large step,
 * Home and End jump to min and max. Text is formatted with Intl.NumberFormat when it is committed (blur, Enter or a
 * step), and typed text is parsed leniently. ref and other input attributes reach the <input>.
 */
export const NumberInput = R.forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(p, ref) {
  const g = useGallium();
  const auto = R.useId();
  const id = p.id || auto, note = p.error || p.hint;
  const ctrl = p.value !== undefined;
  const st = R.useState<number | null>(p.defaultValue == null ? null : p.defaultValue);
  const value = ctrl ? (p.value == null ? null : p.value) : st[0];
  const [draft, setDraft] = R.useState<string | null>(null);
  const malformed = draft !== null && draft.trim() !== '' && isNaN(parseNumber(draft, p.locale, p.format));
  const bad = !!(p.error || p.invalid || malformed);
  const inp = R.useRef<HTMLInputElement>(null), fork = useForkRef(inp, ref);
  const dflt = useLatest(p.defaultValue == null ? null : p.defaultValue), bump = R.useState(0)[1];
  useFormReset(inp, () => { if (!ctrl) st[1](dflt.current); setDraft(null); bump((n) => n + 1); }, [p.form, p.name]);
  const step = p.step && p.step > 0 ? p.step : 1, large = p.largeStep && p.largeStep > 0 ? p.largeStep : step * 10;
  const min = p.min, max = p.max, locked = !!(p.disabled || p.readOnly);
  const nf = R.useMemo(() => {
    try { return new Intl.NumberFormat(p.locale, p.format); } catch (e) { return new Intl.NumberFormat(); }
  }, [p.locale, p.format && JSON.stringify(p.format)]);
  const fmt = (v: number | null) => v == null ? '' : nf.format(v);
  const places = Math.max(decimals(step), decimals(min == null ? 0 : min));

  function clamp(v: number) {
    if (min != null && v < min) v = min;
    if (max != null && v > max) v = max;
    return v;
  }
  function round(v: number) { return parseFloat(v.toFixed(Math.min(20, places + 2))); }
  function settle(text: string): number | null {
    if (!text.trim()) return null;
    const n = parseNumber(text, p.locale, p.format);
    return isNaN(n) ? value : clamp(n);
  }
  function commit(v: number | null) {
    setDraft(null);
    if (v === value) return;
    if (!ctrl) st[1](v);
    p.onChange && p.onChange(v);
  }
  function current(): number | null { return draft === null ? value : settle(draft); }
  function stepBy(d: number) {
    if (locked) return;
    const c = current();
    commit(c == null ? clamp(0) : clamp(round(c + d)));
  }
  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    let to: number | null | undefined;
    const c = current();
    switch (e.key) {
      case 'ArrowUp': to = c == null ? clamp(0) : clamp(round(c + step)); break;
      case 'ArrowDown': to = c == null ? clamp(0) : clamp(round(c - step)); break;
      case 'PageUp': to = c == null ? clamp(0) : clamp(round(c + large)); break;
      case 'PageDown': to = c == null ? clamp(0) : clamp(round(c - large)); break;
      case 'Home': if (min == null) return; to = min; break;
      case 'End': if (max == null) return; to = max; break;
      case 'Enter': if (draft !== null && !malformed) commit(settle(draft)); return;
      default: return;
    }
    e.preventDefault();
    if (!locked) commit(to);
  }
  const byTouch = R.useRef(false);
  function press(d: number) {
    stepBy(d);
    const touch = byTouch.current;
    byTouch.current = false;
    if (!touch && inp.current && document.activeElement !== inp.current) inp.current.focus();
  }

  const shown = draft !== null ? draft : fmt(value);
  const raw = malformed ? null : current();
  const invalidMsg = p.invalidMessage || g.strings.invalidNumber;
  useIsoLayoutEffect(() => {
    const el = inp.current;
    if (el && el.setCustomValidity) el.setCustomValidity(malformed ? invalidMsg : '');
  }, [malformed, invalidMsg]);
  const atMin = value != null && min != null && value <= min, atMax = value != null && max != null && value >= max;
  const rest = omit(p, ['label', 'hint', 'error', 'invalid', 'className', 'id', 'style', 'value', 'defaultValue', 'onChange', 'min', 'max',
    'step', 'largeStep', 'format', 'locale', 'name', 'form', 'incrementLabel', 'decrementLabel', 'invalidMessage', 'onKeyDown', 'onBlur']);
  const own = p['aria-describedby'];
  const stepper = (d: number, label: string, off: boolean, glyph: string, cls: string) => h('button', {
    type: 'button', tabIndex: -1, 'aria-label': label, 'aria-controls': id, disabled: locked || off,
    className: cx('ga-number__step', cls),
    onPointerDown: (e: React.PointerEvent) => { byTouch.current = e.pointerType === 'touch'; },
    onMouseDown: (e: React.MouseEvent) => { e.preventDefault(); },
    onClick: () => { press(d); }
  }, h('span', { 'aria-hidden': true }, glyph));
  const input = h('input', Object.assign({ autoComplete: 'off' }, rest, {
    ref: fork, id, form: p.form, type: 'text', inputMode: 'decimal', role: 'spinbutton', className: 'ga-field__input ga-number__input',
    value: shown, spellCheck: false, autoCorrect: 'off',
    'aria-valuenow': value == null ? undefined : value,
    'aria-valuemin': min, 'aria-valuemax': max,
    'aria-valuetext': value == null ? undefined : fmt(value),
    'aria-invalid': bad || undefined,
    'aria-describedby': cx(own, note && id + '-note') || undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => { if (!p.readOnly) setDraft(e.target.value); },
    onKeyDown: chain(onKey, p.onKeyDown),
    onBlur: chain(() => { if (draft !== null) commit(settle(draft)); }, p.onBlur)
  }));
  return h('div', {
    className: cx('ga-field', 'ga-number', bad && 'is-error', p.disabled && 'is-disabled', p.className), style: p.style,
    'data-invalid': bad ? '' : undefined, 'data-disabled': p.disabled ? '' : undefined
  },
    h('label', { htmlFor: id, className: 'ga-field__label' }, p.label, p.required ? h('span', { className: 'ga-field__req', 'aria-hidden': true }, ' *') : null),
    h('div', { className: 'ga-field__box ga-number__box' },
      stepper(-step, p.decrementLabel || g.strings.decrease, atMin, '−', 'ga-number__step--down'),
      input,
      stepper(step, p.incrementLabel || g.strings.increase, atMax, '+', 'ga-number__step--up')),
    note ? h('p', { id: id + '-note', className: 'ga-field__note' }, note) : null,
    p.name ? h('input', { type: 'hidden', name: p.name, form: p.form, value: raw == null ? '' : String(raw), disabled: p.disabled }) : null);
});
