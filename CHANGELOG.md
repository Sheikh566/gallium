# Changelog

## Unreleased

Right to left
- `Progress` fills from the right under `dir="rtl"`, in metal and in flat mode, and its indeterminate drops and flat sweep travel from right to left inside the track. Until now it filled from the left on right-to-left pages.

## 0.8.1 - 2026-12-19

- New `diagnostics()` returns the renderer's state for bug and performance reports: whether the metal is running and why not (`no-webgl2`, `shader` with the compiler's message, `context-lost`), the GPU name from Gallium's own context, whether WebGL2 runs in software, whether the browser forces the slow pixel-by-pixel copy, context losses, mounted and visible surfaces, the shared canvas size, and the main-thread time and spacing of the last 120 frames in which Gallium drew. It reads state the renderer already keeps and adds no work to frames beyond two clock reads.

## 0.8.0 - 2026-12-10

Custom metal
- CSS tokens now set the metal: its alloy, finish, film, studio, rim depth and motion. An app that sets none of them renders the same pixels as 0.7.0. A browser test compares the old and new shaders to keep it so.
- An alloy is a name with three tokens: `--<name>-f0` (colour), `--<name>-finish` (0 mirror to 1 satin) and `--<name>-film` (0 none to 1 strong iridescent film). Any name whose `--<name>-f0` is defined is an alloy, so `alloy="brandium"` uses your own.
- Five alloys ship beside gallium and gilt: copper, rose, obsidian, bismuth and pearl.
- `--alloy` sets the default alloy of a scope. It reaches every metal surface, including the nine components with no `alloy` prop: Toggle, Slider, Checkbox, RadioGroup, Segmented, Badge, Avatar, Alert and Tooltip. A component's `alloy` prop and the provider's `alloy` still win.
- An unknown alloy renders as gallium and warns once in the console.
- `--studio` picks the reflected room: `loft` (the room Gallium always had, and the default), `noir`, `horizon`, `aurora` or `neon`. `--env-accent` and `--env-accent-2` colour the lights of every studio except the loft. They have one value for both themes, so a `data-theme` region inside a look keeps the look's accents.
- Every studio except the loft lights the flat tops with a gradient that slides as the pointer turns the room. The studio sets how bright a face is, and the accents set its hue. Noir, horizon and neon are dark rooms in both themes, so labels there switch to `ink-on-dark` by day too.
- On a dark ground, small and thin indicators such as a Checkbox tick, a Slider fill and a Tabs thread get a soft overhead light in the studio's hue, so they stay visible in a dark studio at Night. Gallium and gilt in the loft are unchanged.
- `--meniscus-scale` (0.6 to 1.5, default 1) scales the rim width of every surface. A puddle's rim grows as tall as it grows wide; a Glyph's dome grows with the square root of the scale.
- `--viscosity` (0.5 to 2, default 1) makes every liquid spring slower or faster. It is read from `:root` only, and the reflected room keeps its own spring.
- The renderer reads these tokens from the nearest `[data-theme]` or `[data-look]` element, else `<html>`. It rereads them when `data-theme` or `data-look` is added, changed or removed on any element, so a region themed at run time no longer needs `refreshTheme()`.

Looks
- New `looks.css` and `looks.prefixed.css` define five looks under `[data-look]`: `noir`, `holo`, `pearl`, `forge` and `mercury`.
- A look sets the alloy, studio, accents, meniscus scale and viscosity. It leaves ground, ink, type and the `gilt` accent to the theme, so each look works in Daylight and Night.
- On `<html>` a look also changes motion. On a region it changes material and light only.

