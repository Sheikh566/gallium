Select is a matte field that opens a list of options, with one gallium bead under the active option.

It follows the select-only combobox pattern: the field is a button that keeps focus while the list is open, and the active option is announced through `aria-activedescendant`. The field looks like TextField (label above, hint or error below, a `well` with an `edge` border). The list is a matte `ground-raised` panel that scrolls inside itself; the bead slides between options on lead and trail springs, like Menu's.

## Props
- `label` (required), `hint`, `error`. The error replaces the hint and turns the border and note `rust`.
- `options`: strings, or `{ value, label, disabled, hint, textValue }`. `hint` is secondary text after the label; `textValue` is what typeahead matches when `label` is not a string.
- `value` and `onChange(value)` for controlled use, or `defaultValue`.
- `placeholder`: shown while nothing is selected.
- `disabled`, `size`: `"md"` (default, 44px) or `"sm"` (34px).
- `name`, `form`, `required`, `invalid`: form behaviour. A visually hidden native `<select>` carries the value, so the chosen value submits under `name`, and `required` with nothing chosen blocks submission through the browser's own validation (focus then moves to the field).
- `side`: `"bottom"` (default) or `"top"`. The list flips when there is no room, is at least as wide as the field, and is capped to the space available.
- `alloy`: the bead's alloy.
- `ref` reaches the field's `<button>`. Other attributes go on the outer element, which has `data-state` `open` or `closed`. Options have `aria-selected` and `data-state` `checked` or `unchecked`.

## Use
- Five or more options, or options that need a hint. For two to five short options in view, use Segmented or RadioGroup.
- Keyboard: Enter, Space, ArrowDown or ArrowUp open it on the current option; Home and End open it on the first or last. While open, arrows move (skipping disabled options), Home, End, PageUp and PageDown jump, Enter or Space selects and closes, Escape closes without changing, and Tab selects the active option and moves on. Typing jumps to a matching option; while closed, typing selects it directly, like a native select.
- A click outside closes it without changing the value.
