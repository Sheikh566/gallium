TextField is a matte machined well for typing; it has no metal.

Typing needs a calm surface, so fields stay matte: `well` with a 1px `edge` border and `shadow-well`. The focus ring is the system `focus` ring.

## Props
- `label` (required), `hint`, `error`. The error replaces the hint and turns the border and note `rust`.
- `value`/`onChange` or `defaultValue`, `placeholder`, `type`, `id`, and other input attributes, including `required` (adds a rust asterisk to the label) and `readOnly`.
- `invalid`: marks it invalid without a message.
- `prefix`, `suffix`: text or an icon inside the field, before or after the value ("kg", a search icon, a clear button).
- `ref` reaches the `<input>`. `className` and `style` go on the outer wrapper.

## Use
- Put the label above the field. Write hints as plain statements ("Shown on the label").
