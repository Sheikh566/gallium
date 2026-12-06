Pagination moves through numbered pages; one gallium bead sits under the current page number and flows to the next.

When the page changes, the bead stretches toward the new number on its lead and trail springs and settles there, like Segmented's bead. The number on it is `ink` with the `liquid-halo`; the other numbers are matte `ink-muted`. One bead, one surface, however many pages.

## Props
- `count` (required): total pages.
- `page`/`onChange(page)` for controlled use, or `defaultPage` (default 1). Pages count from 1.
- `siblings`: pages shown either side of the current one. Default 1.
- `boundaries`: pages always shown at each end. Default 1. A gap of one page shows that page; longer gaps show an ellipsis. The number of slots stays the same as the page moves, so the buttons do not jump under the pointer.
- `href(page)`: renders links instead of buttons (for server-rendered lists). `onChange` still fires on click. The previous or next link at an end is `aria-disabled`, without `href`.
- `previousLabel`, `nextLabel`: default "Previous page" and "Next page". `pageLabel(page)`: each number's name, default "Page N".
- `aria-label`: names the landmark. Default "Pagination". Give each its own name when a page has two.
- `alloy`: `"gallium"` or `"gilt"` for the bead.
- `ref` and other attributes go on the `nav`. The current page has `aria-current="page"` and `data-state="active"`.

## Use
- Long lists and tables where people jump to a page. For a short run of steps, use Stepper; for "load more", a Button.
- Keyboard: every control is a button or link in the tab order, so Tab, Enter and Space work as usual. Previous and next are disabled at the ends.
