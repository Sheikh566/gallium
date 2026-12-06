Checkbox is a matte well whose check mark is a thread of gallium that pours along its stroke.

Checking pours the thread from the short arm into the long arm, and it lands with a small wobble. Unchecking drains it back the way it came. Indeterminate pours a short horizontal bar. A native checkbox sits on top, so forms, labels and keyboard work as usual.

## Props
- `checked` and `onChange(next)`, or `defaultChecked`.
- `indeterminate`: shows the bar and sets the native `indeterminate` state.
- `children`: the label. Without it, pass `aria-label`.
- `disabled`, `readOnly`, `required`, `invalid`, `name`, `value`, `form`, `id`.
- `ref` reaches the native `<input>`; other attributes go on the outer `<label>`, which has `data-state` `checked`, `unchecked` or `indeterminate`.

## Use
- For options that are saved later or that sit in a list. For a setting that applies at once, use Toggle.
