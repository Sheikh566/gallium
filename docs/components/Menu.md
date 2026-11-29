Menu is a button that opens a matte panel of actions, with one gallium bead under the active item.

The bead slides between items as the pointer moves or the arrow keys step. Its top and bottom edges are on different springs, so it stretches in the direction of travel and settles with a wobble. Choosing an item sends a ripple through the bead before the menu closes.

## Props
- `label`: the trigger's content.
- `items`: `{ label, onSelect, hint, disabled, tone }`, or `{ separator: true }`. `hint` shows a shortcut in mono; `tone: "rust"` marks a destructive item.
- `variant`, `size`: passed to the trigger Button. Default `"liquid"`.
- `align`: `"start"` (default) or `"end"` to right-align the panel under the trigger.

## Use
- Up to about eight actions. Put destructive items last, after a separator.
- Keyboard: Enter, Space or the arrow keys open it; arrows, Home and End move; Enter selects; Escape closes and returns focus to the trigger; Tab closes.
