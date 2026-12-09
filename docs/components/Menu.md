Menu is a button that opens a short list of actions or settings.

## Usage
```jsx
<Menu
  label="Batch actions"
  items={[
    { label: 'Rename', hint: 'R', onSelect: rename },
    { label: 'Duplicate', hint: 'D', onSelect: duplicate },
    { separator: true },
    { type: 'checkbox', label: 'Show temperatures', checked: temps, onCheckedChange: setTemps },
    { separator: true },
    { label: 'Discard', tone: 'rust', onSelect: discard },
  ]}
/>
```

## Props
- `items` (required), each one of:
  - an action: `{ label, onSelect, icon, hint, disabled, tone, closeOnSelect, textValue }`. `icon` is a 20px outline icon before the label. `hint` shows a shortcut in mono. `tone: "rust"` marks a destructive item. `textValue` is the text typeahead matches when `label` is not a string.
  - a checkable item: add `type: "checkbox"` or `type: "radio"`, `checked` and `onCheckedChange(next)`. They are controlled: update `checked` yourself. A checkbox gets `!checked`; a radio gets `true` when chosen while unchecked. Checked items show a matte check mark or dot. They keep the menu open unless `closeOnSelect: true`.
  - `{ separator: true }`.
  - `{ group: "Units" }`: a label that names the items after it, up to the next label or separator. It is not focusable.
- `label`: the default trigger Button's content. Optional when `trigger` is given.
- `trigger`: your own trigger element, such as `<Button shape="circle" aria-label="More">`. It is cloned with the ARIA and the open and close handlers; its own `onClick` and `onKeyDown` still run. Without a string `label`, pass `aria-label` to name the menu, or it takes the trigger's name.
- `variant`, `size`: passed to the default trigger Button. Default `"liquid"` and the provider's size.
- `side`: `"bottom"` (default), `"top"`, `"left"` or `"right"`. The panel flips to the other side and shifts along it to stay on screen.
- `align`: `"start"` (default) or `"end"`. Lines the panel up with that edge of the trigger.
- `open` and `onOpenChange(open)` for controlled use, or `defaultOpen`.
- `alloy`: the bead's alloy: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `renderItem(item, { active, checked })`: renders the content of each action or checkable row in place of the check, icon, label and hint. Set `textValue` on items whose content is not plain text, so typeahead can match them.
- `ref` reaches the outer element; other attributes go on it.

## State
- The outer element and the panel have `data-state` `open` or `closed`. The panel also has `data-side`.
- Checkable items have `data-state` `checked` or `unchecked`. Disabled items have `data-disabled`.

## Keyboard
- Enter, Space or Down on the trigger: opens it on the first item. Up opens it on the last.
- Up, Down: move between items, wrapping at the ends.
- Home, End: go to the first or last item.
- Letters: jump to the next item that starts with what was typed. While typing, Space is part of the search.
- Enter or Space: choose the item.
- Escape: closes it and returns focus to the trigger.
- Tab: closes it and moves focus on.

The keys skip separators, group labels and disabled items. A press outside closes the menu and leaves focus where the press put it.

## Guidelines
- Keep it to about eight actions. Put destructive items last, after a separator.
- Use a group label and radio items for one-of-many settings ("Units: Metric, Imperial"). Use checkbox items for independent toggles.
- A long menu is capped to the space on screen and scrolls inside its panel. Past ten or so items, use a [Select](Select.md) or a [CommandPalette](command-palette.md).
- Submenus are not supported.

## Metal
The panel is matte `ground-raised`, with one gallium bead under the active item. Its top and bottom edges ride lead and trail springs, so it stretches as it slides and settles with a wobble. Choosing an item sends a ripple through the bead; an item that closes the menu waits 140ms for it (none under reduced motion), then closes and runs `onSelect`.