Labels
- The renderer picks the label ink of each surface so labels keep 7:1 on any alloy and studio. It checks the ink at several turns of the room and several points across a face. It keeps `ink` where that reaches 7:1, else it switches to the new `ink-on-dark` or `ink-on-light`, with `halo-on-dark` or `halo-on-light`.
- It warns once per alloy when even the better ink stays under 4.5:1. `--on-<name>` fixes an alloy's label colour.
- It marks the surface's host with `data-ga-ink="light"` or `"dark"`, inline `--ga-on-metal` and inline `--ga-metal-fill`. The fill is the alloy's `-flat` colour, or the metal's own flat top at rest when the ink would not hold 7:1 on the flat fill. Gallium's CSS reads them, and they are public styling hooks. With the default tokens, gallium surfaces get no marks.
- Every built-in alloy in the loft, and every look, is tested to 7:1 in both themes. Gilt reaches 7:1 at the centre of a face and at least 6:1 at the corners of a large surface with the room turned far, as it did before. Every built-in alloy in every studio stays above 4.5:1.
- In every look the rim highlight stays clear of a medium Button's letters, so the lowest pixel in the band the letters fill also holds 7:1. A browser test checks that band in both themes.

Flat mode
- Copper, rose, obsidian, bismuth and pearl have a flat fill for each theme (`--<name>-flat`). It shows in flat mode, without WebGL2 and before the first frame. Gallium and gilt keep their grey fill.
- A surface waiting for its first frame already takes the ink its metal will have. Where that ink would not hold 7:1 on the flat fill, it shows the metal's own flat top at rest, so a dark look does not flicker when the page loads.

Rendering
- Metal now shows in Chrome on the Android emulator. There every copy of the WebGL2 canvas into a 2D canvas comes out blank, so surfaces stayed empty in 0.7.0 as well. The renderer tests the copy once when it starts. Where the copy is blank it reads the pixels back instead and draws them into each surface's canvas. Every other browser keeps the copy it had.
- Rims no longer break into blocky seams on PowerVR GPUs such as the Pixel 10's, where they did in 0.7.0 as well. That GPU's shader compiler made neighbouring cells of the rim noise disagree on the corner they share. The noise now offsets its corners in integers. The default look still renders the same pixels in Chromium, Firefox and WebKit, as the pixel test confirms. The demo hero's melt has the same change.
- Where the browser draws WebGL2 on a software renderer, the first metal frame takes longer than in 0.7.0, because the shader is larger. Under SwiftShader on an M1 Pro it takes about 1.9 s, where 0.7.0 took 0.8 s. On that machine's own GPU it takes about 0.4 s the first time and a few milliseconds after that.

Types
- `Alloy` is `'gallium' | 'gilt' | 'copper' | 'rose' | 'obsidian' | 'bismuth' | 'pearl'` or any other string, so a custom alloy name type-checks.

Docs
- New guide: [Customizing the metal](docs/customizing-metal.md). Theming and integration, the brand book, GalliumProvider and every component with an `alloy` prop list the new values and tokens.
- The demo page has a Make it yours section. Pick a look or tune the metal on live components, read the measured label contrast, and copy the CSS.
- The demo page's hero keeps its plain heading where the browser cannot show the cast name, as on the Android emulator.

Changes that can affect existing code
- The renderer now reads `--alloy`, `--studio`, `--meniscus-scale` and `--viscosity`, plain or with the `--ga-` prefix, and treats any element with `data-look` as a metal scope. An app that uses these names for something else changes the metal. A value that is not an alloy or a studio falls back to gallium or loft, and an unknown alloy warns in the console.

## 0.7.0 - 2026-12-09

Translation
- `GalliumProvider` `strings` gains `skipToMain`, `sidebar` and `toggleSidebar` for `AppShell`, and `invalidNumber` for `NumberInput`. These were the last built-in words outside the provider. The components' own props (`skipLabel`, `sidebarLabel`, `collapseLabel`, `invalidMessage`) still win.

Metal
- `Combobox` and `CommandPalette` draw a gallium bead under the active option or command, as `Select` and `Menu` do. It slides between rows on springs.
- `DateRangePicker` draws a bead on each picked day and joins the two ends of a range with metal. While the second end is being picked, its bead follows the pointer or the arrow keys.
- All three take an `alloy` prop. Their fields, panels and text stay matte, and flat mode looks as it did.
- These three entry points now include the WebGL2 renderer. `CommandPalette` used to carry neither the renderer nor Floating UI; it still has no Floating UI.

