Spinner is three droplets orbiting at changing radii; when two pass close they merge with a neck, then pull apart.

It runs only while on screen. Under reduced motion it holds still as three merged drops.

## Props
- `size`: px, default 40.
- `label`: the accessible name, default "Loading" (or `strings.loading` from `GalliumProvider`).
- `ref` and other attributes go on the outer element.
- `alloy`: `"gallium"` or `"gilt"`.

## Use
- For waits under a few seconds where nothing can be measured. For anything longer, use Progress.
- One per region. Place it where the content will appear.
