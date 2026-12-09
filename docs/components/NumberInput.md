NumberInput is a matte field for a number, with − and + buttons and spinbutton keys.

## Usage
```jsx
<NumberInput
  label="Mass"
  name="mass"
  defaultValue={2.4}
  step={0.1}
  min={0}
  max={10}
  format={{ style: 'unit', unit: 'kilogram' }}
/>
```

## Props
- `label` (required), `hint`, `error`, `invalid`, `required`: as on [TextField](TextField.md).
- `value` and `onChange(value)` for controlled use, or `defaultValue`. The value is a number, or `null` when empty. `onChange` fires when a value is committed: on blur, Enter, an arrow or page key, Home, End or a button press. Typing alone does not call it.
- `min`, `max`: bounds. Values are clamped on commit.
- `step`: for the arrow keys and buttons. Default 1. Decimal steps are rounded, so 0.1 + 0.2 gives 0.3.
- `largeStep`: for Page Up and Page Down. Default 10 × `step`.
- `format`: `Intl.NumberFormatOptions` for the shown text, such as `{ style: 'unit', unit: 'gram' }`, `{ style: 'currency', currency: 'EUR' }`, `{ style: 'percent' }` or fraction digits.
- `locale`: a BCP 47 tag for formatting and parsing. Default the browser's. Pass it when you render on the server, so server and browser format alike.
- `name`, `form`: submit the raw number ("1234.5") in a hidden input. Text that is typed but not yet committed is what submits.
- `incrementLabel`, `decrementLabel`: the buttons' names. Default the provider's strings, "Increase" and "Decrease".
- `invalidMessage`: the validation message while the text is not a number. Default the provider's string, "Enter a valid number".
- `ref` and other input attributes (`placeholder`, `readOnly`, `disabled`, `autoFocus`, `onBlur`, `aria-*`) reach the `<input>`. `className` and `style` go on the field.

## Formatting
- A committed value is shown with `Intl.NumberFormat`.
- Typed text is read leniently: "1,234.5 kg", "$1,234.50" and "1.234,5" (with `locale="de-DE"`) all parse.
- With `{ style: 'percent' }`, typing 50 gives 0.5.
- Text with no number in it puts the last value back. Empty text clears it to `null`.

## Keyboard
The field is the only tab stop. The buttons are for pointers, stay out of the tab order and leave focus in the field.
- Up, Down: step by `step`. From empty, they start at 0 (clamped to the bounds).
- Page Up, Page Down: step by `largeStep`.
- Home, End: go to `min` or `max`, when set.
- Enter: commits the typed text.

## Guidelines
- Use it for quantities with a unit or a range: mass, temperature, count.
- For a value people judge by feel rather than read, use [Slider](Slider.md).
- The input has `role="spinbutton"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and the formatted value as `aria-valuetext`. `inputMode="decimal"` brings up a number keyboard on phones.
- The buttons are disabled at the bounds and while the field is `disabled` or `readOnly`.
