Segmented switches between two to five views or modes in place.

## Usage
```jsx
<Segmented aria-label="Range" options={['Day', 'Week', 'Month']} defaultValue="Week" />
```

## Props
- `options` (required): strings, or `{ value, label, disabled }`.
- `value` and `onChange(value)` for controlled use, or `defaultValue`. Uncontrolled, it starts on the first enabled option.
- `aria-label` (required): names the group.
- `size`: `"md"` (default, 36px options) or `"sm"` (28px). It does not follow the provider's size.
- `disabled`: disables every option.
- `name`, `form`, `required`: submit the chosen value with a native form. With nothing chosen, `required` blocks submission and focus moves to the group.
- `invalid`: rings the track in `rust`.
- `ref` reaches the group element (`role="radiogroup"`); other attributes go on it. Each option has `data-state` `on` or `off`.

## Keyboard
The group is one tab stop: the chosen option.
- Right or Down: select the next enabled option, wrapping at the end.
- Left or Up: select the previous enabled option, wrapping at the start.
- Home, End: select the first or last enabled option.

## Guidelines
- Use it for two to five short options that switch a view in place.
- For a choice that belongs to a form and needs a hint per option, use [RadioGroup](RadioGroup.md).

## Metal
One gallium bead sits under the chosen option. When the choice changes, it stretches toward the new option, thins as it stretches (its volume stays roughly constant), then pulls its tail in and settles; a press sends a ripple through it. Labels sit above the metal: `ink` with a `liquid-halo` on the bead, `ink-muted` in the track. Segmented has no `alloy` prop: the bead takes the scope's `--alloy`, gallium by default.
