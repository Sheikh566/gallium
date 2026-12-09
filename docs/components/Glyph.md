Glyph is a decorative chrome shape for brand moments, empty states and confirmations.

## Usage
```jsx
<Glyph shape="sparkle" size={96} />
<Glyph shape="knot" size={72} seed={12} />
<Glyph shape="drop" size={64} rotate={-0.5} label="Batch sealed" />
```

## Shapes
- Sharp: `sparkle` (four concave points), `twinkle` (four long tapered arms), `star` (six points, or `points`), `burst` (eight points).
- Soft: `heart`, `petals` (four-petal X), `trefoil` (three pointed petals), `chevron` (a V), `drop`.
- Organic: `blob`, `knot` (a lump with an off-centre hole), `ring` (an irregular torus).

## Props
- `shape` (required): one of the twelve above.
- `size`: px, default 64. Use 48 or more; `twinkle` and `burst` need 72 or more to keep their tips.
- `points`: arms of a `star`. Default 6.
- `rotate`: radians.
- `alloy`: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `seed`: fixes the form of `blob`, `knot` and `ring`.
- `label`: an accessible name (`role="img"`). Without it the glyph is decorative and hidden from assistive tech.
- `ref` and other attributes go on the outer `<span>`.

## Guidelines
- Use one to three glyphs in view at a time.
- Mix one sharp shape with one soft or organic shape instead of repeating a family.
- Use outline icons for anything functional. Glyphs carry no meaning a person needs to act on.

## Metal
Each shape is inflated: its height grows with the square root of the distance from the edge. Stars and sparkles get creased ridges; petals, trefoils and chevrons blend several primitives into one; rings and knots are tubes around a smoothly subtracted hole. Hover (mouse or pen only) swells it 6%, a press squashes and ripples it, and it reflects a brighter ceiling (plus a lit studio floor in the Night theme) so it reads as silver on black. Without WebGL2, or in flat mode, each shape is drawn as its flat outline in `env-zenith` with an `edge` rim.
