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
| Overview | Pool (the hero figure), Card, Alert, Segmented (chart or table view), Progress, Badge, Avatar, Tooltip, ScrollArea (the activity feed), Dialog, toast |
| Batches | TextField, Select, Field around a ToggleGroup, Checkbox (with indeterminate), Menu, Pagination, Drawer (a bottom sheet on phones), Stepper, Dialog (`alertdialog`), Glyph (the empty state), toast with Undo |
| Vessels | Card (with `accent` on the vessel above range), Badge, Toggle, Slider, Progress, Skeleton, Spinner |
| Settings | Tabs, TextField, Select, Field around a RadioGroup, NumberInput, range Slider, Checkbox, Accordion, Button `loading`, `toast.promise` |

The sidebar's navigation is a NavList: a column on wide screens, a row on tablets, and a tab bar along the bottom on phones, as in [`docs/app-shell.md`](../../docs/app-shell.md). The top bar has Breadcrumbs, a search field, a Segmented theme switch (Auto, Day, Night), a notifications Popover and an account Menu. Navigation uses the URL hash, so Back and Forward step through the screens.

The charts are plain SVG in `src/charts.tsx`: Gallium has no chart component, and data stays matte.
