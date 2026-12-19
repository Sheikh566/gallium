Gallium is a React 18 component library whose controls are drawn as liquid metal. One shared WebGL2 renderer draws every metal surface. It computes each surface per pixel from a shape, a height field and a lit studio.

Gallium (Ga, element 31) melts at 29.76 °C, below body temperature. Liquid gallium has a surface tension of about 710 mN/m, ten times that of water. So it forms beads, two drops form a neck before they merge, and a puddle has a flat top with a thick rounded rim. The library copies those three behaviours.

## Principles

- **Opaque metal.** Content never shows through metal. A metal surface shows only the reflected studio around it.
- **One studio.** Every metal surface in a scope (the page, or a `data-theme` or `data-look` region) reflects the same studio, and the studio turns as the pointer moves. Reflections move across all controls together, so they look like real objects.
- **Surface tension.** Shapes stretch toward their target, overshoot and settle. A moving bead has a leading edge and a trailing edge on different springs. Drops near each other join with a neck. Shapes never slide stiffly or fade.
- **Limited metal.** Use metal for the controls a person touches and for one hero surface per view. Text, lists and layout stay on matte `ground`. A page that is mostly metal stops looking like metal.

## Content

### UI text

- Labels name the action: "Calibrate", "Start pour", "Discard batch". Keep sentences short.
- Sentence case everywhere. No exclamation marks, no emoji.
- Numbers carry units and use `text-data` or `text-data-lg`: "710 mN/m", "−3.5 dB", "29.8 °C". Use a real minus sign (−).
- Labels on metal are two or three words. Long text goes on matte ground.

### Docs

- Open with one plain sentence (under 20 words) that says what the thing is or does. No metaphor in it.
- No antithesis: avoid "X, not Y", "not X but Y" and "None of it is X".
- No em dashes in prose or headings. Use a period, colon, comma or parentheses. An en dash in a numeric range is fine. Leave code as it is.
- No adjective or noun triplets for rhythm. Lists of real items are fine.
- No stage directions to the reader, such as "Try it" or "Move the pointer".
- Describe UI behaviour with plain verbs: "the bar fills", "the panel opens from the trigger". Avoid "breathes", "pours", "washes", "drains", "blooms" and "flows".
- Use Gallium's defined terms literally: puddle, bead, well, groove, glyph, Pool, metal, matte, alloy, gilt, meniscus, the `env-*` studio.
- No hype or filler: simply, just, seamless, effortless, powerful, beautiful, delightful, stunning, truly, really, magic, world-class, blazing.
- Sentences of about 8 to 20 words, in the present tense. Write "you" or no person. Use imperatives for instructions: "Pass `aria-label` when there is no visible label."
- Headings are plain nouns or short verb phrases in sentence case, with no trailing period and no jokes.
- Prefer a short code example, a list or a table to a paragraph. Give concrete numbers with units.
- Keep every true technical fact: behaviour, props, defaults, keys, caveats and limitations. Check facts against `src/types.ts` (props and their doc comments) and `src/components/*.ts` (behaviour). If a doc disagrees with the code, fix the doc.
- Put rendering detail last ("Metal" in component docs, "How it works" in the README), in plain words with token names.
- Example data uses foundry terms: batches (Ga-2026-11), vessels, 2.4 kg, 29.8 °C, "Start pour", "Discard batch".

### Component docs

Files in `docs/components/` have no H1. Sections, in order:

1. One sentence: what the component is and when to use it.
2. `## Usage`: 3 to 10 lines of JSX that compile against `src/types.ts`, with realistic data.
3. `## Props`: every prop with its default.
4. `## State` (only for components with `data-state` values) and `## Keyboard` (key: effect).
5. `## Guidelines`: when to use it, what to use instead, accessibility advice.
6. `## Metal`: one to three sentences on what the metal does, with token names. Omit for matte components.

Keep special sections such as `## toast()` or `## Shapes` where they fit.

## Colour

