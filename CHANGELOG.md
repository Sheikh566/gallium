# Changelog

## 0.5.0 - 2026-12-07

- New `NavList`: the main navigation of an app, as a sidebar, a drawer or a tab bar. Items are native links (or buttons) with `aria-current="page"` on the current page, an icon and a count. The current item is a matte well, and a thread of gallium lies in it and runs to the next current item on the lead and trail springs. `renderLink` takes your router's link component. A new guide, `docs/app-shell.md`, lays out a sidebar, top bar and phone layout around it.

## 0.4.0 - 2026-12-07

- New tokens `--chart-1` to `--chart-6` in `tokens.css` and `tokens.json`: six series colours for charts drawn beside Gallium, in an order checked for colour-blind readers in both themes. A new guide, `docs/charts.md`, covers them with axes, labels and table views.
- New `ScrollArea`: native scrolling with Gallium scrollbars. Each bar is a bead that follows the scroll on the lead and trail springs, stretches when the scroll is fast, and can be dragged; a press on the groove pages. `type` sets when the bars show (`hover`, `scroll`, `auto`, `always`), and `scrollbars` picks the axes.
- Checkbox, NumberInput, RadioGroup, Segmented, Slider, Textarea and ToggleGroup now follow `form.reset()` back to their default, as Select and Toggle already did. Before, the native value reset but the drawn state and the hidden inputs kept the old value. A controlled Textarea goes back to its `value`, and an indeterminate Checkbox stays indeterminate. A control whose `form` attribute names no form ignores the reset of a form around it, as a native control does.
- Fields in one row line up. A TextField, Select, NumberInput or Textarea stretched to a taller neighbour (one with a hint, say) kept its label at 16px instead of spreading the extra height between label and box, which pushed the box down. Slider, RadioGroup and Progress get the same fix.
- A labelled Slider's groove now sits level with the middle of a field box beside it (4px lower than before).
- An Alert narrower than 480px puts its action under the text instead of squeezing the text beside it. The close button now sits in the top corner, out of the flow, and a dismissible Alert keeps 48px clear at its end for it.
- A Card's content can now shrink below its widest child. Before, a wide table kept the whole card at the table's width and ran past it on phones; now it scrolls inside the card.
- A matte Dialog with long content now scrolls the content between the title and the actions, so the actions stay on screen. Before, the whole surface scrolled and the actions could sit below the bottom edge.
- The content of a Drawer and a matte Dialog shows a hairline at its top edge once it has scrolled.
- A disabled TextField, Select, NumberInput, Textarea or Slider now dims as one piece, label and note included, like Checkbox, Radio, Toggle and Segmented. Before, a Slider dimmed only its marks and a NumberInput only its box.
- When a Dialog or Drawer closes and the element that opened it is gone, focus no longer stays on a button inside the closed modal. It moves to the page, so `onClosed` can send it somewhere useful.
- Menu items always align to the start. Before, they took `text-align` from where the menu sat, so a menu in a right-aligned table cell had right-aligned items.

## 0.3.1 - 2026-12-07

- The `--spring-lead`, `--spring-trail`, `--spring-press` and `--spring-room` tokens now drive the shared springs. Gallium reads them from `:root` when the first component renders and again on a theme change or `refreshTheme()`. A malformed value falls back to the default.
- Focus ring offsets come from three new tokens: `--focus-offset` (3px), `--focus-offset-tight` (2px) and `--focus-offset-metal` (4px). The rendered offsets are unchanged.
- An interactive or link Card now has a press style. A press on a control inside the card does not press the card.
- The `gilt` token note now gives its real contrast on `ground` (about 2.2:1 in Daylight, 5:1 at night), and says the bead's position and the groove's edge ring carry the Toggle's state.
- The demo page and all docs are rewritten in a plainer style. The brand book's Content section holds the writing rules.

## 0.3.0 - 2026-12-06

Adds the components and features that the popular React libraries (shadcn/Radix, MUI, Mantine, Chakra, React Aria, Ant Design) have and Gallium lacked. Based on a survey of each and design reviews by Gemini 4 Neon and GPT-6.2 Sol.

New components
- Inputs: `Select`, `NumberInput`, `Textarea`, `ToggleGroup`, `Field`.
- Overlays and feedback: `Popover`, `Drawer`, `Toaster` with an imperative `toast()` (queue, timeouts that pause on hover and focus, `toast.promise`, `toast.update`, `toast.dismiss`), `Alert`, `Skeleton`, `Avatar`.
- Layout and navigation: `Tabs`, `Accordion`, `Card`, `Breadcrumbs`, `Pagination`, `Stepper`.
- `GalliumProvider` and `useGallium()`: default `alloy` and `size`, and every built-in word screen readers hear, for translation.

Existing components
- Every component forwards its `ref` (to the native control where there is one) and passes `id`, `style`, `data-*`, `aria-*` and handlers through. They expose `data-state` and `data-disabled`.
- Form controls take `name`, `form`, `required` and `invalid` and submit with a native form: Toggle, Segmented and Slider now submit too.
- Tooltip, Menu, Popover and Select are positioned with Floating UI: `side` and `align`, flip and shift to stay on screen, and they are no longer clipped by an ancestor's `overflow`. Tooltip gains an arrow, a shared warm-up (a second tooltip shows at once), `closeDelay`, `onOpenChange` and `disabled`.
- Menu: checkbox and radio items, group labels, typeahead, a custom `trigger`, controlled `open`.
- Slider: a `[low, high]` range with two thumbs, `marks`, `snapToMarks` and `onChangeEnd`.
- Button: `loading`, `iconStart`, `iconEnd`, and `href` to render a link.
- Dialog: `role="alertdialog"`, `size`, `description`, an uncontrolled `trigger`, and `actions`/`children` as functions of `close()`.
- Toast: `tone`, `duration`.
- TextField: `prefix` and `suffix`. Segmented: `invalid` and `required`; the tab stop never lands on a disabled option.

