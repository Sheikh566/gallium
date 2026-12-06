Menu is a button that opens a matte panel of actions, with one gallium bead under the active item.

The bead slides between items as the pointer moves or the arrow keys step. Its top and bottom edges are on different springs, so it stretches in the direction of travel and settles with a wobble. Choosing an item sends a ripple through the bead before the menu closes.

## Props
- `label`: the default trigger Button's content. Optional when `trigger` is given.
- `trigger`: your own trigger element, such as an icon Button (`<Button shape="circle" aria-label="More">`). It is cloned with the ARIA and the open/close handlers; its own `onClick` and `onKeyDown` still run. Without a string `label`, pass `aria-label` to name the menu, or it takes the trigger's name.
- `items`, each one of:
  - an action: `{ label, onSelect, icon, hint, disabled, tone, closeOnSelect, textValue }`. `icon` is an outline icon before the label; `hint` shows a shortcut in mono; `tone: "rust"` marks a destructive item; `textValue` is the text typeahead matches when `label` is not a string.
  - a checkable item: add `type: "checkbox"` or `type: "radio"`, `checked` and `onCheckedChange(next)`. They are controlled: update `checked` yourself. A checkbox gets `!checked`; a radio gets `true` when chosen while unchecked. Checked items show a matte check mark or dot. They keep the menu open unless `closeOnSelect: true`.
  - `{ separator: true }`.
  - `{ group: "Units" }`: a label that names the items after it, up to the next label or separator. It is not focusable.
- `variant`, `size`: passed to the default trigger Button. Default `"liquid"`.
- `side`: `"bottom"` (default), `"top"`, `"left"` or `"right"`. The panel flips to the other side and shifts along it to stay on screen.
- `align`: `"start"` (default) or `"end"`: lines the panel up with that edge of the trigger.
- `open`/`onOpenChange(open)` for controlled use, or `defaultOpen`.
- `alloy`: the bead's alloy.
- `ref` reaches the outer element; other attributes go on it. It has `data-state` `open` or `closed`; checkable items have `data-state` `checked` or `unchecked`.

## Use
- Up to about eight actions. Put destructive items last, after a separator.
- Use a group label and radio items for one-of-many settings ("Units: Metric, Imperial"); checkbox items for independent toggles.
- Keyboard: Enter, Space or the arrow keys open it; arrows, Home and End move, skipping separators, group labels and disabled items; typing a letter or a few letters jumps to the next matching item; Enter or Space selects; Escape closes and returns focus to the trigger; Tab closes.
- Submenus are not supported.
