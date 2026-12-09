Accordion is a list of sections whose headers open and close their content.

## Usage
```jsx
<Accordion
  defaultValue={['storage']}
  items={[
    { value: 'storage', title: 'Storage', content: 'Keep it in a sealed plastic flask.' },
    { value: 'shipping', title: 'Shipping', content: 'Double-sealed and upright.' },
    { value: 'cleaning', title: 'Cleaning', content: 'Wipe with a dry cloth.' },
  ]}
/>
```

## Props
- `items` (required): `{ value, title, content, disabled }`. `value` is a unique string; `title` is the header text.
- `type`: `"single"` (default) opens one section at a time. `"multiple"` lets each open on its own.
- `collapsible`: with `type="single"`, whether the open section can close again. Default `true`. When `false`, the open header is `aria-disabled` and stays open until another one opens.
- `value` and `onChange(values)` for controlled use, or `defaultValue`. Each is an array of the open values.
- `headingLevel`: `2` to `6`, the heading that wraps each header button. Default `3`. Match it to the page outline.
- `alloy`: the beads' alloy: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `ref` and other attributes go on the outer element.

## State
- Each section, header button and panel has `data-state="open"` or `"closed"`. Disabled sections carry `data-disabled`.

## Keyboard
- Tab: every header is its own tab stop.
- Enter or Space: opens or closes the focused section.
- Down / Up: moves to the next or previous header, skipping disabled ones and wrapping.
- Home / End: moves to the first or last header.

## Guidelines
- Use it for reference content that people scan by heading: settings groups, specifications, FAQs.
- Keep anything a person must read before acting outside it.
- It follows the WAI-ARIA Accordion pattern. Closed panels are `hidden`, so their content leaves the tab order and the accessibility tree. Each open panel is a `region` named by its header.

## Metal
Headers and content sit on matte ground, separated by hairlines. Each header ends in a small gallium bead: opening extends it into a short drip (a thin line with a drop on the end), and closing pulls the drip back into the bead, which settles with a wobble. Hovering a header with a mouse or pen jiggles its bead, and a disabled section's bead is dimmed. The content fades in over 240ms. Under reduced motion it appears at once and the bead snaps. Without WebGL2 the bead is a flat dot that lengthens into a bar when open.
