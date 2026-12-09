GalliumProvider sets the default alloy, control size and built-in words for every Gallium component inside it.

## Usage
```jsx
<GalliumProvider alloy="gilt" size="sm" strings={{ close: 'Schließen', dismiss: 'Schließen' }}>
  <App />
</GalliumProvider>
```

Props on a component always win. Providers nest: an inner one overrides only what it sets.

## Props
- `alloy`: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). The default for every metal component that takes `alloy`. Unset, those components take the scope's `--alloy` (gallium). Toggle, Slider, Checkbox, RadioGroup, Segmented, Badge, Avatar, Alert and Tooltip take no `alloy`, so only `--alloy` reaches them.
- `size`: `"sm"`, `"md"` or `"lg"`. The default for Avatar, Button, Menu's trigger, Select, Tabs and ToggleGroup. Select, Tabs and ToggleGroup have no `lg` and use `md` for it. Segmented does not read it.
- `strings`: any of the keys below. Pass only the ones you change; the rest keep their defaults.
- `mode`: `"metal"` (default) or `"flat"`. Flat draws every component inside with CSS only. See [Theming and integration](../theming-and-integration.md).
- `roomTracking`: `false` stops the metal inside from redrawing as the pointer moves the reflected room. Default `true`.
- `density`: `"comfortable"` (default) or `"compact"`. Tightens the spacing of the components inside.
- `children`.

## Strings
| Key | Default | Used by |
| --- | --- | --- |
| `loading` | "Loading" | Spinner, a loading Button, a loading Combobox |
| `dismiss` | "Dismiss" | Toast close button |
| `close` | "Close" | Drawer, Alert and Popover close buttons |
| `notifications` | "Notifications" | Toaster landmark |
| `increase`, `decrease` | "Increase", "Decrease" | NumberInput buttons |
| `minimum`, `maximum` | "Minimum", "Maximum" | range Slider thumbs |
| `charactersLeft` | "{n} characters left" | Textarea counter |
| `pagination`, `previousPage`, `nextPage`, `page` | "Pagination", "Previous page", "Next page", "Page {n}" | Pagination |
| `breadcrumb`, `showMore` | "Breadcrumb", "Show {n} more levels" | Breadcrumbs |
| `completed` | "completed" | Stepper, after a finished step |
| `online`, `away`, `busy`, `offline` | "Online", "Away", "Busy", "Offline" | Avatar status |
| `selectAllRows`, `selectRow` | "Select all rows", "Select row {n}" | DataTable checkboxes. `{n}` is the row's id. |
| `noResults`, `loadingTable` | "No results", "Loading" | DataTable empty and loading states |
| `clearSelection`, `removeItem` | "Clear selection", "Remove {item}" | Combobox clear button and chips |
| `noOptions`, `selectOption` | "No matching options", "Select an option." | Combobox empty list and required message |
| `previousMonth`, `nextMonth` | "Previous month", "Next month" | DateRangePicker month arrows |
| `chooseDate`, `chooseDateRange` | "Choose a date", "Choose a date range" | DateRangePicker placeholder |
| `chooseStartDate`, `chooseEndDate` | "Choose a start date", "Choose an end date" | DateRangePicker status line |
| `datePresets`, `clearDate` | "Presets", "Clear" | DateRangePicker preset list and clear button |
| `presetToday`, `presetYesterday`, `presetLast7Days`, `presetLast30Days`, `presetThisMonth` | "Today", "Yesterday", "Last 7 days", "Last 30 days", "This month" | DateRangePicker built-in presets |
| `dateTooEarly`, `dateTooLate` | "Choose {date} or later.", "Choose {date} or earlier." | DateRangePicker validation |
| `commandPalette`, `searchCommands`, `noCommands` | "Command palette", "Type a command or search…", "No matching commands" | CommandPalette name, placeholder and empty message |
| `skipToMain`, `sidebar`, `toggleSidebar` | "Skip to main content", "Sidebar", "Toggle sidebar" | AppShell skip link, sidebar landmark and collapse toggle |
| `invalidNumber` | "Enter a valid number" | NumberInput, while the text is not a number |

Keep the `{n}`, `{item}` and `{date}` placeholders in your translations.

## Conventions every component follows
- `ref` reaches the focusable native control where there is one (a button, input, select or textarea), otherwise the outer element.
- Other HTML attributes (`id`, `style`, `data-*`, `aria-*`, event handlers) go on the outer element. Button passes them to its native control instead. TextField, Textarea and NumberInput do too, except `className` and `style`, which stay on the field. Your handlers run after the component's own.
- State shows as `data-state` (and `data-disabled`), so CSS can style it without reaching into class names.
- Form controls take `name`, `form`, `required` and `invalid`, and submit with a plain `<form>`.

## Guidelines
- Wrap the app once, at the root. Nest a second provider for a region that needs a different alloy or size.
- To change the alloy of every metal surface, set `--alloy` in CSS instead, or pick a look. See [Customizing the metal](../customizing-metal.md).
- Translate the strings here, once, instead of on each component.
