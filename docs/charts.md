# Charts with Gallium

Gallium has no chart components. This guide sets the colours and rules for charts you draw with SVG or a chart library beside it.

## Where the metal goes

- The data stays matte. Lines, bars and dots are flat marks on `ground-raised`, as the brand book asks for data and layout.
- The controls around a chart are metal: a Segmented for the time range, a Segmented for chart or table view, a Button to export.
- One headline reading can be metal: a Pool as the hero of the page, showing that reading.

## Series colours

`tokens.css` sets six series colours, `--chart-1` to `--chart-6`, for both themes. Each also has a `--ga-chart-*` alias, which is the only name in `tokens.prefixed.css`. Reading `var(--ga-chart-1, var(--chart-1))` works with either file.

| Token | Hue | Daylight | Night |
| --- | --- | --- | --- |
| `--chart-1` | blue | `#257de0` | `#338ced` |
| `--chart-2` | magenta | `#b02c84` | `#e24d8b` |
| `--chart-3` | green | `#008a17` | `#0aac23` |
| `--chart-4` | violet | `#6a4ce2` | `#9887ef` |
| `--chart-5` | orange | `#c2500a` | `#e76624` |
| `--chart-6` | teal | `#0b6880` | `#00a888` |

### Contrast

Every slot reaches WCAG 2.1's 3:1 for non-text contrast against both `ground` and `ground-raised`, in both themes. Daylight's `chart-2`, `chart-5` and `chart-6` were darkened for this: they were 2.2:1 to 2.5:1 before.

| Token | Daylight on `ground` | Daylight on `ground-raised` | Night on `ground` | Night on `ground-raised` |
| --- | --- | --- | --- | --- |
| `--chart-1` | 3.25:1 | 3.63:1 | 5.58:1 | 5.13:1 |
| `--chart-2` | 4.68:1 | 5.21:1 | 5.18:1 | 4.75:1 |
| `--chart-3` | 3.56:1 | 3.97:1 | 6.34:1 | 5.82:1 |
| `--chart-4` | 4.42:1 | 4.93:1 | 6.44:1 | 5.91:1 |
| `--chart-5` | 3.73:1 | 4.15:1 | 5.77:1 | 5.30:1 |
| `--chart-6` | 5.01:1 | 5.58:1 | 6.35:1 | 5.83:1 |

`test/tokens-contrast.test.ts` holds these to 3:1, so a token change that drops below fails the build.

### Colour-blind separation

The order is part of the palette. Neighbouring slots stay apart for readers with each common colour-vision deficiency. This is the OKLab distance (×100) after simulating protan, deutan and tritan vision (Machado 2009, full severity):

| Vision | Daylight, closest neighbours | Night, closest neighbours |
| --- | --- | --- |
| Normal | 26.2 | 27.4 |
| Protan | 15.0 | 13.8 |
| Deutan | 13.3 | 10.1 |
| Tritan | 8.8 | 10.8 |

The floor is 8. The closest pair is green against violet (`chart-3` and `chart-4`) for tritan readers by day. The test above checks every neighbouring pair, in every vision, in both themes.

## Rules

- Give series the slots in order, starting at `--chart-1`. A chart with one series uses `--chart-1`.
- Keep a series on its slot. A filter that hides series must not repaint the ones that stay.
- Use at most six series. Fold the rest into "Other", or split the chart into small multiples.
- On a scatter plot, where any two series can sit side by side, use at most three.
- Show a legend for two or more series, and also label up to four of them at the end of their line or bar. Colour is then never the only way to tell series apart.
- Offer a table view of the same data. A Segmented with "Chart" and "Table" next to the title is enough. A DataTable with `density="compact"` makes a good table view.
- Make the chart readable by keyboard (see below). The table view does not replace this: it shows the numbers, while the cursor shows where they fall on the chart.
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
| Keyboard cursor | a 2px `--focus` ring around the marker or bar |

- Text uses the ink tokens. A series colour marks a line or a swatch, never the text beside it.
- Lines are 2px with round joins. Markers are at least 8px across, with a 2px `--ground-raised` ring.
- Leave 2px of panel between neighbouring bars and between stacked segments.
- Ship a hover layer: a crosshair and tooltip on lines, a tooltip per bar.

## Keyboard inspection

A hover layer leaves out anyone without a pointer. Give the plot a keyboard cursor too:

