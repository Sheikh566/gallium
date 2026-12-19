# Gallium

[![npm](https://img.shields.io/npm/v/@sheikh566/gallium?color=8a8f98)](https://www.npmjs.com/package/@sheikh566/gallium)
[![license](https://img.shields.io/npm/l/@sheikh566/gallium?color=8a8f98)](LICENSE)
[![CI](https://github.com/Sheikh566/gallium/actions/workflows/ci.yml/badge.svg)](https://github.com/Sheikh566/gallium/actions/workflows/ci.yml)
[![minzipped size](https://img.shields.io/bundlephobia/minzip/@sheikh566/gallium?color=8a8f98)](https://bundlephobia.com/package/@sheikh566/gallium)

**[Live demo →](https://galliumui.dev/)** · [Docs](https://galliumui.dev/docs/) · [Example dashboard](https://galliumui.dev/examples/dashboard/) · [Figma file](https://www.figma.com/community/file/1711753021211306086/gallium-liquid-metal-react-components)

[![One silver drop becomes a button, then rolls into a toggle, stretches across a segmented control, draws a checkbox and fills a progress bar, before the Night components and the npm install line](demo/hero.webp)](https://galliumui.dev/)

> [!NOTE]
> Gallium is in preview. Props and tokens may still change before 1.0. If something looks wrong or runs slowly, use **Report a problem** on [galliumui.dev](https://galliumui.dev/) or [open an issue](https://github.com/Sheikh566/gallium/issues/new/choose).

**Liquid metal, rendered.** Gallium is a React component library whose controls are drawn as liquid metal by one shared WebGL2 renderer. It has 42 components, from buttons and toggles to a data table, a date range picker, a command palette and an app shell. Every one works by keyboard and falls back to flat CSS where WebGL2 is missing, and a whole app or any part of it can switch to a flat, matte look with one prop.

CSS tokens set the metal: the alloy, its finish and film, the studio it reflects, the rim depth and the motion. Seven alloys, five studios and five ready-made looks ship with it, and an app that changes nothing looks as it always has. See [Customizing the metal](docs/customizing-metal.md).

The name comes from element 31, which melts at 29.76 °C.

## Quick start

For an AI agent: point it at [llms.txt](https://galliumui.dev/llms.txt), and see [AI agents](https://galliumui.dev/docs/ai-agents).

### With a bundler (npm)

```bash
npm install @sheikh566/gallium
```

```jsx
import { Pool, Button, Toggle } from '@sheikh566/gallium';
import '@sheikh566/gallium/fonts.css'; // optional: the three Google Fonts
import '@sheikh566/gallium/tokens.css';
import '@sheikh566/gallium/gallium.css';

function Panel() {
  return (
    <>
      <Pool droplets={3}>
        <div className="text-label">Melting point</div>
        <div className="text-display">29.8</div>
        <div className="text-data">°C · liquid in your hand</div>
      </Pool>
      <Button onClick={() => pour()}>Start pour</Button>
      <Toggle defaultChecked>Auto-calibrate</Toggle>
    </>
  );
}
```

The package is an ES module. React 18 or later is a peer dependency, and types are included. The design tokens are also available as data: `import tokens from '@sheikh566/gallium/tokens.json'`.

**Next to Tailwind v4 or shadcn/ui**, load `tokens.prefixed.css` instead of `tokens.css`. Every name in it carries the `ga-` prefix (`--ga-ink`, `.ga-text-body`), so nothing collides with your theme. See [Theming and integration](docs/theming-and-integration.md).

**One component at a time.** Each component has its own entry point, named in kebab-case:

```js
import { TextField } from '@sheikh566/gallium/text-field';
import { Button } from '@sheikh566/gallium/button';
import { DataTable } from '@sheikh566/gallium/data-table';
import { GalliumProvider } from '@sheikh566/gallium/provider';
```

Matte components without a floating panel (TextField, Textarea, Field, NumberInput, Skeleton, Breadcrumbs, AppShell, Stat, EmptyState) pull in no WebGL shader and no Floating UI. However many entry points a page imports, it still has one renderer and one WebGL2 context.

**CSS for just those components.** Instead of `gallium.css`, load `base.css` once and one stylesheet per component:

```js
import '@sheikh566/gallium/tokens.css';
import '@sheikh566/gallium/css/base.css';
import '@sheikh566/gallium/css/text-field.css';
import '@sheikh566/gallium/css/button.css';
```

Some files build on others (`select.css` needs `text-field.css`, for example); the first comment in each file says what it needs. See [Per-component CSS](docs/theming-and-integration.md#per-component-css).

**Server rendering.** Importing Gallium on the server touches neither `window` nor `document`. The module starts with a `"use client"` directive, so it works in React Server Components setups such as the Next.js App Router. Components render plain HTML on the server. The renderer starts in the browser when the first metal component mounts.

### With a script tag (no build step)

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@sheikh566/gallium@0.8/dist/fonts.css">   <!-- optional: the three Google Fonts -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@sheikh566/gallium@0.8/dist/tokens.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@sheikh566/gallium@0.8/dist/gallium.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@sheikh566/gallium@0.8/dist/gallium.js"></script>
```

```jsx
const { Pool, Button, Toggle } = window.Gallium;
```

jsDelivr serves these files from the npm package, and `@0.8` follows patch releases. To host them yourself, copy them from the package's `dist/` folder.

`gallium.js` reads React from `window.React` and `window.ReactDOM`, and sets `window.Gallium`. `dist/gallium.d.ts` types that global.

### Fonts

`fonts.css` loads the three typefaces (Unbounded, Instrument Sans, Geist Mono) from Google Fonts. Leave it out to self-host them or to keep pages free of third-party requests.

## Components

Controls a person presses or drags are metal. Text entry, panels and long content are matte.

**Inputs**

| Component | What it does |
| --- | --- |
| [`Button`](docs/components/Button.md) | Runs an action, or renders a link with `href`. `variant="quiet"` is matte, `shape="circle"` is an icon button, `alloy` picks the metal (`"gilt"` is gold). `loading`, `iconStart`, `iconEnd`. |
| [`Toggle`](docs/components/Toggle.md) | An on/off switch. A bead moves along a groove, and the groove turns gilt when on. |
| [`Segmented`](docs/components/Segmented.md) | One of a few options. A bead moves to the selected one, thinning as it stretches. |
| [`ToggleGroup`](docs/components/ToggleGroup.md) | Buttons that stay pressed, `type="single"` or `"multiple"`. Each pressed option holds a bead. |
| [`Slider`](docs/components/Slider.md) | One value (a bead with a metal trail) or a `[low, high]` range (two beads joined by metal), over native range inputs. `marks`, `snapToMarks`, `onChangeEnd`. |
| [`NumberInput`](docs/components/NumberInput.md) | A matte spinbutton with stepper buttons, clamping, `Intl` formatting and Page Up/Page Down steps. |
| [`Checkbox`](docs/components/Checkbox.md) | A native checkbox. The metal check mark draws along its stroke and retracts when cleared. |
| [`RadioGroup`](docs/components/RadioGroup.md) | Native radios. One bead moves between round wells. |
| [`Select`](docs/components/Select.md) | A field that opens a listbox. A bead marks the chosen option. Typeahead, a hidden native `<select>` for forms, and `renderOption` for custom rows. |
| [`Combobox`](docs/components/combobox.md) | A text field that filters a matte list as you type; a bead follows the active option. One value or several as tags, server-side search, `clearable`, `renderOption`. |
| [`DateRangePicker`](docs/components/date-range-picker.md) | A field that opens a calendar for one date or a range. A bead marks each picked day, and metal joins the two ends of a range. Presets, `min`/`max`, locales and ISO values free of time zones. |
| [`TextField`](docs/components/TextField.md) | A matte text input with label, hint, error, `prefix` and `suffix`. |
| [`Textarea`](docs/components/Textarea.md) | A matte text area with `autoResize` and a character count, announced near the limit. |
| [`Field`](docs/components/Field.md) | Adds a label, hint and error to any one control, wired with `aria-describedby` and `aria-invalid`. |

**Overlays and feedback**

| Component | What it does |
| --- | --- |
| [`Menu`](docs/components/Menu.md) | A menu button with a matte panel; a bead follows the active item. Checkbox and radio items, group labels, typeahead, custom `trigger`, `renderItem`. Long menus scroll. |
| [`CommandPalette`](docs/components/command-palette.md) | A modal search over grouped commands, opened with Cmd+K or Ctrl+K. A bead follows the active command. Keywords, shortcuts, server-side search. |
| [`Popover`](docs/components/Popover.md) | A matte panel anchored to a trigger, with a bead on the edge that faces it. |
| [`Tooltip`](docs/components/Tooltip.md) | A short label on hover and focus, on a small puddle with one bead. Flips and shifts to stay on screen. |
| [`Dialog`](docs/components/Dialog.md) | A native modal `<dialog>` that opens out of a drop; `surface="matte"` suits longer content. `role="alertdialog"`, sizes, uncontrolled `trigger`. |
| [`Drawer`](docs/components/Drawer.md) | A modal matte panel that slides in from an edge, with a metal line along its inner edge. |
| [`Toast`](docs/components/Toast.md) and [`Toaster`](docs/components/Toaster.md) | Notices that land as a drop and spread out. `toast()` queues and times them out; `toast.promise` turns a loading toast into success or error. |
| [`Alert`](docs/components/Alert.md) | An inline matte notice on an oxide wash, with a title, an action and a close button. |
| [`Progress`](docs/components/Progress.md) | A groove that fills with metal. Indeterminate progress shows drops that merge and split. |
| [`Spinner`](docs/components/Spinner.md) | Three orbiting droplets that merge and pull apart. |
| [`Skeleton`](docs/components/Skeleton.md) | Matte placeholder lines, blocks or discs with a slow shimmer. |
| [`Badge`](docs/components/Badge.md) | A matte status chip with a gallium bead for its dot. |
| [`Avatar`](docs/components/Avatar.md) | A picture, or initials when there is none, with an optional status bead. |

**Layout, navigation and data**

| Component | What it does |
| --- | --- |
| [`AppShell`](docs/components/app-shell.md) | The matte frame of a dashboard: a skip link, a sidebar that collapses to a rail, a sticky top bar, the main landmark and a bottom tab bar on phones. Right-to-left ready, no WebGL. |
| [`NavList`](docs/components/NavList.md) | The main navigation: links in a sidebar, drawer or tab bar. A metal pill covers the current page and slides to the next. Works with any router through `renderLink`. |
| [`DataTable`](docs/components/data-table.md) | A matte table on a native `<table>`: sortable columns, row selection with bulk actions, a toolbar, loading and empty states, pagination, a pinned actions column and windowing for long lists. |
| [`Stat`](docs/components/stat.md) | A KPI tile: a label, a figure in tabular numbers, a delta with an oxide tone and an arrow, a hint, an icon and a sparkline slot. `loading` skeletons, three sizes, tightens with compact density. |
| [`EmptyState`](docs/components/empty-state.md) | A placeholder for no data, no results or a failed load: a heading, a description, an icon and up to two actions. `tone="rust"` announces an error as an alert, next to its Retry. |
| [`Tabs`](docs/components/Tabs.md) | Tabs with a metal line that slides under the selected tab. Automatic or manual activation. |
| [`Accordion`](docs/components/Accordion.md) | Collapsible sections, single or multiple. Each header's bead grows when its section opens. |
| [`Card`](docs/components/Card.md) | A matte container with title, media and actions. Can be a link, and can carry one gallium drop. |
| [`Breadcrumbs`](docs/components/Breadcrumbs.md) | A trail of links. Long trails collapse the middle into an ellipsis button. |
| [`Pagination`](docs/components/Pagination.md) | Page buttons or links, with a bead on the current page. |
| [`Stepper`](docs/components/Stepper.md) | Step markers for a process; a metal line fills between them as it moves on. |
| [`ScrollArea`](docs/components/ScrollArea.md) | Native scrolling with gallium bead scrollbars that stretch as they follow the scroll. |
| [`Pool`](docs/components/Pool.md) | A hero surface with a lumpy rim and droplets that lean toward the pointer. |
| [`Glyph`](docs/components/Glyph.md) | Twelve inflated chrome shapes: sparkle, twinkle, star, burst, heart, petals, trefoil, chevron, blob, knot, ring, drop. |

Props, usage and guidelines for each component are in [`docs/components/`](docs/components/). Scoped themes, CSS layers, Tailwind and shadcn/ui, styling hooks and flat mode are in [`docs/theming-and-integration.md`](docs/theming-and-integration.md). Looks, alloys, studios, rim depth and motion are in [`docs/customizing-metal.md`](docs/customizing-metal.md). Design guidance (principles, colour, type, spacing, motion, do and don't) is in [`docs/brand-book.md`](docs/brand-book.md). Colours and rules for charts drawn beside Gallium are in [`docs/charts.md`](docs/charts.md), and layouts for a sidebar, top bar and phone around a NavList are in [`docs/app-shell.md`](docs/app-shell.md).

## Conventions

Every component follows these rules:

- **Refs.** `ref` reaches the focusable native element (the `<input>`, `<button>`, `<textarea>` or `<dialog>`), or the outer element when there is none.
- **Attributes.** `id`, `className`, `style`, `data-*`, `aria-*` and event handlers pass through. Your handlers run alongside the component's own.
- **State.** Components expose `data-state` (for example `open`/`closed`, `checked`/`unchecked`, `on`/`off`, `active`/`inactive`) and `data-disabled` for styling.
- **Forms.** Controls that hold a value take `name`, `form`, `required` and `invalid` (ToggleGroup: `name` and `form` only). They submit with a plain `<form>`; read them with `new FormData(form)`.
- **Collections as props.** Collections are passed as data (`options`, `items`, `tabs`, `steps`, `columns`). There are no compound child components.
- **Custom rows.** Where a row needs more than a label, a render prop draws it and Gallium keeps the roles, keyboard and metal: `Select` and `Combobox` take `renderOption(option, { selected, active })`, `Menu` takes `renderItem(item, { active, checked })`, and `NavList` takes `renderLink(item, props)` for your router's link.
- **Disabled fieldsets.** A `<fieldset disabled>` disables the native controls inside it, and the metal follows: Button, Toggle, Checkbox, RadioGroup and Slider dim, stop animating presses and set `data-disabled`, then come back when the fieldset is enabled.

## App-wide defaults, words and flat mode

`GalliumProvider` sets defaults for everything inside it. Providers nest, and an inner one overrides only what it sets.

| Prop | Default | What it does |
| --- | --- | --- |
| `alloy` | the scope's `--alloy` | The default alloy of components that take `alloy`: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or your own. `--alloy` in CSS reaches every metal surface. |
| `size` | `"md"` | The default control size, `"sm"`, `"md"` or `"lg"`. |
| `strings` | English | The components' built-in words, for translation: "Loading", "Close", "Page 3", the DataTable's "Select all rows", the Combobox's "Clear selection", the DateRangePicker's "Previous month" and presets, the CommandPalette's placeholder. |
| `mode` | `"metal"` | `"flat"` gives every surface inside its matte CSS look and never starts WebGL. |
| `roomTracking` | `true` | `false` stops surfaces inside from redrawing as the pointer turns the reflected room. |
| `density` | `"comfortable"` | `"compact"` tightens every component inside: DataTable reads it in JavaScript, and the provider sets `data-density` for the CSS. |

```jsx
import { GalliumProvider, Toaster, toast } from '@sheikh566/gallium';

<GalliumProvider size="sm" strings={{ close: 'Schließen', loading: 'Lädt', selectAllRows: 'Alle Zeilen auswählen', noResults: 'Keine Ergebnisse' }}>
  <App />
  <Toaster />
</GalliumProvider>

toast.success('Batch sealed', { action: { label: 'Undo', onClick: unseal } });
toast.promise(save(batch), { loading: 'Saving batch', success: 'Batch saved', error: (e) => e.message });
```

**Flat mode is first-class.** Wrap a dense screen, a low-power device or a "reduce effects" setting in `mode="flat"`. Every state still shows, and no WebGL context is created. A nested provider can switch one region back:

```jsx
<GalliumProvider mode="flat">
  <Dashboard />
  <GalliumProvider mode="metal">
    <Button onClick={pour}>Start pour</Button>
  </GalliumProvider>
</GalliumProvider>

<GalliumProvider roomTracking={false} density="compact">
  <DataTable caption="Batches" columns={columns} data={rows} selectable />
</GalliumProvider>
```

**One density prop.** `<GalliumProvider density="compact">` drives both the JavaScript context and the CSS: it wraps its children in a `display: contents` element with `data-density="compact"`, so controls inside become 36px, table rows 36px and card padding 16px, without a second attribute and without touching your layout. Outside a provider, `data-density="compact"` on any element does the same for the CSS.

**No blank first paint.** Server-rendered metal shows its flat fill (a solid `--env-zenith` surface with an edge ring and a readable label, then, once it mounts, the alloy's `-flat` colour or the metal's own flat top where the label needs it) until the renderer draws it. The renderer then sets `data-ga-painted` on the surface. Hydration never shows an empty control.

**Toasts over modals stay interactive.** While a modal Dialog, Drawer or CommandPalette is open, the Toaster renders inside that `<dialog>`, so a toast's Undo and Dismiss buttons can be pressed without closing the modal.

## Theming

The metal reflects a studio set by these CSS tokens:

- `--env-zenith`: the ceiling. In the loft and aurora studios it sets how bright flat tops read, so it sets label contrast. Keep it within the ranges in `tokens.json`.
- `--env-wall`, `--env-key`, `--env-window`, `--env-shade`: walls, softbox, window, and the darks that give metal its contrast.
- `--studio`: the room the metal reflects, `loft` (default), `noir`, `horizon`, `aurora` or `neon`. `--env-accent` and `--env-accent-2` colour the lights of every studio except the loft. Noir, horizon and neon are dark rooms in both themes, so labels there switch to `--ink-on-dark` by day too.
- `--alloy`: the default alloy of a scope, `gallium` unless set. It reaches every metal surface without an alloy of its own.
- `--<name>-f0`, `--<name>-finish`, `--<name>-film`: an alloy's colour, its finish from mirror (0) to satin (1), and its iridescent film from none (0) to strong (1). Any name with an `-f0` is an alloy. `--<name>-flat` and `--on-<name>` optionally set its flat fill and label colour.
- `--meniscus-scale`: rim width on every surface, from 0.6 to 1.5 (default 1). A puddle's rim height scales with it; a Glyph's dome grows with its square root.
- `--viscosity`: the speed of every liquid spring, from 0.5 (fast) to 2 (slow), default 1. Read from `:root` only.
- `--ink-on-dark`, `--ink-on-light`: the label inks the renderer switches to when `--ink` would fall below 7:1 on the metal.
- `--ground`: the page colour, which tells the renderer whether the theme is dark. The studio floor takes the nearest opaque background behind a component, else `--ground`.
- `--spring-lead`, `--spring-trail`, `--spring-press`, `--spring-room`: "stiffness damping" pairs for a moving bead's two ends, a press, and the reflected room. Set them on `:root`.
- `data-look` with `looks.css`: five ready-made looks (`noir`, `holo`, `pearl`, `forge`, `mercury`) that set the alloy, studio, accents, rim depth and motion together.
- `--focus-offset`, `--focus-offset-tight`, `--focus-offset-metal`: how far focus rings sit outside a control (3px, 2px, 4px).
- `--chart-1` to `--chart-6`: series colours for charts you draw yourself, in a fixed order checked for colour-blind readers in both themes. See [`docs/charts.md`](docs/charts.md).

`tokens.css` ships Daylight and Night. It follows `prefers-color-scheme`; pin a theme with `data-theme="light"` or `"dark"` on `<html>`, or on any element to theme just that region. Regions nest both ways (a light card on a dark page, a dark panel on a light one), and the metal in each region reflects that region's studio. The renderer reads metal tokens from the nearest `[data-theme]` or `[data-look]` element, else `<html>`. It rereads them when the colour scheme changes, when `data-theme` or `data-look` changes on any element, or when the `class` or `style` of `<html>` or of a region that lights a surface changes. After any other token change, call `refreshTheme()`.

**CSS layers.** Every rule sits in `@layer gallium.tokens, gallium.components`, so your unlayered CSS overrides Gallium without `!important`. With Tailwind v4, declare the order once and load the prefixed tokens:

```css
@layer theme, base, gallium, components, utilities;
@import "tailwindcss";
@import "@sheikh566/gallium/tokens.prefixed.css";
@import "@sheikh566/gallium/gallium.css";
```

**Styling hooks.** Public custom properties replace reaching into class names: `--ga-control-height`, `--ga-card-padding`, `--ga-table-cell-padding`, `--ga-table-row-height`, `--ga-menu-max-height` and others, plus `[data-density="compact"]`. [Theming and integration](docs/theming-and-integration.md) lists them all, with shadcn/ui and custom theme recipes.

## Accessibility

- Native elements do the work. Real checkboxes, radios, range inputs, `<textarea>` and `<dialog>` sit under the metal, so forms, focus, keyboard and screen readers behave as usual.
- The custom widgets follow the WAI-ARIA Authoring Practices: Segmented (radio group), Menu (menu button), Select (select-only combobox), Combobox (list autocomplete), DateRangePicker (date grid in a dialog), CommandPalette (combobox in a modal dialog), Tabs, Accordion, ToggleGroup, Tooltip, Popover and Drawer (modal dialog). DataTable is a native `<table>` with `aria-sort`. AppShell gives a page its skip link and its `aside`, `header` and `main` landmarks.
- Focus rings are drawn in the DOM above the metal: a solid 2px ring, 3px outside a control (2px for items packed in a row, 4px around liquid buttons).
- Text on metal has a contrast of 7:1 or better in both themes, with help from a soft halo. The browser suite measures it on rendered pixels in Chromium, Firefox and WebKit: about 10:1 on Daylight and 9:1 on Night under a liquid Button's label, before the halo.
- On other alloys and studios the renderer picks the label ink per surface: `--ink` where it reaches 7:1, else `--ink-on-dark` or `--ink-on-light`. Every built-in alloy in the default studio, and every look, is tested to 7:1 in both themes (gilt holds at least 6:1 at the corners of a large surface with the room turned far, as before). For an alloy of your own, the console warns when no ink reaches 4.5:1.
- Status colours are teal and orange, so success and error never depend on telling red from green. They always come with a word.
- `prefers-reduced-motion` snaps springs, turns off ripples and holds the reflected room still. The metal still renders.

## Browser support

Metal needs WebGL2, which current Chrome, Edge, Firefox and Safari support. Without it, every component falls back to a flat, legible fill, and `supported()` returns false.

- Tooltip, Popover, Menu, Select, Combobox and DateRangePicker panels are positioned with [Floating UI](https://floating-ui.com), the package's one dependency. The browser script bundles it.
- The renderer recovers from a lost graphics context and redraws when the display's pixel density changes.
- It skips surfaces that are off screen and caps each surface at about 1.8 megapixels.
- On metal-heavy pages, `setRoomTracking(false)` stops the reflected room turning with the pointer.

`supported`, `setRoomTracking` and `refreshTheme` are named exports of the module and properties of `window.Gallium`.

A Playwright suite (`test/browser/`) runs the real thing in Chromium, Firefox and WebKit: rendered contrast, nested overlays and focus, toasts over modals, a 375px phone viewport, right-to-left, `<fieldset disabled>`, WebGL context loss and restore, first paint before hydration, forced colours, reduced motion and both colour schemes. CI runs it on every push and pull request, one job per engine, as a release gate: nothing is released until all three engines pass.

## Performance

- **Download.** Import only what you use: the package is tree-shakable and every component has its own entry point (`@sheikh566/gallium/text-field`). Matte components without a floating panel carry neither the renderer nor `@floating-ui/dom`. React is a peer dependency.
- **One GPU context.** Every metal surface on the page shares one WebGL2 context, so 50 buttons still use a single context.
- **Idle is free.** Frames run only while something on screen moves. A still page draws nothing.
- **Scaled to fit.** Surfaces that are off screen are skipped, each surface is capped at about 1.8 megapixels, and the context asks for the low-power GPU.
- **Your controls.** `<GalliumProvider roomTracking={false}>` stops the reflected room following the pointer in one region, and `setRoomTracking(false)` on the whole page. `mode="flat"` turns the renderer off for a region. `prefers-reduced-motion` holds the room still too.

## When to use Gallium

Gallium is a good fit when the interface is part of the brand:

- landing pages, launch pages and product heroes
- settings panels, control surfaces and dashboards with a handful of controls
- creative tools, music and hardware apps, and anything that should feel physical

Dense screens work too: put tables and long forms in `mode="flat"` or `roomTracking={false}` regions, and keep the metal for the controls that matter.

Pick a plain component library instead when:

- the whole product is dense data entry or a spreadsheet, with almost nothing that should feel physical
- you need components Gallium doesn't have yet (see [Status](#status))

You can mix them: use Gallium for the few controls people should notice, and plain components for the rest. The [brand book](docs/brand-book.md) calls this *limited metal*: a page that is mostly metal stops looking like metal.

## How it works

One offscreen WebGL2 context renders every metal surface and copies each region into the component's own canvas. Frames run only while something on screen moves. Each pixel goes through five steps:

1. **Shape.** The component describes its metal as up to eight 2D signed-distance primitives: rounded boxes, capsules, stars, hearts, metaball blobs, rings, drops, ellipses, vesicas and tapered arms. A smooth union joins them, so nearby drops grow a neck. A smooth subtraction cuts holes, such as a knot's.
2. **Height.** The distance field becomes a height field. *Puddle* surfaces have a quarter-circle meniscus and a flat top, so labels sit on level metal. `--meniscus-scale` widens or narrows the meniscus. *Inflated* glyphs rise with the square root of distance, which gives creased ridges along a star's arms and the tube of a ring. Rim lumps, a slight sag and press ripples are added on top.
3. **Normal.** Finite differences of the height give the surface normal.
4. **Reflection.** The view ray reflects into one of five procedural studios. The default loft has a ceiling, a softbox, a paned window, soft wall bands, black flags, and a floor tinted by whatever the metal sits on. A satin finish blurs the reflection. It is weighted by Schlick Fresnel with the alloy's colour, tinted by its thin film, and ACES tone-mapped.
5. **Motion.** Springs move every primitive. A moving bead's leading and trailing edges use different springs, so it stretches, overshoots and settles. `--viscosity` makes every spring faster or slower.

## Project layout

```
src/        TypeScript sources
  renderer/   shaders, the shared WebGL2 engine, springs, colour parsing, React hooks
  components/ one file per component, plus the Glyph shape builders
test/       Vitest unit tests and Testing Library + axe tests (run with and without WebGL2)
  browser/    Playwright specs and harness.html, run in real Chromium, Firefox and WebKit
dist/       index.mjs (ES module), gallium.js (browser script), index.d.ts and gallium.d.ts (types): built from src/
            gallium.css, fonts.css, tokens.json: hand-written, edited in place
            tokens.css, tokens.prefixed.css, looks.css, looks.prefixed.css: generated from tokens.json
  css/        base.css and one stylesheet per component, generated from gallium.css
docs/       brand-book.md, theming-and-integration.md, customizing-metal.md, charts.md, app-shell.md and one guide per component
demo/       index.html, the live showcase (open it directly or serve the folder); it loads dist/gallium.js
```

## Development

```bash
npm install
```

```bash
npm test
```

```bash
npm run build
```

`npm test` runs:

- unit tests for the springs, colour parsing and Glyph shapes
- a server-rendering test
- keyboard, ARIA and axe-core checks for every component, once with a WebGL2 context and once without (the `.ga-flat` fallback)

`npm run build` writes `dist/index.mjs`, `dist/gallium.js` and the type declarations. Commit the built files: the demo and script-tag users load them from the repository. `npm run typecheck` checks the sources and tests.

The browser suite needs a build, Playwright and the three engines. Playwright is not a dependency, so install it without saving:

```bash
npm run build
npm install --no-save @playwright/test
npx playwright install
npx playwright test                      # or --project=chromium
```

It serves the repository with a tiny built-in Node server and opens `test/browser/harness.html`. CI runs the same suite in all three engines on every push and pull request.

## Status

Gallium is in `0.x` and has the 42 components above, the newest being `AppShell`, `Stat` and `EmptyState`, plus `GalliumProvider` and `toast()`. [`CHANGELOG.md`](CHANGELOG.md) lists every change that can affect existing code.

Not yet supported:

- submenus
- a vertical slider
- a time picker
- a full right-to-left audit of every component (new components use logical CSS properties throughout, and the browser suite checks right-to-left layouts)

## Stability

**Stable, under semver:**

- every exported component, its documented props and their defaults, and what `ref` reaches
- `GalliumProvider` props and `GalliumStrings` keys, `useGallium()`, `toast()` and its methods, `supported()`, `setRoomTracking()` and `refreshTheme()`
- the exported TypeScript types
- the package entry points: the root, each component's kebab-case subpath, `tokens.css`, `tokens.prefixed.css`, `tokens.json`, `looks.css`, `looks.prefixed.css`, `gallium.css`, `css/base.css` and each component's `css/<name>.css`, `fonts.css` and `gallium.js`
- token names, look names, and the CSS layer names `gallium.tokens` and `gallium.components`
- the documented styling hooks: the `--ga-*` hook properties, `data-theme`, `data-look`, `data-density`, `data-state`, `data-disabled`, `data-invalid`, `data-ga-painted`, `data-ga-ink`, `--ga-on-metal`, `--ga-metal-fill`, `.ga-flat` and the `.text-*` / `.ga-text-*` classes
- what a form submits: field names and value formats, such as DateRangePicker's `start/end`

**Not covered:** internal class names and DOM structure beyond the documented roles and hooks, the exact pixels of the metal (shader, studio and spring tuning can be refined as long as labels stay at 7:1 or better), token values, and default English wording.

**A breaking change** is removing or renaming any of the stable items, changing a default so existing code behaves differently, changing what `ref` points to or what a form submits, changing the meaning of a `data-state` value, raising the minimum React version, or dropping a browser engine.

Until 1.0, breaking changes ship only in minor releases (`0.x.0`) and are listed under "Changes that can affect existing code" in the changelog. Patch releases never break.

**Road to 1.0.0:**

1. API review of all 42 components for consistent names, with deprecations (not removals) shipped in one last `0.x` release. Started: DataTable's `clientSort` is deprecated in favour of `manualSort`.
2. ~~The browser suite green in Chromium, Firefox and WebKit, including forced colours, right-to-left and the phone viewport, and wired into CI.~~ Done: CI runs it in all three engines on every push and pull request, as a release gate.
3. A right-to-left and translation pass over every component. Translation is done: every built-in word comes from `GalliumProvider` strings. The right-to-left audit of the older components remains.
4. Submenus and a vertical slider, or a written decision to leave them for after 1.0.
5. Then `1.0.0`, with the API above frozen under semver.

## Contributing

Bug reports, component requests and pull requests are welcome. [`CONTRIBUTING.md`](CONTRIBUTING.md) covers what to include and how to run the tests.

## License

MIT. See [`LICENSE`](LICENSE).