- `ground` is the page. `ground-raised` is a matte panel. `well` is a machined recess that holds liquid: grooves, tracks, fields. Give every well a 1px `edge` border and `shadow-well`.
- Set text in `ink`. `ink` is legible on `ground`, `ground-raised`, `well` and the flat top of gallium in both themes. `ink-muted` is for secondary text on matte surfaces only, never on metal.
- Labels on metal get a soft `liquid-halo` text-shadow, so a passing highlight never hides a letter.
- On other alloys and studios the renderer picks the label ink. It keeps `ink` when that reaches 7:1, else it uses `ink-on-dark` or `ink-on-light` with the matching `halo-on-dark` or `halo-on-light`. An alloy can fix its own with `on-<name>`.
- `gilt` means on or selected, and only that. It fills the groove of an active Toggle. The bead shows the gold in its rim because it reflects the floor. Looks and alloys leave it as it is.
- The metal's own colour is its alloy. Gallium is the default; `gilt` (gold) is for one celebratory action. Copper, rose, obsidian, bismuth and pearl are built in, and an app can define its own. The rules are in [Customizing the metal](customizing-metal.md).
- Status uses oxides: `patina` for success, `brass` for warning, `rust` for errors, each with a `*-wash` background. Patina is teal and rust is orange, so the pair does not rely on red against green. Always pair the colour with a word.
- Charts are matte. Their series take `chart-1` to `chart-6` in order, never the oxides. The rules are in [`charts.md`](charts.md).
- Focus is a solid 2px `focus` outline drawn in the DOM above the metal. Its offset comes from three tokens: `focus-offset` (3px) for a standalone control, `focus-offset-tight` (2px) for items packed in a row or inside a field box, and `focus-offset-metal` (4px) for Button and Stepper markers, whose rim and shadow extend past the box.

## The studio (env tokens)

- `studio` picks the room the metal reflects: `loft` (the default, described here), `noir`, `horizon`, `aurora` or `neon`. Every studio except the loft takes coloured light from `env-accent` and `env-accent-2`, and lights each flat top with a gradient that slides as the room turns. Noir, horizon and neon are dark rooms in both themes, so labels on them switch to `ink-on-dark` by day too.
- In the loft and aurora, `env-zenith` sets how bright a flat top is, so it sets label contrast. Daylight keeps gallium's flat tops near #c4c4c4 under `ink` (8:1 or better). Night keeps them near #454545 under light `ink` (7.5:1 or better). Keep `env-zenith` between #b8b8b8 and #d4d4d4 by day, and between #3c3c3c and #505050 at night. Outside that range the renderer switches labels to `ink-on-dark` or `ink-on-light` to hold 7:1, so labels stop matching the rest of the theme.
- Night keeps the ceiling dark and the walls lit: dark flat tops, silver rims, light labels.
- `env-shade` supplies the darks. Metal with no dark reflections looks like plastic, so never lighten it to soften the look.
- The floor reflection is automatic. Metal on a raised panel reflects `ground-raised`. Metal in a gilt groove reflects `gilt`.

## Type

- Unbounded for display: `text-display-xl`, `text-display`, `text-title`. Never below 24px. Its wide, round letters match the liquid shapes.
- Instrument Sans for everything you read or click: `text-body-lg` (lead paragraphs), `text-body`, `text-body-strong` (button labels), `text-label`, `text-caption`.
- Geist Mono, tabular, for values: `text-data`, `text-data-lg`.

## Space and shape

- Metal needs room for its cast shadow and stray droplets. Keep 48px clear around Pools and `space-6` (24px) around Buttons, and do not clip a metal component with `overflow: hidden`.
- Pool content has `space-7` (28px) padding. This keeps text on the flat top, inside the 16px meniscus.
- Controls that hold liquid are pills (`radius-pill`). Pools use `radius-lg`. A liquid corner is never tighter than its meniscus.

## Motion

- `spring-lead` and `spring-trail` drive the two ends of a moving bead. The gap between them is the stretch. The Slider bead uses stiffer springs (560/0.55 and 170/0.44).
- `spring-press` spreads a puddle under the finger and lets it rebound past rest.
- Every press sends a ripple across the surface from the press point.
- `viscosity` scales every liquid spring, from 0.5 (fast, bouncy) to 2 (slow, heavy). It is read from `:root` only, so one page has one motion feel. The reflected room keeps its own spring.
- Under `prefers-reduced-motion`, springs snap, ripples are off and the studio holds still. The metal still renders, and state changes are instant.

## Feedback

- Use Progress for anything with a known end. Its thread fills to the value. Leave `value` out only while the length is unknown.
- Use Spinner for short waits that cannot be measured. One per region.
- A Toast confirms a completed action in one line, with at most one action ("Undo"). Errors that need a decision never go in a toast.
- Small metal (check marks, radio beads, badge dots, spinner drops) reflects a floor derived from `env-wall` and a brighter ceiling than large surfaces. This keeps it legible as metal at 10–15px.

## Iconography

- Gallium ships no UI icon set. Use a 1.5px-stroke outline set in `ink` at 20px inside buttons. Keep icons out of the metal.
- `Glyph` renders twelve inflated chrome shapes with the same physics: sharp (sparkle, twinkle, star, burst), soft (heart, petals, trefoil, chevron, drop) and organic (blob, knot, ring). Use them for brand moments, empty states and celebration, at 48px or larger. They are decorative and do not work as functional icons.

