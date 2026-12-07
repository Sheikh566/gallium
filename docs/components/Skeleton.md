Skeleton is a matte placeholder that holds the shape of content while it loads.

## Usage
```jsx
<div aria-busy="true">
  <Skeleton variant="circle" width={48} />
  <Skeleton lines={3} />
</div>
```

## Props
- `variant`: `"text"` (default) draws lines, `"rect"` a block, `"circle"` a disc.
- `width`, `height`: px numbers or any CSS length. Text and rect default to the full width, a rect to 96px tall, a circle to 40px across. A circle takes `width` (or `height`) for both. For text, `height` is each line's height (default 0.8em).
- `lines`: lines of text. Default 1. The last of several is shorter, like the end of a paragraph.
- `animate`: a slow shimmer. Default `true`. It is always off under `prefers-reduced-motion`.
- `ref` and other attributes go on the outer element. `data-variant` repeats the variant. `data-animate` is present while `animate` is on.

## Guidelines
- Skeletons are `aria-hidden`, so screen readers skip them. Set `aria-busy="true"` on the region that is loading and remove it when the content arrives. Assistive technology then waits and reads the real content.
- Match the shape and size of what will replace it, so nothing jumps on load.
- For a wait with no layout to hold, use Spinner.
- Skeleton is always matte, with a `hairline` fill. Metal is the exception, and a page of metal placeholders would make it the rule.
