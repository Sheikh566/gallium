import * as React from 'react';
import { h } from '../renderer/domHooks';
import { cx, omit } from '../renderer/util';
import { ownLabelTypes } from '../renderer/fieldMeta';
import type { FieldProps } from '../types';

const R = React;

/**
 * A label, hint and error around one control that has no label of its own: a native input or select, a Toggle, a
 * Slider, a Segmented. It clones the child with id, aria-describedby (merged with the child's own), aria-invalid and
 * required. ref reaches the wrapper; other attributes go on it too.
 */
export const Field = R.forwardRef<HTMLDivElement, FieldProps>(function Field(p, ref) {
  const child = R.Children.only(p.children) as React.ReactElement<Record<string, any>>;
  const cp = child.props || {};
  const auto = R.useId();
  const id = p.id || cp.id || auto, labelId = id + '-label', noteId = id + '-note';
  const note = p.error || p.hint, bad = !!(p.error || p.invalid);
  const native = typeof child.type === 'string';
  const extra: Record<string, unknown> = {
    id,
    'aria-describedby': cx(cp['aria-describedby'], note && noteId) || undefined,
    'aria-invalid': bad || cp['aria-invalid'] || undefined
  };
  if (!cp['aria-label'] && !cp['aria-labelledby']) {
    const own = !native && cp.children != null && cp.children !== false;
    if (!own) extra['aria-labelledby'] = labelId;
    else if (typeof child.type !== 'object' || child.type === null || !ownLabelTypes.has(child.type)) extra['aria-labelledby'] = labelId + ' ' + id;
  }
  if (p.required) extra.required = true;
  if (bad && !native) extra.invalid = true;
  const rest = omit(p, ['label', 'hint', 'error', 'invalid', 'required', 'children', 'id', 'className']);
  return h('div', Object.assign(rest, {
    ref, className: cx('ga-field', bad && 'is-error', cp.disabled && 'is-disabled', p.className), 'data-invalid': bad ? '' : undefined
  }),
    h('label', { id: labelId, htmlFor: id, className: 'ga-field__label' }, p.label, p.required ? h('span', { className: 'ga-field__req', 'aria-hidden': true }, ' *') : null),
    R.cloneElement(child, extra),
    note ? h('p', { id: noteId, className: 'ga-field__note' }, note) : null);
});
