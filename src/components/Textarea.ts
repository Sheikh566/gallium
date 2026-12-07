import * as React from 'react';
import { h, useIdSafe, useForkRef, useIsoLayoutEffect, useFormReset } from '../renderer/hooks';
import { cx, omit, chain } from '../renderer/util';
import { useGallium, fill } from '../provider';
import type { TextareaProps } from '../types';

const R = React;

function lengthOf(v: unknown): number {
  return v == null ? 0 : Array.isArray(v) ? v.join(',').length : String(v).length;
}

// Grows the textarea to fit its content, between its rows and maxRows; past maxRows it scrolls.
function fit(el: HTMLTextAreaElement, maxRows: number) {
  const cs = getComputedStyle(el);
  const line = parseFloat(cs.lineHeight) || 22;
  const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
  const border = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
  const prev = el.style.height;
  el.style.height = 'auto';
  const content = el.scrollHeight;
  // No layout (jsdom, or a hidden field): leave the height alone.
  if (!content) { el.style.height = prev; return; }
  const cap = line * maxRows + pad + border;
  const want = content + border;
  el.style.height = Math.min(want, cap) + 'px';
  el.style.overflowY = want > cap ? 'auto' : 'hidden';
}

/**
 * A matte multi-line field with a label and an optional hint, error and character count. Like TextField, it has no
 * metal. ref and every textarea attribute (rows, name, maxLength, required, readOnly...) reach the <textarea>.
 */
export const Textarea = R.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(p, ref) {
  const g = useGallium();
  const auto = useIdSafe('ga-ta');
  const id = p.id || auto, note = p.error || p.hint, bad = !!(p.error || p.invalid);
  const ta = R.useRef<HTMLTextAreaElement>(null), fork = useForkRef(ta, ref);
  const ctrl = p.value !== undefined;
  const [typed, setTyped] = R.useState(() => lengthOf(p.defaultValue));
  const count = ctrl ? lengthOf(p.value) : typed;
  const maxRows = p.maxRows || 8;
  const limit = p.maxLength != null && p.maxLength > 0 ? p.maxLength : 0;
  const left = limit ? limit - count : 0;
  // "Near the limit": the last tenth, at least 10 characters.
  const near = !!limit && left <= Math.max(10, Math.round(limit * 0.1));
  const wasAuto = R.useRef(!!p.autoResize);
  const [resets, setResets] = R.useState(0);
  useIsoLayoutEffect(() => {
    const el = ta.current; if (!el) return;
    if (p.autoResize) fit(el, maxRows);
    else if (wasAuto.current) { el.style.height = ''; el.style.overflowY = ''; } // turned off: height back to rows and the user
    wasAuto.current = !!p.autoResize;
  }, [p.autoResize, p.value, maxRows, resets]);
  // After a form reset the native value is back to its default: count it again, and re-render, which puts a controlled
  // value back and refits the height in the effect above.
  useFormReset(ta, () => {
    const el = ta.current; if (!el) return;
    if (!ctrl) setTyped(el.value.length);
    setResets((n) => n + 1);
  }, [p.form, p.name]);
  function onInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    if (!ctrl) setTyped(e.target.value.length);
    if (p.autoResize) fit(e.target, maxRows);
  }
  const rest = omit(p, ['label', 'hint', 'error', 'invalid', 'autoResize', 'maxRows', 'showCount', 'remainingText', 'className', 'id', 'style', 'onChange']);
  const own = p['aria-describedby'];
  const countId = id + '-count';
  const textarea = h('textarea', Object.assign({ rows: 3 }, rest, {
    ref: fork, id, className: cx('ga-field__input', 'ga-field__input--multi', p.autoResize && 'ga-field__input--grow'), 'aria-invalid': bad || undefined,
    'aria-describedby': cx(own, note && id + '-note', p.showCount && countId) || undefined,
    onChange: chain(onInput, p.onChange)
  }));
  const remaining = p.remainingText || ((n: number) => n === 1 && g.strings.charactersLeft === '{n} characters left' ? '1 character left' : fill(g.strings.charactersLeft, n));
  return h('div', { className: cx('ga-field', 'ga-field--multi', bad && 'is-error', p.disabled && 'is-disabled', p.className), style: p.style, 'data-invalid': bad ? '' : undefined },
    h('label', { htmlFor: id, className: 'ga-field__label' }, p.label, p.required ? h('span', { className: 'ga-field__req', 'aria-hidden': true }, ' *') : null),
    textarea,
    note || p.showCount ? h('div', { className: 'ga-field__foot' },
      note ? h('p', { id: id + '-note', className: 'ga-field__note' }, note) : null,
      p.showCount ? h('span', { id: countId, className: cx('ga-field__count', near && 'is-near', limit && left <= 0 && 'is-full') }, limit ? count + '/' + limit : String(count)) : null
    ) : null,
    // Announced only near the limit, so every keystroke is not read out.
    p.showCount && limit ? h('span', { className: 'ga-vh', 'aria-live': 'polite' }, near ? remaining(Math.max(0, left)) : '') : null);
});
