Field puts a label, a hint and an error around one control that has no label of its own.

## Usage
```jsx
<>
  <Field label="Auto-vent" hint="Opens above 40 °C">
    <Toggle />
  </Field>
  <Field label="Seal" error="Seal before pouring" required>
    <Toggle />
  </Field>
</>
```

## Props
- `label` (required): the control's name.
- `hint`: a note under the control.
- `error`: replaces the hint and marks the control invalid.
- `invalid`: marks it invalid without a message. Gallium controls also receive `invalid`, which turns them rust; native elements get `aria-invalid` only.
- `required`: sets `required` on the control and adds a rust asterisk to the label.
- `id`: the control's id. Default the child's own `id`, or a generated one.
- `children` (required): exactly one element.
- `ref` reaches the wrapper; `className`, `style` and other attributes go on it too. The wrapper has `data-invalid` while invalid.

## Guidelines
- Use it with a native `<input>` or `<select>`, a Toggle, a Slider without `label`, a Segmented, or your own control.
- TextField, Textarea and Checkbox have their own label, and a Slider with `label` names itself. Don't wrap those.
- The child gets an `id` (the label's `for`), `aria-describedby` (merged with its own), and `aria-invalid` and `required` when they apply.
- Field names the child with `aria-labelledby`. A child that already has `aria-label` or `aria-labelledby` keeps it, and Field only adds the description.
- A Toggle with its own words keeps them: `<Field label="Notifications"><Toggle>Email alerts</Toggle></Field>` is named "Notifications Email alerts".
- Field does not style the control. Native inputs keep their own look; give them the `ga-field__input` class for the matte well.
