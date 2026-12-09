Toggle is a switch for a setting that applies at once.

## Usage
```jsx
const [nightPour, setNightPour] = useState(false);

<Toggle defaultChecked>Auto-calibrate</Toggle>
<Toggle checked={nightPour} onChange={setNightPour}>Night pour</Toggle>
<Toggle aria-label="Auto-vent" name="autoVent" />
```

## Props
- `checked` and `onChange(next)` for a controlled toggle, or `defaultChecked` for an uncontrolled one.
- `children`: the visible label, placed to the right. Without it, pass `aria-label`.
- `disabled`, `readOnly` (shows the state, ignores presses), `invalid` (rust groove edge and `aria-invalid`).
- `required`: blocks native form submission while off.
- `name`, `value` (default `"on"`), `form`: submits `value` under `name` while on, like a checkbox. A form reset returns it to `defaultChecked`.
- `ref` reaches the `<button>`, and other attributes and handlers go on it too. `data-state` is `checked` or `unchecked`.

## Keyboard
- Space or Enter: switches it (it is a native `<button>`).

## Guidelines
- Use it for a setting that applies at once. For choices that wait for a Save, use a Checkbox.
- The whole row (bead and label) is one `role="switch"` button. Do not wrap it in another label.

## Metal
A gallium bead sits in a machined groove and rolls to the other end when switched. Its leading edge runs ahead on `spring-lead` and its trailing edge follows on `spring-trail`, so the bead stretches as it travels and wobbles as it lands. Pressing widens it toward where it will go. When on, the groove turns `gilt` and the bead reflects that gold along its rim. Toggle has no `alloy` prop: the bead takes the scope's `--alloy`, gallium by default.
