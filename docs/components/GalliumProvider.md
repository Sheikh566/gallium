GalliumProvider sets defaults for every Gallium component inside it: the alloy, the control size and the words Gallium writes itself.

Props on a component always win. Providers can nest; an inner one overrides only what it sets.

## Props
- `alloy`: `"gallium"` or `"gilt"`, used by every metal component that takes `alloy`.
- `size`: `"sm"`, `"md"` or `"lg"`, used by components that take `size`.
- `strings`: any of `loading` ("Loading"), `dismiss` ("Dismiss"), `close` ("Close"), `notifications` ("Notifications"). Translate them here.
- `children`.

## Use
```jsx
<GalliumProvider alloy="gilt" strings={{ loading: 'Laden', dismiss: 'Schließen', close: 'Schließen', notifications: 'Benachrichtigungen' }}>
  <App />
</GalliumProvider>
```

## Conventions every component follows
- `ref` reaches the focusable native control where there is one (a button, input, select or textarea), otherwise the outer element.
- Other HTML attributes (`id`, `style`, `data-*`, `aria-*`, event handlers) go on the outer element, except for Button, TextField and Textarea, which pass them to the native control. Your handlers run after the component's own.
- State shows as `data-state` (and `data-disabled`), so CSS can style it without reaching into class names.
- Form controls take `name`, `form`, `required` and `invalid`, and submit with a plain `<form>`.
