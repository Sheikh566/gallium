Gallium is a component library made of liquid metal. Glass-style interfaces bend light through a surface. Gallium bounces it off one. Every metal surface here is rendered, not painted: a shape becomes a height field, the height field becomes a surface normal at every pixel, and that normal reflects a lit studio. Nothing in the metal is a gradient or an inset shadow.

Gallium (Ga, element 31) melts at 29.76 °C, so it turns liquid in your hand. Liquid gallium has a surface tension of about 710 mN/m, ten times that of water. That is why it beads instead of spreading, why two drops grow a neck before they merge, and why a puddle has a flat top with a thick rounded rim. The library copies those three behaviours.

## Principles

- **Reflect, don't refract.** Metal is opaque. Content never shows through it. What you see on a surface is the room around it.
- **One room.** Every metal surface on a page reflects the same studio, and that studio turns as the pointer moves. Reflections slide across all controls together, which is what makes them read as real objects.
- **Surface tension.** Shapes stretch toward where they are going, overshoot and settle. A moving bead has a leading edge and a trailing edge on different springs. Drops near each other join with a neck. Nothing slides stiffly or fades.
- **Metal is the exception.** Use metal for the controls a person touches and for one hero surface per view. Text, lists and layout stay on matte `ground`. A page that is mostly metal stops looking like metal.

## How the metal is rendered

Read this before changing tokens or adding a component.

1. **Shape.** A component describes its liquid as 2D signed-distance primitives: rounded box, capsule, star, heart, metaball blob, ring, drop. Up to eight per surface, joined by a smooth union, so primitives closer than the union radius grow a neck.
2. **Height.** The distance field becomes height in one of two profiles:
   - *Puddle*: a quarter-circle meniscus of width `meniscus-*`, then a flat top. Controls and Pools use it, so labels sit on calm metal.
   - *Inflated*: height grows with the square root of the distance from the edge. Glyphs use it. It produces the creased ridges along a star's arms and the tube of a ring.
   Primitives can also cut: a primitive marked as a subtraction carves a smooth hole, which is how a knot gets its off-centre opening.
   Rim lumps, a slight sag and press ripples are added on top.
3. **Normal.** Finite differences of the height give the surface normal per pixel.
4. **Reflection.** The view ray reflects off the normal into a procedural studio built from the `env-*` tokens: `env-zenith` ceiling, `env-key` softbox, a paned `env-window`, soft wall bands, black flags in `env-shade`, and a floor that takes the colour of whatever the metal sits on, darkened where the object shades it. Schlick Fresnel with `gallium-f0` (or `gilt-f0`) sets reflectance, then ACES tone mapping.
5. **Motion.** Springs (`spring-*`) move the primitives. The room follows the pointer on `spring-room`.

One offscreen WebGL2 context renders every surface and copies each region into the component's own canvas. Frames run only while something moves.

## Content

- Voice: precise, calm, physical. Short sentences. Say what happens: "Calibrate", "Start pour", "Discard batch".
- Sentence case everywhere. No exclamation marks, no emoji.
- Numbers carry units and sit in `text-data` or `text-data-lg`: "710 mN/m", "−3.5 dB", "29.8 °C". Use a real minus sign.
- Labels on metal are two or three words. Long text belongs on matte ground.

## Colour

- `ground` is the page. `ground-raised` is a matte panel. `well` is a machined recess that holds liquid: grooves, tracks, fields. Give every well a 1px `edge` border and `shadow-well`.
- Set text in `ink`. `ink` is legible on `ground`, `ground-raised`, `well` and on the flat top of gallium in both themes. `ink-muted` is for secondary text on matte surfaces only, never on metal.
- Labels on metal get a soft `liquid-halo` text-shadow, so a passing highlight never swallows a letter.
- `gilt` means on or selected, and only that. It fills the groove of an active Toggle. The bead picks up the gold in its rim because it reflects the floor.
- Status uses oxides: `patina` for success, `brass` for warning, `rust` for errors, each with a `*-wash` background. Patina is teal and rust is orange, so the pair works without relying on red against green. Always pair the colour with a word.
- Focus is a solid 2px `focus` ring at a 3px offset, drawn in the DOM above the metal.

