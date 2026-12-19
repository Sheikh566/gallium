# Getting started

Install Gallium, load its CSS once, then import components by name.

## Install
```bash
npm install @sheikh566/gallium
```

React 18 or later is a peer dependency. The package is an ES module with types included.

## CSS
Import these once, at the root of your app, in this order:

```js
import '@sheikh566/gallium/fonts.css';
import '@sheikh566/gallium/tokens.css';
import '@sheikh566/gallium/gallium.css';
```

- `fonts.css` (optional): loads Unbounded, Instrument Sans and Geist Mono from Google Fonts. Leave it out to self-host them.
- `tokens.css`: the design tokens (colours, type, spacing, the studio the metal reflects) for Daylight and Night.
- `gallium.css`: the styles of every component.

To give the metal a different look, add `@sheikh566/gallium/looks.css` after `tokens.css` and set `data-look` on `<html>`. See [Customizing the metal](customizing-metal.md).

## A first component
```jsx
import { useState } from 'react';
import { Button, Toggle } from '@sheikh566/gallium';
import '@sheikh566/gallium/tokens.css';
import '@sheikh566/gallium/gallium.css';

export function PourPanel() {
  const [pouring, setPouring] = useState(false);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <Toggle defaultChecked>Auto-calibrate</Toggle>
      <Button variant="quiet" onClick={() => setPouring(false)}>Cancel pour</Button>
      <Button loading={pouring} onClick={() => setPouring(true)}>Start pour</Button>
    </div>
  );
}
```

Each component page lists its props with their defaults, for example [Button](components/Button.md).

## GalliumProvider
You need it only to change defaults for the app or a region: alloy, size, translated strings, flat mode or density. See [GalliumProvider](components/GalliumProvider.md).

To raise toasts with `toast()`, render one [Toaster](components/Toaster.md) near the root.

## Themes
`tokens.css` follows `prefers-color-scheme`. Set `data-theme="light"` or `"dark"` on `<html>` to pin a theme, or on any element to theme just that region. The metal in each region reflects that region's theme.

## Your own metal
Set `--alloy` to change the metal of every surface, or define an alloy of your own:

```css
:root {
  --brandium-f0: #8fd3c7;
  --brandium-finish: 0.25;
  --brandium-film: 0.1;
  --alloy: brandium;
}
```

Studios, rim depth and motion are tokens too. See [Customizing the metal](customizing-metal.md).

## Without WebGL2
Every component falls back to a flat, legible fill and keeps working by keyboard. There is nothing to configure. `supported()` returns `false` in that case.

## Reporting a problem
For a bug or performance report, include what `diagnostics()` returns. It says whether the metal is running and why not, the GPU, whether WebGL2 runs in software, whether the browser forces the slow pixel-by-pixel copy, how many surfaces are mounted, and how long Gallium's recent frames took. Run `Gallium.diagnostics()` in the console of a page that uses the script tag, or call it from your app.

## Next to Tailwind or shadcn/ui
Load `tokens.prefixed.css` instead of `tokens.css`. Every name in it carries the `ga-` prefix, so nothing collides with your theme. The layer order for Tailwind v4 is in [Theming and integration](theming-and-integration.md).

## One component at a time
Each component has its own entry point in kebab-case, such as `@sheikh566/gallium/text-field`. For CSS, load a token file, `@sheikh566/gallium/css/base.css` once, then `css/<name>.css` per component in place of `gallium.css`. See [Per-component CSS](theming-and-integration.md#per-component-css).

## Script tag
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@sheikh566/gallium@0.8/dist/tokens.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@sheikh566/gallium@0.8/dist/gallium.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@sheikh566/gallium@0.8/dist/gallium.js"></script>
<script>
  const { Button, Toggle } = window.Gallium;
</script>
```

jsDelivr serves these files from the npm package, and `@0.8` follows patch releases. To host them yourself, copy them from the package's `dist/` folder. `gallium.js` reads React from `window.React` and `window.ReactDOM`, and sets `window.Gallium`.
