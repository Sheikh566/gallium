Alert is an inline status message that stays on the page until its condition changes or it is dismissed.

## Usage
```jsx
<Alert
  tone="error"
  title="Pour failed"
  action={<Button variant="quiet" size="sm">Retry</Button>}
>
  The crucible is cold.
</Alert>
```

## Props
- `tone`: `"info"` (default, neutral matte), `"success"` (patina), `"warning"` (brass) or `"error"` (rust). Success, warning and error sit on their `*-wash` background, and the title takes the oxide colour.
- `title`: a few words that say what happened ("Pour failed"). The words carry the meaning, so colour is never the only signal.
- `children`: the detail, a sentence or two.
- `action`: one action, usually `<Button variant="quiet" size="sm">`.
- `onDismiss`: shows a close button, named by the provider's `strings.close` (default "Close"), and is called when it is pressed.
- `role`: default `"alert"` for error and warning, which screen readers announce at once, and `"status"` (polite) otherwise. Pass `role` to override it, for example `role="status"` for an error shown on page load.
- `ref` and other attributes go on the root, which carries `data-tone`.

## Guidelines
- Use it to explain a condition on the page: a failed save beside the form, a warning above a table.
- Render it when the condition appears, so the live region announces it. Don't keep a hidden alert mounted and swap its text.
- For a passing confirmation, use [Toast](Toast.md). For a decision that blocks, use a [Dialog](Dialog.md) with `role="alertdialog"`.

## Metal
The panel is matte. Its status dot is a small gallium bead that reflects the panel's background, so an error alert's bead has a rust-tinted rim. Without WebGL2 the bead is a flat `env-zenith` dot. Alert has no `alloy` prop: the bead takes the scope's `--alloy`, gallium by default.
