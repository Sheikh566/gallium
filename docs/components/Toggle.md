Toggle is a gallium bead in a machined groove; switching rolls it to the other end.

The leading edge of the bead runs ahead on `spring-lead` and the trailing edge catches up on `spring-trail`, so the bead stretches as it travels and wobbles as it lands. Pressing widens it toward where it will go. When on, the groove lights `gilt` and the bead reflects that gold along its rim.

## Props
- `checked` and `onChange(next)` for a controlled toggle, or `defaultChecked` for an uncontrolled one.
- `children`: the visible label, placed to the right. Without it, pass `aria-label`.
- `disabled`, `readOnly` (shows the state, ignores presses), `invalid`, `required`.
- `name`, `value` (default `"on"`), `form`: submits `value` under `name` while on, like a checkbox.
- `ref` reaches the `<button>`; other attributes and handlers go on it too. `data-state` is `checked` or `unchecked`.

## Use
- Use it for a setting that applies at once. For choices that need a Save, use a checkbox.
- The whole row (bead and label) is one `role="switch"` button. Don't wrap it in another label.
