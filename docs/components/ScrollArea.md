ScrollArea scrolls a box of content with Gallium bars in place of the browser's scrollbar.

## Usage
```jsx
<ScrollArea aria-label="Activity" style={{ height: 240 }}>
  <ol>
    <li>14:32 Jonas Weber started pouring Ga-2026-046</li>
    <li>14:18 Ladle 4 went above range</li>
  </ol>
</ScrollArea>

<ScrollArea scrollbars="horizontal" type="auto">
  <table>{/* a wide table */}</table>
</ScrollArea>
```

## Props
- `children`: the content. It scrolls inside an inner viewport.
- Set the size on the ScrollArea itself, with `height`, `max-height` or a grid or flex parent. With `max-height`, it grows with its content up to that height and then scrolls.
- `scrollbars`: `"vertical"` (default), `"horizontal"` or `"both"`. This also sets which ways it scrolls: the other axis is clipped.
- `type`: when the bars show.
  - `"hover"` (default): while the pointer is over the area, while it scrolls, while a bar is dragged, and while focus is inside.
  - `"scroll"`: while it scrolls or a bar is dragged.
  - `"auto"`: whenever the content overflows.
  - `"always"`: always, with a full-length thumb when nothing overflows.
- `hideDelay`: ms the bars stay after scrolling or hovering ends. Default 600.
- `viewportRef`: the scrolling element, for `scrollTo()`, `scrollTop` and scroll listeners. `onScroll` also goes on it.
- `aria-label` or `aria-labelledby`: names the viewport, which becomes a `role="region"` landmark. `aria-describedby` and `role` go on the viewport too, since it is the element that takes focus.
- `alloy`: the beads' alloy: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `ref` reaches the outer element, and `className`, `style` and other attributes go on it. Each bar has `data-state` `visible` or `hidden`.

## Keyboard
- When the content overflows, the viewport is a tab stop (`tabindex="0"`), so the arrow keys, Page Up, Page Down, Home, End and Space scroll it.
- The bars are `aria-hidden` and never take focus.

## Guidelines
- Use it for a panel inside a page that scrolls on its own: a feed, a long menu, a log, a wide table. Let the page itself scroll natively.
- Scrolling stays the browser's: wheel, touch, keys, `scroll-snap`, `scrollIntoView` and smooth scrolling all work as on any `overflow: auto` element.
- Drag a thumb to scroll. A press on the groove scrolls one page toward the press.
- Name it with `aria-label` when it holds a distinct block of content, so screen reader users can find it.
- A touch does not count as hover. On touch screens the bars show while the content scrolls.

## Metal
Each bar is a 6px gallium bead in a clear groove, 9px while the pointer is over it or it is dragged. Its two ends follow the scroll position on `spring-lead` and `spring-trail`, so a fast scroll stretches the bead and it settles when the scroll stops. It fades in and out with the bar. Under reduced motion it moves with the scroll and does not stretch. Without WebGL2 the thumb is a flat `env-zenith` capsule.
