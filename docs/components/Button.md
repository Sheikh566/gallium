Button is a pill-shaped puddle of gallium with its label on the flat top.

Pressing spreads the puddle under the pointer, sends a ripple out from the press point, and lets it rebound past rest. Hovering with a mouse or pen swells it slightly; touch never swells it. While it is loading, the puddle breathes and sends a slow ripple from its centre. The reflections move with the pointer like every other metal surface.

## Props
- `children`: the label. Two or three words, a verb first ("Start pour").
- `variant`: `"liquid"` (default) or `"quiet"`. Quiet is a matte text button for the secondary action beside a gallium one.
- `size`: `"sm"` (34px), `"md"` (44px), `"lg"` (54px). Default `"md"`, or the provider's `size`.
- `shape`: `"pill"` (default), `"rect"` (`radius-md` corners) or `"circle"` for an icon button. A circle button needs `aria-label`; put a 20px outline icon in `ink` inside.
- `alloy`: `"gallium"` (default, or the provider's `alloy`) or `"gilt"`. Gilt is for one celebratory action, never the default primary.
- `iconStart`, `iconEnd`: a 20px outline icon (16px at `sm`) before or after the label. They are decorative and hidden from assistive tech, so the label must say what the button does.
- `loading`: the button is working. It sets `aria-busy`, adds the loading text to its name, blocks clicks (and form submission), and stays focusable: it uses `aria-disabled`, not `disabled`, so focus is not lost. A liquid button pulses; a quiet one (and a liquid one in the flat fallback or under reduced motion) shows a small Spinner in place of `iconStart`.
- `loadingText`: added to the accessible name while loading ("Save batch, Saving"). Default the provider's `strings.loading` ("Loading").
- `href`: renders an `<a>` with the same metal and classes. `target`, `rel`, `download`, `hrefLang` and `referrerPolicy` pass through. `disabled` on a link removes its `href`, sets `role="link"` and `aria-disabled`, and blocks clicks; a loading link keeps its `href` but does not navigate.
- `disabled`, `onClick`, `type` (default `"button"`) and any other button attributes pass through. `ref` reaches the `<button>`, or the `<a>` with `href` (type it `HTMLButtonElement | HTMLAnchorElement`).
- State attributes: `data-loading` while loading, `data-disabled` while disabled.

## Use
- One gallium Button per group. Pair it with quiet Buttons.
- Use `href` when the Button goes somewhere (a page, a download); use a plain Button when it does something.
- Keep `loading` short: for a wait of more than a few seconds, show Progress near the result instead.
- Leave 24px clear around it for its shadow. Don't clip it with `overflow: hidden`.
- Labels are set in `text-body-strong` on `ink` with a `liquid-halo` shadow. Don't recolour them.
