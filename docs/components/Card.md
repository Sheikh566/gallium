Card is a matte container for one item, with optional media, title, description, content and actions.

## Usage
```jsx
<Card
  accent
  title="Batch Ga-2026-11"
  description="2.4 kg · vessel 3"
  actions={<Button variant="quiet" size="sm">Open</Button>}
>
  Sealed and cooling.
</Card>
```

## Props
- `title`: the heading. With `href` it is also the link text, so make it say where it goes.
- `headingLevel`: `2` to `6`. Default `3`. Match it to the page outline.
- `description`: a short line under the title, in `ink-muted`.
- `media`: an image or illustration above the text. Give images real `alt` text, or `alt=""` when decorative.
- `children`: the content.
- `actions`: buttons in the footer, aligned to the end.
- `href`: makes the whole card a link. The title becomes an `<a>` whose hit area stretches over the card. Needs a `title`; without one, `href` does nothing.
- `interactive`: hover and press styling for a card you make clickable yourself. Hover applies only on devices with a hover pointer. A press on a control inside the card does not press the card. Implied by `href`.
- `accent`: one small decorative gallium drop in the top end corner, hidden from assistive technology.
- `alloy`: the accent's alloy: `"gallium"`, `"gilt"`, `"copper"`, `"rose"`, `"obsidian"`, `"bismuth"`, `"pearl"` or the name of [your own alloy](../customizing-metal.md#make-your-own-alloy). Default the provider's `alloy`, else the scope's `--alloy` (gallium).
- `as`: the root element. Default `section` with a title, else `div`. Use `"article"` for self-contained items and `"li"` inside a list.
- `ref` and other attributes go on the root.

## Guidelines
- Put one item in each card, in a grid or list. Keep the description to one line.
- In a link card, buttons in `actions` and links or buttons in the content sit above the link's hit area, so they work on their own. Nothing interactive is nested inside the link.
- Use `accent` on at most one card per view. Never put a Pool inside a card.

## Metal
Cards are matte (`ground-raised`, a hairline border, `radius-lg`), because a page full of metal stops reading as metal. `accent` adds the only metal: a 16 × 18px gallium drop that reflects the card. Without WebGL2 it is a flat `env-zenith` drop.
