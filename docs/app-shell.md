# App shell

For a ready-made frame, use [`AppShell`](components/app-shell.md). This guide shows how to lay out a custom app frame by hand around a [NavList](components/NavList.md): a sidebar, a top bar, and a phone layout. The frame is matte, as the brand book asks for layout: the metal is in the controls inside it.

## Sidebar and top bar

A two-column grid. The sidebar stays in view and scrolls on its own; the top bar sticks to the top of the main column.

```jsx
<div className="shell">
  <aside className="sidebar">
    <a className="brand" href="/">Foundry</a>
    <NavList aria-label="Main" value={location.pathname} items={items} />
  </aside>
  <div className="main">
    <header className="topbar">
      <Breadcrumbs items={[{ label: 'Line 2', href: '/' }, { label: 'Batches' }]} />
      <div className="topbar-actions">{/* search, notifications, account */}</div>
    </header>
    <main id="content">{children}</main>
  </div>
</div>
```

```css
.shell { display: grid; grid-template-columns: 248px minmax(0, 1fr); min-height: 100vh; }
.sidebar {
  position: sticky; top: 0; height: 100dvh; overflow-y: auto;
  display: flex; flex-direction: column; gap: 24px; padding: 24px 16px;
  background: var(--ground-raised); border-inline-end: 1px solid var(--hairline);
}
.main { min-width: 0; }
.topbar {
  position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 20px; padding: 14px 32px;
  background: color-mix(in srgb, var(--ground) 88%, transparent); backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--hairline);
}
.topbar-actions { display: flex; align-items: center; gap: 12px; margin-inline-start: auto; }
```

- `minmax(0, 1fr)` and `min-width: 0` let wide content, such as a table, scroll inside the page instead of widening it.
- The sidebar scrolls, not the NavList: a scroll area around the NavList would clip its metal.
- Add a skip link before the shell that moves focus to `#content`.

## The top bar at medium widths

The top bar holds a few things side by side, and a search field is the first to get too narrow. Give the search its own row before that happens, at the width where it drops below about 240px:

```css
@media (max-width: 1100px) {
  .topbar { flex-wrap: wrap; }
  .topbar-search { order: 3; flex-basis: 100%; }
}
```

## Phones

Below about 680px there is no room for a sidebar. Pick one of two layouts.

**Up to five destinations: a tab bar.** The same NavList, horizontal and stacked, sits at the bottom of the screen, where a thumb reaches it.

```jsx
<NavList aria-label="Main" orientation="horizontal" layout="stacked" value={location.pathname} items={items} />
```

```css
@media (max-width: 680px) {
  .shell { grid-template-columns: minmax(0, 1fr); }
  .sidebar {
    position: fixed; inset: auto 0 0; z-index: 6; height: auto; padding: 8px 8px calc(8px + env(safe-area-inset-bottom));
    border-inline-end: 0; border-top: 1px solid var(--hairline);
  }
  .sidebar .brand { display: none; }
  .main { padding-bottom: 76px; }
}
```

**More than five: a drawer.** A menu button in the top bar opens a [Drawer](components/Drawer.md) from the start edge, holding the vertical NavList. Close it when a link is followed.

```jsx
<Drawer side="start" title="Foundry" open={menuOpen} onOpenChange={setMenuOpen}>
  <NavList aria-label="Main" value={location.pathname} items={items.map((it) => ({ ...it, onClick: () => setMenuOpen(false) }))} />
</Drawer>
```

Switch the NavList's `orientation` with a media query hook, or render the sidebar and the tab bar as two NavLists and show one with CSS. Either way, only one of them should be visible, and so in the accessibility tree, at a time.

Keep the phone chrome small: the brand, the tab bar or menu button, and one or two actions. Fold the rest into the account menu, and put a search behind a button that opens it, so the page starts near the top of the screen.

## Example

The [example dashboard](https://galliumui.dev/examples/dashboard/) ([source](https://github.com/Sheikh566/gallium/tree/main/examples/dashboard)) uses [AppShell](components/app-shell.md): a collapsible sidebar with a NavList on wide screens, and a stacked NavList as a tab bar on phones.
