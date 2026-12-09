Tabs switch between a few peer views of one subject, showing one panel at a time.

## Usage
```jsx
<Tabs
  aria-label="Batch stages"
  tabs={[
    { value: 'melt', label: 'Melt', content: <p>Gallium melts at 29.8 °C.</p> },
    { value: 'pour', label: 'Pour', content: <p>Pour slowly into a dry vessel.</p> },
    { value: 'cool', label: 'Cool', content: <p>It expands about 3% as it freezes.</p> },
  ]}
/>
```

## Props
- `tabs` (required): `{ value, label, content, disabled }`. `label` is two or three words. `content` is the panel.
- `value` and `onChange(value)` for controlled use, or `defaultValue`. Default: the first enabled tab.
- `activation`: `"auto"` (default) selects as the arrow keys move. `"manual"` moves focus only, and Enter or Space selects. Use manual when a panel is slow to show.
- `aria-label`, or `aria-labelledby` with the id of a visible heading: names the tab list.
- `size`: `"md"` (default, 40px tabs) or `"sm"` (32px). Falls back to the provider's size.
- `keepMounted`: keeps every panel's content rendered while hidden, to preserve form state or scroll. By default only the selected panel renders its content. Every panel element exists either way, so each tab's `aria-controls` resolves.
- `alloy`: the thread's alloy: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `ref` and other attributes (`id`, `className`, `style`, `data-*`) go on the outer element. `aria-label` and `aria-labelledby` go on the tab list.

## State
- Each tab and panel has `data-state="active"` or `"inactive"`. Disabled tabs carry `data-disabled`.

## Keyboard
The tab list is one tab stop: the selected tab, or the first enabled tab when the selection is missing or disabled. This follows the WAI-ARIA Tabs pattern.
- Left and Right arrows: move to the previous or next tab, and select it in auto activation. In right-to-left layouts they follow reading direction.
- Home and End: go to the first and last tab.
- Enter or Space: select the focused tab (manual activation).
- Tab: moves on into the panel, which is focusable.

The arrows, Home and End skip disabled tabs, and the arrows wrap.

## Guidelines
- Use two to six peer views of one subject. For a choice that changes a value, use Segmented. For steps in order, use Stepper.
- Keep labels short. Tabs wrap onto a second row when the list is too narrow, and the thread follows. The list never scrolls sideways, because scrolling would clip the metal's shadow.
- Labels never sit on metal: the selected tab is `ink`, the others `ink-muted`.

## Metal
A thin gallium thread rests on the hairline under the selected tab. When the selection changes, its leading end runs to the new tab on `spring-lead` and its tail follows on `spring-trail`. The thread stretches across the gap and thins as it stretches (its volume stays roughly constant), then pulls its tail in and settles. Hovering a tab with a mouse or pen pulls the near end up to 14px toward it, and in manual activation keyboard focus does the same. Without WebGL2 the thread is a solid `ink` underline.