## Do

- One hero surface per view: a Pool with the key number, or one large Glyph.
- Put Pools and controls on `ground` or `ground-raised`, so the floor reflection has a colour to pick up.
- Keep labels on metal short, and test them in both themes.
- Give an app one alloy or one look, set on `:root` or `<html>`. Change it per region only for a separate context, such as a marketing hero.
- Test a custom alloy in both themes, and fix any contrast warning in the console.

## Don't

- Don't stack metal on metal or nest a Pool inside a Pool. The one exception is Buttons inside a Dialog with `surface="liquid"`.
- Don't recolour the metal with CSS filters or overlays. Define an alloy and set `--alloy`, or pass `alloy` to a component.
- Don't mix several alloys in one view. The one exception is a gilt Button for a single celebratory action.
- Don't animate metal with CSS transforms. The springs move it.
- Don't put body copy on metal.

## Using this system

- Install `@sheikh566/gallium`. Import the components from it, plus `tokens.css` and `gallium.css`. Add `fonts.css` for the three Google Fonts, and `looks.css` for the five looks.
- Without a build step, load `dist/fonts.css` (optional), `dist/tokens.css`, `dist/gallium.css`, React 18 and `dist/gallium.js`. The components are then on `window.Gallium`.
- The renderer starts with the first metal component and needs WebGL2. Without it, every component shows a flat, legible fill (`.ga-flat`). `Gallium.supported()` returns `true` when the renderer is running.
- The renderer rereads tokens when `data-theme` or `data-look` changes on any element, and when `class` or `style` changes on `<html>` or on an element that lights a surface. Call `Gallium.refreshTheme()` after any other token change at runtime, such as a swapped stylesheet.
- `Gallium.diagnostics()` returns the renderer's state for bug and performance reports: why the metal is off, the GPU, software rendering, the slow readback path, surface count and recent frame times.
- On pages with many metal surfaces, `Gallium.setRoomTracking(false)` stops the studio from following the pointer.
- The renderer recovers when the browser drops the graphics context, redraws when the screen's pixel density changes, and caps a single surface at about 1.8 megapixels.

## How the metal is rendered

Read this before you change tokens or add a component.

1. **Shape.** A component describes its liquid as 2D signed-distance primitives: rounded box, capsule, star, heart, metaball blob, ring, drop, ellipse and lens. A surface has up to eight. They are joined by a smooth union, so primitives closer than the union radius form a neck.
2. **Height.** The distance field becomes height in one of two profiles:
   - *Puddle*: a quarter-circle meniscus of width `meniscus-*` times `meniscus-scale` (the rim's height scales with it), then a flat top. Controls and Pools use it, so labels sit on level metal.
   - *Inflated*: height grows with the square root of the distance from the edge, and with the square root of `meniscus-scale`. Glyphs use it. It gives the creased ridges along a star's arms and the tube of a ring.
   A primitive marked as a subtraction cuts a smooth hole. The knot Glyph gets its off-centre opening this way.
   Rim lumps, a slight sag and press ripples are added on top.
3. **Normal.** Finite differences of the height give the surface normal at each pixel.
4. **Reflection.** The view ray reflects off the normal into the procedural studio named by `studio`. The default loft is built from the `env-*` tokens: the `env-zenith` ceiling, the `env-key` softbox, a paned `env-window`, soft `env-wall` bands, black flags in `env-shade`, and a floor. The other studios use some of the same tokens plus `env-accent` and `env-accent-2`, and light the flat top with a gradient of their own. The floor takes the colour of the element under the metal and darkens where the object shades it. A satin `finish` averages the room over a ring of nearby directions. Schlick Fresnel with the alloy's `f0` sets reflectance, a thin `film` tints it by angle, then ACES tone mapping is applied.
5. **Motion.** Springs move the primitives, scaled by `viscosity`. The studio follows the pointer on `spring-room`.

The `spring-*` tokens drive the shared springs. Set them on `:root` as "stiffness damping" (for example `--spring-lead: 420 0.52`). Gallium reads them when the first component renders and again on a theme change or `refreshTheme()`; springs that already exist keep their values until they are retargeted or remounted. Components with their own motion (the Slider bead, the Checkbox mark, Progress, Stepper and others) keep their own springs. `viscosity` scales every one of these springs except the room's, and existing springs pick it up as soon as it is reread. The `meniscus-*` tokens are reference values for layout: the renderer has the widths built in, so changing them does not change the metal. `meniscus-scale` does.

One offscreen WebGL2 context renders every surface and copies each region into the component's own canvas. Frames run only while something moves.
