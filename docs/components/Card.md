Card is a matte container for one item: an optional image, a title, a description, content and a footer of actions.

Cards are matte (`ground-raised`, a hairline border, `radius-lg`), because a page of metal stops reading as metal. `accent` adds one small decorative gallium drop in the top corner, for the one card that matters.

With `href`, the whole card is a link: the title becomes an `<a>` whose hit area stretches over the card, so a press anywhere follows it. Buttons in `actions` (and links or buttons inside the content) sit above that hit area, so they work on their own, and nothing interactive is nested inside the link.

## Props
- `title`: the heading. With `href` it is also the link text, so make it say where it goes.
- `headingLevel`: 2 to 6. Default 3. Match the page outline.
- `description`: a short line under the title, in `ink-muted`.
- `media`: an image or illustration above the text. Give images real `alt` text, or `alt=""` when decorative.
- `children`: the content.
- `actions`: buttons in the footer, aligned to the end.
- `href`: makes the card a link. Needs a `title`.
- `interactive`: hover styling (on devices with a hover pointer) for a card you make clickable yourself. Implied by `href`.
- `accent`: draws one small gallium drop in the top end corner. Decorative and hidden from assistive technology.
- `alloy`: `"gallium"` or `"gilt"` for the accent.
- `as`: the root element. Default `section` when there is a title, else `div`. Use `"article"` for self-contained items, `"li"` inside a list.
- `ref` and other attributes go to the root.

## Use
- One item per card, in a grid or list. Keep the description to one line.
- Use `accent` on at most one card per view, and never put a Pool inside a card.
