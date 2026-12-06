Glyph renders an inflated chrome shape with the same physics as the controls: twelve shapes from sharp sparkles to organic knots.

Inflated means height grows with the square root of the distance from the edge. Stars and sparkles get creased ridges along their arms. Petals, trefoils and chevrons are several primitives blended into one, so the joins fill in like poured metal. Rings and knots are tubes around a hole cut by smooth subtraction. Hovering swells the glyph; pressing makes it wobble and ripple. Glyphs reflect a brighter ceiling and, at Night, a lit studio floor, so they read as silver on black.

## Shapes
- Sharp: `sparkle` (four concave points), `twinkle` (four long tapered arms), `star` (six points, or `points`), `burst` (eight points).
- Soft: `heart`, `petals` (four-petal X), `trefoil` (three pointed petals), `chevron` (a V), `drop`.
- Organic: `blob`, `knot` (a lump with an off-centre hole), `ring` (an irregular torus).

## Props
- `shape`: one of the twelve above.
- `size`: px, default 64. Use 48 or larger; `twinkle` and `burst` need 72+ to keep their tips.
- `points`: arms for `star` (default 6).
- `rotate`: radians.
- `alloy`: `"gallium"` or `"gilt"`.
- `seed`: fixes the form of `blob`, `knot` and `ring`.
- `label`: an accessible name. Without one the glyph is decorative and hidden from assistive tech.
- `ref` and other attributes go on the outer element. Hover swells it only for a mouse or pen, not on touch.

## Use
- Brand moments, empty states and confirmations. Not functional icons.
- One to three glyphs in view at a time. Mix one sharp shape with one soft or organic shape rather than repeating a family.
