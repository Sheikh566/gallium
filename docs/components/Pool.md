Pool is a large puddle of gallium that holds content on its flat top, with a lumpy rim and a few stray droplets.

The droplets sit just off the rim. Some touch it and grow a neck, some sit apart. They lean toward the pointer when it comes within 90px, then spring back. A press sends a ripple across the whole surface. Use it as a view's hero surface: the number that matters, a status, a short title.

## Props
- `children`: content. Short: a `text-label`, a `text-display` or `text-data-lg` figure, one line of `text-body`.
- `droplets`: 0–6, default 3.
- `alloy`: `"gallium"` (default) or `"gilt"`.
- `seed`: a number. Fixes the droplet layout and rim shape across renders.
- `as`: the element to render (default `div`). Other attributes and `ref` pass through.

## Use
- One Pool per view. Never nest one in another, and never put a form on one.
- Leave 34px clear around it for droplets and shadow.
- Content padding is `space-7`, which keeps text inside the flat top.
