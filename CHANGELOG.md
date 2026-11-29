# Changelog

## 0.1.1 — 2026-11-29

- The liquid Dialog is centred on narrow screens (its padding no longer pushes it off the right edge).
- The demo versions its asset URLs so returning visitors get fresh files after a release.

## 0.1.0 — 2026-11-29

First public version.

- Shared WebGL2 renderer: signed-distance shapes with smooth union and subtraction, puddle and inflated height profiles, per-pixel normals, a procedural studio reflection with Schlick Fresnel and ACES tone mapping, and spring-driven motion.
- Sixteen components: Button, Toggle, Segmented, Slider, Checkbox, RadioGroup, Progress, Spinner, Toast, Dialog, Menu, Tooltip, Pool, Glyph (twelve shapes), Badge, TextField.
- Daylight and Night themes driven by `env-*` tokens, with label contrast of 7:1 or better on metal.
- Reduced-motion support, a flat fallback without WebGL2, recovery from context loss, redraw on display changes, off-screen skipping and a per-surface pixel cap.
