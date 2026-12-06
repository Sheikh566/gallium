Stepper shows progress through a known sequence of steps. A thread of gallium pours along the connectors to the current step, and a bead sits on the current marker.

When `current` changes, the thread pours forward (or drains back) and the bead rides its leading end, with a ripple when it arrives. Completed markers are matte discs with a check, resting on the thread. Connectors past the current step are empty matte grooves. The number on the bead is `ink` with the `liquid-halo`.

The liquid is one surface with two primitives (the thread and the bead) whatever the number of steps, so it stays inside the renderer's eight-primitive budget. With more than about six steps the horizontal labels get cramped: use `orientation="vertical"`.

## Props
- `steps`: `{ label, description }`. Labels of one or two words; the description is a short matte note under it.
- `current`: the current step, from 0. `steps.length` marks every step complete (the thread reaches the last marker and the bead drains away).
- `orientation`: `"horizontal"` (default) or `"vertical"`.
- `onStepClick(index)`: makes completed steps buttons, for going back. Current and upcoming steps are never buttons.
- `completedLabel`: read after a completed step's label. Default "completed".
- `aria-label` or `aria-labelledby`: names the list.
- `alloy`: `"gallium"` or `"gilt"`.
- `ref` and other attributes go on the outer element; `data-orientation` repeats the orientation. Each step has `data-state` `complete`, `current` or `upcoming`, and the current one `aria-current="step"`.

## Use
- Three to six steps of a form or a process that runs in order. Show it above the step's content.
- It reports progress; it is not navigation. The step content and its Back and Next buttons do the moving.
- Without WebGL2, completed connectors and the current marker get a flat `env-zenith` fill.
