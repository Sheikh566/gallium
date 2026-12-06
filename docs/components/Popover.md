Popover is a non-modal panel anchored to a trigger, for short interactive content: a filter, a two-field form, details with a link.

The panel is matte `ground-raised`, because body copy never sits on metal. Its one liquid accent is a gallium bead on the edge that faces the trigger: a short lens clings to the rim and a bead grows out of it on a neck as the panel opens, then drains back into the rim when it closes. The bead follows the side actually used and stays centred on the trigger after a shift.

## Props
- `trigger`: one focusable element, usually a Button. It gets `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`, and a click toggles the panel. Its own `onClick`, `onKeyDown`, `onBlur` and `ref` still work.
- `children`: the content.
- `title`: a heading that names the panel. Without it, pass `aria-label`.
- `open`, `defaultOpen`, `onOpenChange(open)`: controlled or uncontrolled.
- `side`: `"bottom"` (default), `"top"`, `"left"` or `"right"`. `align`: `"start"`, `"center"` (default) or `"end"`. It flips when there is no room and shifts to stay on screen.
- `gap`: px between trigger and panel. Default 16, room for the bead.
- `showClose`: adds a close button, named by the provider's `strings.close` ("Close"). Default false.
- `alloy`: the bead's alloy.
- Other attributes (`id`, `style`, `data-*`, handlers) go on the panel, which `ref` reaches.

## State
- The panel and the trigger carry `data-state="open"` or `"closed"`; the panel also has `data-side` and `data-align`. While the bead drains after a close, the panel is still visible with `data-state="closed"` and takes no input; then it gets `hidden`.

## Keyboard and focus
- Enter or Space on the trigger opens it, and focus moves to the first focusable element inside (or to the panel itself when there is none).
- Escape closes it and returns focus to the trigger; so does the close button.
- Tab past the last element closes it and focus moves on. Shift+Tab back to the trigger keeps it open.
- A press outside closes it and leaves focus where the press put it.
- It is not modal: the page behind stays usable. For a decision that must be made before going on, use Dialog.

## Use
- Keep it short: one task, a few fields. Long content scrolls inside the panel.
- Don't put a Pool or other large metal inside; small controls (Toggle, Checkbox, Button) are fine.
