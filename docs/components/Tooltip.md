Tooltip is a small gallium puddle that grows out of a drop above its anchor, with a satellite bead joined to it by a neck.

It appears after a short delay on hover or focus, and hides on leave, blur or Escape. The anchor gets `aria-describedby` pointing at it, so screen readers read it as a description.

## Props
- `content`: the text. Three to five words.
- `children`: exactly one focusable element, usually a circle Button.
- `delay`: ms before it shows. Default 350.
- `open`: forces it shown (true) or hidden (false), for demos and onboarding. Leave it out for normal hover and focus behaviour.

## Use
- Name icon-only controls, or add a short hint. Never put essential information or anything interactive in a tooltip.
