Dialog is a modal built on the native `<dialog>` element: a gallium puddle that pours open from a drop for short decisions, or a matte panel for anything longer.

The native element handles focus trapping, Escape and the top layer. On the gallium surface, the puddle spreads from a drop at the centre with a splash ripple, and the text fades in once it has settled. Closing drains it back to a drop, then closes the element, returns focus to whatever opened it and calls `onClosed`.

Use it controlled (`open` and `onOpenChange` or `onClose`) or uncontrolled (`trigger`, `defaultOpen`). When `open` is given, it stays controlled: the dialog only asks to open or close.

## Props
- `open` and `onOpenChange(open)`: control it. `onOpenChange(true)` comes from the trigger; `onOpenChange(false)` from Escape, a backdrop click or `close()`.
- `onClose()`: called at the same moments as `onOpenChange(false)`. Kept for existing code.
- `trigger`: an element, usually a Button, that opens it on click. It gets `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`, and focus returns to it after closing.
- `defaultOpen`: starts it open when uncontrolled.
- `title`: the heading, which also names the dialog. Without it, pass `aria-label`.
- `description`: one sentence under the title. It describes the dialog (`aria-describedby`).
- `children`: the message. On gallium, one or two sentences.
- `actions`: buttons, laid out at the end. Put the safe choice first as a quiet Button and the decision last.
- `children` and `actions` may be functions that receive `close()`: `actions={(close) => <Button onClick={close}>Keep</Button>}`. That is how an uncontrolled dialog closes itself.
- `role`: `"dialog"` (default) or `"alertdialog"` for an urgent confirmation. An alertdialog ignores the backdrop unless `dismissible` is true, and its content describes it as well as its description. Escape still asks to close it.
- `size`: `"sm"` (360px), `"md"` (420px, default), `"lg"` (560px) or `"full"`, which fills the viewport inside a 16px safe margin and scrolls its content.
- `width`: CSS width of the surface. Overrides `size`.
- `surface`: `"liquid"` (default) or `"matte"`. Use matte for forms, lists or anything over two sentences.
- `dismissible`: false stops a backdrop click from closing it. Default true, false for an alertdialog.
- `alloy`: `"gallium"` or `"gilt"`; defaults to the provider's.
- `onClosed`: called after it has fully closed.
- `ref` and other attributes go to the `<dialog>`, which carries `data-state="open|closed"` and `data-size`.

## Use
- Gallium for confirmations that deserve weight ("Discard batch Ga-2026-11?"). Buttons inside a gallium dialog are the one place metal sits on metal: a bead resting on a pool.
- Use `role="alertdialog"` when the person must answer before going on (discarding, overwriting). Name the action on the button ("Discard"), not "OK".
- For a panel of settings or details beside the page, use [Drawer](Drawer.md).
- Never open a dialog from inside a dialog.
