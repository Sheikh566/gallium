GalliumProvider sets the default alloy, control size and built-in words for every Gallium component inside it.

## Usage
```jsx
<GalliumProvider alloy="gilt" size="sm" strings={{ close: 'Schließen', dismiss: 'Schließen' }}>
  <App />
</GalliumProvider>
```

Props on a component always win. Providers nest: an inner one overrides only what it sets.

## Props
- `alloy`: `"gallium"` or `"gilt"`. The default for every metal component that takes `alloy`.
- `size`: `"sm"`, `"md"` or `"lg"`. The default for Avatar, Button, Menu's trigger, Select, Tabs and ToggleGroup. Select, Tabs and ToggleGroup have no `lg` and use `md` for it. Segmented does not read it.
- `strings`: any of the keys below. Pass only the ones you change; the rest keep their defaults.
- `children`.

## Strings
| Key | Default | Used by |
| --- | --- | --- |
| `loading` | "Loading" | Spinner, a loading Button |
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

`{n}` is replaced with a number.

## Conventions every component follows
- `ref` reaches the focusable native control where there is one (a button, input, select or textarea), otherwise the outer element.
- Other HTML attributes (`id`, `style`, `data-*`, `aria-*`, event handlers) go on the outer element. Button, TextField and Textarea pass them to the native control instead. Your handlers run after the component's own.
- State shows as `data-state` (and `data-disabled`), so CSS can style it without reaching into class names.
- Form controls take `name`, `form`, `required` and `invalid`, and submit with a plain `<form>`.

## Guidelines
- Wrap the app once, at the root. Nest a second provider for a region that needs a different alloy or size.
- Translate the strings here, once, instead of on each component.
