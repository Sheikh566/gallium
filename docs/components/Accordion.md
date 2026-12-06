Accordion is a matte list of sections separated by hairlines. Each header ends in a small gallium bead that shows whether its section is open.

Opening a section lets the bead run down into a short drip: a thread and a hanging drop, joined to the bead by surface tension. Closing draws the drip back up into the bead, which settles with a wobble. Hovering a header with a mouse or pen jiggles its bead. The headers and content never sit on metal. Opening fades the content in on matte ground; under reduced motion it appears at once and the bead snaps. Without WebGL2 the bead is a flat dot that lengthens into a bar when open.

## Props
- `items`: `{ value, title, content, disabled }`.
- `type`: `"single"` (default), opening one section closes the other; or `"multiple"`, each opens on its own.
- `collapsible`: with `type="single"`, whether the open section can be closed again. Default `true`. When `false`, the open header is `aria-disabled` and stays open until another one opens.
- `value` and `onChange(values)` for controlled use, or `defaultValue`. Always an array of the open values.
- `headingLevel`: `2` to `6`, the heading that wraps each header button. Default `3`. Match it to the page outline.
- `alloy`: `"gallium"` or `"gilt"` for the beads.
- `ref` and other attributes go on the outer element.

## State
- Each section, header button and panel has `data-state="open"` or `"closed"`; disabled sections carry `data-disabled`.

## Use
- Long pages of reference content that people scan by heading: settings groups, specifications, FAQs. Don't hide anything a person must read before acting.
- Keyboard (WAI-ARIA Accordion pattern): every header is a button and its own tab stop; Enter or Space opens or closes it. Up and Down arrows move between headers, Home and End jump to the first and last; they skip disabled headers and wrap.
- Closed panels are `hidden`, so their content is out of the tab order and the accessibility tree. Each open panel is a `region` named by its header.
