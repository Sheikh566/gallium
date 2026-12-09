# Theming and integration

This guide covers how Gallium's CSS fits into an existing app: themes scoped to part of a page, CSS cascade layers, Tailwind v4 and shadcn/ui next to Gallium, the public styling hooks, density, the flat mode for dense screens, translations, and loading only the CSS and JavaScript you use. To change the metal itself (its alloy, studio, rims and motion), see [Customizing the metal](customizing-metal.md).

## The two token files

Load one of them, then `gallium.css`.

| File | Names | Use it when |
| --- | --- | --- |
| `@sheikh566/gallium/tokens.css` | `--ink` and `--ga-ink`, `.text-body` | Gallium is your design system, or nothing else on the page defines tokens. |
| `@sheikh566/gallium/tokens.prefixed.css` | `--ga-ink` only, `.ga-text-body` | Next to Tailwind v4, shadcn/ui or another design system. Nothing in it can collide with `--radius`, `--font-sans`, `--chart-1` or `.text-*`. |

`gallium.css` reads every token as `var(--ga-name, var(--name))`, and the renderer reads both names too, so components look the same with either file. Override whichever name your file defines.

The optional looks come in the same two forms: `looks.css` goes with `tokens.css`, and `looks.prefixed.css` with `tokens.prefixed.css`. See [Pick a look](customizing-metal.md#pick-a-look).

## Scoped themes

`tokens.css` follows `prefers-color-scheme`. Pin a theme on any element, not just `<html>`:

```html
<html data-theme="dark">
  <body>
    <main>…Night…</main>
    <aside data-theme="light">…a Daylight panel inside a Night page…</aside>
  </body>
</html>
```

It works both ways: a `[data-theme="light"]` region inside `[data-theme="dark"]`, and a `[data-theme="dark"]` region inside a light page. Regions nest to any depth.

The metal follows the region. For each surface the renderer reads the metal tokens from its nearest `[data-theme]` or `[data-look]` ancestor, else from `<html>`. These are `--ground`, the `--env-*` studio, `--alloy`, `--studio`, `--meniscus-scale` and each alloy's tokens. A button in a light card on a dark page reflects a light studio, so its label keeps its contrast. The rules for nesting looks and themes are in [Scopes](customizing-metal.md#scopes).

The renderer rereads tokens when the colour scheme changes, when `data-theme` or `data-look` is added, changed or removed on any element, and when `class` or `style` changes on `<html>` or on any element that lights a surface. After any other token change (a stylesheet swapped at run time, say), call `refreshTheme()`.

To make your own theme, copy one block of `tokens.css` under a new selector and change it. A theme can also pick the metal: `--alloy`, `--studio` and the other tokens in [Customizing the metal](customizing-metal.md) work in the same block.

```css
[data-theme="foundry"] {
  --ground: #1a1410; --ground-raised: #231b15; --ink: #f4ede6; --ink-muted: #b9aea3;
  --env-zenith: #4d4640; /* inside the dark range in tokens.json */
  --alloy: copper;
  color-scheme: dark;
}
```

Keep `--env-zenith` inside the ranges in `tokens.json`. It sets how bright the flat tops of the metal read, so it sets label contrast. Inside the range, labels keep the theme's `--ink`. Outside it, the renderer switches labels to `--ink-on-dark` or `--ink-on-light` to hold 7:1 (see [Labels and contrast](customizing-metal.md#labels-and-contrast)).

## Cascade layers

Every Gallium rule sits in a cascade layer:

```css
@layer gallium.tokens, gallium.components;
```

- `tokens.css` and `tokens.prefixed.css` fill `gallium.tokens`; `gallium.css` fills `gallium.components`.
- Unlayered CSS always beats layered CSS. Your own unlayered rules override Gallium without `!important` and without matching its specificity.
- If your app uses layers, declare the order once, before any import, and put `gallium` where it belongs.

## Tailwind v4

Tailwind v4 uses the layers `theme`, `base`, `components` and `utilities`. Put `gallium` after `base`, so Preflight's resets do not undo Gallium, and before `utilities`, so a utility class on a Gallium component wins:

```css
/* app.css */
@layer theme, base, gallium, components, utilities;

@import "tailwindcss";
@import "@sheikh566/gallium/tokens.prefixed.css";
@import "@sheikh566/gallium/gallium.css";
```

Use `tokens.prefixed.css` here. Tailwind's theme defines `--font-sans`, `--radius-md` and friends, which the bare names in `tokens.css` would override.

To use Gallium's colours as utilities, map them in `@theme inline`:

```css
@theme inline {
  --color-ga-ground: var(--ga-ground);
  --color-ga-raised: var(--ga-ground-raised);
  --color-ga-ink: var(--ga-ink);
  --color-ga-muted: var(--ga-ink-muted);
  --color-ga-hairline: var(--ga-hairline);
  --font-ga-display: var(--ga-font-display);
}
```

```jsx
<section className="bg-ga-raised text-ga-ink rounded-2xl p-6">
  <h2 className="ga-text-title">Line 2</h2>
  <Button className="mt-4">Start pour</Button>
</section>
```

## shadcn/ui and other design systems

shadcn/ui defines `--background`, `--foreground`, `--radius`, `--chart-1` to `--chart-5` and more. With `tokens.prefixed.css` none of them collide with Gallium's.

To make the two read as one product, point Gallium's matte tokens at your theme in unlayered CSS. Leave the `--ga-env-*` studio tokens out of this mapping, because label contrast on the metal depends on them. To give the metal your brand, define an alloy or pick a look instead (see [Customizing the metal](customizing-metal.md)).

```css
:root {
  --ga-ground: var(--background);
  --ga-ground-raised: var(--card);
  --ga-ink: var(--foreground);
  --ga-ink-muted: var(--muted-foreground);
  --ga-hairline: var(--border);
  --ga-focus: var(--ring);
  --ga-font-sans: var(--font-sans);
}
```

shadcn switches themes with a `.dark` class. Put `data-theme="dark"` on the same element when you add `.dark` (or use `data-theme` instead of the class), so the metal reflects the Night studio.

Mixing components:

- Use Gallium for the controls people should notice (the main call to action, a toggle on a control surface) and your existing components for the rest. The brand book calls this *limited metal*.
- Gallium components pass `className` and `style` through, so utility classes for margin, width and layout work on them. Leave colours and heights to Gallium's tokens and hooks.
- `@floating-ui/dom` is Gallium's only dependency. It works next to Radix's own positioning; panels from both stack by DOM order and `z-index`.

## Stable styling hooks

These custom properties and attributes are public. Set them on a component or on any ancestor instead of targeting Gallium's internal class names, which can change between minor versions.

| Hook | Default | Affects |
| --- | --- | --- |
| `--ga-control-height` | `44px` | Button, TextField, Select, NumberInput, Combobox and DateRangePicker controls |
| `--ga-control-padding-inline` | `22px` | Button |
| `--ga-seg-height`, `--ga-option-height`, `--ga-field-gap` | | Segmented and ToggleGroup options; menu and list rows; the gap between a label, field and note |
| `--ga-card-padding`, `--ga-card-padding-block`, `--ga-card-padding-inline` | `22px` / `24px` | Card body and actions |
| `--ga-table-cell-padding`, `--ga-table-row-height` | `10px 14px`, `44px` | DataTable cells |
| `--ga-menu-max-height` | `min(320px, 60vh)` | Menu, Combobox and CommandPalette lists |
| `--ga-shell-header-padding`, `--ga-shell-main-padding` | `12px 32px`, `32px` | AppShell top bar and page. The sidebar widths come from its `sidebarWidth` and `collapsedWidth` props |
| `[data-density="compact"]` | | Tightens everything inside: 36px controls, 32px options, 16px card padding, 36px table rows, smaller Stat figures and a 48px AppShell top bar. `<GalliumProvider density="compact">` sets it for you |
| `[data-theme="light"]`, `[data-theme="dark"]` | | Scoped themes, above |
| `[data-look]` | | A look from `looks.css` (`noir`, `holo`, `pearl`, `forge`, `mercury`). Any value makes the element a metal scope. See [Customizing the metal](customizing-metal.md#scopes) |
| `data-ga-ink="light"`, `data-ga-ink="dark"` | | Set by the renderer on a surface whose label needs light or dark ink in place of `--ink`. Read it to style your own text on that surface |
| `--ga-on-metal` | | Inline label colour, set by the renderer from an alloy's `--on-<name>`, or to keep a surface nested in another from inheriting its label colour |
| `--ga-metal-fill` | | Inline fill shown before the metal paints, set by the renderer: the alloy's `--<name>-flat`, or the metal's own flat top at rest when the label ink would not hold 7:1 on the flat fill |
| `data-state`, `data-disabled`, `data-invalid` | | State on every component, for your own styles |
| `.ga-flat`, `[data-ga-painted]` | | A surface showing its flat fallback; a surface the renderer has drawn |

```css
.settings-card { --ga-card-padding: 16px; }
.toolbar { --ga-control-height: 36px; }
.audit-log { --ga-table-row-height: 32px; --ga-table-cell-padding: 4px 10px; }
```

The metal follows the element's size, so changing a control's height redraws its metal to fit.

## Density

One prop sets density for both halves of Gallium: components that read it from JavaScript (DataTable) and every rule under `[data-density="compact"]` in the CSS.

```jsx
<GalliumProvider density="compact">
  <AppShell sidebar={<NavList aria-label="Main" items={items} value={path} />}>
    <DataTable caption="Batches" columns={columns} data={rows} />
  </AppShell>
</GalliumProvider>
```

- A provider with `density` wraps its children in a `display: contents` element carrying `data-density`, so the CSS hooks follow the prop and the wrapper stays out of your flex and grid layout. Your own rules can read it too: `[data-density="compact"] .page { gap: 16px; }`.
- Providers nest. A comfortable settings panel inside a compact app is `<GalliumProvider density="comfortable">` around the panel.
- A provider without `density` adds no element and inherits its parent's density.
- Without a provider, `data-density="compact"` on any element still tightens the CSS inside it:

```html
<aside data-density="compact">…</aside>
```

## Flat mode

`<GalliumProvider mode="flat">` gives every surface inside its matte CSS look. The WebGL renderer never starts for those surfaces: nothing is registered, no context is created, and no frame runs.

```jsx
<GalliumProvider mode="flat">
  <Dashboard />
  {/* One metal call to action inside a flat page */}
  <GalliumProvider mode="metal">
    <Button onClick={pour}>Start pour</Button>
  </GalliumProvider>
</GalliumProvider>
```

- Providers nest, and an inner one overrides only what it sets, so a flat app can keep one metal hero and a metal page can flatten a dense region.
- Flat surfaces have the `.ga-flat` class, the same look as the fallback without WebGL2. Every state (checked, selected, current, pressed) still shows.
- Surfaces keep their alloy's colour: an alloy with a `--<name>-flat` token fills with it, and its label ink is picked against that fill. Gallium and gilt keep the grey `--env-zenith` fill.
- Use it for dense data screens, low-power devices, print views, or a user setting such as "Reduce visual effects".

### Per-region performance

On a screen with many metal controls, stop the reflected room from following the pointer where it does not help:

```jsx
<GalliumProvider roomTracking={false} density="compact">
  <DataTable caption="Batches" columns={columns} data={rows} selectable />
</GalliumProvider>
```

- `roomTracking={false}` keeps the metal but stops the surfaces inside from redrawing as the pointer moves. Presses, hovers and state changes still animate. `setRoomTracking(false)` does the same for the whole page.
- `density="compact"` on the provider tightens every component inside, in JavaScript and in CSS. See [Density](#density).
- `prefers-reduced-motion` holds the room still everywhere and snaps springs. The metal still renders.

A good default for dashboards: an [AppShell](components/app-shell.md) frame with metal only in its controls (NavList, the main buttons), `roomTracking={false}` and `density="compact"` around tables and forms, and `mode="flat"` for screens with more than about 50 controls.

## Translations

The words Gallium writes itself come from `GalliumStrings`: loading and close labels, pagination, the DataTable's "Select all rows" and "No results", the Combobox's "Clear selection" and "Remove {item}", the DateRangePicker's month arrows, presets and range prompts, and the CommandPalette's placeholder and empty message. Pass the ones you translate; the rest stay English.

```jsx
<GalliumProvider
  strings={{
    close: 'Schließen',
    loading: 'Lädt',
    selectAllRows: 'Alle Zeilen auswählen',
    noResults: 'Keine Ergebnisse',
    removeItem: '{item} entfernen',
    previousMonth: 'Vorheriger Monat',
    nextMonth: 'Nächster Monat',
    searchCommands: 'Befehl oder Suche eingeben…',
  }}
>
  <App />
</GalliumProvider>
```

- `{n}`, `{item}` and `{date}` are filled in at run time; keep them in the translation.
- Providers nest, so one region can switch language without repeating the whole set.
- Words you pass as props win over the provider: a DataTable's `emptyState`, a Combobox's `emptyText`, an AppShell's `skipLabel` and `collapseLabel`.
- Pair translations with `dir="rtl"` on `<html>` or a region for right-to-left languages. Components use logical CSS properties, so sidebars, pinned columns and arrows mirror.

## First paint

Server-rendered HTML has no WebGL yet. Until the renderer draws a surface for the first time, the surface shows its flat fill: a liquid Button is a solid `--env-zenith` pill with an `--edge` ring and a readable label. Once the component mounts in the browser, the surface takes the ink its metal will have, and an alloy with a `--<name>-flat` token fills with that colour. Where that ink would not hold 7:1 on the fill, such as a label in a dark studio by day, the fill is the metal's own flat top at rest, so the first frame matches what was shown before it. There is no blank or transparent control during loading or hydration.

The renderer sets `data-ga-painted` on a surface after its first frame, and removes it if the WebGL context is lost. Style the waiting state with `:not([data-ga-painted])` if you need to:

```css
.hero .ga-btn--liquid:not([data-ga-painted]) { transition: background-color 120ms; }
```

While a lost context is being restored, surfaces carry `.ga-flat` and stay fully usable.

## Tree-shaking

Import from the package root and your bundler keeps only what you use. Each component also has its own entry point, which keeps the renderer and Floating UI out of bundles that need neither:

```js
import { TextField } from '@sheikh566/gallium/text-field';
import { Button } from '@sheikh566/gallium/button';
import { DataTable } from '@sheikh566/gallium/data-table';
```

Entry points are the component name in kebab-case (`/app-shell`, `/stat`, `/empty-state`). Matte components with no floating panel (TextField, Textarea, Field, NumberInput, Skeleton, Breadcrumbs, AppShell, Stat, EmptyState) carry no WebGL shader and no Floating UI. Combobox, DateRangePicker and CommandPalette draw beads, so their entries include the renderer; Combobox and DateRangePicker also add Floating UI for their panels. DataTable uses the metal Checkbox and Pagination, so its entry includes the renderer too. The renderer is shared: however many entry points you import, the page has one renderer and one WebGL2 context.

## Per-component CSS

`gallium.css` styles every component. To load only the CSS for the components you import, use the per-component stylesheets instead: `base.css` once, then one file per component, named like its entry point.

```js
import '@sheikh566/gallium/tokens.css';
import '@sheikh566/gallium/css/base.css';
import '@sheikh566/gallium/css/text-field.css';
import '@sheikh566/gallium/css/button.css';

import { TextField } from '@sheikh566/gallium/text-field';
import { Button } from '@sheikh566/gallium/button';
```

- Every file needs a token file (`tokens.css` or `tokens.prefixed.css`) and `base.css`. Load `base.css` once, however many component files you add.
- Some components build on others, and their files need those too. The first comment in each file lists what it needs. For example, `select.css`, `combobox.css`, `date-range-picker.css`, `number-input.css`, `textarea.css` and `field.css` need `text-field.css`; `stat.css` needs `skeleton.css`; `data-table.css` needs `checkbox.css`, `pagination.css` and `skeleton.css`.
- The files are generated from `gallium.css`, so the rules, layers (`gallium.tokens`, `gallium.components`) and styling hooks are the same. Mixing them with `gallium.css` is harmless but loads rules twice: pick one.
- With Tailwind v4, import them where you would import `gallium.css`, after the `@layer` order line.
