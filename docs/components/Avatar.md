Avatar shows a person's picture, or their initials when there is no picture.

## Usage
```jsx
<>
  <Avatar alt="Mira Okafor" src="/people/mira.jpg" status="online" size="lg" />
  <Avatar alt="Ivo Brandt" status="offline" size="lg" shape="rounded" />
</>
```

## Props
- `alt` (required): the person's name. Pass `""` when the name is already written next to the avatar; the avatar is then decorative.
- `src`: the picture. If it fails to load, the initials show instead, and a new `src` gets a fresh try.
- `imgProps`: extra attributes for the `<img>` (`loading`, `srcSet`, `referrerPolicy`).
- `name`: initials come from this, or from `alt`: the first letters of the first and last words ("Ada Lovelace" gives "AL").
- `size`: px, or `"sm"` (28), `"md"` (40) or `"lg"` (56). Default `"md"`, or the provider's `size`.
- `shape`: `"circle"` (default) or `"rounded"`.
- `status`: `"online"` (patina), `"away"` (brass), `"busy"` (rust) or `"offline"` (neutral, dimmed bead). A visually hidden word goes with it, so colour is never the only signal.
- `statusLabel`: that hidden word. Default the provider's `strings`: "Online", "Away", "Busy" or "Offline".
- `ref` and other attributes go on the outer element. `data-state` is `image` or `fallback`; `data-status` and `data-shape` repeat those props.

## Guidelines
- Use it for people in lists, headers and comments. Put the name in text beside it where there is room, and pass `alt=""`.
- The initials fallback has `role="img"` and is named by `alt`, like the picture. With `alt=""` it is hidden from assistive technology.

## Metal
The face is matte. The status dot is a small gallium bead in an oxide well, like Badge's bead. It reflects the wash around it, so an online bead has a patina rim. An offline bead is drawn at 55% opacity. Avatar has no `alloy` prop: the bead takes the scope's `--alloy`, gallium by default.
