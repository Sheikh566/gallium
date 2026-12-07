# Gallium

[![npm](https://img.shields.io/npm/v/@sheikh566/gallium?color=8a8f98)](https://www.npmjs.com/package/@sheikh566/gallium)
[![license](https://img.shields.io/npm/l/@sheikh566/gallium?color=8a8f98)](LICENSE)
[![CI](https://github.com/Sheikh566/gallium/actions/workflows/ci.yml/badge.svg)](https://github.com/Sheikh566/gallium/actions/workflows/ci.yml)
[![minzipped size](https://img.shields.io/bundlephobia/minzip/@sheikh566/gallium?color=8a8f98)](https://bundlephobia.com/package/@sheikh566/gallium)

**[Live demo →](https://sheikh566.github.io/gallium/)** · [Figma file](https://www.figma.com/community/file/1711753021211306086/gallium-liquid-metal-react-components)

[![Gallium components reacting to the pointer: the reflected room turns, a segmented bead runs between options, toggles switch and a slider thumb is dragged](demo/hero.gif)](https://sheikh566.github.io/gallium/)

**Liquid metal, rendered.** Gallium is a React component library whose controls are drawn as liquid metal by one shared WebGL2 renderer. It has 35 components. Every one works by keyboard and falls back to flat CSS where WebGL2 is missing.

The name comes from element 31, which melts at 29.76 °C.

## Quick start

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

**Server rendering.** Importing Gallium on the server touches neither `window` nor `document`. The module starts with a `"use client"` directive, so it works in React Server Components setups such as the Next.js App Router. Components render plain HTML on the server. The renderer starts in the browser when the first metal component mounts.

### With a script tag (no build step)

```html
<link rel="stylesheet" href="dist/fonts.css">   <!-- optional: the three Google Fonts -->
<link rel="stylesheet" href="dist/tokens.css">
<link rel="stylesheet" href="dist/gallium.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script src="dist/gallium.js"></script>
```

```jsx
const { Pool, Button, Toggle } = window.Gallium;
```

`dist/gallium.js` reads React from `window.React` and sets `window.Gallium`. `dist/gallium.d.ts` types that global.

### Fonts

`fonts.css` loads the three typefaces (Unbounded, Instrument Sans, Geist Mono) from Google Fonts. Leave it out to self-host them or to keep pages free of third-party requests.

## Components

Controls a person presses or drags are metal. Text entry, panels and long content are matte.

**Inputs**

| Component | What it does |
| --- | --- |
| [`Button`](docs/components/Button.md) | Runs an action, or renders a link with `href`. `variant="quiet"` is matte, `shape="circle"` is an icon button, `alloy="gilt"` is gold. `loading`, `iconStart`, `iconEnd`. |
| [`Toggle`](docs/components/Toggle.md) | An on/off switch. A bead moves along a groove, and the groove turns gilt when on. |
| [`Segmented`](docs/components/Segmented.md) | One of a few options. A bead moves to the selected one, thinning as it stretches. |
| [`ToggleGroup`](docs/components/ToggleGroup.md) | Buttons that stay pressed, `type="single"` or `"multiple"`. Each pressed option holds a bead. |
| [`Slider`](docs/components/Slider.md) | One value (a bead with a metal trail) or a `[low, high]` range (two beads joined by metal), over native range inputs. `marks`, `snapToMarks`, `onChangeEnd`. |
| [`NumberInput`](docs/components/NumberInput.md) | A matte spinbutton with stepper buttons, clamping, `Intl` formatting and Page Up/Page Down steps. |
| [`Checkbox`](docs/components/Checkbox.md) | A native checkbox. The metal check mark draws along its stroke and retracts when cleared. |
| [`RadioGroup`](docs/components/RadioGroup.md) | Native radios. One bead moves between round wells. |
| [`Select`](docs/components/Select.md) | A field that opens a listbox. A bead marks the chosen option. Typeahead, and a hidden native `<select>` for forms. |
| [`TextField`](docs/components/TextField.md) | A matte text input with label, hint, error, `prefix` and `suffix`. |
| [`Textarea`](docs/components/Textarea.md) | A matte text area with `autoResize` and a character count, announced near the limit. |
| [`Field`](docs/components/Field.md) | Adds a label, hint and error to any one control, wired with `aria-describedby` and `aria-invalid`. |

**Overlays and feedback**

| Component | What it does |
| --- | --- |
| [`Menu`](docs/components/Menu.md) | A menu button with a matte panel; a bead follows the active item. Checkbox and radio items, group labels, typeahead, custom `trigger`. |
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

**Layout and navigation**

| Component | What it does |
| --- | --- |
| [`NavList`](docs/components/NavList.md) | The main navigation: links in a sidebar, drawer or tab bar. A metal thread lies in the current page's well and runs to the next. Works with any router. |
| [`Tabs`](docs/components/Tabs.md) | Tabs with a metal line that slides under the selected tab. Automatic or manual activation. |
| [`Accordion`](docs/components/Accordion.md) | Collapsible sections, single or multiple. Each header's bead grows when its section opens. |
| [`Card`](docs/components/Card.md) | A matte container with title, media and actions. Can be a link, and can carry one gallium drop. |
| [`Breadcrumbs`](docs/components/Breadcrumbs.md) | A trail of links. Long trails collapse the middle into an ellipsis button. |
| [`Pagination`](docs/components/Pagination.md) | Page buttons or links, with a bead on the current page. |
| [`Stepper`](docs/components/Stepper.md) | Step markers for a process; a metal line fills between them as it moves on. |
| [`ScrollArea`](docs/components/ScrollArea.md) | Native scrolling with gallium bead scrollbars that stretch as they follow the scroll. |
| [`Pool`](docs/components/Pool.md) | A hero surface with a lumpy rim and droplets that lean toward the pointer. |
| [`Glyph`](docs/components/Glyph.md) | Twelve inflated chrome shapes: sparkle, twinkle, star, burst, heart, petals, trefoil, chevron, blob, knot, ring, drop. |

Props, usage and guidelines for each component are in [`docs/components/`](docs/components/). Design guidance (principles, colour, type, spacing, motion, do and don't) is in [`docs/brand-book.md`](docs/brand-book.md). Colours and rules for charts drawn beside Gallium are in [`docs/charts.md`](docs/charts.md), and a sidebar, top bar and phone layout around a NavList are in [`docs/app-shell.md`](docs/app-shell.md).

## Conventions

Every component follows these rules:

- **Refs.** `ref` reaches the focusable native element (the `<input>`, `<button>`, `<textarea>` or `<dialog>`), or the outer element when there is none.
- **Attributes.** `id`, `className`, `style`, `data-*`, `aria-*` and event handlers pass through. Your handlers run alongside the component's own.
- **State.** Components expose `data-state` (for example `open`/`closed`, `checked`/`unchecked`, `on`/`off`, `active`/`inactive`) and `data-disabled` for styling.
- **Forms.** Controls that hold a value take `name`, `form`, `required` and `invalid`. They submit with a plain `<form>`; read them with `new FormData(form)`.
- **Collections as props.** Collections are passed as data (`options`, `items`, `tabs`, `steps`). There are no compound child components.

## App-wide defaults and words

`GalliumProvider` sets the default `alloy` and `size` for everything inside it. It also sets the built-in words screen readers hear ("Loading", "Close", "Page 3", "12 characters left"), for translation. Providers nest, and an inner one overrides only what it sets.

```jsx
import { GalliumProvider, Toaster, toast } from '@sheikh566/gallium';

<GalliumProvider size="sm" strings={{ close: 'Schließen', loading: 'Lädt' }}>
  <App />
  <Toaster />
</GalliumProvider>

toast.success('Batch sealed', { action: { label: 'Undo', onClick: unseal } });
toast.promise(save(batch), { loading: 'Saving batch', success: 'Batch saved', error: (e) => e.message });
```

## Theming

The metal reflects a studio set by these CSS tokens:

- `--env-zenith`: the ceiling. It sets how bright flat tops read, so it sets label contrast. Keep it within the ranges in `tokens.json`.
- `--env-wall`, `--env-key`, `--env-window`, `--env-shade`: walls, softbox, window, and the darks that give metal its contrast.
- `--gallium-f0`, `--gilt-f0`: the reflectance of each alloy.
- `--ground`: the page colour, which tells the renderer whether the theme is dark. The studio floor takes the nearest opaque background behind a component, else `--ground`.
- `--spring-lead`, `--spring-trail`, `--spring-press`, `--spring-room`: "stiffness damping" pairs for a moving bead's two ends, a press, and the reflected room. Set them on `:root`.
- `--focus-offset`, `--focus-offset-tight`, `--focus-offset-metal`: how far focus rings sit outside a control (3px, 2px, 4px).
- `--chart-1` to `--chart-6`: series colours for charts you draw yourself, in a fixed order checked for colour-blind readers in both themes. See [`docs/charts.md`](docs/charts.md).

`tokens.css` ships Daylight and Night. It follows `prefers-color-scheme`; pin a theme with `data-theme="light"` or `"dark"` on `<html>`. The renderer rereads tokens when the colour scheme or the `data-theme`, `class` or `style` of `<html>` changes. After any other token change, call `refreshTheme()`.

## Accessibility

- Native elements do the work. Real checkboxes, radios, range inputs, `<textarea>` and `<dialog>` sit under the metal, so forms, focus, keyboard and screen readers behave as usual.
- The custom widgets follow the WAI-ARIA Authoring Practices: Segmented (radio group), Menu (menu button), Select (select-only combobox), Tabs, Accordion, ToggleGroup, Tooltip, Popover and Drawer (modal dialog).
- Focus rings are drawn in the DOM above the metal: a solid 2px ring, 3px outside a control (2px for items packed in a row, 4px around liquid buttons).
- Text on metal has a contrast of 7:1 or better in both themes, with help from a soft halo.
- Status colours are teal and orange, so success and error never depend on telling red from green. They always come with a word.
- `prefers-reduced-motion` snaps springs, turns off ripples and holds the reflected room still. The metal still renders.

## Browser support

Metal needs WebGL2, which current Chrome, Edge, Firefox and Safari support. Without it, every component falls back to a flat, legible fill, and `supported()` returns false.

- Tooltip, Popover, Menu and Select panels are positioned with [Floating UI](https://floating-ui.com), the package's one dependency. The browser script bundles it.
- The renderer recovers from a lost graphics context and redraws when the display's pixel density changes.
- It skips surfaces that are off screen and caps each surface at about 1.8 megapixels.
- On metal-heavy pages, `setRoomTracking(false)` stops the reflected room turning with the pointer.

`supported`, `setRoomTracking` and `refreshTheme` are named exports of the module and properties of `window.Gallium`.

## Performance

- **Download.** The ES module is about 41 KB minified and gzipped, plus `@floating-ui/dom` (about 6 KB) and `gallium.css` (about 12 KB). React is a peer dependency.
- **One GPU context.** Every metal surface on the page shares one WebGL2 context, so 50 buttons still use a single context.
- **Idle is free.** Frames run only while something on screen moves. A still page draws nothing.
- **Scaled to fit.** Surfaces that are off screen are skipped, each surface is capped at about 1.8 megapixels, and the context asks for the low-power GPU.
- **Your controls.** `setRoomTracking(false)` stops the reflected room following the pointer on metal-heavy pages. `prefers-reduced-motion` holds the room still too.

## When to use Gallium

Gallium is a good fit when the interface is part of the brand:

- landing pages, launch pages and product heroes
- settings panels, control surfaces and dashboards with a handful of controls
- creative tools, music and hardware apps, and anything that should feel physical

Pick a plain component library instead when:

- a screen has hundreds of controls, such as a dense data-entry form or a spreadsheet
- most of your users are on low-end phones, where any WebGL costs battery
- you need components Gallium doesn't have yet (see [Status](#status))

You can mix them: use Gallium for the few controls people should notice, and plain components for the rest. The [brand book](docs/brand-book.md) calls this *limited metal*: a page that is mostly metal stops looking like metal.

## How it works

One offscreen WebGL2 context renders every metal surface and copies each region into the component's own canvas. Frames run only while something on screen moves. Each pixel goes through five steps:

1. **Shape.** The component describes its metal as up to eight 2D signed-distance primitives: rounded boxes, capsules, stars, hearts, metaball blobs, rings, drops, ellipses, vesicas and tapered arms. A smooth union joins them, so nearby drops grow a neck. A smooth subtraction cuts holes, such as a knot's.
2. **Height.** The distance field becomes a height field. *Puddle* surfaces have a quarter-circle meniscus and a flat top, so labels sit on level metal. *Inflated* glyphs rise with the square root of distance, which gives creased ridges along a star's arms and the tube of a ring. Rim lumps, a slight sag and press ripples are added on top.
3. **Normal.** Finite differences of the height give the surface normal.
4. **Reflection.** The view ray reflects into a procedural studio: a ceiling, a softbox, a paned window, soft wall bands, black flags, and a floor tinted by whatever the metal sits on. It is weighted by Schlick Fresnel for a metal and ACES tone-mapped.
5. **Motion.** Springs move every primitive. A moving bead's leading and trailing edges use different springs, so it stretches, overshoots and settles.

## Project layout

```
src/        TypeScript sources
  renderer/   shaders, the shared WebGL2 engine, springs, colour parsing, React hooks
  components/ one file per component, plus the Glyph shape builders
test/       Vitest unit tests and Testing Library + axe tests (run with and without WebGL2)
dist/       index.mjs (ES module), gallium.js (browser script), index.d.ts and gallium.d.ts (types): built from src/
            gallium.css, fonts.css, tokens.css, tokens.json: hand-written, edited in place
docs/       brand-book.md, charts.md, app-shell.md and one guide per component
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

## Status

Version 0.3.0 adds 17 components, `GalliumProvider` and `toast()`, collision-aware positioning for every floating panel, and the shared conventions above across all 33 components. [`CHANGELOG.md`](CHANGELOG.md) lists the changes that can affect existing code.

Not yet supported:

- Combobox (autocomplete), date picker and table
- submenus, and menus long enough to scroll
- a vertical slider
- full right-to-left support (new components use logical CSS properties, but not every older one has been checked)

A toast's buttons can't be pressed while a modal Dialog or Drawer is open. The toast shows above the modal, but the browser makes everything outside the modal inert.

## Contributing

Bug reports, component requests and pull requests are welcome. [`CONTRIBUTING.md`](CONTRIBUTING.md) covers what to include and how to run the tests.

## License

MIT. See [`LICENSE`](LICENSE).
