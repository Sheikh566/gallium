Progress shows how far a task has gone, or that it is running when the end is unknown.

## Usage
```jsx
<Progress label="Filling vessel" value={62} />
<Progress label="Settling" />
```

## Props
- `value`: 0 to `max`. Leave it out for indeterminate.
- `max`: default 100.
- `label`: shown above the groove and used as the bar's name. A determinate bar shows the percentage on the right.
- `format(value)`: replaces the percentage text and becomes `aria-valuetext`.
- `alloy`: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `aria-label`: names the bar when there is no `label`.
- `ref` reaches the outer element; other attributes go on it. `data-state` is `loading`, `complete` or `indeterminate`.

## Guidelines
- Use a value for anything with a known end: uploads, fills, steps.
- Use indeterminate only while the length is unknown. Switch to a value as soon as you have one.
- It fills its container up to 360px wide. Under `dir="rtl"` it fills from the right, and the indeterminate drops travel from right to left.

## Metal
The groove fills with a thread of gallium led by a fatter meniscus, and eases to each new value on a spring. Indeterminate shows three drops that travel along the groove, stretch mid-way, join with a neck when they pass close and pull apart again. Under reduced motion the drops hold still.
