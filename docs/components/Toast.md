Toast is a short notice that arrives as a drop, splashes and spreads into a pill, and drains back to a drop when dismissed.

The message fades in once the puddle has spread. Dismissing reverses it, then calls `onClosed`, which is the moment to unmount it. It is a polite live region (`role="status"`), so screen readers announce it without interrupting; an `error` toast is an assertive `role="alert"` instead. For a queue of toasts raised from anywhere in the app, use [Toaster](Toaster.md) and `toast()`.

## Props
- `children`: the message. One line, under about 48 characters ("Batch Ga-2026-11 sealed").
- `open`: default true. Set false to drain it.
- `onDismiss`: shows a close button (named by the provider's `strings.dismiss`, default "Dismiss") and is called when it is pressed or when `duration` runs out. Set `open` to false there.
- `onClosed`: called after the drain finishes.
- `duration`: ms before `onDismiss` is called. The countdown pauses while the pointer is over the toast, while focus is inside it and while the page is hidden, and resumes with the time that was left. Default none: the toast stays until you close it.
- `tone`: `"neutral"` (default), `"success"`, `"warning"`, `"error"` or `"loading"`. Success, warning and error show a matte oxide dot (patina, brass, rust) beside the message; loading shows a small Spinner. The metal stays gallium or gilt. Changing the tone keeps the same surface and sends a ripple from the mark.
- `dismissible`: default true. False hides the close button even with `onDismiss`.
- `action`: a node placed before the close button, usually `<Button variant="quiet" size="sm">Undo</Button>`.
- `alloy`: `"gallium"` or `"gilt"`.
- `ref` and other attributes go to the root element, which carries `data-state="open|closed"` and `data-tone`.

## Use
- Confirm what just happened, and offer one way back. Never put errors that need a decision here.
- Colour is never the only signal: the message says what happened ("Seal failed", "Batch sealed").
- Position it yourself (a fixed region at the bottom of the viewport works), or let a Toaster do it. Keep 26px clear around it for the splash and shadow.
