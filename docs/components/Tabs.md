Tabs is a row of tab labels on matte ground over one visible panel. A thin thread of gallium rests on the hairline under the selected tab.

When the selection changes, the thread's leading end runs ahead to the new tab on `spring-lead` and its tail follows on `spring-trail`, so the thread stretches across the gap, thins as it stretches (its volume stays roughly constant), then pulls its tail in and settles. Hovering a tab with a mouse or pen tugs the near end a few pixels toward it; in manual activation, so does keyboard focus. The labels never sit on metal: `ink` for the selected tab, `ink-muted` for the rest. Without WebGL2 the thread becomes a solid `ink` underline.

## Props
- `tabs`: `{ value, label, content, disabled }`. `label` is two or three words; `content` is the panel.
- `value` and `onChange(value)` for controlled use, or `defaultValue`. Default: the first enabled tab.
- `activation`: `"auto"` (default), where the arrow keys select as they move, or `"manual"`, where the arrows only move focus and Enter or Space selects. Use manual when showing a panel is slow.
- `aria-label` (or `aria-labelledby`): names the tab list.
- `size`: `"md"` (default, 40px tabs) or `"sm"` (32px). Falls back to the provider's size.
- `keepMounted`: keep every panel's content rendered while hidden (to preserve form state or scroll). By default only the selected panel renders its content; every panel element exists, so each tab's `aria-controls` resolves.
- `alloy`: `"gallium"` or `"gilt"` for the thread.
- `ref` and other attributes (`id`, `className`, `style`, `data-*`) go on the outer element; `aria-label` goes on the tab list.

## State
- Each tab and panel has `data-state="active"` or `"inactive"`; disabled tabs carry `data-disabled`.

## Use
- Two to six peer views of one subject. For a choice that changes a value, use Segmented; for steps in order, use a stepper.
- Keyboard (WAI-ARIA Tabs pattern): the tab list is one tab stop (the selected tab). Left and Right arrows move between tabs, Home and End jump to the ends; all of them skip disabled tabs and wrap. Tab moves on into the panel, which is focusable. In right-to-left layouts the arrows follow reading direction.
- Tabs wrap onto a second row when the list is too narrow; the thread follows. The list never scrolls sideways (scrolling would clip the metal's shadow), so keep labels short.
