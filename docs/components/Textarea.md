Textarea is a matte machined well for longer text; like TextField, it has no metal.

It uses TextField's conventions and classes: a `well` with a 1px `edge` border and `shadow-well`, the label above, and a hint or error below. It can grow with its content and count characters.

## Props
- `label` (required), `hint`, `error`. The error replaces the hint and turns the border and note `rust`.
- `invalid`: marks it invalid without a message. `required` adds a rust asterisk to the label.
- `rows` (default 3), `value`/`onChange` or `defaultValue`, `placeholder`, `maxLength`, `name`, `readOnly`, `disabled` and other textarea attributes.
- `autoResize`: grows with its content from `rows` up to `maxRows` (default 8), then scrolls. Turns off the manual resize handle.
- `showCount`: shows the character count under the field ("12/200" with `maxLength`, "12" without). The count is part of the field's description. Near the limit (the last tenth, at least 10 characters) it turns `brass`, turns `rust` at the limit, and is announced politely ("8 characters left").
- `remainingText(left)`: the announcement near the limit. Default `` `${left} characters left` ``.
- `ref` reaches the `<textarea>`; so do `id`, `aria-*` and handlers. `className` and `style` go on the outer wrapper.

## Use
- Use it for notes and descriptions. For one line, use TextField.
- Set `maxLength` with `showCount` when there is a hard limit, so people see it before they hit it.
