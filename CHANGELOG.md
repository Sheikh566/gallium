# Changelog

## 0.2.0 — 2026-12-01

Packaging and tests, plus one fix. Nothing else looks or behaves differently: the demo renders the same pixels as 0.1.2.

Fix
- A Toast or liquid Dialog that closes while off screen (or scrolls away mid-drain) now finishes closing and calls `onClosed`. Before, the renderer stopped stepping off-screen surfaces, so the drain never ended until it scrolled back into view. Off-screen surfaces are still not drawn, and off-screen animations such as a Spinner still do not keep the frame loop running.


Packaging
- An npm package, `@sheikh566/gallium`, with React 18 or later as a peer dependency.
- An ES module build, `dist/index.mjs`, marked `"use client"`, alongside the browser script `dist/gallium.js`, which still reads `window.React` and sets `window.Gallium`.
- `exports` for the module, the browser script, `gallium.css`, `fonts.css`, `tokens.css` and `tokens.json`. Only the CSS files and the browser script are marked as having side effects.
- Type declarations are generated from the sources and replace the hand-written `dist/index.d.ts`; the prop types and their documentation are unchanged. `dist/gallium.d.ts` types the `window.Gallium` global.

Source
- The single script is now TypeScript modules under `src/`: the renderer (shaders, engine, springs, colour parsing, hooks) and one file per component. Built with tsup.
- Importing the module on the server touches neither `window` nor `document`, and layout effects no longer warn during server rendering.

Tests
- Vitest unit tests for `Spring` (including reduced motion), `parseColor`, and every Glyph shape builder.
- Testing Library and axe-core tests for every component's keyboard and ARIA behaviour, run with WebGL2 and without it (`.ga-flat`). They cover the 0.1.2 fixes: Dialog and Toast close without WebGL2, Menu skips separators and closes on Escape after a click open, Segmented skips disabled options.
- A server-rendering test that renders every component with `react-dom/server`.
- Off-screen tests for the fix above, with a hand-driven IntersectionObserver.

## 0.1.2 — 2026-11-30

Fixes from an outside review (Gemini 4 Neon).

Behaviour and accessibility
- Dialog and Toast close without WebGL2 and while the graphics context is lost. Before, a closed liquid Dialog stayed on screen and blocked the page.
- Menu: arrow keys skip separators; Escape closes a menu opened by a click; a double click selects once, and a pending selection is cancelled on unmount.
- Segmented: arrow keys, Home and End skip disabled options instead of stopping at them.
- Surfaces redraw when a visual prop changes (`disabled`, `alloy`, `shape`, Glyph `shape`/`points`/`rotate`/`seed`, Pool `seed`/`droplets`, Badge `tone`) even when nothing is animating.
- Badge beads pick up their tone on the rim, as documented.
- Button and Toggle no longer stay pressed after a cancelled touch or a focus change.
- Tooltip keeps the anchor's own `aria-describedby`, can be hovered (WCAG 1.4.13), and its text is hidden from find-in-page while closed.
- Dialog: dragging a text selection onto the backdrop no longer closes it; long content scrolls inside the liquid surface.
- Slider clamps out-of-range values, and its press ripple starts where you pressed.
- Progress names itself from a JSX `label` and announces `format` output as `aria-valuetext`.
- RadioGroup measures correctly under CSS transforms or zoom, and dims its bead when the selected option is disabled.
- `prefers-reduced-motion` is followed live, not only at load.
- Colours in percent alpha, `hsl()`, `oklch()`, `color()` and named form are read correctly.

Renderer
- The ellipse shape no longer leaves a speck at its centre (Glyph `petals`, `knot`); `knot` and `chevron` rotate as a whole.
- The sag on very wide surfaces is bounded, so their tops stay level.
- Guards for `atan(0, 0)`.
- Cheaper pixels: the cast shadow is skipped inside opaque metal, noise is skipped where it has no effect, and empty scenes skip the GPU.

Packaging and docs
- Fonts are opt-in: `gallium.css` no longer imports Google Fonts; include `dist/fonts.css` for them.
- Types use `ReactElement` and `ElementType` instead of the global `JSX` namespace.
- The tokens no longer claim the renderer reads `meniscus-*` and `spring-*`; they document its built-in values.
- README calls the build what it is (a browser script, not UMD); the brand book's load paths are current; the demo's head tags are back in `<head>`.

## 0.1.1 — 2026-11-29

- The liquid Dialog is centred on narrow screens (its padding no longer pushes it off the right edge).
- The demo versions its asset URLs so returning visitors get fresh files after a release.

## 0.1.0 — 2026-11-29

First public version.

- Shared WebGL2 renderer: signed-distance shapes with smooth union and subtraction, puddle and inflated height profiles, per-pixel normals, a procedural studio reflection with Schlick Fresnel and ACES tone mapping, and spring-driven motion.
- Sixteen components: Button, Toggle, Segmented, Slider, Checkbox, RadioGroup, Progress, Spinner, Toast, Dialog, Menu, Tooltip, Pool, Glyph (twelve shapes), Badge, TextField.
- Daylight and Night themes driven by `env-*` tokens, with label contrast of 7:1 or better on metal.
- Reduced-motion support, a flat fallback without WebGL2, recovery from context loss, redraw on display changes, off-screen skipping and a per-surface pixel cap.
