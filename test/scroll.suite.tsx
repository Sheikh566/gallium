// ScrollArea: the viewport, when the bars show, dragging and paging, names and axe, in both renderer modes.
// jsdom has no layout, so each test that needs overflow gives the viewport and the bars sizes by class name.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import * as React from 'react';
import { ScrollArea } from '../src/components/ScrollArea';
import { expectNoAxeViolations } from './a11y.suite';
import type { Mode } from './a11y.suite';

type Box = { clientHeight?: number; clientWidth?: number; scrollHeight?: number; scrollWidth?: number };

/** Sizes by class: a 200 by 100 viewport over content 400 tall (and wide, with wide), and 100px bars. */
function layout(wide = false) {
  const size = (el: Element): Box => {
    if (el.classList.contains('ga-scroll__viewport')) return { clientHeight: 100, clientWidth: 200, scrollHeight: 400, scrollWidth: wide ? 800 : 200 };
    if (el.classList.contains('ga-scroll__bar--y')) return { clientHeight: 100, clientWidth: 10 };
    if (el.classList.contains('ga-scroll__bar--x')) return { clientHeight: 10, clientWidth: 200 };
    return {};
  };
  for (const k of ['clientHeight', 'clientWidth', 'scrollHeight', 'scrollWidth'] as const) {
    vi.spyOn(Element.prototype, k, 'get').mockImplementation(function (this: Element) { return size(this)[k] ?? 0; });
  }
}

const rows = Array.from({ length: 20 }, (_, i) => <p key={i}>Batch Ga-2026-{String(i + 1).padStart(3, '0')}</p>);
const parts = (c: HTMLElement) => ({
  root: c.querySelector('.ga-scroll') as HTMLElement,
  vp: c.querySelector('.ga-scroll__viewport') as HTMLElement,
  bar: (a: 'x' | 'y') => c.querySelector('.ga-scroll__bar--' + a) as HTMLElement | null
});

