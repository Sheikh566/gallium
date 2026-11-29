Button is a pill-shaped puddle of gallium with its label on the flat top.

Pressing spreads the puddle under the pointer, sends a ripple out from the press point, and lets it rebound past rest. Hovering swells it slightly. The reflections move with the pointer like every other metal surface.

## Props
- `children`: the label. Two or three words, a verb first ("Start pour").
- `variant`: `"liquid"` (default) or `"quiet"`. Quiet is a matte text button for the secondary action beside a gallium one.
- `size`: `"sm"` (34px), `"md"` (44px), `"lg"` (54px).
- `shape`: `"pill"` (default), `"rect"` (`radius-md` corners) or `"circle"` for an icon button. A circle button needs `aria-label`; put a 20px outline icon in `ink` inside.
- `alloy`: `"gallium"` (default) or `"gilt"`. Gilt is for one celebratory action, never the default primary.
- `disabled`, `onClick`, `type` and any other button attributes pass through.

## Use
- One gallium Button per group. Pair it with quiet Buttons.
- Leave 24px clear around it for its shadow. Don't clip it with `overflow: hidden`.
- Labels are set in `text-body-strong` on `ink` with a `liquid-halo` shadow. Don't recolour them.