Changes that can affect existing code
- `@floating-ui/dom` is now a dependency. The browser script bundles it.
- Menu, Tooltip, Popover and Select panels are `position: fixed` and placed by script. The `.ga-menu--end` class is gone (use `align="end"`), as is the CSS `::after` arrow on `.ga-tip`. Styles that positioned these panels by hand need removing.
- Dialog `open` is optional: leave it out with `trigger` for an uncontrolled dialog. Controlled use is unchanged.
- Popover, Drawer and Dialog content areas pad and clip sideways so the metal of controls inside them never adds a scrollbar.
- The Toaster is a manual popover in the top layer, so toasts show above an open Dialog or Drawer (their buttons work once the modal closes). Tooltips now stack above Popover, Menu and Select.
- A required Toggle or Segmented now blocks native form submission. Toggle submits through a visually hidden checkbox instead of a hidden input.
- While the WebGL context is lost, components show their flat fallback (and closing surfaces finish closing), then return to metal when it is restored.

Fixes from the reviews (Codex GPT-6.2 Sol, Gemini 4 Neon)
- Select and Toggle follow `form.reset()` (unless it is cancelled); Select stops taking choices when disabled while open. A Dialog or Drawer reopened from `onClosed` stays open. Segmented's tab stop leaves a selected option that becomes disabled. ToggleGroup accepts any option value, `__proto__` included.
- Button keeps its metal when `href` is added or removed, and renders the same HTML on the server and the first client render under reduced motion.
- Menu: a press elsewhere right after choosing runs the choice without pulling focus back. Popover keeps a caller's `aria-labelledby` and focuses the first element that takes focus. Tooltip reopens on keyboard focus after a click that did not focus its anchor.
- Toast: reusing an id during the close animation no longer removes the new toast; lowering Toaster `max` during a close animation no longer stalls the queue; `toast()` on the server does nothing.
- Slider: a value set from outside becomes the baseline for `onChangeEnd`. Tabs: the thread follows a selected tab whose label changes width. Placement follows `side`, `align` and `gap` changes while open.
- Field keeps a child Toggle's own words in its name. Card ignores `href` without a title. Textarea gives the height back when `autoResize` turns off. Avatar falls back to initials for an image that failed before hydration. A read-only Checkbox keeps its indeterminate state. A left-to-right Drawer on a right-to-left page slides from the right edge.

Docs and tests
- A guide for every new component in `docs/components/`, a grouped demo of all thirty-three, and `llms.txt` for coding assistants.
- 543 tests: every new component in both renderer modes, axe checks, keyboard patterns, native form submission and server rendering.

## 0.2.1 - 2026-12-06

- Metal shadows fade out before the canvas edge, so a Pool's droplets no longer show a hard-edged shadow.
- A redesigned demo page, README badges and a social preview card.

## 0.2.0 - 2026-12-01

Packaging and tests, plus one fix. Nothing else looks or behaves differently: the demo renders the same pixels as 0.1.2.

Fix
- A Toast or liquid Dialog that closes while off screen (or scrolls away while closing) now finishes closing and calls `onClosed`. Before, the renderer stopped stepping off-screen surfaces, so the close animation never ended until it scrolled back into view. Off-screen surfaces are still not drawn, and off-screen animations such as a Spinner still do not keep the frame loop running.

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

## 0.1.2 - 2026-11-30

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
- `prefers-reduced-motion` is followed live, including changes after load.
- Colours in percent alpha, `hsl()`, `oklch()`, `color()` and named form are read correctly.

Renderer
- The ellipse shape no longer leaves a speck at its centre (Glyph `petals`, `knot`); `knot` and `chevron` rotate as a whole.
- The sag on very wide surfaces is bounded, so their tops stay level.
- Guards for `atan(0, 0)`.
- Less GPU work: the cast shadow is skipped inside opaque metal, noise is skipped where it has no effect, and empty scenes skip the GPU.

Packaging and docs
- Fonts are opt-in: `gallium.css` no longer imports Google Fonts; include `dist/fonts.css` for them.
- Types use `ReactElement` and `ElementType` instead of the global `JSX` namespace.
- The tokens no longer claim the renderer reads `meniscus-*` and `spring-*`; they document its built-in values.
- README calls the build a browser script (it said UMD); the brand book's load paths are current; the demo's head tags are back in `<head>`.

## 0.1.1 - 2026-11-29

- The liquid Dialog is centred on narrow screens (its padding no longer pushes it off the right edge).
- The demo versions its asset URLs so returning visitors get fresh files after a release.

## 0.1.0 - 2026-11-29

First public version.

- Shared WebGL2 renderer: signed-distance shapes with smooth union and subtraction, puddle and inflated height profiles, per-pixel normals, a procedural studio reflection with Schlick Fresnel and ACES tone mapping, and spring-driven motion.
- Sixteen components: Button, Toggle, Segmented, Slider, Checkbox, RadioGroup, Progress, Spinner, Toast, Dialog, Menu, Tooltip, Pool, Glyph (twelve shapes), Badge, TextField.
- Daylight and Night themes driven by `env-*` tokens, with label contrast of 7:1 or better on metal.
- Reduced-motion support, a flat fallback without WebGL2, recovery from context loss, redraw on display changes, off-screen skipping and a per-surface pixel cap.
