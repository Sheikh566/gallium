import * as React from 'react';
import { h, useIdSafe } from '../renderer/hooks';
import { cx, omit } from '../renderer/util';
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
  const auto = useIdSafe('ga-fd');
  const id = p.id || cp.id || auto, labelId = id + '-label', noteId = id + '-note';
  const note = p.error || p.hint, bad = !!(p.error || p.invalid);
  const native = typeof child.type === 'string';
  const extra: Record<string, unknown> = {
    id,
    'aria-describedby': cx(cp['aria-describedby'], note && noteId) || undefined,
    'aria-invalid': bad || cp['aria-invalid'] || undefined
  };
  // A <label for> names native controls (and a Toggle's button); aria-labelledby also names the ones that are not
  // labelable elements (a Segmented radiogroup), unless the child is already named. A child with its own visible label
  // (<Toggle>Email alerts</Toggle>) keeps it: the name becomes the field's label followed by the child's own words.
  // (A Checkbox's input is already inside its own <label>; the field's <label for> adds to that name natively.)
  if (!cp['aria-label'] && !cp['aria-labelledby']) {
    const own = !native && cp.children != null && cp.children !== false;
    if (!own) extra['aria-labelledby'] = labelId;
    else if (!(child.type as any).ownLabel) extra['aria-labelledby'] = labelId + ' ' + id;
  }
  if (p.required) extra.required = true;
  // Gallium controls take invalid (FormControlProps), which also turns them rust; native elements only aria-invalid.
  if (bad && !native) extra.invalid = true;
  const rest = omit(p, ['label', 'hint', 'error', 'invalid', 'required', 'children', 'id', 'className']);
  return h('div', Object.assign(rest, {
    ref, className: cx('ga-field', bad && 'is-error', cp.disabled && 'is-disabled', p.className), 'data-invalid': bad ? '' : undefined
  }),
    h('label', { id: labelId, htmlFor: id, className: 'ga-field__label' }, p.label, p.required ? h('span', { className: 'ga-field__req', 'aria-hidden': true }, ' *') : null),
    R.cloneElement(child, extra),
    note ? h('p', { id: noteId, className: 'ga-field__note' }, note) : null);
});