## The studio (env tokens)

- `env-zenith` decides how bright every flat top is, so it decides label contrast. Daylight keeps flat tops near #c4c4c4 under `ink` (8:1 or better). Night keeps them near #454545 under light `ink` (7.5:1 or better). Stay within the ranges in its usage note.
- Night keeps the ceiling dark and the walls lit: dark flat tops, silver rims, light labels.
- `env-shade` supplies the darks. Metal with no dark reflections reads as plastic, so never lighten it to "soften" the look.
- The floor reflection is automatic: metal on a raised panel reflects `ground-raised`, metal in a gilt groove reflects `gilt`.

## Type

- Unbounded for display: `text-display-xl`, `text-display`, `text-title`. Never below 24px. Its wide, round letters echo the liquid shapes.
- Instrument Sans for everything you read or click: `text-body`, `text-body-strong` (button labels), `text-label`, `text-caption`.
- Geist Mono, tabular, for values: `text-data`, `text-data-lg`.

## Space and shape

- Metal needs room around it for its cast shadow and stray droplets. Keep `space-6` (24px) clear around Pools, and do not clip a metal component with `overflow: hidden`.
- Pool content sits at `space-7` (28px) padding, which keeps text on the flat top, inside the 16px meniscus.
- Controls that hold liquid are pills (`radius-pill`). Pools use `radius-lg`. Liquid never holds a corner tighter than its meniscus.

## Motion

- `spring-lead` and `spring-trail` drive the two ends of every moving bead. The gap between them is the stretch.
- `spring-press` spreads a puddle under the finger and lets it rebound past rest.
- Every press sends a ripple across the surface from the press point.
- Under `prefers-reduced-motion`, springs snap, ripples are off and the room holds still. The metal still renders, and state changes are instant.

## Feedback

- Progress for anything with a known end; its thread pours to the value. Leave `value` out only while the length is unknown.
- Spinner for short waits that can't be measured. One per region.
- Toast confirms what just happened, in one line, with at most one action ("Undo"). Errors that need a decision never go in a toast.
- Small metal (check marks, radio beads, badge dots, spinner drops) reflects a darker studio floor and a brighter ceiling than large surfaces, so it still reads as metal at 10–15px.

## Iconography

- Gallium ships no UI icon set. Use a 1.5px-stroke outline set in `ink` at 20px inside buttons, and keep icons out of the metal itself.
- `Glyph` renders twelve inflated chrome shapes with the same physics: sharp (sparkle, twinkle, star, burst), soft (heart, petals, trefoil, chevron, drop) and organic (blob, knot, ring). Use them for brand moments, empty states and celebration, at 48px or larger. They are not functional icons.

## Do

- One hero surface per view: a Pool with the number that matters, or one large Glyph.
- Put Pools and controls on `ground` or `ground-raised`, so the floor reflection has something to pick up.
- Keep labels on metal short, and test them in both themes.

## Don't

- Don't stack metal on metal or nest a Pool inside a Pool. The one exception: Buttons inside a gallium Dialog, a bead resting on a pool.
- Don't recolour the metal with CSS filters or overlays. Change `gallium-f0`, or use `alloy="gilt"`.
- Don't animate metal with CSS transforms. Let the springs move it.
- Don't put body copy on metal.

## Using this system

Install `@sheikh566/gallium` and import the components from it, plus `tokens.css` and `gallium.css` (and `fonts.css` for the three Google Fonts). Without a build step, load `dist/fonts.css` (optional), `dist/tokens.css`, `dist/gallium.css`, React 18 and `dist/gallium.js`; the components are then on `window.Gallium`. The renderer starts with the first metal component and needs WebGL2. Without it, every component falls back to a flat, legible fill (`.ga-flat`). `Gallium.supported()` reports which you got. Call `Gallium.refreshTheme()` after changing the `env-*` values at runtime. On pages with a great deal of metal, `Gallium.setRoomTracking(false)` holds the reflected room still. The renderer recovers on its own if the browser drops the graphics context, redraws when the screen's pixel density changes, and caps any single surface at about 1.8 megapixels.
