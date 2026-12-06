Slider is a gallium bead in a groove, trailing a thin thread of gallium back to the start. With a `[low, high]` value it is a range: two beads joined by a thread.

The thread and bead are joined by a smooth union, so a neck forms where they meet. Dragging fast stretches the bead along the groove, because its two ends are on different springs. A native range input sits on top (two overlapping inputs for a range), so keyboard, screen-reader and touch behaviour are the platform's own.

## Props
- `value` and `onChange(value)`, or `defaultValue`. A number makes one thumb; a `[low, high]` tuple makes a range, and `onChange` receives the tuple.
- `onChangeEnd(value)`: called once a change is committed: when the pointer is released, after a key, or when assistive tech sets the value. Use it to save or fetch; use `onChange` to follow along.
- `min` (0), `max` (100), `step` (1).
- `label`: shown above the groove, with the value at the right ("20 – 60" for a range).
- `format(value)`: formats the shown value and the `aria-valuetext` ("−3.5 dB").
- `marks`: numbers or `{ value, label }`. Matte ticks along the groove, with their labels underneath. A value that lands on a mark with a text label uses that label as its `aria-valuetext` (unless `format` is set).
- `snapToMarks`: values move only to marks. A drag lands on the nearest mark; an arrow key steps to the next mark in its direction.
- `thumbLabels`: names of a range's two thumbs. Default `["Minimum", "Maximum"]`.
- `name`, `form`: the input submits its value under `name`. A range submits two values under the same name; read them with `formData.getAll(name)`.
- `disabled`, `invalid` (rust groove edge and `aria-invalid`), `required`.
- `aria-label` when there is no `label`. For a range it names the group.
- `ref` reaches the range input (the low one for a range). `id`, `aria-labelledby`, `aria-describedby` and `aria-invalid` go on it too; other attributes (`className`, `style`, `data-*`) go on the outer element. A range's outer element is a `role="group"` named by `label`.
- State attributes: `data-disabled`.

## Use
- Use it for continuous values where the exact number matters less than the feel. Show the value in `text-data`.
- Keep marks few (up to about six) and labels short ("0 °C", "Half"). The ticks are matte, never metal.
- In a range the thumbs cannot cross: moving one past the other stops it there. A press on the groove between the thumbs does nothing; drag a thumb.
- The slider fills its container up to 360px. It is horizontal only, and runs left to right even under `dir="rtl"`, because the metal does.
