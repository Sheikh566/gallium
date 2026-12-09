DataTable shows rows of records on a native `<table>`, with sortable columns, row selection, a toolbar, loading and empty states, pagination and windowing for long lists.

## Usage
```jsx
import { DataTable, Badge, Button, TextField } from '@sheikh566/gallium';

const columns = [
  { key: 'id', header: 'Batch', sortable: true },
  { key: 'vessel', header: 'Vessel', sortable: true },
  { key: 'mass', header: 'Mass (kg)', align: 'end', sortable: true },
  { key: 'status', header: 'Status', accessor: (row) => <Badge tone={row.tone}>{row.status}</Badge>, sortValue: (row) => row.status },
  { key: 'actions', header: 'Actions', pinned: 'end', accessor: (row) => <Button variant="quiet" size="sm">Open</Button> },
];

<DataTable
  caption="Batches"
  columns={columns}
  data={batches}
  defaultSort={{ key: 'id', direction: 'desc' }}
  selectable
  stickyHeader
  toolbar={<TextField label="Search batches" placeholder="Batch or vessel" />}
  bulkActions={(ids, clear) => <Button size="sm" onClick={() => { seal(ids); clear(); }}>Seal {ids.length}</Button>}
/>
```

Server-side sorting and paging: set `manualSort`, control `sort` with `onSortChange`, pass `pagination`, and give the table the current page of rows.

```jsx
const [sort, setSort] = useState(null);
const [page, setPage] = useState(1);
const { rows, total, loading } = useBatches({ sort, page, pageSize: 20 });

<DataTable
  caption="Batches"
  columns={columns}
  data={rows}
  sort={sort}
  onSortChange={setSort}
  manualSort
  loading={loading}
  pagination={{ page, pageCount: Math.ceil(total / 20), onPageChange: setPage, summary: `${(page - 1) * 20 + 1}–${Math.min(page * 20, total)} of ${total}` }}
/>
```

Ten thousand rows in the browser: `virtualize` renders only the rows in view.

```jsx
<DataTable caption="Readings" columns={columns} data={readings} virtualize={{ rowHeight: 44, maxHeight: 480 }} stickyHeader />
```

## Props
| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `columns` (required) | `DataTableColumn<T>[]` | | See the column table below. |
| `data` (required) | `T[]` | | The rows. |
| `getRowId` | `(row, index) => string` | `row.id`, else the index | Keys rows and names them in selection. |
| `caption` | `ReactNode` | | Names the table. A string caption also names a virtualized scroll region. Without it, pass `aria-label`. |
| `hideCaption` | `boolean` | `false` | Keeps the caption for screen readers only. |
| `sort` | `DataTableSort \| null` | | Controls the sort: `{ key, direction: 'asc' \| 'desc' }`, or `null` for unsorted. |
| `defaultSort` | `DataTableSort \| null` | `null` | The starting sort when uncontrolled. |
| `onSortChange` | `(next) => void` | | Called as a header is pressed: ascending, descending, then unsorted. The table still sorts `data` unless `manualSort` is set. |
| `manualSort` | `boolean` | `false` | `data` arrives sorted, from your server. The table shows the sort in its headers and leaves the row order as given. |
| `clientSort` | `boolean` | `true` | Deprecated: use `manualSort`. `clientSort={false}` is the same as `manualSort`. |
| `selectable` | `boolean` | `false` | A checkbox on every row and a select-all checkbox in the header. |
| `selectedIds`, `defaultSelectedIds`, `onSelectionChange` | `string[]`, `string[]`, `(ids) => void` | `[]` | Controlled or uncontrolled selection. |
| `rowLabel` | `(row, id) => string` | `"Select row {id}"` | Names each row's checkbox. Use a readable field: `(row) => 'Select ' + row.name`. |
| `toolbar` | `ReactNode` | | Search, filters and other controls above the table. |
| `bulkActions` | `(selectedIds, clear) => ReactNode` | | Shown in the toolbar while rows are selected. Call `clear()` to empty the selection. |
| `stickyHeader` | `boolean` | `false` | Keeps the header row in view while the body scrolls. |
| `density` | `"comfortable" \| "compact"` | the provider's `density` | Compact rows are 36px instead of 44px. A `[data-density="compact"]` ancestor does the same. |
| `loading` | `boolean` | `false` | Skeleton rows, `aria-busy` on the table and a "Loading" status for screen readers. |
| `loadingRows` | `number` | `5` | Skeleton rows while loading. |
| `emptyState` | `ReactNode` | `"No results"` | Shown in one full-width cell when there are no rows. |
| `pagination` | `DataTablePagination` | | `{ page, pageCount, onPageChange, summary }`. Renders a summary and a [Pagination](Pagination.md) below the table; the page buttons show when `pageCount > 1`. |
| `virtualize` | `DataTableVirtualize` | | `{ rowHeight, overscan = 6, maxHeight = 480 }`. Renders only the rows in view. Rows must not wrap. |
| `onRowClick` | `(row, id) => void` | | Makes each row focusable and clickable. A press on a button, link, input or label inside a row does not count. |

