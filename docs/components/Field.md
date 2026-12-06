Field puts a label, a hint and an error around any one control that has no label of its own.

It renders the same matte label and note as TextField and wires them to its child: the child gets an `id` (the label's `for`), `aria-labelledby`, `aria-describedby` (merged with the child's own), `aria-invalid` and `required`. It works with a native `<input>` or `<select>`, a Toggle without children, a Slider without `label`, a Segmented, or your own control.

## Props
- `label` (required): the control's name.
- `hint`, `error`: the note under the control. The error replaces the hint and marks the control invalid.
- `invalid`: marks it invalid without a message. Gallium controls also receive `invalid`, which turns them rust; native elements get `aria-invalid` only.
- `required`: sets `required` on the control and adds a rust asterisk to the label.
- `id`: the control's id. Default the child's own `id`, or a generated one.
- `children`: exactly one element.
- `ref` reaches the wrapper; `className`, `style` and other attributes go on it too.

## Use
- Use Field for controls without a label prop. TextField, Textarea and Checkbox have their own label, and a Slider with `label` names itself: don't wrap those.
- A Toggle with its own words inside a Field keeps them: `<Field label="Notifications"><Toggle>Email alerts</Toggle></Field>` is named "Notifications Email alerts".
- A child that already has `aria-label` or `aria-labelledby` keeps it; Field then only adds the description.
- Field does not style the control itself. Native inputs keep their own look; give them the `ga-field__input` class for the matte well.
