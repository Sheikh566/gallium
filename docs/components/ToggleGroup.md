ToggleGroup is a row of buttons that each turn one option on or off.

## Usage
```jsx
<ToggleGroup
  aria-label="Treatments"
  options={['Sealed', 'Vented', 'Chilled']}
  defaultValue={['Sealed', 'Chilled']}
/>
```

## Props
- `options` (required): strings, or `{ value, label, disabled, 'aria-label' }`. Give `aria-label` when the label is an icon or a single letter.
- `aria-label` (required): names the group.
- `type`: `"multiple"` (default), any number pressed; or `"single"`, at most one pressed, and pressing it again releases it.
- `value` and `onChange(values)` for controlled use, or `defaultValue`. Always an array of values (zero or one with `type="single"`), reported in option order.
- `size`: `"md"` (default, 36px options) or `"sm"` (28px). Falls back to the provider's size.
- `disabled`: disables every option.
- `name`, `form`: submit with a native form. Each pressed value is one hidden input under `name`; read them with `formData.getAll(name)`. Nothing submits while disabled.
- `alloy`: the puddles' alloy: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `ref` and other attributes go on the group element (`role="group"`).

## State
- Each option has `aria-pressed` and `data-state="on"` or `"off"`. Disabled options carry `data-disabled`, and a disabled group carries `data-disabled` and `aria-disabled`.

## Keyboard
The group is one tab stop: the last focused option, else the first pressed one, else the first enabled one.
- Right and Down arrows: focus the next option. Left and Up: the previous one. In right-to-left layouts Left and Right follow reading direction.
- Home and End: focus the first and last option.
- Space or Enter: toggle the focused option.

The arrows, Home and End skip disabled options, and the arrows wrap.

## Guidelines
- Use it for independent on/off settings that belong together: text marks, filters, visible layers. For one required choice, use Segmented or RadioGroup.
- Keep groups to eight options or fewer. The renderer draws at most eight shapes per surface, so at most eight puddles. If more than eight options are pressed, those after the eighth (in option order) get a matte `env-zenith` fill (class `is-matte`).

## Metal
Each pressed option holds its own gallium puddle under its label. Pressing an option grows a puddle from its centre with a slight overshoot, and releasing it shrinks the puddle away. Options sit 4px apart, inside the smooth-union radius, so neighbouring pressed options join with a neck and read as one run of liquid. Labels on a puddle get the `liquid-halo` text-shadow. Without WebGL2, pressed options get a flat `env-zenith` fill.
