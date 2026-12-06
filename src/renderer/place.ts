// Anchored positioning for Tooltip, Popover, Menu and Select, on Floating UI. The floating element is position: fixed,
// so an ancestor's overflow does not clip it; it flips to the other side and shifts along its side to stay on screen.
// Positions are written straight to the element's style (no re-render per frame); only a change of side, alignment or
// arrow offset re-renders, because the metal and the CSS need to know which side the anchor is on.
import * as React from 'react';
import { computePosition, autoUpdate, flip, shift, offset, arrow, size, type Placement, type Middleware } from '@floating-ui/dom';
import { useIsoLayoutEffect, useLatest } from './hooks';

const R = React;

export type Side = 'top' | 'right' | 'bottom' | 'left';
export type Align = 'start' | 'center' | 'end';

export interface PlaceOptions {
  side?: Side;
  align?: Align;
  /** Gap between anchor and floating element, px. Default 8. */
  gap?: number;
  /** Keep this far from the viewport edge, px. Default 8. */
  padding?: number;
  /** Center an arrow element on the anchor along the floating element's edge. */
  arrow?: { current: HTMLElement | null };
  /** Make the floating element at least as wide as the anchor (for Select). */
  matchWidth?: boolean;
  /** Cap the floating element's height to the space available (it should scroll inside). */
  fitHeight?: boolean;
}

export interface Placed {
  side: Side;
  align: Align;
  /** Arrow offset along the edge, px from the floating element's left (top/bottom) or top (left/right). */
  arrow?: number;
}

function placementOf(side: Side, align: Align): Placement {
  return (align === 'center' ? side : side + '-' + align) as Placement;
}

/**
 * Keeps `floating` anchored to `anchor` while `open` is true. Returns the side and alignment actually used (after a
 * flip), which starts as the requested ones. Safe on the server and in jsdom (no layout: everything sits at 0, 0).
 */
export function usePlacement(
  open: boolean,
  anchor: { current: Element | null },
  floating: { current: HTMLElement | null },
  o: PlaceOptions
): Placed {
  const want: Placed = { side: o.side || 'bottom', align: o.align || 'center' };
  const [placed, setPlaced] = R.useState<Placed>(want);
  const opts = useLatest(o);
  useIsoLayoutEffect(() => {
    const a = anchor.current, f = floating.current;
    if (!open || !a || !f) return;
    let alive = true;
    f.style.position = 'fixed';
    const update = () => {
      const q = opts.current, pad = q.padding == null ? 8 : q.padding;
      const mw: Middleware[] = [offset(q.gap == null ? 8 : q.gap), flip({ padding: pad }), shift({ padding: pad })];
      if (q.matchWidth || q.fitHeight) {
        mw.push(size({
          padding: pad,
          apply({ rects, availableHeight }) {
            if (q.matchWidth) f.style.minWidth = rects.reference.width + 'px';
            if (q.fitHeight) f.style.maxHeight = Math.max(120, Math.floor(availableHeight)) + 'px';
          }
        }));
      }
      const ar = q.arrow && q.arrow.current;
      if (ar) mw.push(arrow({ element: ar, padding: 14 }));
      computePosition(a, f, { strategy: 'fixed', placement: placementOf(q.side || 'bottom', q.align || 'center'), middleware: mw }).then((r) => {
        if (!alive) return;
        f.style.left = Math.round(r.x) + 'px';
        f.style.top = Math.round(r.y) + 'px';
        const parts = r.placement.split('-'), side = parts[0] as Side, align = (parts[1] || 'center') as Align;
        const ad = r.middlewareData.arrow, av = ad ? (side === 'top' || side === 'bottom' ? ad.x : ad.y) : undefined;
        const arrowPx = av == null ? undefined : Math.round(av);
        setPlaced((prev) => prev.side === side && prev.align === align && prev.arrow === arrowPx ? prev : { side, align, arrow: arrowPx });
      });
    };
    const stop = autoUpdate(a, f, update);
    return () => { alive = false; stop(); };
    // A new side, alignment or gap while open places it again at once, instead of at the next scroll or resize.
  }, [open, o.side, o.align, o.gap, o.padding, o.matchWidth, o.fitHeight]);
  return placed;
}

/** Which way the anchor is from the floating element: the opposite of its side. */
export function towardAnchor(side: Side): Side {
  return side === 'top' ? 'bottom' : side === 'bottom' ? 'top' : side === 'left' ? 'right' : 'left';
}