- The plot is one tab stop: `tabIndex={0}` and `role="group"`, with an `aria-label` that sums the chart up ("Melt temperature, 49 readings from Sun 14:40 to Mon 14:40. Latest 29.9 °C.").
- `aria-describedby` points at the key help. Show it while the plot has focus, and keep it out of the layout so the panel does not move.
- ArrowLeft and ArrowRight step one point; ArrowUp and ArrowDown as well on a horizontal bar chart. Home and End jump to the first and last points, and Escape clears the cursor. The first ArrowRight goes to the first point and the first ArrowLeft to the last.
- Draw the cursor where the pointer's would go: the same crosshair and tooltip, with a larger marker ringed in `--focus`, so it reads apart from a hover.
- Announce each keyboard step in an `aria-live="polite"` region: the label, the value with its unit, what it means ("in the target range"), and the position ("Reading 47 of 49"). Do not announce pointer moves: a sweep across the plot would flood the region.
- Hide the SVG itself (`aria-hidden="true"`). The group's label, the live region and the table view carry everything it shows.

`examples/dashboard/src/charts.tsx` implements this in about 50 lines (`useChartCursor`), for both its line and bar charts.

## Loading, empty and error states

A chart can be waiting for data, have none, or have failed to get it. Draw each state at the chart's own height, so the panel does not jump when the data arrives:

| State | Show | Notes |
| --- | --- | --- |
| Loading | A `Skeleton variant="rect"` at the chart's height | Add a visually hidden `role="status"` ("Loading melt temperature") and `aria-busy` on the wrapper. |
| Empty | A short sentence in `--ink-muted`, with a small `Glyph` if there is room | Say why if you can ("No readings in this range. The sensor may have been off."). Keep the axes off: an empty grid looks like a chart of zeros. |
| Error | An `Alert tone="error"` with a quiet Retry Button as its action | Name what failed and what happened ("The line 2 manifold sensor did not answer"). Retry runs the request again. |

The same states apply in table view: skeleton rows (DataTable `loading`), its `emptyState`, and the same Alert.

## With SVG

```jsx
<svg viewBox="0 0 320 120" aria-hidden="true">
  <line x1="0" y1="119.5" x2="320" y2="119.5" stroke="var(--edge)" />
  <path d={line} fill="none" stroke="var(--chart-1)" strokeWidth={2} strokeLinejoin="round" />
</svg>
```

The tokens change with the theme, so the chart follows Daylight and Night without code. Wrap the SVG in the focusable group above rather than giving it `role="img"`.

## With Recharts

Recharts draws SVG, so it takes the tokens as colours directly and follows the theme without code. This recipe adds the parts Recharts leaves to you: an accessible tooltip, the table view, a keyboard cursor, and the three states. It is written for Recharts 2.x. On 3.x, type the tooltip's props as `TooltipContentProps` instead of `TooltipProps`.