Demo page
- New hero: the name is cast in solid gallium across the page. The pointer or a finger warms it past 29.8 °C, so the letters it passes turn liquid, sag and drip, then set again. A readout shows the temperature under the pointer. Without WebGL2 the name is plain type.
- The page's own scroll bar takes the theme's colours. It stays the browser's bar, as the ScrollArea guidelines ask for page scrolling.

## 0.6.6 - 2026-12-09

Touch
- Focusing a text control no longer zooms the page in iOS Safari. On a coarse pointer, `TextField`, `Textarea`, `NumberInput` and `Combobox` set their text at 16px, the size below which Safari zooms in and stays zoomed.
- The page behind an open `Dialog`, `Drawer` or `CommandPalette` no longer scrolls. While one is open the document root has `overflow: hidden`, and keeps its scrollbar gutter so the page does not shift.
- Tapping a `NumberInput` stepper changes the value without focusing the field, so the on-screen keyboard stays down. A mouse press still focuses it.
- Two quick taps on a control no longer zoom the page: controls set `touch-action: manipulation`.

Fixes
- The `Combobox` chevron opens and closes the list. It ignored pointer events, so a press on it only focused the field.
- When the WebGL2 context is lost, a frame that was already queued no longer runs. It used to draw with the lost context and set `data-ga-painted` on surfaces again; the flat fallback still showed, but the attribute was wrong until the context came back.

## 0.6.5 - 2026-12-09

Fixes
- A closing `Dialog`, `Drawer`, `Popover` or `Toast` now leaves in the same time however slow the frames are. Motion advances at most 50 ms a frame, so on a slow renderer, such as software WebGL, the closing ran in slow motion: at 200 ms a frame a dialog stayed open, and modal, for more than five seconds after Escape. A closing surface now follows the clock.

Flat mode
- Glyph keeps its shape without WebGL2. Every flat glyph was the same grey circle; each of the twelve shapes now draws its own outline, following `points` and `rotate`, with the hole cut out of a ring and a knot.

Demo page
- Where WebGL2 is unavailable, the Surface control shows Flat, is disabled, and says why, instead of showing Metal over flat surfaces.

## 0.6.4 - 2026-12-08

Flat mode
- Toggle draws its knob, which slides when the switch flips. It had only the track, so on and off differed by colour alone.
- A checked Checkbox draws its tick, and an indeterminate one its dash.
- Spinner turns, with an `ink` arc. It was a still ring with an arc too faint to see.
- Progress fills in `ink` so the bar stands out from its groove, and an indeterminate bar sweeps.

Demo page
- The round icon buttons show their icons again. Two helpers shared a name, and the second one dropped the icon's size.

## 0.6.3 - 2026-12-08

NavList
- Reworked the current-item indicator. A pill of liquid metal now covers the current item and slides to the next, stretching across the items between, in place of the dark well with a thin thread along its edge. The label on it is full `ink` with the liquid halo, and the count sits on a halo chip.
- The slide uses firmer, better damped springs, so the pill settles without bouncing past the list. Hovering a neighbour pulls the near edge 6px toward it.
- Links lost the extra padding that made room for the thread: 12px on both sides in a sidebar, and even top and bottom padding in a row.
- Without WebGL2, and before the first paint, the current item is an `env-zenith` fill with an `edge` rim. The ink bar is gone.

Performance
- Firefox no longer stutters. Firefox reads the whole WebGL canvas back every time a surface is copied out of it, and 0.6.2 made that canvas larger, so a page of metal surfaces fell to a few frames a second. The renderer now reads the canvas once per frame and copies each surface from that, and shrinks the canvas again once frames stop needing the room. On an M1 Pro the demo page in Firefox takes 8 to 12 ms a frame, down from about 32 ms on 0.6.1. Chrome is unchanged, and the picture is the same pixel for pixel in both.

