// Tooltip and Popover: ARIA wiring, keyboard, focus, placement API, warm-up, controlled and uncontrolled, in both renderer modes.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { Tooltip } from '../src/components/Tooltip';
import { Popover } from '../src/components/Popover';
import { GalliumProvider } from '../src/provider';
import { expectNoAxeViolations } from './a11y.suite';

export type Mode = 'webgl' | 'flat';

export function overlaySuite(mode: Mode) {
  const flat = mode === 'flat';

  describe(`Tooltip (${mode})`, () => {
    afterEach(() => { vi.useRealTimers(); });

    // Fake timers move Date too; jump far ahead so an earlier test's close does not count as warm.
    function coldClock() { vi.useFakeTimers(); vi.setSystemTime(Date.now() + 60_000); }

    it('forwards ref and attributes to the wrapper, with data-state and the merged description', async () => {
      const ref = React.createRef<HTMLSpanElement>();
      const user = userEvent.setup();
      render(
        <Tooltip ref={ref} content="Pours at 30 °C" data-testid="wrap" id="w1" style={{ margin: 2 }}>
          <button type="button" aria-describedby="own">Info</button>
        </Tooltip>
      );
      const wrap = screen.getByTestId('wrap');
      expect(ref.current).toBe(wrap);
      expect(wrap).toHaveAttribute('id', 'w1');
      expect(wrap).toHaveClass('ga-tipwrap');
      expect(wrap).toHaveAttribute('data-state', 'closed');
      const tip = screen.getByRole('tooltip', { hidden: true });
      expect(tip).toHaveAttribute('data-state', 'closed');
      expect(screen.getByRole('button').getAttribute('aria-describedby')).toBe('own ' + tip.id);
      await user.tab();
      expect(wrap).toHaveAttribute('data-state', 'open');
      expect(tip).toHaveAttribute('data-state', 'open');
      expect(tip).toHaveClass('is-open');
    });

    it('reports the side it opened on (data-side), and side/align do not crash without layout', async () => {
      const user = userEvent.setup();
      render(<Tooltip content="Right side" side="right" align="start"><button type="button">R</button></Tooltip>);
      const tip = screen.getByRole('tooltip', { hidden: true });
      expect(tip).toHaveAttribute('data-side', 'right');
      expect(tip).toHaveAttribute('data-align', 'start');
      await user.tab();
      expect(tip).toHaveClass('is-open');
      await waitFor(() => expect(tip.style.position).toBe('fixed'));
      expect(tip).toHaveAttribute('data-side', 'right');
    });

    it('waits for delay on hover, then warms up: the next tooltip opens at once', () => {
      coldClock();
      const onA = vi.fn();
      render(
        <>
          <Tooltip content="First" delay={400} onOpenChange={onA}><button type="button">A</button></Tooltip>
          <Tooltip content="Second" delay={400}><button type="button">B</button></Tooltip>
        </>
      );
      const [ta, tb] = screen.getAllByRole('tooltip', { hidden: true });
      const a = screen.getByRole('button', { name: 'A' }), b = screen.getByRole('button', { name: 'B' });
      fireEvent.pointerOver(a, { pointerType: 'mouse' });
      act(() => { vi.advanceTimersByTime(399); });
      expect(ta).not.toHaveClass('is-open');
      act(() => { vi.advanceTimersByTime(1); });
      expect(ta).toHaveClass('is-open');
      expect(onA).toHaveBeenLastCalledWith(true);
      fireEvent.pointerOut(a, { pointerType: 'mouse', relatedTarget: document.body });
      expect(ta).not.toHaveClass('is-open');
      expect(onA).toHaveBeenLastCalledWith(false);
      act(() => { vi.advanceTimersByTime(200); });
      fireEvent.pointerOver(b, { pointerType: 'mouse' });
      expect(tb).toHaveClass('is-open'); // no delay
      fireEvent.pointerOut(b, { pointerType: 'mouse', relatedTarget: document.body });
      // Cold again after the warm-up window.
      act(() => { vi.advanceTimersByTime(800); });
      fireEvent.pointerOver(a, { pointerType: 'mouse' });
      expect(ta).not.toHaveClass('is-open');
      act(() => { vi.advanceTimersByTime(400); });
      expect(ta).toHaveClass('is-open');
    });

    it('shows one tooltip at a time and honours closeDelay', () => {
      coldClock();
      render(
        <>
          <Tooltip content="First" delay={0} closeDelay={300}><button type="button">A</button></Tooltip>
          <Tooltip content="Second" delay={0}><button type="button">B</button></Tooltip>
        </>
      );
      const [ta, tb] = screen.getAllByRole('tooltip', { hidden: true });
      const a = screen.getByRole('button', { name: 'A' }), b = screen.getByRole('button', { name: 'B' });
      fireEvent.pointerOver(a, { pointerType: 'mouse' });
      expect(ta).toHaveClass('is-open');
      fireEvent.pointerOut(a, { pointerType: 'mouse', relatedTarget: document.body });
      expect(ta).toHaveClass('is-open'); // grace period
      fireEvent.pointerOver(b, { pointerType: 'mouse' });
      expect(tb).toHaveClass('is-open');
      expect(ta).not.toHaveClass('is-open');
    });

    it('does not open on touch hover, nor on the focus that follows a press', () => {
      coldClock();
      render(<Tooltip content="Tip" delay={0}><button type="button">T</button></Tooltip>);
      const tip = screen.getByRole('tooltip', { hidden: true }), btn = screen.getByRole('button');
      fireEvent.pointerOver(btn, { pointerType: 'touch' });
      act(() => { vi.advanceTimersByTime(1000); });
      expect(tip).not.toHaveClass('is-open');
      fireEvent.pointerDown(btn, { pointerType: 'touch' });
      act(() => { btn.focus(); });
      expect(tip).not.toHaveClass('is-open');
      act(() => { btn.blur(); });
      act(() => { btn.focus(); }); // keyboard focus after the press cleared
      expect(tip).toHaveClass('is-open');
    });

    it('opens at once on keyboard focus even with a long delay, and Escape hides it', async () => {
      const user = userEvent.setup();
      render(<Tooltip content="Tip" delay={5000}><button type="button">K</button></Tooltip>);
      const tip = screen.getByRole('tooltip', { hidden: true });
      await user.tab();
      expect(tip).toHaveClass('is-open');
      await user.keyboard('{Escape}');
      expect(tip).not.toHaveClass('is-open');
    });

    it('disabled never shows and drops the description', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(<Tooltip content="Tip" delay={0} disabled onOpenChange={onOpenChange}><button type="button">D</button></Tooltip>);
      const btn = screen.getByRole('button'), tip = screen.getByRole('tooltip', { hidden: true });
      expect(btn).not.toHaveAttribute('aria-describedby');
      await user.hover(btn);
      await user.tab();
      expect(tip).not.toHaveClass('is-open');
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(tip.parentElement).toHaveAttribute('data-disabled', '');
    });

    it('controlled: open wins, onOpenChange reports requests', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      const { rerender } = render(<Tooltip content="Tip" open={false} onOpenChange={onOpenChange}><button type="button">C</button></Tooltip>);
      const tip = screen.getByRole('tooltip', { hidden: true });
      await user.tab();
      expect(onOpenChange).toHaveBeenLastCalledWith(true);
      expect(tip).not.toHaveClass('is-open');
      rerender(<Tooltip content="Tip" open onOpenChange={onOpenChange}><button type="button">C</button></Tooltip>);
      expect(tip).toHaveClass('is-open');
      await user.keyboard('{Escape}');
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(tip).toHaveClass('is-open');
    });

    it('chains the user\'s own handlers on the wrapper', async () => {
      const user = userEvent.setup();
      const onFocus = vi.fn(), onPointerEnter = vi.fn();
      render(<Tooltip content="Tip" onFocus={onFocus} onPointerEnter={onPointerEnter}><button type="button">H</button></Tooltip>);
      await user.hover(screen.getByRole('button'));
      await user.tab();
      expect(onFocus).toHaveBeenCalled();
      expect(onPointerEnter).toHaveBeenCalled();
    });

    it('has no axe violations while open', async () => {
      const user = userEvent.setup();
      const { container } = render(<main><Tooltip content="Pours at 30 °C" side="bottom"><button type="button">Info</button></Tooltip></main>);
      await user.tab();
      expect(screen.getByRole('tooltip')).toBeVisible();
      await expectNoAxeViolations(container);
    });
  });

  describe(`Popover (${mode})`, () => {
    function Fixture(props: Partial<React.ComponentProps<typeof Popover>> & { onTriggerClick?: () => void }) {
      const { onTriggerClick, ...rest } = props;
      return (
        <main>
          <Popover
            title="Filter batches"
            trigger={<button type="button" onClick={onTriggerClick}>Filter</button>}
            {...rest}
          >
            <label>Minimum mass <input type="number" /></label>
            <button type="button">Apply</button>
          </Popover>
          <button type="button">After</button>
        </main>
      );
    }
    const closed = () => expect(screen.queryByRole('dialog')).toBeNull();
    const hiddenSoon = () => waitFor(() => closed(), { timeout: 4000 });

    it('wires the trigger to a hidden, labelled, non-modal dialog', async () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<Popover ref={ref} data-testid="pop" title="Filter batches" trigger={<button type="button">Filter</button>}><input aria-label="Mass" /></Popover>);
      const trigger = screen.getByRole('button', { name: 'Filter' });
      expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      const panel = screen.getByTestId('pop');
      expect(ref.current).toBe(panel);
      expect(trigger).toHaveAttribute('aria-controls', panel.id);
      expect(panel).toHaveAttribute('role', 'dialog');
      expect(panel).not.toHaveAttribute('aria-modal');
      expect(panel).toHaveAttribute('hidden');
      expect(panel).toHaveAttribute('data-state', 'closed');
      expect(panel).toHaveAttribute('data-side', 'bottom');
      closed();
      expect(panel.querySelectorAll('canvas.ga-metal').length).toBe(1);
      await waitFor(() => expect(panel.classList.contains('ga-flat')).toBe(flat));
    });

    it('opens on click, moves focus to the first field, and chains the trigger\'s onClick', async () => {
      const user = userEvent.setup();
      const onTriggerClick = vi.fn();
      render(<Fixture onTriggerClick={onTriggerClick} />);
      const trigger = screen.getByRole('button', { name: 'Filter' });
      await user.click(trigger);
      expect(onTriggerClick).toHaveBeenCalledTimes(1);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      const dlg = screen.getByRole('dialog', { name: 'Filter batches' });
      expect(dlg).toHaveAttribute('data-state', 'open');
      expect(screen.getByRole('spinbutton', { name: 'Minimum mass' })).toHaveFocus();
      await user.click(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await hiddenSoon();
    });

    it('opens with Enter; Escape closes and returns focus to the trigger', async () => {
      const user = userEvent.setup();
      render(<Fixture />);
      const trigger = screen.getByRole('button', { name: 'Filter' });
      await user.tab();
      expect(trigger).toHaveFocus();
      await user.keyboard('{Enter}');
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByRole('spinbutton')).toHaveFocus();
      await user.keyboard('{Escape}');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(trigger).toHaveFocus();
      await hiddenSoon();
    });

    it('focuses the panel itself when it holds nothing focusable', async () => {
      const user = userEvent.setup();
      render(<Popover aria-label="Details" trigger={<button type="button">More</button>}><p>Cast at 29.8 °C</p></Popover>);
      await user.click(screen.getByRole('button', { name: 'More' }));
      expect(screen.getByRole('dialog', { name: 'Details' })).toHaveFocus();
    });

    it('closes on a press outside without moving focus to the trigger', async () => {
      const user = userEvent.setup();
      render(<Fixture />);
      const trigger = screen.getByRole('button', { name: 'Filter' });
      await user.click(trigger);
      const after = screen.getByRole('button', { name: 'After' });
      await user.click(after);
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(after).toHaveFocus();
      await hiddenSoon();
    });

    it('a press inside does not close it', async () => {
      const user = userEvent.setup();
      render(<Fixture />);
      await user.click(screen.getByRole('button', { name: 'Filter' }));
      await user.click(screen.getByRole('button', { name: 'Apply' }));
      expect(screen.getByRole('dialog')).toHaveAttribute('data-state', 'open');
    });

    it('closes when Tab leaves the panel', async () => {
      const user = userEvent.setup();
      render(<Fixture />);
      const trigger = screen.getByRole('button', { name: 'Filter' });
      await user.click(trigger);
      await user.tab(); // Apply
      expect(screen.getByRole('button', { name: 'Apply' })).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await user.tab(); // After: outside
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await hiddenSoon();
    });

    it('controlled: follows open and reports requests through onOpenChange', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      const { rerender } = render(<Fixture open={false} onOpenChange={onOpenChange} />);
      const trigger = screen.getByRole('button', { name: 'Filter' });
      await user.click(trigger);
      expect(onOpenChange).toHaveBeenLastCalledWith(true);
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      closed();
      rerender(<Fixture open onOpenChange={onOpenChange} />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      await waitFor(() => expect(screen.getByRole('spinbutton')).toHaveFocus());
      await user.keyboard('{Escape}');
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(screen.getByRole('dialog')).toHaveAttribute('data-state', 'open');
      rerender(<Fixture open={false} onOpenChange={onOpenChange} />);
      expect(trigger).toHaveFocus();
      await hiddenSoon();
    });

    it('uncontrolled defaultOpen shows at mount without taking focus', () => {
      render(<Fixture defaultOpen />);
      expect(screen.getByRole('dialog')).toHaveAttribute('data-state', 'open');
      expect(document.body).toHaveFocus();
    });

    it('showClose adds a close button named from the provider strings', async () => {
      const user = userEvent.setup();
      render(<GalliumProvider strings={{ close: 'Schließen' }}><Fixture showClose /></GalliumProvider>);
      const trigger = screen.getByRole('button', { name: 'Filter' });
      await user.click(trigger);
      await user.click(screen.getByRole('button', { name: 'Schließen' }));
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(trigger).toHaveFocus();
      await hiddenSoon();
    });

    it('merges the trigger\'s own ref and accepts every side and alignment', async () => {
      const user = userEvent.setup();
      const tref = React.createRef<HTMLButtonElement>();
      for (const side of ['top', 'right', 'bottom', 'left'] as const) {
        const { unmount } = render(
          <Popover side={side} align="end" gap={20} aria-label={side} trigger={<button type="button" ref={tref}>{side}</button>}>
            <p>Body</p>
          </Popover>
        );
        expect(tref.current).toBe(screen.getByRole('button', { name: side }));
        await user.click(tref.current!);
        const dlg = screen.getByRole('dialog', { name: side });
        await waitFor(() => expect(dlg.style.position).toBe('fixed'));
        expect(['top', 'right', 'bottom', 'left']).toContain(dlg.getAttribute('data-side'));
        unmount();
      }
    });

    it('has no axe violations while open', async () => {
      const user = userEvent.setup();
      const { container } = render(<Fixture showClose />);
      await user.click(screen.getByRole('button', { name: 'Filter' }));
      await expectNoAxeViolations(container);
    });
  });
}
