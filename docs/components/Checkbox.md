Checkbox is a box for an option that is saved later or sits in a list.

## Usage
```jsx
<>
  <Checkbox name="seal" defaultChecked>Seal on pour</Checkbox>
  <Checkbox name="vent">Vent first</Checkbox>
</>
```

## Props
- `checked` and `onChange(next)` for controlled use, or `defaultChecked`.
- `indeterminate`: shows a short bar and sets the native `indeterminate` state.
- `children`: the label. Without it, pass `aria-label`.
- `readOnly`: the box keeps its state when pressed and sets `aria-readonly`.
- `invalid`: sets `aria-invalid` and rings the box in rust.
- `disabled`, `required`, `name`, `value`, `form`, `id`: passed to the native input.
- `ref`, `aria-label` and `aria-describedby` reach the native `<input>`. Other attributes go on the outer `<label>`, which has `data-state` (`checked`, `unchecked` or `indeterminate`) and `data-disabled`.

## Guidelines
- Use it for options that are saved later or that sit in a list. For a setting that applies at once, use [Toggle](Toggle.md).
- A native checkbox sits on top of the drawing, so forms, labels and the keyboard work as usual.

## Metal
The box is a matte well. Checking draws a gallium line along the check mark, from the short arm into the long arm, and it lands with a small wobble. Unchecking retracts it the way it came. Indeterminate draws a short horizontal bar. A press sends a small ripple through the box. Without WebGL2 a checked box shows a flat `env-zenith` fill. Checkbox has no `alloy` prop: the mark takes the scope's `--alloy`, gallium by default.
