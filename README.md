# Gallium

**Liquid metal, rendered.** Gallium (Ga, element 31) melts at 29.76 °C, so it turns liquid in your hand. This is a React component library where every control is a physically rendered reflective liquid. Buttons are puddles of liquid gallium. Toggles, sliders and radio buttons are beads that stretch as they move. Drops grow a neck before they merge, and every surface reflects one shared studio that turns as the pointer moves.

None of it is a gradient. One shared WebGL2 renderer draws every metal surface on the page.

Open `demo/index.html` in a browser to see all of it live, or visit the GitHub Pages demo.

## How it works

For each pixel of each metal surface, every frame that something moves:

1. **Shape.** The component describes its liquid as 2D signed-distance primitives: rounded boxes, capsules, stars, hearts, metaball blobs, rings, drops, ellipses, vesicas and tapered arms. Up to eight per surface, joined by a smooth union (so nearby drops grow a neck) or cut by a smooth subtraction (so a knot gets its hole).
2. **Height.** The distance field becomes a height field. *Puddle* surfaces have a quarter-circle meniscus and a flat top, so labels sit on calm metal. *Inflated* glyphs rise with the square root of distance, which gives creased ridges along a star's arms and the tube of a ring. Rim lumps, a slight sag and press ripples are added on top.
3. **Normal.** Finite differences of the height give the surface normal.
4. **Reflection.** The view ray reflects into a procedural studio (a ceiling, a softbox, a paned window, soft wall bands, black flags, and a floor tinted by whatever the metal sits on), weighted by Schlick Fresnel for a metal and ACES tone-mapped.
5. **Motion.** Springs move every primitive. A moving bead's leading and trailing edges are on different springs, so it stretches, overshoots and settles.

One offscreen WebGL2 context renders every surface and copies each region into the component's own canvas. Frames run only while something on screen moves.

## Quick start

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

The three typefaces (Unbounded, Instrument Sans, Geist Mono) load from Google Fonts only if you include `dist/fonts.css`; skip it to self-host them or to keep pages free of third-party requests. Types are in `dist/index.d.ts`.

## Components

| Component | What the liquid does |
| --- | --- |
| `Button` | A puddle that spreads under the press and rebounds. `variant="quiet"` is matte; `shape="circle"` makes an icon button; `alloy="gilt"` is gold. |
| `Toggle` | A bead rolls along a groove, stretching as it goes; the groove lights gold when on. |
| `Segmented` | One bead flows between options and thins as it stretches. |
| `Slider` | A bead trailing a thread of gallium, joined by a neck. A native range input sits on top. |
| `Checkbox` | The check mark pours along its stroke and drains back. |
| `RadioGroup` | One bead rolls between round wells. |
| `Progress` | A thread of liquid metal fills a groove behind a fat meniscus; indeterminate drops merge and split. |
| `Spinner` | Three orbiting droplets merge and pull apart. |
| `Toast` | A drop lands, splashes and spreads into a notice, then drains away. |
| `Dialog` | A native `<dialog>` that pours open from a drop, or a matte panel for longer content. |
| `Menu` | A matte panel with a gallium bead that follows the active item. |
| `Tooltip` | A small puddle with a satellite bead. |
| `Pool` | A hero surface with a lumpy rim and droplets that lean toward the pointer. |
| `Glyph` | Twelve inflated chrome shapes: sparkle, twinkle, star, burst, heart, petals, trefoil, chevron, blob, knot, ring, drop. |
| `Badge` | A matte status chip with a gallium bead for its dot. |
| `TextField` | Matte on purpose. Typing needs a calm surface. |

Each component's props, usage and rules are in `docs/components/`. The full design guidance (principles, colour, type, spacing, motion, do and don't) is in `docs/brand-book.md`.

## Theming

Change the room, not the metal. The renderer reads these tokens from CSS:

- `--env-zenith`: the ceiling. It sets how bright every flat top reads, so it sets label contrast. Keep it within the ranges in `tokens.json`.
- `--env-wall`, `--env-key`, `--env-window`, `--env-shade`: walls, softbox, window, and the darks that make metal read as metal.
- `--gallium-f0`, `--gilt-f0`: reflectance of each alloy.
- `--ground`: the page, which the metal reflects along its bottom rim.

`tokens.css` ships Daylight and Night. It follows `prefers-color-scheme` and can be pinned with `data-theme="light"` or `data-theme="dark"` on `<html>`. Call `Gallium.refreshTheme()` after changing tokens at runtime.

## Accessibility

- Native elements do the work: real checkboxes, radios, range inputs and `<dialog>` sit under the metal, so forms, focus, keyboard and screen readers behave as usual. Segmented and Menu follow the ARIA radio-group and menu patterns.
- Focus rings are drawn in the DOM above the metal: solid 2px at a 3px offset.
- Text on metal holds 7:1 or better in both themes, helped by a soft halo. Status colours are teal and orange, so success and error never rely on red against green, and always come with a word.
- `prefers-reduced-motion` snaps springs, turns off ripples and holds the room still. The metal still renders.

## Browser support

Any browser with WebGL2 (current Chrome, Edge, Firefox and Safari). Without it, every component falls back to a flat, legible fill, and `Gallium.supported()` returns false. The renderer recovers from a lost graphics context, redraws when the display's pixel density changes, skips anything off screen, and caps each surface at about 1.8 megapixels. On metal-heavy pages, `Gallium.setRoomTracking(false)` holds the reflected room still.

## Project layout

```
dist/       gallium.js (browser script, sets window.Gallium), gallium.css, fonts.css, tokens.css, tokens.json, index.d.ts
docs/       brand-book.md and one guide per component
demo/       index.html, the live showcase (open it directly or serve the folder)
```

## Status

Version 0.1.2. The library ships as a single browser script (an IIFE, not UMD) that reads React 18 from `window.React` and sets `window.Gallium`. An ES module build and an npm package are natural next steps.

## License

MIT. See `LICENSE`.
