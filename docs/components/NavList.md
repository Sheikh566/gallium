NavList is the main navigation of an app: a list of links in a sidebar, a drawer or a tab bar, with the current page marked.

## Usage
```jsx
<NavList
  aria-label="Main"
  value="/batches"
  items={[
    { label: 'Overview', href: '/', icon: <GridIcon /> },
    { label: 'Batches', href: '/batches', icon: <LayersIcon />, count: 13, countLabel: 'active' },
    { label: 'Vessels', href: '/vessels', icon: <FlaskIcon /> },
    { label: 'Settings', href: '/settings', icon: <SlidersIcon /> },
  ]}
/>
```

With a router, pass its link component through `renderLink`:

```jsx
<NavList
  aria-label="Main"
  value={location.pathname}
  items={items}
  renderLink={(item, props) => <Link to={props.href} {...props} />}
/>
```

## Props
- `items` (required): `{ label, href, value, icon, count, countLabel, disabled, onClick }`, in order. An item with `href` is a link. One with only `onClick` is a button. `icon` is a 20px outline icon. `count` is a number or short text after the label, such as active batches; `countLabel` is read after it by screen readers ("13 active").
- `value`: the current page. An item matches by its `value`, else by its `href`. When nothing matches (a detail page, say), no item is current. There is no `defaultValue` or `onChange`: the current page comes from the URL or your router.
- `aria-label` (required): names the navigation landmark, such as "Main".
- `orientation`: `"vertical"` (default) for a sidebar or a drawer, or `"horizontal"` for a row of links.
- `layout`: with `orientation="horizontal"`, `"inline"` (default) puts each icon beside its label, and `"stacked"` puts it above, as equal-width tabs with the count on the icon's corner.
- `renderLink(item, props)`: renders each link with your own component. Spread all of `props` onto it: they carry the class, `aria-current`, `data-state` and the pointer handlers the metal needs. The default is a plain `<a>`.
- `alloy`: the pill's alloy: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `ref` and other attributes (`id`, `className`, `style`, `data-*`) go on the `nav`.

## State
- The current item has `aria-current="page"` and `data-state="active"`; the others have `data-state="inactive"`. A disabled item has `data-disabled`.
- The `nav` has `data-orientation`, and `data-axis="column"` or `"row"`: how the items are laid out at this moment.

## Keyboard
Every item is a native link or button, so Tab moves through them in order and Enter follows a link. There are no arrow-key shortcuts: navigation is a list of links, not a single widget. A link can still be opened in a new tab.

## Guidelines
- Use it for the few top-level destinations of an app: up to about eight in a sidebar, five at most in a tab bar. For a trail inside a hierarchy, use [Breadcrumbs](Breadcrumbs.md). For views of one subject on one page, use [Tabs](Tabs.md).
- Keep it flat. A section with its own pages gets its own NavList, or Tabs, on that page.
- Keep labels to one or two words. In a narrow sidebar a long label ends in an ellipsis.
- A disabled item is a link without an `href`: it is skipped by Tab and announced as disabled. Prefer leaving out a destination the person can never use.
- Put the NavList inside the scrolling sidebar or drawer, never in a scroll area of its own: scrolling inside it would clip the metal.
- The current item's label turns to full `ink`, and without the metal the item is filled with `env-zenith` and a 1px `edge` rim. In forced-colors mode it takes the system highlight.
- For laying out the sidebar, top bar and phone layout around it, see [App shell](../app-shell.md).

## Metal
A pill of gallium covers the current item. When the current page changes, the edge facing the new item runs to it on a firm spring and the other follows on a softer one, so the pill stretches across the items between, thins, then settles on the new one. In a wrapped row it moves to the new line at once and slides along it. A mouse or pen over a neighbouring item pulls the near edge up to 6px toward it. The pill takes the link's corner radius (`radius-md`). Without WebGL2 the item is a solid `env-zenith` fill.
