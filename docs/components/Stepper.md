Stepper shows progress through a known sequence of steps.

## Usage
```jsx
<Stepper
  aria-label="Batch progress"
  current={1}
  steps={[
    { label: 'Melt', description: '29.8 °C reached' },
    { label: 'Pour', description: 'Into vessel 3' },
    { label: 'Cool', description: 'About 12 minutes' },
    { label: 'Seal' },
  ]}
/>
```

## Props
- `steps` (required): `{ label, description }`. Labels of one or two words. The description is a short matte note under the label.
- `current` (required): the current step, from 0. `steps.length` marks every step complete. Other values are clamped to 0 to `steps.length` and rounded down.
- `orientation`: `"horizontal"` (default) or `"vertical"`.
- `onStepClick(index)`: makes completed steps buttons, for going back. Current and upcoming steps are never buttons.
- `completedLabel`: read after a completed step's label. Default "completed" (the provider's `strings.completed`).
- `aria-label` or `aria-labelledby`: names the list.
- `alloy`: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `ref` and other attributes go on the outer element. `data-orientation` repeats the orientation. Each step has `data-state` `complete`, `current` or `upcoming`, and the current one has `aria-current="step"`.

## Guidelines
- Use it for three to six steps of a form or a process that runs in order. Show it above the step's content.
- Stepper reports progress. The step content and its Back and Next buttons do the navigation.
- With more than about six steps the horizontal labels get cramped. Use `orientation="vertical"`.

## Metal
A gallium thread runs along the connectors from the first marker to the current one, and a bead sits on the current marker. When `current` changes, the thread extends forward (or retracts), the bead rides its leading end, and a ripple marks its arrival. Completed markers are matte discs with a check, resting on the thread. Connectors past the current step are empty matte grooves. The number on the bead is `ink` with the `liquid-halo`. When every step is complete, the thread reaches the last marker and the bead shrinks away.

The liquid is one surface with two primitives (thread and bead) for any number of steps, inside the renderer's eight-primitive budget. Without WebGL2, completed connectors and the current marker get a flat `env-zenith` fill.
