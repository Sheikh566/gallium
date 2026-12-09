CommandPalette is a modal search box over a list of commands, opened with Cmd+K or Ctrl+K, for jumping to a page or running an action by name.

## Usage
```jsx
import { CommandPalette, toast } from '@sheikh566/gallium';

<CommandPalette
  items={[
    { id: 'new-batch', label: 'New batch', group: 'Batches', shortcut: '⌘ N', onSelect: () => createBatch() },
    { id: 'seal', label: 'Seal open batches', group: 'Batches', keywords: ['close', 'finish'], onSelect: () => sealAll() },
    { id: 'go-vessels', label: 'Vessels', description: 'All crucibles and moulds', group: 'Go to', onSelect: () => navigate('/vessels') },
    { id: 'go-settings', label: 'Settings', group: 'Go to', shortcut: '⌘ ,', onSelect: () => navigate('/settings') },
    { id: 'export', label: 'Export report', group: 'Reports', disabled: !canExport, onSelect: () => exportReport() },
  ]}
/>
```

With no `open` prop it manages itself: Cmd+K or Ctrl+K anywhere on the page toggles it. Controlled, with a button in the top bar:

```jsx
const [open, setOpen] = useState(false);

<Button variant="quiet" iconStart={<SearchIcon />} onClick={() => setOpen(true)}>Search</Button>
<CommandPalette open={open} onOpenChange={setOpen} items={items} footer="Enter to run · Esc to close" />
```

Server-side search:

```jsx
const [query, setQuery] = useState('');
const results = useCommandSearch(query); // CommandItem[]

<CommandPalette items={results} filter={false} query={query} onQueryChange={setQuery} emptyText="No matching commands" />
```

## Props
| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `items` (required) | `CommandItem[]` | | See the item table below. |
| `open`, `defaultOpen`, `onOpenChange` | `boolean`, `boolean`, `(open) => void` | `false` | Controlled or uncontrolled. `onOpenChange(false)` comes from Escape, a backdrop press, running a command or the shortcut. |
| `shortcut` | `boolean` | `true` | Toggles it with Cmd+K or Ctrl+K anywhere on the page. Set `false` when another palette or the app already owns the shortcut. |
| `placeholder` | `string` | `"Type a command or search…"` | The search field's placeholder. |
| `emptyText` | `ReactNode` | `"No matching commands"` | Shown when nothing matches. |
| `label` | `string` | `"Command palette"` | Names the dialog, the search field and the list. `aria-label` wins over it. |
| `query`, `onQueryChange` | `string`, `(q) => void` | | Controls the search text. Uncontrolled, the search clears each time it opens. |
| `filter` | `(item, query) => boolean \| false` | every word of the query appears in the label, description, keywords or group | `false` shows every item, for server-side search. |
| `footer` | `ReactNode` | | A line under the list, such as key hints. |
| `alloy` | `Alloy` | the provider's alloy, else `--alloy` | The bead's alloy: a [built-in alloy](../customizing-metal.md#alloy) or your own. |

`ref` reaches the `<dialog>`. Other attributes go on it too; it has `data-state` `open` or `closed`.

### Items
| Field | Type | Notes |
| --- | --- | --- |
| `id` (required) | `string` | Unique. Used in element ids, so keep it to letters, digits and dashes. |
| `label` (required) | `string` | The command's name, verb first: "New batch", "Export report". |
| `onSelect` (required) | `() => void` | Runs after the palette starts closing. |
| `description` | `string` | A second line, in muted text. |
| `group` | `string` | Items with the same group are listed together under its name, in the order the groups first appear. Ungrouped items come first. |
| `keywords` | `string[]` | Extra words that find the item. |
| `shortcut` | `string` | A key hint shown at the end, such as `"⌘ S"`. It is a label only: bind the keys yourself. |
| `icon` | `ReactNode` | A 20px icon before the label. Hidden from screen readers. |
| `disabled` | `boolean` | Shown, skipped by the arrow keys, and cannot run. |

## Keyboard
| Key | Action |
| --- | --- |
| Cmd+K, Ctrl+K | Opens or closes it, from anywhere on the page (unless `shortcut={false}`). |
| Typing | Filters the list. The first match is highlighted, so Enter runs it. |
| Down, Up | Moves the highlight, skipping disabled items. It stops at the ends. |
| Home, End | The first or last enabled item. |
| Enter | Runs the highlighted command and closes. |
| Escape | Closes without running anything. |

Focus stays in the search field the whole time. A pointer over an item highlights it, and a click runs it. A press that starts and ends on the backdrop closes the palette. On close, focus returns to the element that had it before opening.

## Accessibility
- It is a native modal `<dialog>` opened with `showModal()`, so the rest of the page is inert and the browser keeps focus inside.
- The search field has `role="combobox"`, `aria-expanded`, `aria-controls` and `aria-activedescendant`, which announces the highlighted command as it moves. The list is a `role="listbox"`, and each named group is a `role="group"` labelled by its heading.
- Disabled items have `aria-disabled`. The empty message is a `role="status"`, so it is announced.
- Toasts raised while it is open render inside its `<dialog>`, so their buttons stay usable. See [Toaster](Toaster.md).
- Give every command a label that makes sense on its own; the group is read as context, not as part of the name.

## Guidelines
- Use it as a second way to reach things, for people who know what they want. Everything in it must also be reachable from the visible interface.
- Keep it to commands and destinations. Content search (batches by number, people by name) belongs in a [Combobox](combobox.md) or a search page.
- Name commands verb first, and group them by what they act on: "Batches", "Go to", "Reports".
- Show a visible way to open it, such as a "Search" button with the shortcut beside it, since the shortcut alone cannot be discovered.

## Metal
A matte `ground-raised` panel near the top of the viewport, up to 640px wide and 560px tall, over a dimmed and blurred backdrop. The search field runs along the top; the list scrolls under it. One gallium bead sits under the active command and slides between commands on lead and trail springs, like Menu's. The rest stays matte, for reading and typing. In flat mode, and where WebGL2 is missing, the active command sits in a `well` with a `hairline` rim instead.
