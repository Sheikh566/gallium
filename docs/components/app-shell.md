AppShell is the matte frame of a dashboard: a skip link, a sidebar that can collapse to a rail, a sticky top bar, the main landmark, and a bottom tab bar that takes the sidebar's place on phones.

## Usage
```jsx
import { AppShell, NavList, Breadcrumbs, Button } from '@sheikh566/gallium';

const items = [
  { value: 'overview', label: 'Overview', href: '#overview', icon: <IconGrid /> },
  { value: 'batches', label: 'Batches', href: '#batches', icon: <IconLayers />, count: 3, countLabel: 'active' },
  { value: 'settings', label: 'Settings', href: '#settings', icon: <IconSliders /> },
];

<AppShell
  collapsible
  sidebarHeader={<a className="brand" href="#overview">Foundry</a>}
  sidebar={<NavList aria-label="Main" value={view} items={items} />}
  sidebarFooter={<span className="text-caption">Shift B · 06:00 to 18:00</span>}
  header={
    <>
      <Breadcrumbs items={[{ label: 'Line 2', href: '#overview' }, { label: 'Batches' }]} />
      <Button variant="quiet" size="sm" onClick={openPalette}>Commands</Button>
    </>
  }
  mobileNav={<NavList aria-label="Main" orientation="horizontal" layout="stacked" value={view} items={items} />}
>
  <Batches />
</AppShell>
```

Controlled collapse, remembered between visits:

```jsx
const [collapsed, setCollapsed] = useState(() => localStorage.getItem('rail') === '1');

<AppShell
  collapsible
  collapsed={collapsed}
  onCollapsedChange={(next) => { setCollapsed(next); localStorage.setItem('rail', next ? '1' : '0'); }}
  sidebar={<NavList aria-label="Main" value={view} items={items} />}
>
  {children}
</AppShell>
```

## Props
| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children` | `ReactNode` | | The page. Rendered inside `<main>`. |
| `sidebar` | `ReactNode` | | The sidebar's body, usually a vertical [NavList](NavList.md). Without `sidebar`, `sidebarHeader` and `sidebarFooter`, the shell is one column. |
| `sidebarHeader` | `ReactNode` | | Pinned to the top of the sidebar, such as a brand. The collapse toggle sits beside it. |
| `sidebarFooter` | `ReactNode` | | Pinned to the bottom of the sidebar, such as an account or the current shift. |
| `sidebarLabel` | `string` | `"Sidebar"` | Names the sidebar's `<aside>` landmark. This and the two labels below default to the provider's `strings`. |
| `header` | `ReactNode` | | The top bar: breadcrumbs, a search or command trigger, account and notification menus. Rendered in a sticky `<header>`. |
| `mobileNav` | `ReactNode` | | A bottom tab bar shown instead of the sidebar below 768px, usually a horizontal, stacked NavList. Without it, the sidebar stacks above the page on phones. |
| `collapsible` | `boolean` | `false` | Shows a toggle that collapses the sidebar to a rail on wide screens. |
| `collapsed`, `defaultCollapsed`, `onCollapsedChange` | `boolean`, `boolean`, `(collapsed) => void` | `false` | Controlled or uncontrolled rail. Ignored without `collapsible`. |
| `collapseLabel` | `string` | `"Toggle sidebar"` | Names the collapse toggle. |
| `skipLabel` | `string` | `"Skip to main content"` | The skip link's text. |
| `mainId` | `string` | `"ga-main"` | The `id` of `<main>`, which the skip link targets. Change it if the page has two shells or already uses the id. |
| `sidebarWidth` | `number \| string` | `248` | The open sidebar's width. A number is in pixels. |
| `collapsedWidth` | `number \| string` | `68` | The rail's width. A number is in pixels. |

`ref` and other attributes (`id`, `className`, `style`, `data-*`) go on the outer element.

## State
- The root has `data-collapsed` while the sidebar is a rail.
- The collapse toggle has `aria-expanded`: `true` while the sidebar is open.

## Keyboard
| Key | Where | Action |
| --- | --- | --- |
| Tab | first stop on the page | Shows the skip link. |
| Enter | skip link | Moves focus to `<main>`, past the sidebar and the top bar. |
| Enter, Space | collapse toggle | Collapses the sidebar to a rail, or opens it again. |

Everything else in the frame is your own content, so Tab moves through it in order.

## Accessibility
- Landmarks: the sidebar is an `<aside>` named by `sidebarLabel`, the top bar a `<header>` (banner), and the page a `<main>` with `tabIndex={-1}`, so the skip link and your router can move focus to it.
- The skip link is the first focusable element and stays off screen until it is focused.
- The collapse toggle carries `aria-controls` pointing at the sidebar. In the rail, NavList labels and counts are hidden visually but kept for screen readers, so every link keeps its name.
- Only one navigation is visible at a time: below 768px with `mobileNav`, the sidebar is hidden with `display: none`, so it leaves the accessibility tree too.
- Right-to-left: the layout uses logical properties throughout. Under `dir="rtl"` the sidebar sits on the right, its border moves to its inner edge, and the toggle's chevron mirrors.
- After a route change, move focus to `<main>` (`document.getElementById(mainId).focus()`) so keyboard and screen-reader users start at the new content.

## Guidelines
- Use it for the frame of an app with persistent navigation. For a landing page or a single form, leave it out.
- Put a vertical NavList in `sidebar` and the same items in a horizontal, stacked NavList in `mobileNav`. Five destinations or fewer fit a tab bar; for more, open a [Drawer](Drawer.md) from a menu button in `header` instead. See the [App shell guide](../app-shell.md).
- Give every NavList item an `icon` when the sidebar is `collapsible`: the rail shows only the icons.
- Keep the top bar to a few things side by side, and fold the rest into the account menu on phones.
- Set `data-theme` on the shell, or on its sidebar content, to give the frame its own theme.

## Surface
Matte throughout, with no WebGL: the sidebar sits on `ground-raised` with a `hairline` edge, and the top bar on a translucent `ground` with a blur. The metal belongs to the controls inside it, such as the NavList pill and the buttons in the top bar. Padding comes from `--ga-shell-header-padding` and `--ga-shell-main-padding`, and widths from `--ga-shell-sidebar-width` and `--ga-shell-collapsed-width`, set from the props. Under `[data-density="compact"]` the top bar is 48px tall and the page padding tightens to 20px. `minmax(0, 1fr)` on the page column lets a wide [DataTable](data-table.md) scroll inside the page instead of widening it.