Fixes
- A horizontal `NavList` that wraps onto two lines no longer drags its metal underline diagonally through the labels when the current item moves to another line. The underline now appears on the new line and slides along it.
- A clearable `Combobox` keeps its clear button beside the chevron. Before, on a narrow field with a few tags, the button dropped onto a line of its own at the start of the field.
- A selected `Combobox` option shows one check mark, not two.

Demo page
- Fields with a prefix, `NumberInput`, `Combobox`, `Toggle` and the command palette no longer show a second focus ring inside the first. The page's own `:focus-visible`, `section` and `h2` rules were unlayered, so they overrode the library: they also drew a stray line at the edge of the screen from the empty `Toaster` and gave `Dialog`, `Drawer` and `Popover` titles the page's display font. Those rules now leave Gallium elements alone.
- The `DataTable` example no longer runs off the side of a phone screen; it scrolls inside its card.

## 0.6.2 - 2026-12-08

Performance
- A page with many metal surfaces no longer drops frames while the reflected room follows the pointer. Each surface used to be copied out of the shared WebGL canvas straight after it was drawn, and the browser paid for a full canvas snapshot per copy. The renderer now draws every surface of a frame into one atlas and copies them out together. With 120 surfaces on screen in Chrome on an M1 Pro, a frame went from about 50–65 ms to 16.7 ms, and the first frame after mount from 38 ms to 9 ms. The picture is unchanged, pixel for pixel.
- A virtualized `DataTable` re-renders only when the window of rows changes, not on every scroll event, and no longer rebuilds its selection lookup on each render.
- `CommandPalette` filters and groups its items only when `items`, `filter` or the query change, not on every highlight move.
- `DateRangePicker` reuses its `Intl.DateTimeFormat` objects instead of building up to five on every render.
- A controlled `Textarea` with `autoResize` measures itself once per keystroke, not twice.

## 0.6.1 - 2026-12-08

Fixes
- A metal surface that changes while it is off screen no longer shows its old picture when it comes back, and no longer plays the missed animation late. Before, a `Segmented` whose value changed while it was scrolled out of view kept its bead on the old option, then slid it across once you scrolled back. The renderer now asks the browser whether the surface really is hidden, brings its springs to rest and redraws it once, at most four hidden surfaces a frame. A surface that is opening, such as a `Dialog`, still animates as before.
- Switching a region from `mode="flat"` to metal no longer shows the picture from before it went flat for a frame or two. A value that changed while flat is drawn at rest on the first metal frame.
- Large `blob`, `ring` and `knot` glyphs no longer have speckles along the rim. The rim wobble kept a fixed 10px band and wavelength while its height grew with `size`, so above about 200px it turned into noise. The band and wavelength now grow with the glyph. Blobs up to 133px, rings up to 266px and knots up to 222px render as before.

## 0.6.0 - 2026-12-08

Adds the parts dashboards need, makes flat mode first-class and splits the package so an app pays only for what it imports. The work came out of design and code reviews by Codex and Claude.

New components (42 in all)
- `DataTable`: a matte table on a native `<table>`. Sortable headers, row selection with a select-all checkbox and bulk actions, a toolbar, loading and empty states, pagination, a pinned actions column, a sticky header and windowing for long lists. Sorting can stay in the table or come from your server (`manualSort`).
- `Combobox`: a text field that filters a matte list as you type. One value, or several as removable tags. Server-side search, `clearable`, `renderOption`, and native form submission.
- `DateRangePicker`: a field that opens a calendar for one date or a range. Presets, `min` and `max`, locales, a week that starts on Sunday or Monday, and ISO date strings with no time zone in them. Works right to left.
- `CommandPalette`: a modal search over grouped commands, opened with Cmd+K or Ctrl+K. Keywords, shortcuts, disabled items and server-side search.
- `AppShell`: the matte frame of a dashboard. A skip link, a sidebar that collapses to a rail, a sticky top bar, the main landmark, and a bottom tab bar that takes the sidebar's place on phones.
- `Stat`: one key figure on a matte tile, with a label, a value in tabular figures, and an optional change, hint, icon and sparkline.
- `EmptyState`: fills a space with nothing to show yet: no data, no results for a filter, or a failed load with a retry.

