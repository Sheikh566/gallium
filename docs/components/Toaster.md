Toaster is the fixed region where toasts raised with `toast()` appear. Each one lands as its own gallium drop, and drains away when dismissed or when its time runs out.

Mount one Toaster per app, near the root (outside any element with a CSS transform, which would trap its fixed position). Call `toast()` from anywhere: an event handler, a data layer, even before the Toaster mounts. The queue lives in a module, not in React state, and touches no browser globals at import, so it is safe in server rendering.

The region is a `<section>` landmark named by the provider's `strings.notifications` (default "Notifications"). Toasts are listed oldest first and the newest sits nearest the screen edge. Only `max` show at once; the rest wait, and step in as earlier ones drain.

## Props
- `placement`: `"bottom-end"` (default), `"bottom-center"`, `"bottom-start"`, `"top-end"`, `"top-center"` or `"top-start"`. Start and end follow the writing direction.
- `max`: toasts shown at once. Default 3. Keep it small: each is a metal surface.
- `gap`: px between toasts. Default 12.
- `alloy`: for every toast in it.
- `ref` and other attributes go to the `<section>`.

## toast()
- `toast(message, options?)`: shows a toast and returns its id.
- `toast.success`, `toast.warning`, `toast.error`, `toast.loading`: the same, with that tone.
- `toast.update(id, { message, tone, duration, action, ... })`: changes a toast in place.
- `toast.dismiss(id?)`: drains one toast, or all of them without an id. Queued toasts are dropped at once.
- `toast.promise(promise, { loading, success, error }, options?)`: shows a loading toast, then morphs the same toast into success or error when the promise settles. `success` and `error` can be functions of the value or the reason. Returns the promise.

Options:
- `id`: reuse an id to replace that toast instead of adding another.
- `tone`: as on Toast.
- `duration`: ms. Default 5000, 8000 for errors, and no timeout for loading. `Infinity` keeps a toast until it is dismissed. The countdown pauses while the toast is hovered or focused and while the page is hidden.
- `action`: `{ label, onClick }`. Shown as a quiet small Button; pressing it also dismisses the toast.
- `onDismiss`: called once when the toast is dismissed, by its button, its timer or `toast.dismiss`.
- `dismissible`: default true. False hides the close button.

## Use
```tsx
<Toaster />

toast.success('Batch sealed', { action: { label: 'Undo', onClick: unseal } });
toast.promise(save(batch), { loading: 'Saving batch', success: 'Batch saved', error: (e) => e.message });
```
- One line per toast, at most one action. Errors that need a decision belong in a Dialog.
- Error toasts are assertive alerts; everything else is a polite status.
- The region sits in the browser's top layer (as a manual popover), so toasts show above an open Dialog or Drawer. A modal dialog still makes everything outside it inert, so a toast's buttons work only once the modal closes. For an error inside a modal that needs an action, put an Alert in the modal instead.
