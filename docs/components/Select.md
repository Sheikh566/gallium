Select is a field that opens a list of options to choose one.

## Usage
```jsx
<Select
  label="Crucible"
  name="crucible"
  placeholder="Choose a crucible"
  options={[
    { value: 'glass', label: 'Glass', hint: 'clear' },
    { value: 'steel', label: 'Steel', hint: 'slow' },
    { value: 'graphite', label: 'Graphite', hint: 'hot' },
    { value: 'tin', label: 'Tin', disabled: true },
  ]}
/>
```

## Props
- `label` (required), `hint`, `error`. The error replaces the hint and turns the border and note `rust`.
- `options` (required): strings, or `{ value, label, disabled, hint, textValue }`. `hint` is secondary text after the label. `textValue` is what typeahead matches when `label` is not a string.
- `value` and `onChange(value)` for controlled use, or `defaultValue`.
- `placeholder`: shown while nothing is selected.
- `disabled`: also closes an open list.
- `size`: `"md"` (44px) or `"sm"` (34px). Default the provider's size when that is `"sm"`, else `"md"`.
- `name`, `form`, `required`, `invalid`: form behaviour. With `name` or `required`, a hidden native `<select>` carries the value: it submits under `name`, autofill can set it, and `required` with nothing chosen blocks submission (focus then moves to the field). A form reset restores an uncontrolled Select to `defaultValue`.
- `side`: `"bottom"` (default) or `"top"`. The list flips when there is no room, is at least as wide as the field, and is capped to the space available.
- `alloy`: the bead's alloy: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `renderOption(option, { selected, active })`: renders the content of each option row in place of the label, hint and check mark. Set `textValue` on options whose content is not plain text, so typeahead can match them.
- `ref` reaches the field's `<button>`. Other attributes go on the outer element, which has `data-state` `open` or `closed`, and `data-disabled` and `data-invalid` when they apply. Options have `aria-selected` and `data-state` `checked` or `unchecked`.

## Keyboard
It follows the select-only combobox pattern. The field is a button that keeps focus while the list is open, and `aria-activedescendant` announces the active option.

While closed:
- Enter, Space, Down or Up: open on the selected option, or the first enabled one.
- Home, End: open on the first or last option.
- Letters: select the matching option directly, like a native select.

While open:
- Up, Down: move, skipping disabled options. They stop at the ends.
- Home, End: go to the first or last option. Page Up, Page Down: move 10 options.
- Letters: move to the matching option. While typing, Space is part of the search.
- Enter, Space or Alt+Up: select and close.
- Escape: close without changing the value.
- Tab: select the active option and move on.

A click outside closes it without changing the value. A click on the label focuses the field without opening it.

## Guidelines
- Use it for five or more options, or options that need a hint.
- For two to five short options in view, use [Segmented](Segmented.md) or [RadioGroup](RadioGroup.md).

## Metal
The field looks like TextField: label above, hint or error below, a `well` with an `edge` border. The list is a matte `ground-raised` panel that scrolls inside itself, up to 296px. One gallium bead sits under the active option and slides between options on lead and trail springs, like Menu's; choosing sends a ripple through it.
