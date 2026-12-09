Spinner shows that something is loading when progress cannot be measured.

## Usage
```jsx
<Spinner />
<Spinner size={56} label="Loading batches" />
<Spinner alloy="gilt" />
```

## Props
- `size`: px. Default 40.
- `label`: the accessible name. Default "Loading" (the provider's `strings.loading`).
- `alloy`: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `ref` and other attributes go on the outer element, which has `role="status"`.

## Guidelines
- Use it for waits under a few seconds where nothing can be measured. For longer waits, use Progress.
- Use one per region, placed where the content will appear.

## Metal
Three droplets orbit at changing radii. When two pass close they merge with a neck, then pull apart. It animates only while on screen, and under reduced motion it holds still as three merged drops.
