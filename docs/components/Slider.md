Slider sets a number, or a low and high pair, by dragging along a groove.

## Usage
```jsx
<Slider label="Vessel fill" defaultValue={60} format={(v) => `${v}%`} />
<Slider
  label="Pour window"
  defaultValue={[30, 70]}
  marks={[0, 25, 50, 75, 100]}
  format={(v) => `${v} °C`}
/>
```

## Props
- `value` and `onChange(value)`, or `defaultValue` (default `min`). A number makes one thumb. A `[low, high]` tuple makes a range, and `onChange` receives the tuple.
- `onChangeEnd(value)`: called once a change is committed: on pointer release, after a key, or when assistive tech sets the value. Use it to save or fetch. Use `onChange` to follow along.
- `min` (default 0), `max` (100), `step` (1).
- `label`: shown above the groove, with the value at the right ("20 – 60" for a range).
- `format(value)`: formats the shown value and the `aria-valuetext` ("−3.5 dB").
- `marks`: numbers or `{ value, label }`, drawn as matte ticks along the groove with their labels underneath. Marks outside `min` to `max` are left out. When the value sits on a mark with a text label, that label is the `aria-valuetext` (unless `format` is set).
- `snapToMarks`: values move only to marks. A drag lands on the nearest mark. An arrow key steps to the next mark in its direction.
- `thumbLabels`: names of a range's two thumbs. Default `["Minimum", "Maximum"]` (the provider's `strings.minimum` and `strings.maximum`).
- `name`, `form`: the input submits its value under `name`. A range submits two values under the same name; read them with `formData.getAll(name)`.
- `disabled`, `invalid` (rust groove edge and `aria-invalid`), `required`.
- `aria-label`: names a one-thumb slider that has no `label`. For a range it names the group.
- `ref` reaches the range input (the low one in a range), and so do `id`, `aria-labelledby`, `aria-describedby` and `aria-invalid`. In a range, `aria-labelledby` names the group and `aria-describedby` goes on both inputs.
- Other attributes (`className`, `style`, `data-*`) go on the outer element, which carries `data-disabled`. In a range it is a `role="group"` named by `label`.

## Keyboard
Each thumb is a native range input with the platform's keys.
- Arrow keys: move by `step` (to the next mark with `snapToMarks`).
- Home and End: go to `min` and `max`.

## Guidelines
- Use it for continuous values where the feel matters more than the exact number. Show the value in `text-data`.
- Keep marks few (up to about six) and labels short ("0 °C", "Half").
- In a range the thumbs cannot cross: a thumb moved past the other stops there. Only the thumbs take presses; a press on the groove does nothing.
- The slider fills its container up to 360px. It is horizontal only, and runs left to right even under `dir="rtl"` to match the metal.

## Metal
A gallium bead sits in the groove and trails a thin thread back to the start. A range has two beads joined by a thread. Bead and thread meet in a smooth union, so a neck forms where they join. A fast drag stretches the bead along the groove, because its two ends ride different springs. Slider has no `alloy` prop: the metal takes the scope's `--alloy`, gallium by default.
