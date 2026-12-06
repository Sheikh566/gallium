import * as React from 'react';
import { h, useIdSafe } from '../renderer/hooks';
import { cx, omit } from '../renderer/util';
import type { TextFieldProps } from '../types';

const R = React;

/**
 * A matte text input with a label and an optional hint or error. Typing needs a calm surface, so there is no metal.
 * ref and every input attribute (type, name, required, readOnly, autoComplete...) reach the <input>.
 */
export const TextField = R.forwardRef<HTMLInputElement, TextFieldProps>(function TextField(p, ref) {
  const auto = useIdSafe('ga-tf');
  const id = p.id || auto, note = p.error || p.hint, bad = !!(p.error || p.invalid);
  const rest = omit(p, ['label', 'hint', 'error', 'invalid', 'prefix', 'suffix', 'className', 'id', 'style']);
  const own = p['aria-describedby'];
  const input = h('input', Object.assign({ type: 'text' }, rest, {
    ref, id, className: 'ga-field__input', 'aria-invalid': bad || undefined,
    'aria-describedby': cx(own, note && id + '-note') || undefined
  }));
  return h('div', { className: cx('ga-field', bad && 'is-error', p.disabled && 'is-disabled', p.className), style: p.style, 'data-invalid': bad ? '' : undefined },
    h('label', { htmlFor: id, className: 'ga-field__label' }, p.label, p.required ? h('span', { className: 'ga-field__req', 'aria-hidden': true }, ' *') : null),
    p.prefix || p.suffix
      ? h('div', { className: 'ga-field__box' },
        p.prefix ? h('span', { className: 'ga-field__affix ga-field__affix--start' }, p.prefix) : null,
        input,
        p.suffix ? h('span', { className: 'ga-field__affix ga-field__affix--end' }, p.suffix) : null)
      : input,
    note ? h('p', { id: id + '-note', className: 'ga-field__note' }, note) : null);
});
