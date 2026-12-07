Breadcrumbs is a trail of links from the root of a hierarchy to the current page.

## Usage
```jsx
<Breadcrumbs
  maxItems={3}
  items={[
    { label: 'Foundry', href: '/' },
    { label: 'Batches', href: '/batches' },
    { label: 'November', href: '/batches/2026-11' },
    { label: 'Ga-2026-11' },
  ]}
/>
```

## Props
- `items` (required): `{ label, href, onClick }`, from the root to the current page. An item with `href` is a link. One with only `onClick` is a button, for client-side routing without URLs. One with neither is plain text.
- `maxItems`: above this many items, the middle collapses into an ellipsis button that shows the rest. The first item and the last `maxItems − 1` stay. Minimum 2. After expanding, focus moves to the first item that was hidden.
- `expandLabel`: the ellipsis button's name. Default the provider's `strings.showMore`, "Show N more levels".
- `aria-label`: names the landmark. Default the provider's `strings.breadcrumb`, "Breadcrumb".
- `ref` and other attributes go on the `nav`. The current page's list item has `data-state="current"`.

## Guidelines
- Use it at the top of a page in a hierarchy deeper than two levels. For steps in a process, use [Stepper](Stepper.md).
- Keep labels to the page titles. Set `maxItems` so the trail never wraps onto three lines.
- It follows the breadcrumb pattern: a `nav` landmark around an ordered list. The last item is always the current page, shown as plain text with `aria-current="page"`.
- Separators are drawn in CSS, so screen readers skip them. They lean the other way in right-to-left text.
