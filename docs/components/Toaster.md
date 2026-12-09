Toaster is the fixed screen region that shows toasts raised with `toast()`.

## Usage
```jsx
// Once, near the app root
<Toaster placement="bottom-end" />

// Anywhere
toast.success('Batch sealed', { action: { label: 'Undo', onClick: () => unseal(batch) } });
toast.promise(saveBatch(batch), { loading: 'Saving batch', success: 'Batch saved', error: (e) => e.message });
```

## Props
- `placement`: `"bottom-end"` (default), `"bottom-center"`, `"bottom-start"`, `"top-end"`, `"top-center"` or `"top-start"`. Start and end follow the writing direction.
- `max`: toasts shown at once. Default 3. The rest wait and step in as earlier ones close. Keep it small, since each toast is a metal surface.
- `gap`: px between toasts. Default 12.
- `alloy`: the alloy of every toast in it, any value Toast's `alloy` takes. Without it, each toast takes the provider's `alloy`, else the scope's `--alloy`.
- `aria-label`: names the region. Default the provider's `strings.notifications` ("Notifications").
- `ref` and other attributes go on the `<section>`.

## toast()
- `toast(message, options?)`: shows a toast and returns its id.
- `toast.success`, `toast.warning`, `toast.error`, `toast.loading`: the same, with that tone.
- `toast.update(id, { message, tone, duration, action, ... })`: changes a toast in place.
- `toast.dismiss(id?)`: closes one toast, or all of them without an id. Queued toasts that are not showing yet are removed at once.
- `toast.promise(promise, { loading, success, error }, options?)`: shows a loading toast, then turns the same toast into success or error when the promise settles. `success` and `error` can be functions of the value or the reason. The loading toast has no timeout, and `options.duration` applies to the result. Returns the promise.

Options:
- `id`: reuse an id to replace that toast in place instead of adding another. A toast that was closing comes back. Options you leave out keep their old values. Reusing the id of a toast that is still showing, with the same tone and duration, does not restart its countdown.
- `tone`: as on Toast.
- `duration`: ms. Default 5000, 8000 for errors, and no timeout for loading. `Infinity` keeps a toast until it is dismissed. The countdown pauses while the toast is hovered or focused and while the page is hidden.
- `action`: `{ label, onClick }`, shown as a quiet small Button. Pressing it also dismisses the toast.
- `onDismiss`: called once when the toast is dismissed: by its close button, its action, its timer or `toast.dismiss`.
- `dismissible`: default `true`. `false` hides the close button.

## Guidelines
- Mount one Toaster per app, near the root. Keep it outside any element with a CSS transform, which would trap its fixed position.
- Call `toast()` from anywhere: an event handler, a data layer, or before the Toaster mounts. The queue lives in a module outside React state and touches no browser globals at import, so it is safe in server rendering. On the server, `toast()` returns an id and queues nothing.
- Use one line per toast and at most one action. Errors that need a decision belong in a Dialog.
- Error toasts are assertive alerts; the other tones are polite status messages.
- The region is a `<section>` landmark. Toasts are listed oldest first, and the newest sits nearest the screen edge.
- The region sits in the browser's top layer (as a manual popover), so toasts show above an open Dialog or Drawer. While a modal is open the region renders inside it, so a toast's buttons still work.

## Metal
Each toast lands as its own gallium drop and shrinks back to one when dismissed or timed out. See [Toast](Toast.md).
