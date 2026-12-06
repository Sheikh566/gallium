Progress is a groove that fills with a thread of gallium, led by a fatter meniscus at its front.

With a `value`, the thread pours to that point and eases in. Without one, it is indeterminate: three drops travel along the groove, stretching mid-way, and merge with a neck when they pass close, then pull apart.

## Props
- `value`: 0 to `max`. Leave it out for indeterminate.
- `max`: default 100.
- `label`: shown above the groove, with the percentage on the right.
- `format(value)`: replaces the percentage text.
- `alloy`: `"gallium"` or `"gilt"`.
- `aria-label` when there is no string `label`.
- `ref` reaches the outer element; other attributes go on it. `data-state` is `loading`, `complete` or `indeterminate`.

## Use
- Determinate for anything with a known end (uploads, fills, steps). Indeterminate only while the length is unknown; switch to a value as soon as you have one.
- Fills its container up to 360px.
