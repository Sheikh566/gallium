Toast is a short notice that arrives as a drop, splashes and spreads into a pill, and drains back to a drop when dismissed.

The message fades in once the puddle has spread. Dismissing reverses it, then calls `onClosed`, which is the moment to unmount it. It is a polite live region, so screen readers announce it without interrupting.

## Props
- `children`: the message. One line, under about 48 characters ("Batch Ga-2026-11 sealed").
- `open`: default true. Set false to drain it.
- `onDismiss`: shows a close button and is called when it is pressed. Set `open` to false there.
- `onClosed`: called after the drain finishes.
- `action`: a node placed before the close button, usually `<Button variant="quiet" size="sm">Undo</Button>`.
- `alloy`: `"gallium"` or `"gilt"`.

## Use
- Confirm what just happened, and offer one way back. Never put errors that need a decision here.
- Position it yourself (a fixed region at the bottom of the viewport works). Keep 26px clear around it for the splash and shadow.