`ref` and other attributes (`id`, `className`, `style`, `data-*`) go on the outer wrapper.

### Columns
| Field | Type | Notes |
| --- | --- | --- |
| `key` (required) | `string` | Unique per column; also the sort key. |
| `header` (required) | `ReactNode` | The header cell. |
| `accessor` | `keyof T \| (row) => ReactNode` | A field of the row, or a function that renders the cell. Default: the field named by `key`. A `Date` field renders with `toLocaleDateString()`. |
| `sortValue` | `(row) => string \| number \| Date \| null` | What sorting compares. Default: the field, or the accessor's result when it is a string or number. |
| `sortable` | `boolean` | Wraps the header in a sort button and adds `aria-sort`. |
| `align` | `"start" \| "end" \| "center"` | Use `end` for numbers. |
| `width` | `string \| number` | The header cell's width. |
| `pinned` | `"start" \| "end"` | Keeps the column at that inline edge while the table scrolls sideways. `"end"` is the right in left-to-right pages and the left in right-to-left ones. |
| `headerLabel` | `string` | Names the sort button when `header` is not a string. |

Client sorting is stable, compares numbers and dates by value and strings with `Intl.Collator` (numeric, case-insensitive), and keeps empty values last in both directions.

## State
- Every row has `data-row-id`, and selected rows have `data-state="selected"`. Sort buttons have `data-direction` `asc` or `desc`.
- The toolbar has `data-selected` with the number of selected rows.

## Keyboard
Everything is a native control, so Tab reaches each one in order.

| Key | Where | Action |
| --- | --- | --- |
| Tab, Shift+Tab | anywhere | Moves between sort buttons, checkboxes, controls in cells and pagination. |
| Enter, Space | sort button | Sorts: ascending, descending, unsorted. |
| Space | checkbox | Selects the row, or every row with the header checkbox. |
| Enter, Space | row, with `onRowClick` | Runs `onRowClick`. |
| Arrow keys, Page Up, Page Down | virtualized scroll region | Scrolls. The region is focusable when `virtualize` is set. |

## Accessibility
- It is a real `<table>` with `<caption>`, `<th scope="col">` and `aria-sort`, so screen readers announce headers and sort order.
- The header checkbox is named "Select all rows" and is indeterminate while some rows are selected.
- While virtualized, the table carries `aria-rowcount` and each row `aria-rowindex`, so the position reads correctly even though most rows are not in the DOM.
- `loading` sets `aria-busy` and reads the provider's `strings.loadingTable` once.
- Give every action column a text `header`, and every icon button in a cell an `aria-label`.

## Guidelines
- Use it for records people scan, compare and act on. For a few label and value pairs, use a description list instead.
- Right-align numbers (`align: 'end'`) and keep units in the header, not in every cell.
- Pin the row actions column (`pinned: 'end'`), so it stays in reach on a phone while the rest scrolls sideways.
- Keep status as text with a [Badge](Badge.md); colour alone never carries meaning.
- Prefer server paging over `virtualize` once rows come from an API. Use `virtualize` for long lists that are already in memory.
- On a dense screen, pair it with `density="compact"` and `roomTracking={false}` on the provider. See [Theming and integration](../theming-and-integration.md).

## Surface
Matte throughout: rows, headers and toolbar sit on `ground-raised` with `hairline` rules. The only metal is in the selection Checkboxes and the Pagination bead. The table scrolls sideways inside its own region (`.ga-table-scroll`), so a wide table never widens the page. Cell padding and row height come from `--ga-table-cell-padding` and `--ga-table-row-height`.
