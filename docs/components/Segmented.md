Segmented is a row of options in a machined track; one gallium bead sits under the chosen option and flows to the next.

When the choice changes, the bead stretches toward the new option, thins as it stretches (its volume stays roughly constant), then pulls its tail in and settles. Labels sit above the metal: `ink` on the bead, `ink-muted` in the track.

## Props
- `options`: strings, or `{ value, label, disabled }`.
- `value` and `onChange(value)` for controlled use, or `defaultValue`.
- `aria-label`: names the group.
- `size`: `"md"` (default, 36px options) or `"sm"` (28px).

## Use
- Two to five short options that switch a view in place.
- Arrow keys, Home and End move the selection, following the radio-group pattern.
