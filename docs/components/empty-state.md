EmptyState fills a space that has nothing to show yet: no data, no results for a filter, or a load that failed and can be retried.

## Usage
```jsx
import { EmptyState, Button } from '@sheikh566/gallium';

<EmptyState
  icon={<IconLayers />}
  title="No batches yet"
  description="Start a pour from a vessel to open the first batch of the shift."
  action={<Button onClick={newBatch}>New batch</Button>}
/>
```

No results for the current filters, inside a [DataTable](data-table.md):

```jsx
<DataTable
  caption="Batches"
  columns={columns}
  data={rows}
  emptyState={
    <EmptyState
      compact
      title="No batches match these filters"
      action={<Button variant="quiet" size="sm" onClick={resetFilters}>Reset filters</Button>}
    />
  }
/>
```

A failed request, with Retry:

```jsx
{error ? (
  <EmptyState
    tone="rust"
    icon={<IconAlert />}
    title="Could not load batches"
    description={error.message}
    action={<Button size="sm" onClick={retry}>Retry</Button>}
    secondaryAction={<Button variant="quiet" size="sm" href="/status">Service status</Button>}
  />
) : (
  <BatchList rows={rows} />
)}
```

## Props
| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title` (required) | `ReactNode` | | What is missing or what went wrong, in a few words. Rendered as a heading. |
| `description` | `ReactNode` | | One or two sentences: why it is empty, or what to do next. |
| `icon` | `ReactNode` | | A small icon in a well above the title. Decorative: hidden from screen readers. |
| `action` | `ReactNode` | | The main next step, usually a [Button](Button.md). |
| `secondaryAction` | `ReactNode` | | A second, quieter step, such as a link to help. Shown after `action`. |
| `tone` | `"neutral" \| "patina" \| "brass" \| "rust"` | `"neutral"` | Tints the icon well. `rust` marks an error: it tints the title too and gives the block `role="alert"`. |
| `compact` | `boolean` | `false` | Tighter spacing, for a table body, a card or a popover. |
| `headingLevel` | `2 \| 3 \| 4` | `3` | The title's heading level. Match it to the page outline. |

`ref` and other attributes (`id`, `className`, `style`, `data-*`, `role`) go on the outer element.

### Tones
| Tone | Use it for |
| --- | --- |
| `neutral` | Nothing here yet, or no results. The usual case. |
| `patina` | Empty because the work is done: "All batches sealed", "Inbox zero". |
| `brass` | Empty for a reason worth a look: a sensor that is off, a filter that hides everything. |
| `rust` | A failed load. Pair it with a Retry `action`. |

## State
- The root has `data-tone`.

## Keyboard
EmptyState holds only the actions you pass, so Tab reaches them in order. After a failed load, move focus to the Retry button if the person was working in that region, so Enter retries at once.

## Accessibility
- The title is a real heading (`<h3>` by default), so screen-reader users can jump to it. Set `headingLevel` so it fits under the heading of the section it sits in.
- `tone="rust"` adds `role="alert"`, so the failure is announced once when the block appears. Render it only after a request fails, not ahead of time with hidden content. Pass `role` yourself to override it.
- The icon is decorative. The title and description carry the meaning, so the tone never depends on colour alone.
- Name actions with a verb ("Retry", "Reset filters", "New batch"), not "Click here".

## Guidelines
- Say what is missing and what to do next. "No batches match these filters" with Reset filters beats "No data".
- Tell the cases apart: a new account with nothing yet, filters that hide everything, and a failed request each need their own words and action.
- Keep it to one primary action. Put help or a second path in `secondaryAction`.
- Use `compact` inside tables and cards, and the default spacing when it fills a page or a large panel.
- For a failure that should not replace the content (a background refresh that failed while old rows are still useful), use an [Alert](Alert.md) above the content instead.

## Surface
Matte and centred, with no WebGL: the title and description sit on whatever is behind them, and the icon sits in a `well` with a `hairline` ring. A tone swaps the well for its oxide wash (`patina-wash`, `brass-wash`, `rust-wash`) and tints the icon; `rust` tints the title as well. The metal, if any, is in the Buttons you pass as actions.
