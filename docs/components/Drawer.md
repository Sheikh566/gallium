Drawer is a modal panel that slides in from an edge of the viewport for details, filters and settings.

## Usage
```jsx
<Drawer
  trigger={<Button variant="quiet">Batch details</Button>}
  title="Batch Ga-2026-11"
  description="Poured at 06:00, 2.4 kg of gallium."
  actions={(close) => <Button onClick={() => { seal(); close(); }}>Seal batch</Button>}
>
  <Textarea label="Notes" rows={3} />
</Drawer>
```

## Props
- `side`: `"end"` (default), `"start"`, `"bottom"` or `"top"`. Start and end are logical: end is the right in left-to-right text and the left in right-to-left.
- `open` and `onOpenChange(open)`, or `trigger` and `defaultOpen`: controlled or uncontrolled, as for [Dialog](Dialog.md). `onClose()` is called with `onOpenChange(false)`.
- `title`: the heading (an `h2`), which also names it. Without it, pass `aria-label`.
- `description`: one sentence under the title, wired with `aria-describedby`.
- `children`: the content. It scrolls inside the panel, with a hairline under the head once it has scrolled.
- `actions`: buttons at the end of the panel.
- `children` and `actions` may be functions that receive `close()`.
- `size`: width for start and end drawers (default 400px), height for top and bottom ones (default: as tall as the content). Either way it stays 48px short of the viewport.
- `dismissible`: `false` stops a backdrop click from closing it. Default `true`.
- `alloy`: the edge line's alloy: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `onClosed`: called after it has fully closed.
- `ref` and other attributes go on the `<dialog>`, which carries `data-state="open|closed"` and `data-side`.

The header always has a close button, named by the provider's `strings.close` (default "Close").

## Keyboard
- Escape: asks to close.

## Guidelines
- Use it for the details of a selected row, filters or settings: content the person reads or edits while keeping their place on the page.
- Put the main action last in `actions`, as a gallium Button. Keep everything else matte.
- On narrow screens, prefer `side="bottom"`.
- It uses the same native `<dialog>` as Dialog: focus is trapped inside, Escape asks to close, and focus returns to whatever opened it. While it is open the page behind does not scroll.

## Metal
The panel is matte. Once it has slid in, a gallium line extends along its inner edge (the edge facing the page); a top or bottom drawer gets a short grab handle instead. Closing retracts the line to a drop, then the panel slides away and `onClosed` is called. The metal sits in a frame that stays still while the panel moves. Without WebGL2 the line is flat and the panel closes without waiting. Under reduced motion the panel appears and leaves at once.
