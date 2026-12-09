# Foundry console: a Gallium dashboard example

A small operations dashboard for a gallium foundry, built with React 19, Vite and `@sheikh566/gallium`. It shows how the library looks in a real app: a sidebar, a top bar, four screens and mock data.

```bash
cd examples/dashboard
npm install
npm run dev     # http://localhost:5174
```

The example links the library from the repo root (`"@sheikh566/gallium": "file:../.."`), so it uses the local `dist/`. Run `npm run build` at the root after changing `src/`. `vite.config.ts` dedupes React so the linked package and the app share one copy.

## Screens

| Screen | Gallium components |
| --- | --- |
| Overview | Pool (the hero figure), Card, Alert, Segmented (time range, chart or table view), Menu (radio items that preview the sensor feed's states), DataTable (active batches, chart table views), Skeleton, Progress, Badge, Avatar, Tooltip, ScrollArea (the activity feed), Dialog, toast |
| Batches | DataTable, TextField, Select, Combobox (multiple), DateRangePicker, Toggle, Menu, Drawer (a bottom sheet on phones), Stepper, Dialog (`alertdialog`), Glyph (the empty state), toast with Undo |
| Vessels | Card (with `accent` on the vessel above range), Badge, Toggle, Slider, Progress, Skeleton, Spinner |
| Settings | Tabs, TextField, Select, Field around a RadioGroup and Segmented, NumberInput, range Slider, Checkbox in a `<fieldset disabled>`, Accordion, Button `loading`, `toast.promise` |

The frame is an [AppShell](../../docs/components/app-shell.md): a sidebar that collapses to a rail (the choice is remembered), a sticky top bar, and below 768px a tab bar along the bottom in place of the sidebar. Both navigations are NavLists with the same items. The top bar has Breadcrumbs, a search field, the command palette button, a Segmented theme switch (Auto, Day, Night), a notifications Popover and an account Menu. Navigation uses the URL hash, so Back and Forward step through the screens.

## Batches: a data table workflow

The Batches screen is one `DataTable` with:

- A toolbar of filters: a search field, a vessel Select, a searchable multi-select **Combobox** for status and another for alloy, and a **DateRangePicker** with presets (Today, Yesterday, Last 2 days, Last 7 days). The presets count from the mock data's last day, so they find batches on any date. A Reset filters button shows once any filter is set.
- Sortable columns (`aria-sort` on each header), a sticky header, and the row actions pinned to the end while the table scrolls sideways.
- Row selection with select-all. Bulk actions (Seal, Discard, Clear) appear in the toolbar and skip batches they don't apply to.
- Controlled pagination with a "1–10 of 46" summary.
- An empty state with a Glyph and a Reset filters button.

`src/api.ts` is a pretend batch API: it filters, sorts and pages the mock data, as a server would. The **Server data** toggle sends every filter, sort and page change through `fetchBatches`, a 700 ms request that a newer one aborts. While it runs, the table shows its `loading` skeleton rows and marks itself busy. Sorting and paging happen before the slice in both modes, so a sort never reorders only the visible page.

## Command palette

Press Cmd+K (macOS) or Ctrl+K, or the **Commands** button in the top bar, to open a `CommandPalette` with three groups:

- **Navigate**: Overview, Batches, Vessels (also found by "sensors") and Settings.
- **Actions**: New batch, which opens the Start pour dialog.
- **Preferences**: switch between the Daylight and Night themes, Metal and Flat surfaces, and Comfortable and Compact density.

## Surface mode and density

`App.tsx` wraps the app in `<GalliumProvider mode={surfaceMode} density={density}>` and sets `data-density` on the shell:

- **Metal** draws Gallium's controls in liquid metal with WebGL. **Flat** gives every control its matte CSS look and never starts WebGL.
- **Compact** tightens Gallium's controls, table rows and card padding through `[data-density="compact"]`, and `styles.css` tightens the app's own layout to match.

Switch them in Settings, under Display, or from the command palette. The choice is saved in `localStorage`.

## Charts

The charts are plain SVG in `src/charts.tsx`: Gallium has no chart component, and data stays matte. Each one has:

- A **keyboard cursor**. Tab to the plot, then ArrowLeft and ArrowRight (and ArrowUp and ArrowDown on the bar chart) step through the points, Home and End jump to the ends, and Escape clears. The point gets a focus ring and a tooltip, and an `aria-live` region reads its time, value and position.
- A **table view** (the Segmented next to the title), built on DataTable.
- **Loading, empty and error states** at the chart's height. The melt temperature chart loads for 600 ms on every range change. Its menu (⋯) previews an empty range and a sensor timeout, and Retry recovers.

The colours, keyboard pattern and a Recharts recipe are in [`docs/charts.md`](../../docs/charts.md).

## Styling

`src/styles.css` starts with `@layer base, gallium.tokens, gallium.components, app;`. The app's resets sit in `base`, below Gallium, so a rule like `p { margin: 0 }` never overrides a component. The app's own rules sit in `app`, above it. `main.tsx` imports `styles.css` first, so this order is set before Gallium's stylesheets name their layers.

The app styles Gallium only through class names passed to components and public custom properties, such as `--ga-card-padding`. It never targets internal selectors like `.ga-card__content`.
