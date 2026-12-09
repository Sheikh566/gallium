Pagination moves between the numbered pages of a long list or table.

## Usage
```jsx
<Pagination aria-label="Batches" count={20} defaultPage={8} siblings={0} />

<Pagination count={12} page={3} href={(n) => `/batches?page=${n}`} />
```

## Props
- `count` (required): total pages.
- `page` and `onChange(page)` for controlled use, or `defaultPage` (default 1). Pages count from 1.
- `siblings`: pages shown either side of the current one. Default 1.
- `boundaries`: pages always shown at each end. Default 1. A gap of one page shows that page; a longer gap shows an ellipsis. The number of slots stays the same as the page moves, so the buttons do not jump under the pointer.
- `href(page)`: renders links instead of buttons, for server-rendered lists. `onChange` still fires on click. At an end, the previous or next link is `aria-disabled` and has no `href`.
- `previousLabel`, `nextLabel`: default "Previous page" and "Next page". `pageLabel(page)`: each number's name, default "Page N". The defaults come from the provider's strings.
- `aria-label`: names the landmark. Default "Pagination".
- `alloy`: the bead's alloy: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `ref` and other attributes go on the `<nav>`. The current page has `aria-current="page"` and `data-state="active"`.

## Keyboard
Every control is a native button or link in the tab order.
- Tab: moves between controls.
- Enter (or Space on a button): goes to that page.
- Previous and next are disabled at the ends.

## Guidelines
- Use it for long lists and tables where people jump to a page.
- For a short run of steps, use [Stepper](Stepper.md). For "load more", use a [Button](Button.md).
- Give each Pagination its own `aria-label` when a page has two.

## Metal
One gallium bead sits under the current page number. When the page changes, its two ends ride lead and trail springs, so it stretches toward the new number and settles, like Segmented's bead; a press sends a ripple through it. The number on the bead is `ink` with a `liquid-halo`; the other numbers are matte `ink-muted`.
