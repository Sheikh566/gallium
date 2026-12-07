TextField is a single-line text input with a label and an optional hint or error.

## Usage
```jsx
<TextField label="Batch name" prefix="Ga-" placeholder="2026-11" hint="Shown on the label." />
<TextField label="Mass" type="number" suffix="kg" error="Enter a mass above 0 kg." />
```

## Props
- `label` (required), `hint`, `error`. The error replaces the hint and turns the border and note `rust`.
- `invalid`: marks it invalid without a message.
- `prefix`, `suffix`: text or an icon inside the field, before or after the value ("kg", a search icon, a clear button).
- `value` and `onChange`, or `defaultValue`. Every other input attribute (`type`, default `"text"`, `placeholder`, `name`, `id`, `readOnly`, `disabled` and so on) goes on the `<input>`.
- `required`: also adds a rust asterisk to the label.
- `aria-describedby`: kept, with the hint or error added to it.
- `ref` reaches the `<input>`. `className` and `style` go on the outer wrapper, which carries `data-invalid` while invalid.

## Guidelines
- Put the label above the field. Write hints as plain statements ("Shown on the label").
- For more than one line, use Textarea.
- Fields are always matte, because typing needs a calm surface: `well` with a 1px `edge` border and `shadow-well`. The focus ring is the system `focus` ring.
