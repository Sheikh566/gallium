Drawer is a modal panel that slides in from an edge of the viewport: matte, for details, filters and settings beside the page.

It uses the same native `<dialog>` as [Dialog](Dialog.md), so focus is trapped inside, Escape asks to close and focus returns to whatever opened it. The matte panel slides in; once it has arrived, a thread of gallium pours along its inner edge (the edge facing the page). On a top or bottom drawer the gallium is a short grab handle instead. Closing drains the thread back to a drop, then the panel slides away and `onClosed` is called. The metal never rides the panel's slide: it sits in a frame that does not move. Without WebGL2 the thread is a flat line and the panel closes without waiting for a drain. Under reduced motion the panel appears and leaves at once.

## Props
- `side`: `"end"` (default), `"start"`, `"bottom"` or `"top"`. Start and end are logical: end is the right in left-to-right text and the left in right-to-left.
- `open` and `onOpenChange(open)`, or `trigger` and `defaultOpen`: controlled or uncontrolled, as for Dialog. `onClose()` is called with `onOpenChange(false)`.
- `title`: the heading, which also names it. Without it, pass `aria-label`.
- `description`: one sentence under the title, wired with `aria-describedby`.
- `children`: the content. It scrolls inside the panel.
- `actions`: buttons at the end of the panel.
- `children` and `actions` may be functions that receive `close()`.
- `size`: width for start and end drawers (default 400px, never wider than the viewport less 48px), height for top and bottom ones (default: as tall as the content).
- `dismissible`: false stops a backdrop click from closing it. Default true.
- `alloy`: `"gallium"` or `"gilt"` for the edge thread.
- `onClosed`: called after it has fully closed.
- `ref` and other attributes go to the `<dialog>`, which carries `data-state="open|closed"` and `data-side`.

A close button in the header is always there, named by the provider's `strings.close` (default "Close").

## Use
- Details of a selected row, filters, settings: content the person reads or edits while keeping their place on the page.
- Put the main action last in `actions`, as a gallium Button; everything else stays matte.
- On narrow screens prefer `side="bottom"`.
