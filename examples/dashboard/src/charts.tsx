import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Alert, Button, DataTable, Glyph, Skeleton, type DataTableColumn } from '@sheikh566/gallium';

function useWidth<T extends HTMLElement>() {
  const [w, setW] = useState(600);
  const ro = useRef<ResizeObserver | null>(null);
  const ref = useCallback((el: T | null) => {
    ro.current?.disconnect();
    ro.current = null;
    if (!el) return;
    setW(Math.max(240, Math.floor(el.getBoundingClientRect().width)));
    ro.current = new ResizeObserver(([e]) => setW(Math.max(240, Math.floor(e.contentRect.width))));
    ro.current.observe(el);
  }, []);
  useEffect(() => () => ro.current?.disconnect(), []);
  return [ref, w] as const;
}

function niceTicks(min: number, max: number, count = 4) {
  const span = max - min || 1;
  const raw = span / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= count) ?? raw;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return ticks;
}

const timeFmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const dayFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' });

const TIP_HALF = 56;

export interface ChartStateProps {
  loading?: boolean;
  error?: ReactNode;
  onRetry?: () => void;
  emptyText?: ReactNode;
}

function ChartStatus({ label, height, loading, error, onRetry, empty, emptyText }: ChartStateProps & { label: string; height: number; empty: boolean }) {
  if (loading) {
    return (
      <div className="chart-state" style={{ minHeight: height }} aria-busy="true">
        <Skeleton variant="rect" height={height} />
        <span className="sr-only" role="status">Loading {label.toLowerCase()}</span>
      </div>
    );
  }
  if (error) {
    return (
      <div className="chart-state chart-state--error" style={{ minHeight: height }}>
        <Alert
          tone="error"
          title={`Could not load ${label.toLowerCase()}`}
          action={onRetry && <Button variant="quiet" size="sm" onClick={onRetry}>Retry</Button>}
        >
          <span>{error}</span>
        </Alert>
      </div>
    );
  }
  if (empty) {
    return (
      <div className="chart-state chart-state--center chart-empty" style={{ minHeight: height }} role="status">
        <Glyph shape="drop" size={48} />
        <span>{emptyText ?? 'No data for this range'}</span>
      </div>
    );
  }
  return null;
}