Flat mode, density and first paint
- `GalliumProvider mode="flat"` gives every surface inside its matte CSS look and never starts WebGL. A nested provider can switch one region back to metal.
- `roomTracking={false}` on a provider stops the surfaces inside from redrawing as the pointer turns the reflected room. Before, this was only page-wide (`setRoomTracking`).
- One `density` setting: `density="compact"` on a provider, or `data-density="compact"` on any element, tightens controls, list rows, cards and table cells inside it. The spacing comes from public custom properties (`--ga-control-height`, `--ga-option-height`, `--ga-table-row-height` and others) that you can set yourself.
- No blank surfaces while the page loads or hydrates. A metal surface shows its flat fill until the renderer has drawn its first frame and set `data-ga-painted` on it, so server-rendered pages paint straight away.

Packaging
- The ESM build is split per component and tree-shakes. There are 43 subpath exports (`@sheikh566/gallium/text-field`, `/data-table`, `/provider` and so on), each the same value as the root export. A bundle with only `TextField` drops from 50.8 KiB to 0.61 KiB gzipped, and the matte components no longer pull in the WebGL2 renderer or Floating UI.
- Per-component CSS under `@sheikh566/gallium/css/*`: `base.css` plus one file for each component (`text-field.css`, `data-table.css`, ...). Each file names the others it needs at its top. `base.css` and `text-field.css` together are about 3 KiB gzipped, against about 21 KiB for all of `gallium.css`, which still ships. `scripts/split-css.mjs` generates them from `gallium.css`, and CI fails when they drift.
- Every module in the package starts with `"use client";`, so the components import straight into Next.js App Router server components.

Theming
- All rules sit in `@layer gallium.tokens, gallium.components`, so your own unlayered CSS overrides them without `!important`.
- `tokens.prefixed.css` carries every token with a `ga-` prefix (`--ga-ink`, `.ga-text-body`). Load it instead of `tokens.css` next to Tailwind v4 or shadcn/ui and nothing collides with their theme.
- `data-theme="light"` or `"dark"` now works on any element, not just `<html>`, and regions nest both ways. The metal in each region reflects that region's studio.
- The Daylight chart palette (`--chart-1` to `--chart-6`) is retuned so every series holds at least 3:1 against `ground` and `ground-raised`, and neighbouring series stay apart under simulated protan, deutan and tritan vision. Tests check both, in both themes.

Fixes
- `NumberInput` parses what people type more reliably, and validates against `min`, `max` and `required` the way a native number input does.
- `Select` points `aria-describedby` at its hint or error, and its trigger shows a focus ring in WebKit.
- Refs work on React 19, which moved `ref` from `element.ref` to `props.ref`.
- Controls inside a `<fieldset disabled>` dim, stop animating presses and set `data-disabled`, then come back when the fieldset is enabled.
- Toasts shown while a Dialog or Drawer is open can now be used: their buttons work without closing the modal first.
- `Select` and `Combobox` take `renderOption(option, { selected, active })`, and `Menu` takes `renderItem(item, { active, checked })`, for custom rows that keep the roles, keyboard and metal.
- `DateRangePicker` lays out and moves by arrow key correctly on right-to-left pages.
- `GalliumStrings` covers every built-in word in all 42 components, including the new ones' labels, presets and placeholders, so a whole app can be translated through the provider.

Testing
- A Playwright suite (`test/browser/`) checks in real Chromium, Firefox and WebKit what jsdom cannot: rendered metal pixels, the top layer, focus across nested overlays, phone-width layout, right to left, forced colours and WebGL context loss. CI runs it on every push and pull request.
- CI also installs the packed tarball into a fresh app and into a Next.js App Router app: every export imports from the root and its subpath, every module starts with `"use client";`, and every per-component stylesheet parses.
- Releases publish only after the typecheck, tests, build, token, CSS split and bundle checks pass, and are published with npm provenance.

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
