Avatar is a matte portrait of a person: their picture, or their initials when there is none.

The face is matte. The optional status dot is a small gallium bead resting in an oxide well, like Badge's bead: it reflects the wash around it, so an online bead has a patina rim.

## Props
- `alt` (required): the person's name. Pass `""` when the name is already written next to the avatar; it is then decorative.
- `src`: the picture. If it fails to load, the initials show instead; a new `src` gets a fresh try. `imgProps` passes extra attributes to the `<img>` (`loading`, `srcSet`, `referrerPolicy`).
- `name`: initials come from this, or from `alt`: the first letters of the first and last words ("Ada Lovelace" gives "AL").
- `size`: px, or `"sm"` (28), `"md"` (40, default, or the provider's `size`), `"lg"` (56).
- `shape`: `"circle"` (default) or `"rounded"`.
- `status`: `"online"` (patina), `"away"` (brass), `"busy"` (rust), `"offline"` (neutral, dimmed bead). A visually hidden word ("Online") goes with it, so colour is never the only signal. `statusLabel` changes the word.
- `ref` and other attributes go on the outer element. `data-state` is `image` or `fallback`; `data-status` repeats the status.

## Use
- People in lists, headers and comments. Put the name in text beside it where there is room.
- The fallback has `role="img"` named by `alt`, just as the picture is.