function useChartCursor(count: number, keys: { next: string[]; prev: string[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const [byKey, setByKey] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => { setIndex((i) => (i != null && i >= count ? null : i)); }, [count]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (!count) return;
    const last = count - 1;
    let next: number | null | undefined;
    if (keys.next.includes(e.key)) next = index == null ? 0 : Math.min(last, index + 1);
    else if (keys.prev.includes(e.key)) next = index == null ? last : Math.max(0, index - 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    else if (e.key === 'Escape' && index != null) next = null;
    if (next === undefined) return;
    e.preventDefault();
    setIndex(next);
    setByKey(next != null);
  }

  return {
    index,
    byKey,
    focused,
    point: (i: number | null) => { setIndex(i); setByKey(false); },
    plotProps: {
      tabIndex: 0,
      role: 'group' as const,
      onKeyDown,
      onFocus: () => setFocused(true),
      onBlur: () => { setFocused(false); if (byKey) setIndex(null); }
    }
  };
}

export interface LinePoint { t: Date; v: number }

export function LineChart({
  data,
  label,
  unit,
  band,
  height = 240,
  showTable = false,
  longRange = false,
  ...state
}: {
  data: LinePoint[];
  label: string;
  unit: string;
  band?: [number, number];
  height?: number;
  showTable?: boolean;
  longRange?: boolean;
} & ChartStateProps) {
  const [wrapRef, width] = useWidth<HTMLDivElement>();
  const cursor = useChartCursor(data.length, { next: ['ArrowRight'], prev: ['ArrowLeft'] });
  const gid = useId();
  const pad = { t: 16, r: 56, b: 28, l: 44 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;

  const { ticks, x, y, path, area } = useMemo(() => {
    const vals = data.map((d) => d.v).concat(band ?? []);
    const ticks = vals.length ? niceTicks(Math.min(...vals) - 0.2, Math.max(...vals) + 0.2, 4) : [0, 1];
    const y0 = ticks[0];
    const y1 = ticks[ticks.length - 1];
    const x = (i: number) => pad.l + (i / Math.max(1, data.length - 1)) * iw;
    const y = (v: number) => pad.t + (1 - (v - y0) / (y1 - y0)) * ih;
    const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.v).toFixed(1)}`).join('');
    const area = `${path}L${x(data.length - 1).toFixed(1)},${pad.t + ih}L${pad.l},${pad.t + ih}Z`;
    return { ticks, x, y, path, area };
  }, [data, band, iw, ih, pad.l, pad.t]);

  const fmtTime = longRange ? dayFmt : timeFmt;
  const status = ChartStatus({ label, height, empty: data.length === 0, ...state });
  if (status) return status;

  if (showTable) {
    const columns: DataTableColumn<LinePoint>[] = [
      { key: 't', header: 'Time', accessor: (d) => fmtTime.format(d.t) },
      { key: 'v', header: unit, align: 'end', accessor: (d) => <span className="text-data">{d.v.toFixed(2)}</span> }
    ];
    return (
      <DataTable
        className="chart-table"
        caption={`${label}, newest first`}
        hideCaption
        density="compact"
        columns={columns}
        data={data.slice().reverse()}
        getRowId={(d) => String(d.t.getTime())}
        virtualize={{ rowHeight: 36, maxHeight: height }}
      />
    );
  }

  const last = data[data.length - 1];
  const xLabels = [...new Set([0, Math.floor((data.length - 1) / 3), Math.floor((2 * (data.length - 1)) / 3), data.length - 1])];
  const i = cursor.index;
  const h = i != null ? data[i] : null;
  const where = (v: number) => (!band ? '' : v > band[1] ? ', above the target range' : v < band[0] ? ', below the target range' : ', in the target range');
  const hintId = `${gid}-hint`;

  function onMove(e: React.PointerEvent<SVGRectElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left;
    const k = Math.round((px / box.width) * Math.max(1, data.length - 1));
    cursor.point(Math.max(0, Math.min(data.length - 1, k)));
  }

  return (
    <div ref={wrapRef} className="chart viz-root">
      <div
        className="chart-plot"
        {...cursor.plotProps}
        aria-label={`${label}, ${data.length} readings from ${dayFmt.format(data[0].t)} to ${dayFmt.format(last.t)}. Latest ${last.v.toFixed(1)} ${unit}.`}
        aria-describedby={hintId}
      >
        <svg width={width} height={height} aria-hidden="true">
          <defs>
            <clipPath id={`${gid}-clip`}><rect x={pad.l} y={pad.t} width={iw} height={ih} /></clipPath>
          </defs>
          {band && (
            <g>
              <rect className="chart-band" x={pad.l} width={iw} y={y(band[1])} height={y(band[0]) - y(band[1])} />
              <text className="chart-axis" x={pad.l + 6} y={y(band[1]) + 13}>Target range</text>
            </g>
          )}
          {ticks.map((t) => (
            <g key={t}>
              <line className="chart-grid" x1={pad.l} x2={pad.l + iw} y1={y(t)} y2={y(t)} />
              <text className="chart-axis num" x={pad.l - 8} y={y(t)} dy="0.32em" textAnchor="end">{t.toFixed(1)}</text>
            </g>
          ))}
          {xLabels.map((k) => (
            <text key={k} className="chart-axis" x={x(k)} y={height - 8} textAnchor={k === 0 ? 'start' : k === data.length - 1 ? 'end' : 'middle'}>
              {fmtTime.format(data[k].t)}
            </text>
          ))}
          <g clipPath={`url(#${gid}-clip)`}>
            <path d={area} className="chart-area" />
            <path d={path} className="chart-line" />
          </g>
          <circle className="chart-dot" cx={x(data.length - 1)} cy={y(last.v)} r={4} />
          <text className="chart-endlabel num" x={x(data.length - 1) + 10} y={y(last.v)} dy="0.32em">{last.v.toFixed(1)}</text>
          {h && i != null && (
            <g pointerEvents="none">
              <line className="chart-crosshair" x1={x(i)} x2={x(i)} y1={pad.t} y2={pad.t + ih} />
              <circle className={`chart-dot${cursor.byKey ? ' is-key' : ''}`} cx={x(i)} cy={y(h.v)} r={cursor.byKey ? 6 : 5} />
            </g>
          )}
          <rect
            x={pad.l}
            y={pad.t}
            width={iw}
            height={ih}
            fill="transparent"
            onPointerMove={onMove}
            onPointerLeave={() => { if (!cursor.byKey) cursor.point(null); }}
          />
        </svg>
      </div>
      {h && i != null && (
        <div
          className="chart-tip"
          aria-hidden="true"
          style={{ left: Math.min(Math.max(x(i), pad.l + TIP_HALF), pad.l + iw - TIP_HALF), top: y(h.v) - 12 }}
        >
          <div className="text-caption">{fmtTime.format(h.t)}</div>
          <div className="text-data">{h.v.toFixed(2)} {unit}</div>
        </div>
      )}
      <p id={hintId} className={`chart-hint text-caption${cursor.focused ? ' is-shown' : ''}`}>
        ← → step through readings · Home, End jump to the ends · Esc clears
      </p>
      <p className="sr-only" aria-live="polite">
        {cursor.byKey && h && i != null ? `${fmtTime.format(h.t)}: ${h.v.toFixed(2)} ${unit}${where(h.v)}. Reading ${i + 1} of ${data.length}.` : ''}
      </p>
    </div>
  );
}

export function BarChart({
  data,
  label,
  unit,
  categoryLabel = 'Category',
  showTable = false,
  ...state
}: {
  data: { label: string; value: number }[];
  label: string;
  unit: string;
  categoryLabel?: string;
  showTable?: boolean;
} & ChartStateProps) {
  const [wrapRef, width] = useWidth<HTMLDivElement>();
  const cursor = useChartCursor(data.length, { next: ['ArrowRight', 'ArrowDown'], prev: ['ArrowLeft', 'ArrowUp'] });
  const gid = useId();
  const row = 36;
  const bar = 16;
  const pad = { t: 4, r: 64, b: 4, l: 48 };
  const height = pad.t + pad.b + Math.max(1, data.length) * row;
  const max = Math.max(0, ...data.map((d) => d.value)) || 1;
  const iw = width - pad.l - pad.r;

  const status = ChartStatus({ label, height: pad.t + pad.b + 4 * row, empty: data.length === 0, ...state });
  if (status) return status;

  if (showTable) {
    const columns: DataTableColumn<{ label: string; value: number }>[] = [
      { key: 'label', header: categoryLabel },
      { key: 'value', header: unit, align: 'end', accessor: (d) => <span className="text-data">{d.value.toFixed(1)}</span> }
    ];
    return (
      <DataTable className="chart-table" caption={label} hideCaption density="compact" columns={columns} data={data} getRowId={(d) => d.label} />
    );
  }

  const hover = cursor.index;
  const total = data.reduce((s, d) => s + d.value, 0);
  const hintId = `${gid}-hint`;

  return (
    <div ref={wrapRef} className="chart viz-root">
      <div
        className="chart-plot"
        {...cursor.plotProps}
        aria-label={`${label}, ${data.length} bars, ${total.toFixed(1)} ${unit} in all.`}
        aria-describedby={hintId}
      >
        <svg width={width} height={height} aria-hidden="true">
          <line className="chart-grid" x1={pad.l} x2={pad.l} y1={pad.t} y2={height - pad.b} />
          {data.map((d, i) => {
            const w = Math.max(2, (d.value / max) * iw);
            const cy = pad.t + i * row + row / 2;
            const y0 = cy - bar / 2;
            const r = Math.min(4, w);
            const p = `M${pad.l},${y0}H${pad.l + w - r}Q${pad.l + w},${y0} ${pad.l + w},${y0 + r}V${y0 + bar - r}Q${pad.l + w},${y0 + bar} ${pad.l + w - r},${y0 + bar}H${pad.l}Z`;
            const on = hover === i;
            return (
              <g key={d.label} onPointerEnter={() => cursor.point(i)} onPointerLeave={() => { if (!cursor.byKey) cursor.point(null); }}>
                <rect x={0} y={pad.t + i * row} width={width} height={row} fill="transparent" />
                <text className="chart-axis" x={pad.l - 10} y={cy} dy="0.32em" textAnchor="end">{d.label}</text>
                <path d={p} className={`chart-bar${on ? ' is-hover' : ''}${on && cursor.byKey ? ' is-key' : ''}`} />
                <text className="chart-endlabel num" x={pad.l + w + 8} y={cy} dy="0.32em">{d.value.toFixed(1)}</text>
              </g>
            );
          })}
        </svg>
      </div>
      {hover != null && (() => {
        const end = pad.l + Math.max(2, (data[hover].value / max) * iw);
        const side = end + 56 + TIP_HALF * 2 <= width;
        return (
          <div
            className={`chart-tip ${side ? 'chart-tip--after' : 'chart-tip--over'}`}
            aria-hidden="true"
            style={{ left: side ? end + 56 : end - 8, top: pad.t + hover * row + row / 2 }}
          >
            <div className="text-caption">{data[hover].label}</div>
            <div className="text-data">{data[hover].value.toFixed(1)} {unit}</div>
          </div>
        );
      })()}
      <p id={hintId} className={`chart-hint text-caption${cursor.focused ? ' is-shown' : ''}`}>
        Arrow keys step through bars · Home, End jump to the ends · Esc clears
      </p>
      <p className="sr-only" aria-live="polite">
        {cursor.byKey && hover != null
          ? `${data[hover].label}: ${data[hover].value.toFixed(1)} ${unit}, ${Math.round((data[hover].value / (total || 1)) * 100)} % of the total. Bar ${hover + 1} of ${data.length}.`
          : ''}
      </p>
    </div>
  );
}

export function Sparkline({ data, width = 96, height = 32 }: { data: number[]; width?: number; height?: number }) {
  if (!data.length) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const x = (i: number) => 3 + (i / Math.max(1, data.length - 1)) * (width - 6);
  const y = (v: number) => 3 + (1 - (v - min) / (max - min || 1)) * (height - 6);
  const d = data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="viz-root spark">
      <path d={d} className="spark-line" />
      <circle cx={x(data.length - 1)} cy={y(data[data.length - 1])} r={3} className="chart-dot" />
    </svg>
  );
}
