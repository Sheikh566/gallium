Stat shows one key figure on a matte tile: a label, a value in tabular figures, and optionally a change, a hint, an icon and a sparkline.

## Usage
```jsx
import { Stat } from '@sheikh566/gallium';

<div className="stats">
  <Stat label="Poured today" value="412 kg" delta="+8.4 %" deltaTone="patina" deltaDirection="up" hint="vs yesterday" />
  <Stat label="First-pass yield" value="97.4 %" delta="+0.6 pt" deltaTone="patina" deltaDirection="up" hint="vs yesterday" />
  <Stat label="Scrap rate" value="2.1 %" delta="+0.4 pt" deltaTone="rust" deltaDirection="up" hint="vs yesterday" />
</div>
```

With an icon and a sparkline you draw yourself:

```jsx
<Stat
  label="Energy per kg"
  value="0.48 kWh"
  delta="−6.1 %"
  deltaTone="patina"
  deltaDirection="down"
  hint="vs yesterday"
  icon={<IconBolt />}
  chart={<Sparkline data={energy} />}
/>
```

While the figure loads:

```jsx
<Stat label="Poured today" value={data?.poured} delta={data?.delta} hint="vs yesterday" loading={!data} />
```

## Props
| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` (required) | `ReactNode` | | What is measured. Also names the tile. |
| `value` (required) | `ReactNode` | | The figure, formatted by you (`Intl.NumberFormat`), with its unit. Set in tabular monospace. |
| `delta` | `ReactNode` | | The change, such as `"+8.4 %"` or `"−12 ms"`. Write the sign into the text: the arrow is not read. |
| `deltaTone` | `"neutral" \| "patina" \| "brass" \| "rust"` | `"neutral"` | Colours the delta chip. Pick it by meaning, not by sign: falling energy use is good news, so `patina`. |
| `deltaDirection` | `"up" \| "down" \| "flat"` | | Draws an arrow inside the delta chip. Hidden from screen readers. |
| `hint` | `ReactNode` | | Context for the delta, such as `"vs yesterday"`. |
| `icon` | `ReactNode` | | A small icon in a well beside the label. Decorative: hidden from screen readers. |
| `chart` | `ReactNode` | | A slot below the figure for an inline sparkline, 40px tall. An `<svg>` in it fills the slot. |
| `loading` | `boolean` | `false` | Matte [Skeleton](Skeleton.md) placeholders for the value, and for the delta and hint when they are set. Sets `aria-busy`. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The figure's size: 20px, 28px or 36px. |

`ref` and other attributes (`id`, `className`, `style`, `data-*`) go on the outer element.

## State
- The root has `data-size`, and `aria-busy` while `loading`.
- The delta chip has `data-tone` and, when set, `data-direction`.

## Keyboard
A Stat holds no controls of its own. Anything you put in it (a link in the `hint`, say) is reached with Tab as usual.

## Accessibility
- The tile is a `role="group"` named by its label, so screen readers announce "Poured today, group" before the figure.
- The arrow is decorative. The delta's text carries the direction ("+8.4 %"), so write the sign, or a word such as "up 8.4 %", into `delta`.
- Colour never carries meaning on its own: the tone only tints the chip, and the text says what changed. Use `hint` to say what the change is compared with.
- `loading` sets `aria-busy` on the tile. To announce when figures arrive, put a polite live region elsewhere on the page, not on every tile.
- A sparkline in `chart` is decorative unless you give it a name. Give it `aria-hidden="true"`, or a `role="img"` and an `aria-label` that says the trend.

## Guidelines
- Use it for the three to five figures people check first on a dashboard. For a long list of figures, use a description list or a [DataTable](data-table.md).
- Keep labels to two or three words, and the value short enough for one line: `"412 kg"`, not `"412.38 kilograms"`.
- Pick the tone from what the change means for the reader: `patina` for better, `rust` for worse, `brass` for watch, `neutral` when it is neither.
- Keep the same `hint` across a row, so the tiles compare like with like.
- Lay tiles out in a CSS grid (`grid-template-columns: repeat(auto-fit, minmax(200px, 1fr))`), so they wrap on narrow screens.
- On a dense screen, `density="compact"` on the provider tightens the tile and the figure. Use `size="sm"` for tiles inside a card or a sidebar.

## Surface
Matte: the tile sits on `ground-raised` with a `hairline` border and the large radius, like a [Card](Card.md). Padding follows `--ga-card-padding` (`-block`, `-inline`), so a row of Stats lines up with Cards and tightens with them under `[data-density="compact"]`, where the figure also steps down to 24px. The delta chip sits on the oxide wash of its tone (`patina-wash`, `brass-wash`, `rust-wash`) or on `well` when neutral. There is no metal and no WebGL.