```tsx
import { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, type TooltipProps } from 'recharts';
import { Alert, Button, Card, DataTable, Glyph, Segmented, Skeleton } from '@sheikh566/gallium';

const series = [
  { key: 'v01', name: 'V-01', color: 'var(--ga-chart-1, var(--chart-1))' },
  { key: 'v02', name: 'V-02', color: 'var(--ga-chart-2, var(--chart-2))' },
  { key: 'v03', name: 'V-03', color: 'var(--ga-chart-3, var(--chart-3))' }
];
type Row = { time: string; v01: number; v02: number; v03: number };

const axis = { stroke: 'var(--edge)', tick: { fill: 'var(--ink-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' } };

// The tooltip in Gallium's colours. Text stays in ink; the series colour marks only the swatch.
function ChartTip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tip">
      <div className="text-caption">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey as string} className="text-data">
          <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: p.color }} aria-hidden="true" /> {p.name} {Number(p.value).toFixed(1)} °C
        </div>
      ))}
    </div>
  );
}

export function PourTemps({ data, loading, error, onRetry }: { data: Row[]; loading?: boolean; error?: string; onRetry?: () => void }) {
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const [cursor, setCursor] = useState<number | null>(null);
  const height = 260;

  const head = (
    <div className="panel-head">
      <h2 className="panel-title" id="pour-temps">Pour temperature by vessel</h2>
      <Segmented aria-label="Pour temperature view" size="sm" value={view} onChange={(v) => setView(v as 'chart' | 'table')} options={['chart', 'table'].map((v) => ({ value: v, label: v === 'chart' ? 'Chart' : 'Table' }))} />
    </div>
  );

  // Loading, error and empty, at the chart's height.
  let body: React.ReactNode;
  if (loading) body = <div aria-busy="true"><Skeleton variant="rect" height={height} /><span className="sr-only" role="status">Loading pour temperature</span></div>;
  else if (error) body = <Alert tone="error" title="Could not load pour temperature" action={onRetry && <Button variant="quiet" size="sm" onClick={onRetry}>Retry</Button>}>{error}</Alert>;
  else if (!data.length) body = <div className="chart-empty" role="status" style={{ minHeight: height }}><Glyph shape="drop" size={48} />No pours in this range.</div>;
  else if (view === 'table') {
    body = (
      <DataTable
        caption="Pour temperature by vessel" hideCaption density="compact" getRowId={(r) => r.time} data={data}
        columns={[{ key: 'time', header: 'Time' }, ...series.map((s) => ({ key: s.key, header: `${s.name}, °C`, align: 'end' as const }))]}
      />
    );
  } else {
    const at = cursor != null ? data[cursor] : null;
    body = (
      <>
        <div
          className="chart-plot"
          tabIndex={0}
          role="group"
          aria-labelledby="pour-temps"
          aria-describedby="pour-temps-keys"
          onKeyDown={(e) => {
            const last = data.length - 1;
            const next = e.key === 'ArrowRight' ? (cursor == null ? 0 : Math.min(last, cursor + 1))
              : e.key === 'ArrowLeft' ? (cursor == null ? last : Math.max(0, cursor - 1))
              : e.key === 'Home' ? 0 : e.key === 'End' ? last
              : e.key === 'Escape' ? null : undefined;
            if (next === undefined) return;
            e.preventDefault();
            setCursor(next);
          }}
          onBlur={() => setCursor(null)}
        >
          <ResponsiveContainer width="100%" height={height}>
            {/* The SVG is hidden: the group's name, the live region and the table view carry what it shows. */}
            <LineChart data={data} aria-hidden="true" margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="var(--hairline)" vertical={false} />
              <XAxis dataKey="time" {...axis} />
              <YAxis {...axis} width={44} domain={['dataMin - 0.5', 'dataMax + 0.5']} />
              <Tooltip content={<ChartTip />} cursor={{ stroke: 'var(--edge)' }} isAnimationActive={false} />
              <Legend wrapperStyle={{ color: 'var(--ink-muted)', fontSize: 12 }} />
              {at && <ReferenceLine x={at.time} stroke="var(--focus)" strokeWidth={2} />}
              {series.map((s) => (
                <Line
                  key={s.key} dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2} dot={false} isAnimationActive={false}
                  activeDot={{ r: 5, stroke: 'var(--ground-raised)', strokeWidth: 2 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p id="pour-temps-keys" className="text-caption muted">Arrow keys step through pours · Home, End jump to the ends · Esc clears</p>
        <p className="sr-only" aria-live="polite">
          {at ? `${at.time}: ${series.map((s) => `${s.name} ${at[s.key as keyof Row]} °C`).join(', ')}. Pour ${cursor! + 1} of ${data.length}.` : ''}
        </p>
      </>
    );
  }

  return <Card className="panel"><div className="panel-body">{head}{body}</div></Card>;
}
```

Notes:

- **Colours.** Pass the token, not its value: `stroke="var(--chart-1)"` repaints when the theme changes, and a computed hex does not. `--ga-chart-*` falls back to `--chart-*`, so the series colours work with either token file. The rest of the recipe uses the plain names from `tokens.css`; with `tokens.prefixed.css`, write `--ga-edge`, `--ga-ink-muted` and so on, and `.ga-text-caption` for the classes.
- **Tooltip.** Recharts' default tooltip paints its text in the series colour. The custom `content` keeps text in ink and uses the colour only for the swatch. Set `isAnimationActive={false}` (or follow `prefers-reduced-motion`) so it does not slide.
- **Keyboard.** Recharts 3 has an `accessibilityLayer` prop that moves its own tooltip with the arrow keys. It does not announce values or draw a focus-coloured cursor, so the recipe adds its own group, `ReferenceLine` cursor and live region. If you use `accessibilityLayer` instead, still add the live region.
- **Table view.** The DataTable reads the same `data`, so the two views never disagree.
- **Class names.** `chart-tip`, `chart-plot`, `chart-empty`, `panel-*` and `sr-only` are app classes, not Gallium's. Copy them from `examples/dashboard/src/styles.css` or use your own.
- **States.** Keep them outside `ResponsiveContainer`: it measures its parent, and an Alert or Skeleton inside it gets a zero height.

## With a canvas library

Libraries that draw on a canvas need the values as strings. Read them from `<html>`, and read them again when the theme changes:

```ts
const css = getComputedStyle(document.documentElement);
const series = [1, 2, 3, 4, 5, 6].map((i) => css.getPropertyValue(`--chart-${i}`).trim());
```

The same values are in `tokens.json`, under `color.tokens`, for build-time use. A canvas is invisible to assistive technology, so the keyboard cursor, the live region and the table view above matter even more there.

## Example

The [example dashboard](https://galliumui.dev/examples/dashboard/) ([source](https://github.com/Sheikh566/gallium/tree/main/examples/dashboard)) draws a line chart, a bar chart and sparklines in plain SVG (`src/charts.tsx`), next to Gallium controls. Both charts have a keyboard cursor with a live readout, a table view built on DataTable, and loading, empty and error states. The menu on the melt temperature panel previews each state.
