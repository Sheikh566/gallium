Toast is a short one-line notice that confirms a finished action.

## Usage
```jsx
const [open, setOpen] = useState(true);

<Toast
  open={open}
  tone="success"
  duration={5000}
  onDismiss={() => setOpen(false)}
  action={<Button variant="quiet" size="sm" onClick={() => setOpen(false)}>Undo</Button>}
>
  Batch Ga-2026-11 sealed
</Toast>
```

## Props
- `children` (required): the message. One line, under about 48 characters.
- `open`: default `true`. Set it to `false` to close the toast.
- `onDismiss`: shows a close button (named by the provider's `strings.dismiss`, default "Dismiss"). Called when that button is pressed or when `duration` runs out. Set `open` to `false` there.
- `onClosed`: called once the closing animation ends. Unmount the toast here. Without a running renderer it is called at once.
- `duration`: ms before `onDismiss` is called. Default none: the toast stays until you close it. The countdown pauses while the pointer is over the toast, while focus is inside it and while the page is hidden, then resumes with the time that was left. It starts again from the full `duration` when `open`, `duration` or `tone` changes. A new message alone keeps the countdown running.
- `tone`: `"neutral"` (default), `"success"`, `"warning"`, `"error"` or `"loading"`. Success, warning and error show a matte oxide dot (`patina`, `brass`, `rust`) beside the message. Loading shows a small Spinner.
- `dismissible`: default `true`. `false` hides the close button even with `onDismiss`.
- `action`: a node placed before the close button, usually `<Button variant="quiet" size="sm">Undo</Button>`.
- `alloy`: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `ref` and other attributes go on the root element, which carries `data-state="open"` or `"closed"` and `data-tone`.

## Guidelines
- Confirm what happened and offer one way back. Errors that need a decision belong in a Dialog.
- A toast is a polite live region (`role="status"`), so screen readers announce it without interrupting. An `error` toast is an assertive `role="alert"`.
- Colour is never the only signal: the message says what happened ("Seal failed", "Batch sealed").
- Position it yourself (a fixed region at the bottom of the viewport works). For a queue of toasts raised from anywhere in the app, use [Toaster](Toaster.md) and `toast()`.
- Keep 26px clear around it for the splash and shadow.

## Metal
The toast lands as a drop at its leading end, splashes and spreads into a pill, and the message fades in once the puddle has spread. Closing reverses this, then calls `onClosed`. A tone change keeps the same surface and sends a ripple from the tone mark. The metal keeps its alloy whatever the tone.
