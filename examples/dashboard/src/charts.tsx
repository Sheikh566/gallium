// Hand-rolled SVG charts: one series each, thin marks, recessive grid, hover tooltip and a table view.
// Gallium has no chart component; these stay matte, as the brand book asks for data and layout.
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ScrollArea } from '@sheikh566/gallium';

// A callback ref, so the observer follows the element when the chart unmounts for the table view and comes back.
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

export interface LinePoint { t: Date; v: number }

/** Half the widest tooltip ("00:00" over "00.00 °C"), to keep it inside the plot. */
const TIP_HALF = 56;

export function LineChart({
  data,
  label,
  unit,
  band,
  height = 240,
  showTable = false,
  longRange = false
}: {
  data: LinePoint[];
  label: string;
  unit: string;
  /** A shaded target range, drawn behind the line. */
  band?: [number, number];
  height?: number;
  showTable?: boolean;
  longRange?: boolean;
}) {
  const [wrapRef, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const gid = useId();
  const pad = { t: 16, r: 56, b: 28, l: 44 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;

  const { ticks, x, y, path, area } = useMemo(() => {
    const vals = data.map((d) => d.v).concat(band ?? []);
    const ticks = niceTicks(Math.min(...vals) - 0.2, Math.max(...vals) + 0.2, 4);
    const y0 = ticks[0];
    const y1 = ticks[ticks.length - 1];
    const x = (i: number) => pad.l + (i / Math.max(1, data.length - 1)) * iw;
    const y = (v: number) => pad.t + (1 - (v - y0) / (y1 - y0)) * ih;
    const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.v).toFixed(1)}`).join('');
    const area = `${path}L${x(data.length - 1).toFixed(1)},${pad.t + ih}L${pad.l},${pad.t + ih}Z`;
    return { ticks, x, y, path, area };
  }, [data, band, iw, ih, pad.l, pad.t]);

  const fmtTime = longRange ? dayFmt : timeFmt;
  const last = data[data.length - 1];
  const xLabels = [0, Math.floor((data.length - 1) / 3), Math.floor((2 * (data.length - 1)) / 3), data.length - 1];

  function onMove(e: React.PointerEvent<SVGRectElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left;
    const i = Math.round((px / box.width) * Math.max(1, data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  }

  if (showTable) {
    return (
      <ScrollArea className="chart-table-wrap" style={{ maxHeight: height }} aria-label={`${label}, table`}>
        <table className="table table-compact">
          <caption className="sr-only">{label}</caption>
          <thead><tr><th scope="col">Time</th><th scope="col" className="num">{unit}</th></tr></thead>
          <tbody>
            {data.slice().reverse().map((d) => (
              <tr key={d.t.getTime()}><td>{fmtTime.format(d.t)}</td><td className="num">{d.v.toFixed(2)}</td></tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>
    );
  }

  const h = hover != null ? data[hover] : null;
  return (
    <div ref={wrapRef} className="chart viz-root">
      <svg width={width} height={height} role="img" aria-label={`${label}. Latest ${last.v.toFixed(1)} ${unit}.`}>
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
        {xLabels.map((i) => (
          <text key={i} className="chart-axis" x={x(i)} y={height - 8} textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}>
            {fmtTime.format(data[i].t)}
          </text>
        ))}
        <g clipPath={`url(#${gid}-clip)`}>
          <path d={area} className="chart-area" />
          <path d={path} className="chart-line" />
        </g>
        {/* End label: value at the end of the line. */}
        <circle className="chart-dot" cx={x(data.length - 1)} cy={y(last.v)} r={4} />
        <text className="chart-endlabel num" x={x(data.length - 1) + 10} y={y(last.v)} dy="0.32em">{last.v.toFixed(1)}</text>
        {h && hover != null && (
          <g pointerEvents="none">
            <line className="chart-crosshair" x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} />
            <circle className="chart-dot" cx={x(hover)} cy={y(h.v)} r={5} />
          </g>
        )}
        <rect
          x={pad.l}
          y={pad.t}
          width={iw}
          height={ih}
          fill="transparent"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        />
      </svg>
      {h && hover != null && (
        <div
          className="chart-tip"
          // Centred on the crosshair, but kept inside the plot so it never covers the axis labels.
          style={{ left: Math.min(Math.max(x(hover), pad.l + TIP_HALF), pad.l + iw - TIP_HALF), top: y(h.v) - 12 }}
        >
          <div className="text-caption">{fmtTime.format(h.t)}</div>
          <div className="text-data">{h.v.toFixed(2)} {unit}</div>
        </div>
      )}
    </div>
  );
}

export function BarChart({
  data,
  label,
  unit,
  showTable = false
}: {
  data: { label: string; value: number }[];
  label: string;
  unit: string;
  showTable?: boolean;
}) {
  const [wrapRef, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const row = 36;
  const bar = 16;
  const pad = { t: 4, r: 64, b: 4, l: 48 };
  const height = pad.t + pad.b + data.length * row;
  const max = Math.max(...data.map((d) => d.value)) || 1;
  const iw = width - pad.l - pad.r;

  if (showTable) {
    return (
      <table className="table table-compact">
        <caption className="sr-only">{label}</caption>
        <thead><tr><th scope="col">Vessel</th><th scope="col" className="num">{unit}</th></tr></thead>
        <tbody>{data.map((d) => <tr key={d.label}><td>{d.label}</td><td className="num">{d.value.toFixed(1)}</td></tr>)}</tbody>
      </table>
    );
  }

  return (
    <div ref={wrapRef} className="chart viz-root">
      <svg width={width} height={height} role="img" aria-label={`${label}: ${data.map((d) => `${d.label} ${d.value} ${unit}`).join(', ')}`}>
        <line className="chart-grid" x1={pad.l} x2={pad.l} y1={pad.t} y2={height - pad.b} />
        {data.map((d, i) => {
          const w = Math.max(2, (d.value / max) * iw);
          const cy = pad.t + i * row + row / 2;
          const y0 = cy - bar / 2;
          // Square at the baseline, 4px rounded at the data end.
          const r = Math.min(4, w);
          const p = `M${pad.l},${y0}H${pad.l + w - r}Q${pad.l + w},${y0} ${pad.l + w},${y0 + r}V${y0 + bar - r}Q${pad.l + w},${y0 + bar} ${pad.l + w - r},${y0 + bar}H${pad.l}Z`;
          return (
            <g key={d.label} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
              <rect x={0} y={pad.t + i * row} width={width} height={row} fill="transparent" />
              <text className="chart-axis" x={pad.l - 10} y={cy} dy="0.32em" textAnchor="end">{d.label}</text>
              <path d={p} className={`chart-bar${hover === i ? ' is-hover' : ''}`} />
              <text className="chart-endlabel num" x={pad.l + w + 8} y={cy} dy="0.32em">{d.value.toFixed(1)}</text>
            </g>
          );
        })}
      </svg>
      {hover != null && (() => {
        // Level with its bar, past the end label; a bar too long for that gets it over its own end instead.
        const end = pad.l + Math.max(2, (data[hover].value / max) * iw);
        const side = end + 56 + TIP_HALF * 2 <= width;
        return (
        <div
          className={`chart-tip ${side ? 'chart-tip--after' : 'chart-tip--over'}`}
          style={{ left: side ? end + 56 : end - 8, top: pad.t + hover * row + row / 2 }}
        >
          <div className="text-caption">{data[hover].label}</div>
          <div className="text-data">{data[hover].value.toFixed(1)} {unit}</div>
        </div>
        );
      })()}
    </div>
  );
}

/** A 12-point sparkline in the de-emphasis grey, with the current point in the accent. */
export function Sparkline({ data, width = 96, height = 32 }: { data: number[]; width?: number; height?: number }) {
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
