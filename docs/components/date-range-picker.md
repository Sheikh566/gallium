DateRangePicker is a field that opens a calendar to pick one date or a range of dates, with optional quick picks such as "Last 7 days".

## Usage
```jsx
import { DateRangePicker } from '@sheikh566/gallium';

const [range, setRange] = useState({ start: '2026-11-01', end: '2026-11-30' });

<DateRangePicker
  label="Pour dates"
  name="pour"
  value={range}
  onChange={setRange}
  presets
  max="2026-12-31"
/>
```

One date:

```jsx
<DateRangePicker label="Seal date" mode="single" name="sealed" defaultValue="2026-12-07" weekStartsOn={1} locale="en-GB" />
```

Your own quick picks:

```jsx
<DateRangePicker
  label="Report period"
  presets={[
    { label: 'Last shift', value: { start: '2026-12-06', end: '2026-12-07' } },
    { label: 'Q4 2026', value: { start: '2026-10-01', end: '2026-12-31' } },
  ]}
/>
```

## Props
| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` (required) | `ReactNode` | | The visible label. It also names the calendar panel. |
| `mode` | `"single" \| "range"` | `"range"` | One date, or a start and an end. |
| `value` | `DateRange \| string \| null` | | Controls it. An ISO date (`"YYYY-MM-DD"`) in single mode, `{ start, end }` in range mode. |
| `defaultValue` | `DateRange \| string \| null` | | The starting value when uncontrolled. |
| `onChange` | `(next) => void` | | Single mode: the ISO string, or `null` after Clear. Range mode: a complete `{ start, end }`, or `{ start: null, end: null }` after Clear. |
| `presets` | `boolean \| DatePreset[]` | | Quick picks beside the calendar. `true` shows the built-in ones: Today, Last 7 days, Last 30 days and This month (Today and Yesterday in single mode). Or pass `{ label, value }` items. |
| `min`, `max` | `string` | | The earliest and latest dates that can be picked, ISO. Days outside are disabled and the month arrows stop at them. |
| `locale` | `string` | the browser's | BCP 47 locale for month, weekday and date names, and the trigger's text. |
| `weekStartsOn` | `0 \| 1` | `0` | The first day of the week: Sunday or Monday. |
| `placeholder` | `string` | `"Choose a date range"` or `"Choose a date"` | Shown in the field while nothing is picked. |
| `hint`, `error` | `ReactNode` | | The note under the field. `error` replaces the hint and turns the border and note `rust`. |
| `invalid` | `boolean` | `false` | Marks the field invalid without a message. |
| `disabled` | `boolean` | `false` | Also closes an open calendar. |
| `required` | `boolean` | `false` | Blocks native form submission while empty, and hides the Clear button. |
| `name`, `form` | `string` | | Submits the value. Single mode: the ISO date under `name`. Range mode: the ISO interval `"start/end"` under `name`, plus `nameStart` and `nameEnd`. |
| `alloy` | `Alloy` | the provider's alloy, else `--alloy` | The beads' alloy: a [built-in alloy](../customizing-metal.md#alloy) or your own. |
| `id` | `string` | generated | The trigger's id. |

`ref` reaches the trigger `<button>`. Other attributes go on the outer element, which has `data-state` `open` or `closed`, `data-disabled` and `data-invalid`. A form reset restores an uncontrolled picker to `defaultValue`.

Values are plain ISO dates with no time and no time zone. Date arithmetic runs in UTC, so a daylight-saving change never moves a day. The calendar is built only while open, so server and client render the same closed field.

### Picking a range
The first press sets one end; the calendar previews the range under the pointer or the keyboard focus; the second press sets the other end and closes. The ends may be picked in either order. A preset sets both ends at once and closes.

## Keyboard
The trigger is a button with `aria-haspopup="dialog"`. Opening it moves focus to the selected start date (or today), inside an APG date grid.

| Key | Action |
| --- | --- |
| Enter, Space (on the field) | Opens the calendar. |
| Left, Right | The previous or next day. |
| Up, Down | The same day in the previous or next week. |
| Page Up, Page Down | The same day in the previous or next month. |
| Shift+Page Up, Shift+Page Down | The same day in the previous or next year. |
| Home, End | The first or last day of the week, following `weekStartsOn`. |
| Enter, Space (on a day) | Picks the day. In range mode, the second pick completes the range and closes. |
| Escape | Closes the calendar and returns focus to the field. |
| Tab | Moves through the presets, the month arrows, the focused day and Clear. Tabbing out of the panel closes it. |

Moving past the shown month turns the page. A press outside closes the calendar without changing the value.

## Accessibility
- The panel is a non-modal `role="dialog"` labelled by the field's label. The calendar is a `role="grid"` labelled by the month heading, with one tab stop on the focused day.
- Each day is a button named with its full date ("Wednesday, November 11, 2026"). Today has `aria-current="date"`; picked and in-range days have `aria-selected`; days outside `min`/`max` have `aria-disabled`.
- The month heading and a status line ("Choose a start date", "Choose an end date") are live regions, so turning the page and the next step are announced.
- Weekday headings carry the full weekday name in `abbr`.
- The trigger is labelled by the label and the current value together, so a screen reader hears "Pour dates, Nov 1 – 30, 2026".
- The built-in words ("Previous month", "Next month", "Clear", "Presets", the status line, the placeholder and the built-in preset names) come from the provider's `strings`. Translate them on [GalliumProvider](GalliumProvider.md); `locale` translates every month, weekday and date.

## Guidelines
- Use it for dates near today, such as report periods, filters and schedules. For a birth date or another date far away, a [TextField](TextField.md) with `type="date"` or three fields is faster.
- Offer presets for the ranges people pick most. They save the two presses and read well in a filter bar.
- Set `min` and `max` whenever some dates make no sense, rather than reporting an error after the pick.
- Keep the label to the question: "Pour dates", not "Select the pour date range".

## Metal
The field looks like TextField: label above, hint or error below, a `well` with an `edge` border and a calendar icon at the end. The calendar is a matte `ground-raised` panel placed below the field, flipped above when there is no room. A gallium bead sits on each picked day. In a range, a thinner line of metal joins the two beads along each week, and while the second end is being picked its bead follows the pointer or the arrow keys on a spring. Numbers on the metal stay `ink` with a `liquid-halo`. Day numbers use the mono face with tabular figures so columns line up. In flat mode, and where WebGL2 is missing, picked ends are `ink` discs with `ground-raised` numbers and the days between them sit on a `well` band.
