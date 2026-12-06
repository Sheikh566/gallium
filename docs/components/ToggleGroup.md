ToggleGroup is a row of toggle buttons in a machined well. Each pressed option holds its own gallium puddle under its label.

Pressing an option swells a puddle up from its centre with a slight overshoot; releasing it drains the puddle away. Options sit 4px apart, inside the smooth-union radius, so the puddles of neighbouring pressed options grow a neck and read as one run of liquid. Labels on a puddle get the `liquid-halo` text-shadow. Without WebGL2, pressed options get a flat `env-zenith` fill.

## Props
- `options`: strings, or `{ value, label, disabled, 'aria-label' }`. Give `aria-label` when the label is an icon or a single letter.
- `type`: `"multiple"` (default), any number pressed; or `"single"`, at most one pressed, and pressing it again releases it.
- `value` and `onChange(values)` for controlled use, or `defaultValue`. Always an array of values (zero or one with `type="single"`), reported in option order.
- `aria-label`: names the group.
- `size`: `"md"` (default, 36px options) or `"sm"` (28px). Falls back to the provider's size.
- `disabled`: disables every option.
- `name`, `form`: submit with a native form. Each pressed value is one hidden input under `name`, so read it with `formData.getAll(name)`. Nothing submits while disabled.
- `alloy`: `"gallium"` or `"gilt"`.
- `ref` and other attributes go on the group element.

## State
- Each option has `aria-pressed` and `data-state="on"` or `"off"`; disabled ones carry `data-disabled`, and a disabled group carries `data-disabled` and `aria-disabled`.

## Use
- Independent on/off settings that belong together: text marks, filters, visible layers. For one required choice, use Segmented or RadioGroup.
- Keyboard: the group is one tab stop (the last focused option, else the first pressed one). The arrow keys move focus between options, Home and End jump to the ends; they skip disabled options and wrap. Space or Enter toggles the focused option.
- The renderer draws at most eight shapes per surface, so at most eight puddles. If more than eight options are pressed, the ones after the eighth (in option order) get a matte `env-zenith` fill (class `is-matte`) instead of metal. Keep groups to eight options or fewer.
