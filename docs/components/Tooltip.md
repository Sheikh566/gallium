Tooltip is a small gallium puddle that grows out of a drop on the side of its anchor, with a satellite bead joined to it by a neck.

It appears after a short delay on hover, at once on keyboard focus, and hides on leave, blur, a press on the anchor or Escape. The anchor gets `aria-describedby` pointing at it (added to any description it already has), so screen readers read it as a description. It sits above the anchor by default, flips to the other side when there is no room and shifts along its side to stay on screen; the drop and the tail bead always face the anchor, centred on it even after a shift.

Once one tooltip has shown, the next one opens with no delay if the pointer reaches it within 500 ms of the last one closing, so scanning a toolbar does not wait at every button. Only one tooltip shows at a time.

## Props
- `content`: the text. Three to five words.
- `children`: exactly one focusable element, usually a circle Button.
- `side`: `"top"` (default), `"right"`, `"bottom"` or `"left"`. `align`: `"start"`, `"center"` (default) or `"end"`.
- `delay`: ms of hover before it shows. Default 350. `closeDelay`: ms before it hides after the pointer leaves. Default 0.
- `open`, `onOpenChange`: control it. Leave `open` out for normal hover and focus behaviour; `onOpenChange(open)` reports every show or hide request either way.
- `disabled`: it never shows, and the anchor loses the description.
- Other attributes (`id`, `style`, `data-*`, handlers) go on the wrapper `<span>`, which `ref` reaches.

## State
- The wrapper and the tip carry `data-state="open"` or `"closed"`; the tip also has `data-side` and `data-align` for the side actually used after a flip.

## Use
- Name icon-only controls, or add a short hint. Never put essential information or anything interactive in a tooltip; use a Popover for that.
- Hover does nothing for touch. A tap focuses the control without showing the tip; keyboard focus shows it.
- The open tip takes the pointer and a bridge covers the gap to the anchor, so the pointer can move onto the text without it closing (WCAG 1.4.13). Escape hides it wherever focus is.
