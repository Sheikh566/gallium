import type { ReactElement } from 'react';
import { h, useIdSafe } from '../renderer/hooks';
import { cx, omit } from '../renderer/util';
import type { TextFieldProps } from '../types';

/** A matte text input with a label and an optional hint or error. Typing needs a calm surface, so there is no metal. */
export function TextField(p: TextFieldProps): ReactElement {
  const auto = useIdSafe('ga-tf');
  const id = p.id || auto, note = p.error || p.hint;
  const rest = omit(p, ['label', 'hint', 'error', 'className', 'id']);
  return h('div', { className: cx('ga-field', p.error && 'is-error', p.className) },
    h('label', { htmlFor: id, className: 'ga-field__label' }, p.label),
    h('input', Object.assign({ type: 'text' }, rest, {
      id, className: 'ga-field__input', 'aria-invalid': p.error ? true : undefined, 'aria-describedby': note ? id + '-note' : undefined
    })),
    note ? h('p', { id: id + '-note', className: 'ga-field__note' }, note) : null);
}
