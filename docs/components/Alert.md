Alert is an inline status message: a matte panel in the flow of the page with a small gallium bead for its status dot.

It is not a toast. It stays where it is put until the condition changes or it is dismissed. The bead reflects the panel's own wash, so an error alert has a rust-tinted rim.

## Props
- `tone`: `"info"` (default, neutral matte), `"success"` (patina), `"warning"` (brass) or `"error"` (rust). Success, warning and error sit on their `*-wash` background, and the title takes the oxide colour.
- `title`: a few words that say what happened ("Pour failed"). The words carry the meaning, so colour is never the only signal.
- `children`: the detail, a sentence or two.
- `action`: one action, usually `<Button variant="quiet" size="sm">Retry</Button>`.
- `onDismiss`: shows a close button, named by the provider's `strings.close` (default "Close").
- `role`: by default `"alert"` for error and warning, which screen readers announce at once, and `"status"` (polite) otherwise. Pass `role` to override, for example `role="status"` for an error shown on page load.
- `ref` and other attributes go to the root, which carries `data-tone`.

## Use
- Explain a condition on the page: a failed save beside the form, a warning above a table.
- Render it when the condition appears, so the live region announces it; don't keep a hidden alert mounted and swap its text.
- For a passing confirmation, use [Toast](Toast.md). For a decision that blocks, use a Dialog with `role="alertdialog"`.
