Popover is a non-modal panel anchored to a trigger, for a filter, a short form or details with a link.

## Usage
```jsx
<Popover title="Filter batches" trigger={<Button variant="quiet">Filter</Button>}>
  <Checkbox defaultChecked>Sealed</Checkbox>
  <Checkbox>Still pouring</Checkbox>
  <Checkbox>Discarded</Checkbox>
</Popover>
```

## Props
- `trigger` (required): one focusable element, usually a Button. It gets `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`, and a click toggles the panel. Its own `onClick`, `onKeyDown`, `onBlur` and `ref` still work.
- `children`: the content.
- `title`: a heading that names the panel. Without it, pass `aria-label`.
- `open`, `defaultOpen`, `onOpenChange(open)`: controlled or uncontrolled.
- `side`: `"bottom"` (default), `"top"`, `"left"` or `"right"`. `align`: `"start"`, `"center"` (default) or `"end"`. It flips when there is no room and shifts to stay on screen.
- `gap`: px between trigger and panel. Default 16, room for the bead.
- `showClose`: adds a close button, named by the provider's `strings.close` ("Close"). Default false.
- `alloy`: the bead's alloy: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- Other attributes (`id`, `style`, `data-*`, handlers) go on the panel, which `ref` reaches.

## State
- The panel and the trigger carry `data-state` `open` or `closed`. The panel also has `data-side` and `data-align`.
- After a close, the panel stays visible with `data-state="closed"` and takes no input while the bead shrinks back. Then it gets `hidden`. Without WebGL it hides at once.

## Keyboard
- Enter or Space on the trigger: opens it. Focus moves to the first focusable element inside, or to the panel when there is none. A `defaultOpen` panel does not take focus on mount.
- Escape: closes it and returns focus to the trigger. The close button does the same.
- Tab past the last element: closes it, and focus moves on. Shift+Tab back to the trigger keeps it open.
- A press outside closes it and leaves focus where the press put it.

## Guidelines
- Keep it to one task and a few fields. The panel is 220px to 360px wide; content taller than 480px or 60% of the viewport, whichever is less, scrolls inside it.
- Small controls (Toggle, Checkbox, Button) are fine inside. Do not put a Pool or other large metal in it.
- It is not modal: the page behind stays usable. For a decision that must be made before going on, use [Dialog](Dialog.md).

## Metal
The panel is matte `ground-raised`, because body copy never sits on metal. Its one liquid accent is a gallium bead on the edge that faces the trigger: a short lens on the rim grows a bead on a neck as the panel opens, and the bead shrinks back into the rim when it closes. The bead follows the side actually used and stays centred on the trigger after a shift.