export function scrollSuite(mode: Mode) {
  describe(`ScrollArea (${mode})`, () => {
    afterEach(() => { vi.restoreAllMocks(); });

    it('puts its children in a viewport; ref, viewportRef and onScroll reach the right elements', () => {
      const ref = React.createRef<HTMLDivElement>(), vpRef = React.createRef<HTMLDivElement>(), onScroll = vi.fn();
      const { container } = render(<ScrollArea ref={ref} viewportRef={vpRef} onScroll={onScroll} id="log" data-x="1" style={{ height: 100 }}>{rows}</ScrollArea>);
      const { root, vp } = parts(container);
      expect(ref.current).toBe(root);
      expect(vpRef.current).toBe(vp);
      expect(root).toHaveAttribute('id', 'log');
      expect(root).toHaveAttribute('data-x', '1');
      expect(vp).toContainElement(screen.getByText('Batch Ga-2026-001'));
      fireEvent.scroll(vp);
      expect(onScroll).toHaveBeenCalledTimes(1);
      // Nothing overflows in jsdom by default: no bar, and the viewport is not a tab stop.
      expect(parts(container).bar('y')).toBeNull();
      expect(vp).not.toHaveAttribute('tabindex');
    });

    it('with overflow, the viewport takes focus and the bar shows on hover, on scroll and on focus', async () => {
      layout();
      const { container } = render(<ScrollArea hideDelay={0} style={{ height: 100 }}>{rows}</ScrollArea>);
      const { root, vp, bar } = parts(container);
      expect(vp).toHaveAttribute('tabindex', '0');
      const y = bar('y')!;
      expect(y).toHaveAttribute('aria-hidden', 'true');
      expect(y).toHaveAttribute('data-state', 'hidden');
      expect(bar('x')).toBeNull();
      fireEvent.pointerEnter(root);
      expect(y).toHaveAttribute('data-state', 'visible');
      fireEvent.pointerLeave(root);
      await waitFor(() => expect(y).toHaveAttribute('data-state', 'hidden'));
      fireEvent.scroll(vp);
      expect(y).toHaveAttribute('data-state', 'visible');
      await waitFor(() => expect(y).toHaveAttribute('data-state', 'hidden'));
      act(() => { vp.focus(); });
      expect(y).toHaveAttribute('data-state', 'visible');
    });

    it('a touch does not count as hover', () => {
      layout();
      const { container } = render(<ScrollArea style={{ height: 100 }}>{rows}</ScrollArea>);
      fireEvent.pointerEnter(parts(container).root, { pointerType: 'touch' });
      expect(parts(container).bar('y')).toHaveAttribute('data-state', 'hidden');
    });

    it('type sets when the bar shows', () => {
      layout();
      const scroll = render(<ScrollArea type="scroll" style={{ height: 100 }}>{rows}</ScrollArea>);
      fireEvent.pointerEnter(parts(scroll.container).root);
      expect(parts(scroll.container).bar('y')).toHaveAttribute('data-state', 'hidden');
      const auto = render(<ScrollArea type="auto" style={{ height: 100 }}>{rows}</ScrollArea>);
      expect(parts(auto.container).bar('y')).toHaveAttribute('data-state', 'visible');
      vi.restoreAllMocks();
      // "always" draws a bar even when nothing overflows; "auto" does not.
      const always = render(<ScrollArea type="always">short</ScrollArea>);
      expect(parts(always.container).bar('y')).toHaveAttribute('data-state', 'visible');
      const none = render(<ScrollArea type="auto">short</ScrollArea>);
      expect(parts(none.container).bar('y')).toBeNull();
    });

    it('sizes the thumb to the visible share and follows the scroll position', () => {
      layout();
      const { container } = render(<ScrollArea style={{ height: 100 }}>{rows}</ScrollArea>);
      const { vp, bar } = parts(container);
      const thumb = bar('y')!.querySelector('.ga-scroll__thumb') as HTMLElement;
      // A 96px groove (2px clear at each end) showing 100 of 400px: a 24px thumb at the top.
      expect(thumb.style.height).toBe('24px');
      expect(thumb.style.transform).toBe('translateY(2px)');
      vp.scrollTop = 300;
      fireEvent.scroll(vp);
      expect(thumb.style.transform).toBe('translateY(74px)');
    });

    it('dragging the thumb scrolls the content, and a press on the groove pages toward it', () => {
      layout();
      const onScroll = vi.fn();
      const { container } = render(<ScrollArea style={{ height: 100 }} onScroll={onScroll}>{rows}</ScrollArea>);
      const { vp, bar } = parts(container);
      const y = bar('y')!;
      // The thumb spans 2 to 26px. Each px of thumb travel is 300 / 72 px of content.
      fireEvent.pointerDown(y, { button: 0, pointerId: 1, clientY: 10 });
      fireEvent.pointerMove(y, { pointerId: 1, clientY: 46 });
      expect(vp.scrollTop).toBe(150);
      fireEvent.pointerUp(y, { pointerId: 1, clientY: 46 });
      fireEvent.pointerMove(y, { pointerId: 1, clientY: 90 });
      expect(vp.scrollTop).toBe(150);
      vp.scrollTop = 0;
      fireEvent.scroll(vp);
      const by = vi.fn();
      (vp as any).scrollBy = by;
      fireEvent.pointerDown(y, { button: 0, pointerId: 2, clientY: 80 });
      expect(by).toHaveBeenCalledWith(expect.objectContaining({ top: 90 }));
      // A right press does nothing.
      by.mockClear();
      fireEvent.pointerDown(y, { button: 2, pointerId: 3, clientY: 80 });
      expect(by).not.toHaveBeenCalled();
    });

    it('scrollbars picks the axes; both leaves a corner between the bars', () => {
      layout(true);
      const h = render(<ScrollArea scrollbars="horizontal" style={{ width: 200 }}>{rows}</ScrollArea>);
      expect(parts(h.container).vp).toHaveClass('ga-scroll__viewport--horizontal');
      expect(parts(h.container).bar('x')).not.toBeNull();
      expect(parts(h.container).bar('y')).toBeNull();
      const both = render(<ScrollArea scrollbars="both" style={{ height: 100 }}>{rows}</ScrollArea>);
      expect(parts(both.container).root).toHaveClass('ga-scroll--both');
      expect(parts(both.container).bar('x')).not.toBeNull();
      expect(parts(both.container).bar('y')).not.toBeNull();
    });

    it('aria-label makes the viewport a named region', () => {
      layout();
      render(<ScrollArea aria-label="Activity" style={{ height: 100 }}>{rows}</ScrollArea>);
      const region = screen.getByRole('region', { name: 'Activity' });
      expect(region).toHaveClass('ga-scroll__viewport');
      expect(region).toHaveAttribute('tabindex', '0');
    });

    it('has no axe violations, overflowing or not', async () => {
      const short = render(<main><h1>Log</h1><ScrollArea aria-label="Short log">One line</ScrollArea></main>);
      await expectNoAxeViolations(short.container);
      short.unmount();
      layout();
      const tall = render(<main><h1>Log</h1><ScrollArea aria-label="Activity" type="always" style={{ height: 100 }}>{rows}</ScrollArea></main>);
      await expectNoAxeViolations(tall.container);
    });
  });
}
