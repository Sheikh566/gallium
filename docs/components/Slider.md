Slider is a gallium bead in a groove, trailing a thin thread of gallium back to the start.

The thread and bead are joined by a smooth union, so a neck forms where they meet. Dragging fast stretches the bead along the groove, because its two ends are on different springs. A native range input sits on top, so keyboard, screen-reader and touch behaviour are the platform's own.

## Props
- `value` and `onChange(number)`, or `defaultValue`.
- `min` (0), `max` (100), `step` (1).
- `label`: shown above the groove, with the value at the right.
- `format(value)`: formats the shown value and the `aria-valuetext` ("−3.5 dB").
- `disabled`, `aria-label` when there is no `label`.

## Use
- Use it for continuous values where the exact number matters less than the feel. Show the value in `text-data`.
- The slider fills its container up to 360px.
