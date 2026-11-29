Dialog is a modal built on the native `<dialog>` element: a gallium puddle that pours open from a drop for short decisions, or a matte panel for anything longer.

The native element handles focus trapping, Escape, the top layer and returning focus to whatever opened it. On the gallium surface, the puddle spreads from a drop at the centre with a splash ripple, and the text fades in once it has settled. Closing drains it back to a drop, then closes the element and calls `onClosed`.

## Props
- `open` (required) and `onClose()`: called on Escape and on a backdrop click. Set `open` to false there.
- `title`: the heading, which also names the dialog. Without it, pass `aria-label`.
- `children`: the message. On gallium, one or two sentences.
- `actions`: buttons, laid out at the end. Put the safe choice first as a quiet Button and the decision last.
- `surface`: `"liquid"` (default) or `"matte"`. Use matte for forms, lists or anything over two sentences.
- `dismissible`: false stops a backdrop click from closing it.
- `width`: CSS width of the surface (default 420px).
- `onClosed`: called after it has fully closed.

## Use
- Gallium for confirmations that deserve weight ("Discard batch Ga-2026-11?"). Buttons inside a gallium dialog are the one place metal sits on metal: a bead resting on a pool.
- Never open a dialog from inside a dialog.
