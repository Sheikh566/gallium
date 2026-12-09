Tooltip shows a short text hint for a control on hover or keyboard focus.

## Usage
```jsx
<Tooltip content="Seal the vessel">
  <Button shape="circle" aria-label="Seal">
    <CheckIcon />
  </Button>
</Tooltip>
```

## Props
- `content` (required): the text. Three to five words.
- `children` (required): exactly one focusable element, usually a circle Button.
- `side`: `"top"` (default), `"right"`, `"bottom"` or `"left"`. It flips to the other side when there is no room.
- `align`: `"start"`, `"center"` (default) or `"end"`.
- `delay`: ms of hover before it shows. Default 350. `closeDelay`: ms before it hides after the pointer leaves. Default 0.
- `open`, `onOpenChange(open)`: control it. Leave `open` out for normal hover and focus behaviour. `onOpenChange` reports every request to show or hide, either way.
- `disabled`: it never shows, and the anchor loses the description.
- `ref` reaches the wrapper `<span>`. Other attributes (`id`, `style`, `data-*`, handlers) go on it too.

## State
- The wrapper and the tip carry `data-state="open"` or `"closed"`. The tip also has `data-side` and `data-align`, for the side actually used after a flip.

## Keyboard
- Focus on the anchor: shows it at once.
- Escape: hides it, wherever focus is.

## Guidelines
- Use it to name icon-only controls or add a short hint. Put essential information or anything interactive in a Popover.
- It shows after `delay` on hover. It hides on pointer leave, blur or a press on the anchor.
- Once one tooltip has shown, the next opens with no delay if the pointer reaches it within 500 ms of the last one closing. Scanning a toolbar then does not wait at every button. Only one tooltip shows at a time.
- The anchor gets `aria-describedby` pointing at the tip (added to any description it already has), so screen readers read it as a description.
- Hover does nothing on touch. A tap focuses the control without showing the tip.
- The open tip takes the pointer, and a bridge covers the gap to the anchor, so the pointer can move onto the text without it closing (WCAG 1.4.13).

## Metal
The tip is a small gallium puddle that grows out of a drop on the side facing its anchor, with a satellite bead joined to it by a neck. The tip shifts along its side to stay on screen, and the drop and bead stay centred on the anchor. Tooltip has no `alloy` prop: the tip takes the scope's `--alloy`, gallium by default.
