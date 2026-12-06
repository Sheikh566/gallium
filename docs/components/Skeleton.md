Skeleton is a matte placeholder that holds the shape of content while it loads.

It is always matte. Metal is the exception, and a page of metal placeholders would make it the rule. The fill is `hairline`, with a slow shimmer that stops under `prefers-reduced-motion`.

## Props
- `variant`: `"text"` (default) draws lines, `"rect"` a block, `"circle"` a disc.
- `width`, `height`: px numbers or any CSS length. A circle takes `width` (or `height`) for both. For text, `height` is each line's height (default 0.8em).
- `lines`: lines of text. Default 1. The last of several is shorter, like the end of a paragraph.
- `animate`: the shimmer. Default `true`; always off under reduced motion.
- `ref` and other attributes go on the outer element. `data-variant` repeats the variant; `data-animate` is present while it shimmers.

## Use
- Skeletons are `aria-hidden`: they mean nothing to a screen reader. Mark the region that is loading with `aria-busy="true"` and remove it when the content arrives, so assistive technology waits and then reads the real content.
- Match the shape and size of what will replace it, so nothing jumps on load. For waits with no layout to hold, use Spinner.
