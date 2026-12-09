Combobox is a text field that filters a list of options as you type, for picking one or several values from a long list.

## Usage
```jsx
import { Combobox } from '@sheikh566/gallium';

<Combobox
  label="Vessel"
  name="vessel"
  placeholder="Search vessels"
  clearable
  options={[
    { value: 'c1', label: 'Crucible 1', hint: 'glass' },
    { value: 'c2', label: 'Crucible 2', hint: 'steel' },
    { value: 'c3', label: 'Crucible 3', hint: 'graphite' },
    { value: 'c4', label: 'Crucible 4', disabled: true },
  ]}
/>
```

Several values, shown as tags in the field:

```jsx
const [operators, setOperators] = useState(['amira']);

<Combobox
  label="Operators"
  multiple
  values={operators}
  onValuesChange={setOperators}
  options={[{ value: 'amira', label: 'Amira Haddad' }, { value: 'jonas', label: 'Jonas Weber' }, { value: 'mei', label: 'Mei Tanaka' }]}
/>
```

Server-side search: turn the built-in filter off and load options as the query changes.

```jsx
const [query, setQuery] = useState('');
const { results, loading } = useVesselSearch(query);

<Combobox
  label="Vessel"
  filter={false}
  inputValue={query}
  onInputChange={setQuery}
  loading={loading}
  options={results}
  emptyText={query ? 'No vessels match' : 'Type to search'}
/>
```

## Props
| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` (required) | `ReactNode` | | The visible label. |
| `options` (required) | `Array<ComboboxOption \| string>` | | Strings, or `{ value, label, hint, disabled, textValue }`. `hint` is secondary text after the label. `textValue` is what the filter matches and what the input shows when `label` is not a string. |
| `multiple` | `boolean` | `false` | Picks several values, shown as tags. |
| `value`, `defaultValue`, `onChange` | `string`, `string`, `(value) => void` | `''` | Single mode. `''` is no selection. |
| `values`, `defaultValues`, `onValuesChange` | `string[]`, `string[]`, `(values) => void` | `[]` | Multiple mode. |
| `inputValue`, `onInputChange` | `string`, `(query) => void` | | Controls the typed text. In single mode, picking an option also calls `onInputChange` with its text. |
| `filter` | `((option, query) => boolean) \| false` | case-insensitive "contains" on the option's text | `false` shows every option, for server-side search. |
| `loading` | `boolean` | `false` | A loading row in the open list, read as the provider's `strings.loading`. |
| `emptyText` | `ReactNode` | `"No matching options"` | Shown when nothing matches. |
| `clearable` | `boolean` | `false` | A button that clears the selection and the text. |
| `renderOption` | `(option, { selected, active }) => ReactNode` | | Renders the content of each option row in place of the label and hint. |
| `placeholder` | `string` | | Hidden while tags are showing. |
| `hint`, `error` | `ReactNode` | | The note under the field. `error` replaces the hint and turns the border and note `rust`. |
| `invalid` | `boolean` | `false` | Marks the field invalid without a message. |
| `disabled` | `boolean` | `false` | Also closes an open list. |
| `name`, `form` | `string` | | Hidden inputs submit the value under `name`: one per pick with `multiple`. |
| `required` | `boolean` | `false` | Blocks native form submission while nothing is picked. |
| `requiredMessage` | `string` | `"Select an option."` | The browser's message when required and empty. |
| `alloy` | `Alloy` | the provider's alloy, else `--alloy` | The bead's alloy: a [built-in alloy](../customizing-metal.md#alloy) or your own. |
| `id` | `string` | generated | The input's id. |
| `aria-describedby` | `string` | | Added to the input's description, before the hint or error. |

`ref` reaches the `<input>`. Other attributes go on the outer element, which has `data-state` `open` or `closed`, `data-disabled` and `data-invalid`. Options have `aria-selected` and `data-state` `checked` or `unchecked`. A form reset restores an uncontrolled Combobox to `defaultValue` or `defaultValues`.

## Keyboard
It follows the WAI-ARIA combobox pattern with list autocomplete. Focus stays in the input; `aria-activedescendant` announces the active option.

| Key | Action |
| --- | --- |
| Typing | Opens the list and filters it. The first match becomes active, so Enter picks it. |
| Down | Opens the list on the selected option (or the first). While open, moves down. |
| Up | Opens the list on the last option. While open, moves up. |
| Alt+Up | Closes the list. |
| Home, End | While open: the first or last enabled option. While closed they move the caret, as in any text field. |
| Enter | Picks the active option. In single mode it closes the list; in multiple mode the list stays open and the pick toggles. |
| Escape | Closes the list. Pressed again in single mode, it puts back the selected option's text. |
| Backspace | In multiple mode with an empty input: removes the last tag. |
| Tab | Closes the list and moves on without picking. |

Moves skip disabled options and stop at the ends. A click outside closes the list. In single mode, clearing the text and leaving the field clears the value; leaving with other text puts back the selected option's text.

## Accessibility
- The input has `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` and `aria-haspopup="listbox"`. The list has `role="listbox"`, is labelled by the field's label, and carries `aria-multiselectable` with `multiple`.
- Loading and empty rows are `role="status"`, so they are announced as they appear.
- Tag remove buttons are named "Remove {option}". They and the clear button are skipped by Tab; Backspace and the clear button's pointer action cover them.
- `required` uses the browser's own validation on the visible input, so the message and focus behave like a native field.

## Guidelines
- Use it when there are more options than fit a [Select](Select.md) comfortably (about 15 or more), or when people know what they are looking for and want to type it.
- For fewer than 15 options with no need to type, use [Select](Select.md). For two to five, use [Segmented](Segmented.md) or [RadioGroup](RadioGroup.md).
- Keep option labels short and distinctive at the start, since that is what people type.
- Use `multiple` for a handful of picks. For many, a list of [Checkbox](Checkbox.md)es is easier to review.

## Metal
The field looks like TextField: label above, hint or error below, a `well` with an `edge` border. Tags are small matte chips on `ground-raised`. The list is a matte `ground-raised` panel, at least as wide as the field, placed below it and flipped above when there is no room. It scrolls inside itself up to `--ga-menu-max-height` (default `min(320px, 60vh)`). One gallium bead sits under the active option and slides between options on lead and trail springs, like Select's; picking a tag sends a ripple through it. The field itself stays matte, for reading and typing. In flat mode, and where WebGL2 is missing, the active option gets a `wash` instead.
