Textarea is a multi-line text field with a label, an optional hint or error, and a character count.

## Usage
```jsx
<Textarea
  label="Pour notes"
  placeholder="Anything the next shift should know"
  rows={2}
  maxRows={5}
  autoResize
  showCount
  maxLength={120}
/>
```

## Props
- `label` (required), `hint`, `error`. The error replaces the hint and turns the border and note `rust`.
- `invalid`: marks it invalid without a message. `required` adds a rust asterisk to the label.
- `rows` (default 3), `value` and `onChange`, or `defaultValue`. `placeholder`, `maxLength`, `name`, `readOnly`, `disabled` and every other textarea attribute go on the `<textarea>`.
- `autoResize`: grows with its content from `rows` up to `maxRows` (default 8), then scrolls. It also removes the manual resize handle.
- `showCount`: shows the character count under the field: "12/200" with `maxLength`, "12" without. The count is part of the field's description. Near the limit (the last tenth, at least 10 characters) it turns `brass`, and at the limit `rust`.
- `remainingText(left)`: announced politely near the limit, when `showCount` and `maxLength` are both set. Default: the provider's `strings.charactersLeft`, "{n} characters left" ("1 character left" for one).
- `ref` reaches the `<textarea>`, and so do `id`, `aria-*` and handlers. `className` and `style` go on the outer wrapper.

## Guidelines
- Use it for notes and descriptions. For one line, use TextField.
- For a hard limit, set `maxLength` with `showCount`, so people see the limit before they reach it.
- It follows TextField's conventions: always matte, a `well` with a 1px `edge` border and `shadow-well`, the label above and a hint or error below.
