RadioGroup is a set of round matte wells with one gallium bead that rolls to the chosen well.

The whole group shares one bead. When the choice changes, its leading end runs to the new well on `spring-lead` and its trailing end follows on `spring-trail`, so the bead stretches along the path and settles with a wobble. A group with no value has no bead; the first choice drops one in.

## Props
- `options`: strings, or `{ value, label, hint, disabled }`. A hint sits under its label.
- `value` and `onChange(value)`, or `defaultValue`.
- `aria-label`: names the group.
- `direction`: `"column"` (default) or `"row"`.
- `name`: the native radio name. Generated when left out.
- `disabled` (the whole group), `required`, `invalid`, `form`.
- `ref` reaches the group element; other attributes go on it. Each option's label has `data-state` `checked` or `unchecked`.

## Use
- Two to six mutually exclusive options that need their labels visible. For a view switch, use Segmented.
- Native radios carry the keyboard: arrow keys move the choice, and the bead follows.
