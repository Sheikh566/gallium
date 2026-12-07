# Charts with Gallium

Gallium has no chart components. This guide sets the colours and rules for charts you draw with SVG or a chart library beside it.

## Where the metal goes

- The data stays matte. Lines, bars and dots are flat marks on `ground-raised`, as the brand book asks for data and layout.
- The controls around a chart are metal: a Segmented for the time range, a Segmented for chart or table view, a Button to export.
- One headline reading can be metal: a Pool as the hero of the page, showing that reading.

## Series colours

`tokens.css` sets six series colours, `--chart-1` to `--chart-6`, for both themes:

| Token | Hue | Daylight | Night |
| --- | --- | --- | --- |
| `--chart-1` | blue | `#257de0` | `#338ced` |
| `--chart-2` | magenta | `#ee7fac` | `#e24d8b` |
| `--chart-3` | green | `#008a17` | `#0aac23` |
| `--chart-4` | violet | `#6a4ce2` | `#9887ef` |
| `--chart-5` | orange | `#f47230` | `#e76624` |
| `--chart-6` | aqua | `#00b894` | `#00a888` |

The order is part of the palette. Neighbouring slots stay apart for readers with each common colour-vision deficiency, measured on `ground-raised` in both themes:

- Between neighbouring slots: colour-blind ΔE 12.6 or more by day and 10.1 or more at night (target 8). Normal-vision ΔE 28.1 or more by day and 27.4 or more at night (floor 15).
- Slots 1 to 3, every pair: colour-blind ΔE 13.1 or more by day and 10.1 or more at night.
- Contrast with `ground-raised`: all six clear 3:1 at night. By day, slots 2, 5 and 6 are between 2.2:1 and 2.5:1.

## Rules

- Give series the slots in order, starting at `--chart-1`. A chart with one series uses `--chart-1`.
- Keep a series on its slot. A filter that hides series must not repaint the ones that stay.
- Use at most six series. Fold the rest into "Other", or split the chart into small multiples.
- On a scatter plot, where any two series can sit side by side, use at most three.
- Show a legend for two or more series, and also label up to four of them at the end of their line or bar. Colour is then never the only way to tell series apart.
- By day, slots 2, 5 and 6 are below 3:1 on the panel. A chart that uses them needs visible labels or a table view.
- Offer a table view of the same data. A Segmented with "Chart" and "Table" next to the title is enough.
- Use one value axis. For two measures on different scales, draw two charts.
- `patina`, `brass` and `rust` mean success, warning and error. Never use them as series colours.

## Lines, axes and text

| Part | Token |
| --- | --- |
| Gridlines | `--hairline`, 1px |
| Baseline, crosshair | `--edge`, 1px |
| Tick labels, legend, axis titles | `--ink-muted`; numbers in `--font-mono` with `tabular-nums` |
| Values and end labels | `--ink` |
| Target range behind the data | `--wash` |
| Tooltip | `--ground` with a 1px `--hairline` border and `--shadow-panel` |

- Text uses the ink tokens. A series colour marks a line or a swatch, never the text beside it.
- Lines are 2px with round joins. Markers are at least 8px across, with a 2px `--ground-raised` ring.
- Leave 2px of panel between neighbouring bars and between stacked segments.
- Ship a hover layer: a crosshair and tooltip on lines, a tooltip per bar.

## With SVG

```jsx
<svg viewBox="0 0 320 120" role="img" aria-label="Melt temperature, last 24 hours">
  <line x1="0" y1="119.5" x2="320" y2="119.5" stroke="var(--edge)" />
  <path d={line} fill="none" stroke="var(--chart-1)" strokeWidth={2} strokeLinejoin="round" />
</svg>
```

The tokens change with the theme, so the chart follows Daylight and Night without code.

## With a chart library

Libraries that draw SVG take the tokens as colours. With Recharts:

```jsx
<LineChart data={pours}>
  <CartesianGrid stroke="var(--hairline)" vertical={false} />
  <XAxis dataKey="time" stroke="var(--edge)" tick={{ fill: 'var(--ink-muted)', fontSize: 12 }} />
  <YAxis stroke="var(--edge)" tick={{ fill: 'var(--ink-muted)', fontSize: 12 }} />
  <Line dataKey="v01" name="V-01" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
  <Line dataKey="v02" name="V-02" stroke="var(--chart-2)" strokeWidth={2} dot={false} />
  <Legend />
</LineChart>
```

Libraries that draw on a canvas need the values as strings. Read them from `<html>`, and read them again when the theme changes:

```ts
const css = getComputedStyle(document.documentElement);
const series = [1, 2, 3, 4, 5, 6].map((i) => css.getPropertyValue(`--chart-${i}`).trim());
```

The same values are in `tokens.json`, under `color.tokens`, for build-time use.

## Example

`examples/dashboard` draws a line chart, a bar chart and sparklines this way, each with a table view, next to Gallium controls.
