RadioGroup lets people pick one of a few options while every label stays in view.

## Usage
```jsx
<RadioGroup
  aria-label="Alloy"
  defaultValue="ga"
  options={[
    { value: 'ga', label: 'Gallium' },
    { value: 'au', label: 'Gilt' },
    { value: 'gis', label: 'Galinstan', hint: 'Melts at −19 °C' },
  ]}
/>
```

## Props
- `options` (required): strings, or `{ value, label, hint, disabled }`. A hint sits under its label.
- `value` and `onChange(value)` for controlled use, or `defaultValue`.
- `aria-label` (required): names the group.
- `direction`: `"column"` (default) or `"row"`.
- `name`: the native radio name. Generated when left out.
- `disabled` (the whole group), `required`, `invalid`, `form`. `invalid` rings each well in `rust`.
- `ref` reaches the group element; other attributes go on it. Each option's label has `data-state` `checked` or `unchecked`.

## Keyboard
Native radios carry the keyboard.
- Tab: moves into the group at the chosen option, then out.
- Arrow keys: move the choice to the next or previous enabled option. The bead follows.

## Guidelines
- Use it for two to six mutually exclusive options that need their labels visible.
- For a view switch, use [Segmented](Segmented.md). For five or more options, or to save space, use [Select](Select.md).

## Metal
One bead serves the whole group in 22px round wells. When the choice changes, its leading end runs to the new well on `spring-lead` and its trailing end follows on `spring-trail`, so it stretches along the path and settles with a wobble. A group with no value has no bead until the first choice; a disabled chosen option dims it. RadioGroup has no `alloy` prop: the bead takes the scope's `--alloy`, gallium by default.
