Dialog is a modal window for a short decision or a focused task, built on the native `<dialog>` element.

## Usage
```jsx
<Dialog
  role="alertdialog"
  trigger={<Button>Discard batch</Button>}
  title="Discard batch Ga-2026-11?"
  description="2.4 kg returns to the reservoir and cannot be recovered."
  actions={(close) => <>
    <Button variant="quiet" onClick={close}>Keep</Button>
    <Button onClick={() => { discard(); close(); }}>Discard</Button>
  </>}
/>
```

## Props
- `open` and `onOpenChange(open)`: control it. `onOpenChange(true)` comes from the trigger; `onOpenChange(false)` from Escape, a backdrop click or `close()`. While `open` is set, the dialog only asks to open or close.
- `onClose()`: called at the same moments as `onOpenChange(false)`. Kept for existing code.
- `trigger`: an element, usually a Button, that opens it on click. It gets `aria-haspopup="dialog"`, `aria-expanded` and, while open, `aria-controls`. Focus returns to it after closing.
- `defaultOpen`: starts it open when uncontrolled.
- `title`: the heading (an `h2`), which also names the dialog. Without it, pass `aria-label`.
- `description`: one sentence under the title, wired with `aria-describedby`.
- `children`: the message. On gallium, one or two sentences.
- `actions`: buttons at the end. Put the safe choice first as a quiet Button and the decision last.
- `children` and `actions` may be functions that receive `close()`. An uncontrolled dialog closes itself this way.
- `role`: `"dialog"` (default) or `"alertdialog"` for an urgent confirmation. An alertdialog ignores the backdrop unless `dismissible` is true, and its content describes it along with its description. Escape still asks to close it.
- `size`: `"sm"` (360px), `"md"` (420px, default), `"lg"` (560px) or `"full"`, which fills the viewport inside a 16px safe margin and scrolls its content.
- `width`: CSS width of the surface. Overrides `size`.
- `surface`: `"liquid"` (default) or `"matte"`. Use matte for forms, lists or anything over two sentences. On either surface, content taller than the screen scrolls between the title and the actions, so the actions stay in view.
- `dismissible`: `false` stops a backdrop click from closing it. Default `true`, or `false` for an alertdialog. Only a press that starts and ends on the backdrop counts.
- `alloy`: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `onClosed`: called after it has fully closed.
- `ref` and other attributes go on the `<dialog>`, which carries `data-state="open|closed"` and `data-size`.

## Keyboard
- Escape: asks to close, for both roles.

## Guidelines
- Use the gallium surface for confirmations that deserve weight ("Discard batch Ga-2026-11?").
- Use `role="alertdialog"` when the person must answer before going on (discarding, overwriting). Label the button with the action, such as "Discard".
- For a panel of settings or details beside the page, use [Drawer](Drawer.md).
- Never open a dialog from inside a dialog.
- The native element handles focus trapping, Escape and the top layer.
- While a dialog is open the page behind does not scroll: the document root has `overflow: hidden` until the last one closes.

## Metal
On the liquid surface, the puddle opens from a drop at the centre with a splash ripple, and the text fades in once it has settled. Closing shrinks it back to a drop; then the element closes, focus returns to whatever opened it, and `onClosed` is called. Buttons inside a gallium dialog are the one place metal sits on metal: a bead resting on a pool. A matte dialog fades in and closes after 220ms (at once under reduced motion). Without WebGL2 a liquid dialog is flat `env-zenith` and closes at once.
