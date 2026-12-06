Breadcrumbs is a matte trail of links from the root to the current page.

It follows the breadcrumb pattern: a `nav` landmark named "Breadcrumb" around an ordered list. The last item is the current page: plain text with `aria-current="page"`, not a link. Separators are drawn in CSS, so screen readers do not read them, and they lean the other way in right-to-left text.

## Props
- `items`: `{ label, href, onClick }`, from the root to the current page. An item with `href` is a link; one with only `onClick` is a button (for client-side routing without URLs).
- `maxItems`: above this many items, the middle collapses into an ellipsis button that shows the rest. The first item and the last `maxItems − 1` stay. Minimum 2. After expanding, focus moves to the first item that was hidden.
- `expandLabel`: the ellipsis button's name. Default "Show N more levels".
- `aria-label`: names the landmark. Default "Breadcrumb".
- `ref` and other attributes go on the `nav`.

## Use
- At the top of a page in a hierarchy deeper than two levels. Not for steps in a process: use Stepper.
- Keep labels to the page titles. Collapse with `maxItems` rather than letting the trail wrap onto three lines.
