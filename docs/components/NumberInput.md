NumberInput is a matte field for a number, with − and + buttons and the full spinbutton keyboard.

It is TextField's machined well, so typing happens on a calm surface: no metal. The value is shown with `Intl.NumberFormat` once it is committed, and typed text is read leniently, so "1,234.5 kg", "$1,234.50" and "1.234,5" (with `locale="de-DE"`) all parse. Text with no number in it puts the last value back; empty text clears it to `null`.

## Props
- `label` (required), `hint`, `error`, `invalid`, `required`: as on TextField.
- `value`/`onChange(value)` for controlled use, or `defaultValue`. The value is a number or `null` (empty). `onChange` fires when a value is committed: on blur, Enter, an arrow or page key, Home, End or a button press, not on every keystroke.
- `min`, `max`: bounds. Values are clamped on commit.
- `step`: arrow keys and buttons. Default 1. Decimal steps are rounded, so 0.1 + 0.2 gives 0.3.
- `largeStep`: Page Up and Page Down. Default 10 × `step`.
- `format`: `Intl.NumberFormatOptions` for the shown text (`{ style: 'unit', unit: 'gram' }`, `{ style: 'currency', currency: 'EUR' }`, `{ style: 'percent' }`, fraction digits). `locale`: a BCP 47 tag; default the browser's. Pass `locale` when you render on the server, so server and browser format alike.
- `name`, `form`: submits the raw number ("1234.5"), not the formatted text. What has been typed but not yet committed is what submits.
- `incrementLabel`, `decrementLabel`: the buttons' names. Default "Increase" and "Decrease".
- `ref` and other input attributes (`placeholder`, `readOnly`, `disabled`, `autoFocus`, `onBlur`, `aria-*`) reach the `<input>`; `className` and `style` go on the field.

## Use
- Quantities with a unit or a range: mass, temperature, count. For a value people judge by feel rather than read, use Slider.
- Keyboard (spinbutton pattern): Up and Down step, Page Up and Page Down take a large step, Home and End go to `min` and `max`. The field is the only tab stop; the buttons are for pointers and stay out of the tab order. Pressing one leaves focus in the field.
- The input has `role="spinbutton"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and the formatted value as `aria-valuetext`. `inputMode="decimal"` brings up a number keyboard on phones.
