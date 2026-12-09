Pool is a large gallium puddle that holds the one figure, status or short title that matters in a view.

## Usage
```jsx
<Pool droplets={3} seed={9} style={{ width: 300 }}>
  <div className="text-label">Vessel 3 of 8</div>
  <div className="text-display">2.4 kg</div>
  <div className="text-data">poured 06:00</div>
</Pool>
```

## Props
- `children` (required): short content. A `text-label`, a `text-display` or `text-data-lg` figure, one line of `text-body`.
- `droplets`: stray droplets around the rim, 0–6. Default 3.
- `alloy`: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `seed`: a number. Fixes the droplet layout and rim shape across renders.
- `as`: the element to render. Default `div`.
- `ref` and other attributes go on that element.

## Guidelines
- Use one Pool per view. Never nest one in another, and never put a form on one.
- Leave about 48px clear around it. Droplets sit up to 38px past the rim and lean 9px further toward the pointer.
- Content padding is `space-7` (28px), which keeps text inside the flat top.

## Metal
The puddle has a lumpy rim and a few droplets close to it: some touch the rim and grow a neck, some sit apart. Droplets lean toward the pointer when it comes within 90px, then spring back (not under reduced motion). A press sends a ripple across the whole surface, and the text carries a `liquid-halo` shadow.
