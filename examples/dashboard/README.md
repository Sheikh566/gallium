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
| Overview | Pool (the hero figure), Card, Alert, Segmented, ToggleGroup, Progress, Badge, Avatar, Tooltip, Dialog, toast |
| Batches | TextField, Select, ToggleGroup, Checkbox (with indeterminate), Menu, Pagination, Drawer, Stepper, Dialog (`alertdialog`), toast with Undo |
| Vessels | Card, Badge, Toggle, Slider, Progress, Skeleton, Spinner |
| Settings | Tabs, TextField, Select, RadioGroup, NumberInput, Toggle, range Slider, Checkbox, Accordion, `toast.promise` |

The top bar has Breadcrumbs, a Segmented theme switch (Auto, Day, Night), a notifications Popover and an account Menu.

The charts are plain SVG in `src/charts.tsx`: Gallium has no chart component, and data stays matte.
