Button runs an action, or goes to a page when it has `href`.

## Usage
```jsx
<>
  <Button variant="quiet" onClick={onCancel}>Cancel</Button>
  <Button loading={pouring} onClick={startPour}>Start pour</Button>
</>
```

## Props
- `children` (required): the label. Two or three words, verb first ("Start pour").
- `variant`: `"liquid"` (default) is a gallium puddle. `"quiet"` is a matte text button for the secondary action beside a gallium one.
- `size`: `"sm"` (34px), `"md"` (44px) or `"lg"` (54px). Default `"md"`, or the provider's `size`.
- `shape`: `"pill"` (default), `"rect"` (`radius-md` corners, liquid only) or `"circle"` for an icon button. A circle button needs `aria-label`; put a 20px outline icon in `ink` inside.
- `alloy`: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium). Keep gilt for one celebratory action. Don't make it the default primary.
- `iconStart`, `iconEnd`: a 20px outline icon (16px at `sm`) before or after the label. They are hidden from assistive tech, so the label must say what the button does.
- `loading`: the button is working. It sets `aria-busy`, adds `loadingText` to its name, and blocks clicks and form submission. It sets `aria-disabled` and leaves `disabled` off, so it keeps focus. A liquid button pulses. A quiet one, and a liquid one in the flat fallback or under reduced motion, shows an 18px Spinner in place of `iconStart`.
- `loadingText`: added to the accessible name while loading ("Save batch, Saving"). Default the provider's `strings.loading` ("Loading").
- `href`: renders an `<a>` with the same look. `target`, `rel`, `download`, `hrefLang` and `referrerPolicy` pass through. A disabled link loses its `href`, gets `role="link"` and `aria-disabled`, and blocks clicks. A loading link keeps its `href` but does not navigate.
- `disabled`, `onClick`, `type` (default `"button"`) and other button attributes pass through. `ref` reaches the `<button>`, or the `<a>` with `href` (type it `HTMLButtonElement | HTMLAnchorElement`).
- `data-loading` is set while loading, `data-disabled` while disabled.

## Guidelines
- Use one gallium Button per group. Pair it with quiet Buttons.
- Use `href` when the Button goes somewhere (a page, a download). Use a plain Button when it does something.
- Keep `loading` short. For a wait of more than a few seconds, show [Progress](Progress.md) near the result.
- Leave 24px clear around a gallium Button for its shadow. Don't clip it with `overflow: hidden`.
- Labels are set in `text-body-strong` on `ink` with a `liquid-halo` shadow. Don't recolour them.

## Metal
A press widens the puddle under the pointer, sends a ripple out from the press point and lets it rebound past rest. Enter (and Space on a `<button>`) presses it from the centre. Hovering with a mouse or pen swells it slightly; touch never does. While loading, the puddle pulses and sends a slow ripple from its centre. The reflections move with the pointer, as on every metal surface.
