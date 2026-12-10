# Customizing the metal

CSS tokens set the alloy, finish, film, studio, rim depth and motion of every metal surface.

An app that sets none of them renders the same pixels as Gallium did before 0.8.0. A browser test compares the old and new shaders to keep it that way.

To try each setting on live components, open [Make it yours](https://galliumui.dev/#make) on the demo page. It measures the label contrast and writes the CSS for you.

## Pick a look

A look is a named set of metal tokens. Import `looks.css` after the token file, then put `data-look` on `<html>`:

```js
import '@sheikh566/gallium/tokens.css';
import '@sheikh566/gallium/looks.css';
import '@sheikh566/gallium/gallium.css';
```

```html
<html data-look="forge">
```

| Look | Alloy | Studio | What it looks like |
| --- | --- | --- | --- |
| `noir` | `obsidian` | `noir` | Rim-lit black chrome with slightly thinner rims. On a dark ground its small indicators are lit cold blue. |
| `holo` | `bismuth` | `neon` | Holographic chrome that shifts through purple, blue and pink. Slightly deeper rims and quicker motion. |
| `pearl` | `pearl` | `aurora` | Soft pastel pearl with a satin finish. Slightly deeper rims and slow, heavy motion. |
| `forge` | `copper` | `horizon` | Warm copper under a low sun. Deeper rims and slow, heavy motion. |
| `mercury` | `gallium` | `loft` | Thin, fast mirror chrome. Thin rims and quick, bouncy motion. |

The exact values of each look are in `tokens.json`, under `looks`.

- A look sets six tokens: `--alloy`, `--studio`, `--env-accent`, `--env-accent-2`, `--meniscus-scale` and `--viscosity`.
- It leaves ground, ink, type and the `gilt` accent to the theme, so every look works in Daylight and Night.
- Its selector outranks the theme blocks of `tokens.css`, so the import order of the two files does not matter.
- With `tokens.prefixed.css`, import `looks.prefixed.css` instead. It sets only the `--ga-` names.
- Without a build step, add `<link rel="stylesheet" href="dist/looks.css">` after `dist/tokens.css`.

On a region below `<html>`, a look changes material and light. It changes motion only on `<html>`, because `--viscosity` is read from `:root` (see [Viscosity](#viscosity)).

To switch looks at run time, change the attribute. The renderer rereads the tokens whenever `data-look` changes on any element.

```js
document.documentElement.dataset.look = 'holo';
delete document.documentElement.dataset.look;
```

To change one part of a look, override that token in unlayered CSS. Unlayered rules beat the `gallium.tokens` layer. With the prefixed files, override the `--ga-` name:

```css
[data-look="forge"] { --meniscus-scale: 1; }
```

## Make your own alloy

An alloy is a name with three tokens. Define them, then make the alloy the default with `--alloy`:

```css
:root {
  --brandium-f0: #8fd3c7;
  --brandium-finish: 0.25;
  --brandium-film: 0.1;
  --alloy: brandium;
}
```

Every metal surface without an alloy of its own is now brandium. A component can also name the alloy directly:

```jsx
<Button alloy="brandium">Start pour</Button>
<GalliumProvider alloy="brandium">
  <Pool>Ga-2026-11</Pool>
</GalliumProvider>
```

| Token | Required | What it sets |
| --- | --- | --- |
| `--<name>-f0` | Yes | The colour the metal reflects when seen straight on. Fresnel lightens it toward white at grazing angles. |
| `--<name>-finish` | No, default `0` | From `0` (mirror) to `1` (satin). See [Finish](#finish). |
| `--<name>-film` | No, default `0` | From `0` (none) to `1` (strong iridescent film). See [Film](#film). |
| `--<name>-flat` | No | The fill in flat mode and, where the label stays readable on it, before the first frame. See [Flat mode and first paint](#flat-mode-and-first-paint). |
| `--on-<name>` | No | A fixed label colour on this alloy. See [Labels and contrast](#labels-and-contrast). |

- Any name works once its `--<name>-f0` is defined.
- `f0` sets how bright the flat top reads. A light `f0` gives bright metal; a dark one gives black chrome, and labels on it switch to light ink.
- The renderer reads each token as `--name` first, then `--ga-name`. With `tokens.css`, set the plain names, because that file defines both and the plain one wins. With `tokens.prefixed.css`, either name works.
- Set the tokens on `:root`, a `[data-theme]` element or a `[data-look]` element. The renderer reads them only there (see [Scopes](#scopes)).

## The knobs

### Alloy

`--alloy` names the default alloy of a scope. A surface takes the first of these that is set:

1. the component's `alloy` prop
2. the `alloy` of the nearest `GalliumProvider`
3. `--alloy` in the surface's scope
4. `gallium`

`--alloy` reaches every metal surface. That includes the nine components with no `alloy` prop: Toggle, Slider, Checkbox, RadioGroup, Segmented, Badge, Avatar, Alert and Tooltip. The provider's `alloy` prop reaches only components that take `alloy`.

```css
:root { --alloy: copper; }
```

Seven alloys are built in. Their values are in `tokens.json`.

| Alloy | What it looks like |
| --- | --- |
| `gallium` | Silver mirror. The default. |
| `gilt` | Gold mirror. Keep it for one celebratory action. |
| `copper` | A near mirror. Light apricot by day in the loft, deep and warm under a dark studio such as horizon. |
| `rose` | Rose gold, lightly brushed, with a faint warm film. |
| `obsidian` | Black chrome mirror with a trace of film on the rims. Its flat tops are dark in both themes. On a dark ground its small indicators are lit so they stay visible. |
| `bismuth` | A near mirror with the strongest film: rims cycle through violet, blue and gold, and the flat top changes hue, as the room turns. |
| `pearl` | Pale satin with a faint pastel film. |

An alloy with no `--<name>-f0` renders as gallium. The console warns once per name: `Gallium: no --brandium-f0 is defined for alloy "brandium", so it renders as gallium.`

The `gilt` colour token is separate from the gilt alloy. It still means on or selected, and it fills the groove of an active Toggle whatever the alloy.

### Finish

`--<name>-finish` runs from `0` (mirror) to `1` (satin). Satin blurs the reflected room, most on the rims, and keeps its dark contours.

```css
:root { --brandium-finish: 0.6; }
```

### Film

`--<name>-film` runs from `0` (none) to `1` (strong). A thin film tints the metal and shifts its hue along the rims and as the room turns. On a flat top it shifts the hue and keeps the brightness, so label contrast holds.

```css
:root { --brandium-film: 0.4; }
```

Values outside `0` to `1` are clamped. A missing finish or film counts as `0`.

### Studio and accents

`--studio` picks the room the metal reflects. An unknown name means `loft`.

| Studio | What it looks like | Flat tops |
| --- | --- | --- |
| `loft` | The room Gallium always had: a bright ceiling, a softbox, a paned window, soft wall bands and black flags. The default. | Light by day, dark at night |
| `noir` | A dark room with a wide rim light. Faces are near black with a faint cold sheen. | Dark in both themes |
| `horizon` | A dusk sky with a low sun. Rims glow warm. | Dark in both themes |
| `aurora` | A ceiling that runs between the two accents, as bright as the theme's ceiling. | Light by day, deep at night |
| `neon` | A dark room lit by coloured tubes. Faces shift between the accents: blue, violet and magenta in the holo look. | Dark in both themes |

- Every studio except the loft lights a flat top with a gradient that slides as the pointer turns the room. The studio sets how bright a face is, and the accents set its hue.
- Noir, horizon and neon are dark rooms in both themes. Labels on every alloy there switch to `ink-on-dark`, by day too.
- A dark bead on a dark ground would vanish. Small and thin indicators, such as a Checkbox tick, a Slider fill and a Tabs thread, therefore get a soft overhead light in the studio's hue when the ground behind them is dark. The light stays off on a light ground. In the loft only obsidian gets it, so gallium and gilt there are unchanged.
- `--env-accent` and `--env-accent-2` colour the lights of every studio except the loft, which ignores them. The usage notes in `tokens.json` say where each studio uses them.
- The accents have one value for both themes, so set them once:

```css
:root {
  --studio: neon;
  --env-accent: #ff3d7f;
  --env-accent-2: #2ee6d6;
}
```

### Meniscus scale

`--meniscus-scale` multiplies the rim width of every surface. It runs from `0.6` (thin) to `1.5` (deep), default `1`.

- On a puddle (controls and Pools) the rim's height grows with its width, so `1.5` gives a rim 1.5 times as wide and as tall.
- A Glyph's dome follows a square-root profile, so its height grows with the square root of the scale: about 1.22 times at `1.5`.

```css
:root { --meniscus-scale: 1.3; }
```

- Values outside the range are clamped.
- Label padding does not change, so deep rims leave less flat top for a label.
- The `meniscus-sm`, `meniscus-md` and `meniscus-lg` tokens stay layout references. The renderer does not read them.

### Viscosity

`--viscosity` scales every liquid spring. It runs from `0.5` (fast, bouncy) to `2` (slow, heavy), default `1`.

```css
:root { --viscosity: 1.6; }
```

- At `2` the liquid moves at about half speed. At `0.5` it moves about twice as fast.
- Above `1` the springs also damp more, so the liquid overshoots less. Below `1` they bounce more.
- It applies on top of the `spring-*` tokens and the components' own springs (the Slider bead, the Checkbox mark and others).
- The reflected room keeps its own spring, `spring-room`.
- It is read from `:root` only. A `--viscosity` on a region does nothing.
- Under `prefers-reduced-motion`, springs still snap.

## Scopes

The renderer reads metal tokens from the nearest `[data-theme]` or `[data-look]` ancestor of a surface, else from `<html>`. That element is the surface's scope.

```html
<html data-theme="dark">
  <main>…gallium in the loft…</main>
  <section data-look="noir">…black chrome in the noir studio…</section>
  <aside data-theme="light">…a Daylight panel with the page's alloy…</aside>
</html>
```

A token on a plain element does not reach the metal, because the renderer reads the scope element. To give a region its own tokens, give it a `data-look` with your own name. A `data-look` value that no stylesheet defines still makes the element a scope.

```html
<section data-look="brand">…</section>
```

```css
[data-look="brand"] { --alloy: brandium; --studio: horizon; --meniscus-scale: 1.2; }
```

Nesting:

- The nearest scope wins for everything inside it.
- Tokens inherit like any custom property. A `data-theme` region inside a look keeps the look's alloy, studio, accents and meniscus scale, because those tokens have one value for both themes.
- `--viscosity` comes from `:root` only, so one page has one motion feel.

The renderer rereads tokens when the colour scheme changes, and when `data-theme` or `data-look` is added, changed or removed on any element. It also rereads when `class` or `style` changes on `<html>` or on an element that already lights a surface. After any other token change, such as a stylesheet swapped at run time, call `refreshTheme()`.

## Labels and contrast

The renderer picks the label colour of each surface, so labels keep 7:1 on any alloy and studio where some ink can reach it. It works out the colour of the flat top at several turns of the room and several points across the face, then:

1. uses `--on-<name>` when the alloy defines it
2. else keeps the theme's `--ink` when it reaches 7:1 at every sampled point
3. else uses `--ink-on-dark` or `--ink-on-light`, whichever contrasts more
4. warns once per alloy when even that stays under 4.5:1

The warning reads: `Gallium: labels on alloy "brandium" reach only 3.9:1. Set --on-brandium or adjust its tokens.`

The renderer marks the surface's host element. Gallium's CSS reads the marks, so you need to style nothing yourself.

| Mark | When | Effect |
| --- | --- | --- |
| No mark | The theme's `ink` is kept | The label is `ink`, as before. With the default tokens, gallium surfaces get no mark. |
| `data-ga-ink="light"` | The label needs light ink | The label is `ink-on-dark`, with the `halo-on-dark` halo. |
| `data-ga-ink="dark"` | The label needs dark ink | The label is `ink-on-light`, with the `halo-on-light` halo. |
| `--ga-on-metal` (inline style) | The alloy has `--on-<name>`, or the surface sits inside another marked surface | The label is that colour. `data-ga-ink` gives its side, from its luminance. |
| `--ga-metal-fill` (inline style) | The alloy has `--<name>-flat`, or the chosen ink would not hold 7:1 on the flat fill | The fill shown before the metal paints: the alloy's `-flat` colour, or else the metal's own flat top at rest. |

- A surface inside another marked surface, such as a Button in a Pool, gets its own marks. It never inherits the outer surface's label colour.
- Small beads and Glyphs carry no text, so they get only `--ga-metal-fill`.
- An unlayered reset such as `a { color: inherit; }` beats Gallium's layered rules. A link-based label, such as the current NavList link, then takes its parent's colour and loses its ink. Put the reset in a layer below `gallium`, or keep it off Gallium's classes with `a:not([class*="ga-"])`.
- Set `--on-<name>` when your brand needs a fixed label colour on its alloy:

```css
:root { --on-brandium: #0d2b27; }
```

- `--on-gilt` already names the text colour on the `gilt` fill of an active Toggle groove. The gilt alloy therefore takes no label override, and the rule picks its ink.

What the 7:1 promise covers:

- Every built-in alloy in the loft, and every look, in Daylight and Night. Unit tests check that some ink reaches 7:1 at every sampled point, with the gilt exception below. The browser suite measures rendered labels on a liquid Button in Chromium, Firefox and WebKit.
- Every built-in alloy in every studio stays above the 4.5:1 warning in both themes.
- One known limit, older than this release: gilt in the loft reaches 7:1 at the centre of a face, and at least 6:1 at the corners of a large surface with the room turned far.
- Your own alloys, accents and studio choices are not tested. The renderer still picks the better ink and warns under 4.5:1. Check them in both themes, and watch the console.

## Flat mode and first paint

In flat mode and without WebGL2, a surface shows a flat fill. A surface that is waiting for its first frame shows the same fill as a stand-in.

- An alloy with `--<name>-flat` fills with that colour. Copper, rose, obsidian, bismuth and pearl have one for each theme.
- Gallium and gilt keep the grey `env-zenith` fill they always had. So does any alloy without a `-flat` token.
- In flat mode the label ink follows the same rule, measured against the flat fill.
- A surface waiting for its first frame already takes the ink its metal will have. When that ink would not hold 7:1 on the flat fill, as in a dark studio by day, the stand-in is the metal's own flat top at rest. The first frame then matches what was shown before it.
- Server-rendered HTML carries no marks. It shows the grey `env-zenith` fill and the theme's ink until the component mounts.

Give your own alloy a flat colour for each theme, in the same selectors as `tokens.css`:

```css
:root, [data-theme="light"] { --brandium-flat: #b9d9d3; }
[data-theme="dark"] { --brandium-flat: #2c4a45; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { --brandium-flat: #2c4a45; }
}
```

## What stays fixed

- **Opaque metal.** No token makes metal transparent. Content never shows through it.
- **One studio per scope.** Every surface in a scope reflects the same studio, and the room turns with the pointer for all of them together.
- **Surface tension.** Viscosity changes speed and damping. Beads still stretch, overshoot and settle, and nearby drops still join with a neck.
- The shapes of every component, the label padding, and the meaning of the `gilt` colour token.

The [brand book](brand-book.md) still applies: limited metal, one studio per page, and gilt for on or selected.

## Token reference

| Token | Values | Default | Read from |
| --- | --- | --- | --- |
| `--alloy` | An alloy name | `gallium` | The scope |
| `--<name>-f0` | A colour | Set for the seven built-in alloys | The scope |
| `--<name>-finish` | `0` (mirror) to `1` (satin) | `0` when missing | The scope |
| `--<name>-film` | `0` (none) to `1` (strong) | `0` when missing | The scope |
| `--<name>-flat` | A colour | Set for copper, rose, obsidian, bismuth and pearl | The scope |
| `--on-<name>` | A colour | Not set. Not read for gilt | The scope |
| `--studio` | `loft`, `noir`, `horizon`, `aurora`, `neon` | `loft` | The scope |
| `--env-accent`, `--env-accent-2` | A colour | One value for both themes | The scope |
| `--meniscus-scale` | `0.6` to `1.5` | `1` | The scope |
| `--viscosity` | `0.5` to `2` | `1` | `:root` only |
| `--ink-on-dark`, `--ink-on-light` | A colour | Set in both themes | The scope |
| `--halo-on-dark`, `--halo-on-light` | A colour | Set in both themes | Gallium's CSS |

- Numbers outside their range are clamped. A value that is not a number uses the default.
- `data-look="noir"`, `"holo"`, `"pearl"`, `"forge"` and `"mercury"` apply the looks in `looks.css`. Any other value only makes a scope.
- The values of every built-in token, with a usage note each, are in `tokens.json`.
