// Toast (the controlled notice) and Toaster + toast() (the imperative queue), in both renderer modes.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent, act, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { Toast } from '../src/components/Toast';
import { Toaster, toast } from '../src/components/Toaster';
import { reset } from '../src/components/toastStore';
import { GalliumProvider } from '../src/provider';
import { supported } from '../src/renderer/engine';
import { expectNoAxeViolations, type Mode } from './a11y.suite';

const FAKE = { toFake: ['setTimeout', 'clearTimeout', 'Date'] as any };
const rootOf = (id: string) => document.querySelector(`[data-toast-id="${id}"] .ga-toast`) as HTMLElement;
/** Closed: draining (data-state closed) or, without a renderer to drain, already gone. */
const closed = (id: string) => { const el = rootOf(id); return !el || el.getAttribute('data-state') === 'closed'; };
const items = () => Array.from(document.querySelectorAll('.ga-toaster__item')).map((li) => li.textContent);

function setHidden(hidden: boolean) {
  Object.defineProperty(document, 'visibilityState', { value: hidden ? 'hidden' : 'visible', configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
}

export function toastSuite(mode: Mode) {
  const flat = mode === 'flat';

  describe(`Toast (${mode})`, () => {
    afterEach(() => { vi.useRealTimers(); setHidden(false); });

    it('uses the expected renderer', async () => {
      const { container } = render(<Toast>Saved</Toast>);
      await waitFor(() => expect(container.querySelector('.ga-toast')!.classList.contains('ga-flat')).toBe(flat));
      expect(supported()).toBe(!flat);
    });

    it('forwards its ref and attributes to the root, and shows data-state', async () => {
      const ref = React.createRef<HTMLDivElement>();
      const onClosed = vi.fn();
      const ui = (open: boolean) => <Toast ref={ref} open={open} id="t1" data-x="y" style={{ marginTop: 3 }} onClosed={onClosed}>Batch sealed</Toast>;
      const { rerender } = render(ui(true));
      const t = screen.getByRole('status');
      expect(ref.current).toBe(t);
      expect(t).toHaveAttribute('id', 't1');
      expect(t).toHaveAttribute('data-x', 'y');
      expect(t.style.marginTop).toBe('3px');
      expect(t).toHaveAttribute('data-state', 'open');
      rerender(ui(false));
      expect(t).toHaveAttribute('data-state', 'closed');
      await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(1), { timeout: 4000 });
    });

    it('takes the dismiss label from the provider and hides the button when not dismissible', () => {
      const { rerender } = render(<GalliumProvider strings={{ dismiss: 'Close notice' }}><Toast onDismiss={() => {}}>Saved</Toast></GalliumProvider>);
      expect(screen.getByRole('button', { name: 'Close notice' })).toBeInTheDocument();
      rerender(<GalliumProvider><Toast onDismiss={() => {}} dismissible={false}>Saved</Toast></GalliumProvider>);
      expect(screen.queryByRole('button')).toBeNull();
    });

    it('is a polite status by default and an assertive alert for errors', () => {
      const { rerender } = render(<Toast tone="success">Batch sealed</Toast>);
      const t = screen.getByRole('status');
      expect(t).toHaveAttribute('aria-live', 'polite');
      expect(t).toHaveAttribute('data-tone', 'success');
      expect(t.querySelector('.ga-toast__dot')).toHaveAttribute('aria-hidden', 'true');
      rerender(<Toast tone="error">Seal failed</Toast>);
      expect(screen.getByRole('alert')).toBe(t);
      expect(t).toHaveAttribute('aria-live', 'assertive');
      rerender(<Toast tone="loading">Sealing</Toast>);
      expect(screen.getByRole('status')).toBe(t);
      // The spinner is decoration here: the message names the wait.
      expect(t.querySelector('.ga-toast__spin .ga-spinner')).toBeInTheDocument();
      expect(t.querySelector('.ga-toast__spin')).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getAllByRole('status')).toHaveLength(1);
    });

    it('has no plain auto-dismiss without duration', () => {
      vi.useFakeTimers(FAKE);
      const onDismiss = vi.fn();
      render(<Toast onDismiss={onDismiss}>Saved</Toast>);
      act(() => { vi.advanceTimersByTime(60000); });
      expect(onDismiss).not.toHaveBeenCalled();
    });

    it('calls onDismiss after duration, paused while hovered, focused or hidden', () => {
      vi.useFakeTimers(FAKE);
      const onDismiss = vi.fn();
      render(<Toast duration={1000} onDismiss={onDismiss}>Saved</Toast>);
      const t = screen.getByRole('status');
      act(() => { vi.advanceTimersByTime(400); });
      fireEvent.pointerEnter(t);
      act(() => { vi.advanceTimersByTime(5000); });
      expect(onDismiss).not.toHaveBeenCalled();
      fireEvent.pointerLeave(t);
      act(() => { screen.getByRole('button', { name: 'Dismiss' }).focus(); });
      act(() => { vi.advanceTimersByTime(5000); });
      expect(onDismiss).not.toHaveBeenCalled();
      act(() => { screen.getByRole('button').blur(); });
      act(() => { setHidden(true); });
      act(() => { vi.advanceTimersByTime(5000); });
      expect(onDismiss).not.toHaveBeenCalled();
      act(() => { setHidden(false); });
      act(() => { vi.advanceTimersByTime(599); });
      expect(onDismiss).not.toHaveBeenCalled();
      act(() => { vi.advanceTimersByTime(1); });
      expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it('passes axe in every tone', async () => {
      const { container } = render(
        <main>
          <Toast onDismiss={() => {}}>Saved</Toast>
          <Toast tone="success" onDismiss={() => {}}>Batch sealed</Toast>
          <Toast tone="warning">Crucible cooling</Toast>
          <Toast tone="error" onDismiss={() => {}}>Seal failed</Toast>
          <Toast tone="loading">Sealing</Toast>
        </main>
      );
      await expectNoAxeViolations(container);
    });
  });

  describe(`Toaster (${mode})`, () => {
    beforeEach(() => { act(() => reset()); });
    afterEach(() => { vi.useRealTimers(); });

    it('shows toast() in a named landmark and forwards ref and attributes', async () => {
      const ref = React.createRef<HTMLElement>();
      render(<Toaster ref={ref} id="tt" />);
      const region = screen.getByRole('region', { name: 'Notifications' });
      expect(ref.current).toBe(region);
      expect(region).toHaveAttribute('id', 'tt');
      expect(region).toHaveAttribute('data-placement', 'bottom-end');
      let id = '';
      act(() => { id = toast('Batch saved'); });
      const t = within(region).getByRole('status');
      expect(t).toHaveTextContent('Batch saved');
      expect(rootOf(id)).toBe(t);
      await expectNoAxeViolations(document.body);
    });

    it('takes the landmark name from the provider', () => {
      render(<GalliumProvider strings={{ notifications: 'Alerts' }}><Toaster placement="top-center" /></GalliumProvider>);
      expect(screen.getByRole('region', { name: 'Alerts' })).toHaveAttribute('data-placement', 'top-center');
    });

    it('auto-dismisses after duration and pauses while hovered', () => {
      vi.useFakeTimers(FAKE);
      const onDismiss = vi.fn();
      render(<Toaster />);
      let id = '';
      act(() => { id = toast('Saved', { duration: 1000, onDismiss }); });
      const t = rootOf(id);
      fireEvent.pointerEnter(t);
      act(() => { vi.advanceTimersByTime(3000); });
      expect(t).toHaveAttribute('data-state', 'open');
      fireEvent.pointerLeave(t);
      act(() => { vi.advanceTimersByTime(1000); });
      expect(closed(id)).toBe(true);
      expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it('defaults to 5 s, 8 s for errors and no timeout while loading', () => {
      vi.useFakeTimers(FAKE);
      render(<Toaster max={5} />);
      let a = '', b = '', c = '';
      act(() => { a = toast.success('Saved'); b = toast.error('Seal failed'); c = toast.loading('Sealing'); });
      act(() => { vi.advanceTimersByTime(4999); });
      expect(rootOf(a)).toHaveAttribute('data-state', 'open');
      act(() => { vi.advanceTimersByTime(1); });
      expect(closed(a)).toBe(true);
      act(() => { vi.advanceTimersByTime(2999); });
      expect(rootOf(b)).toHaveAttribute('data-state', 'open');
      act(() => { vi.advanceTimersByTime(1); });
      expect(closed(b)).toBe(true);
      act(() => { vi.advanceTimersByTime(600000); });
      expect(rootOf(c)).toHaveAttribute('data-state', 'open');
    });

    it('dismiss(id) drains one toast and removes it; dismiss() clears the rest', async () => {
      const onA = vi.fn();
      render(<Toaster />);
      let a = '';
      act(() => { a = toast('One', { onDismiss: onA }); toast('Two'); toast('Three'); });
      expect(items()).toEqual(['One', 'Two', 'Three']);
      act(() => { toast.dismiss(a); });
      expect(onA).toHaveBeenCalledTimes(1);
      expect(closed(a)).toBe(true);
      await waitFor(() => expect(items()).toEqual(['Two', 'Three']), { timeout: 4000 });
      act(() => { toast.dismiss(); });
      await waitFor(() => expect(items()).toEqual([]), { timeout: 4000 });
      expect(onA).toHaveBeenCalledTimes(1);
    });

    it('the close button and the action dismiss the toast', async () => {
      const user = userEvent.setup();
      const onUndo = vi.fn();
      render(<Toaster />);
      act(() => { toast('Batch deleted', { action: { label: 'Undo', onClick: onUndo } }); toast('Saved', { dismissible: false }); });
      expect(screen.getAllByRole('button', { name: 'Dismiss' })).toHaveLength(1);
      await user.click(screen.getByRole('button', { name: 'Undo' }));
      expect(onUndo).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(items()).toEqual(['Saved']), { timeout: 4000 });
    });

    it('update() changes a toast in place, and a repeated id replaces it', () => {
      render(<Toaster />);
      let id = '';
      act(() => { id = toast('Pouring'); });
      const t = rootOf(id);
      act(() => { toast.update(id, { message: 'Poured', tone: 'success' }); });
      expect(rootOf(id)).toBe(t);
      expect(t).toHaveTextContent('Poured');
      expect(t).toHaveAttribute('data-tone', 'success');
      act(() => { toast.warning('Cooling', { id }); });
      expect(rootOf(id)).toBe(t);
      expect(t).toHaveTextContent('Cooling');
      expect(items()).toHaveLength(1);
    });

    it('promise() morphs the same toast from loading to success', async () => {
      render(<Toaster />);
      let ok!: (v: number) => void;
      const pr = new Promise<number>((r) => { ok = r; });
      let ret: Promise<number> | undefined;
      act(() => { ret = toast.promise(pr, { loading: 'Sealing', success: (n) => `Sealed ${n} batches`, error: 'Seal failed' }); });
      expect(ret).toBe(pr);
      const t = screen.getByRole('status');
      expect(t).toHaveTextContent('Sealing');
      expect(t).toHaveAttribute('data-tone', 'loading');
      await act(async () => { ok(3); await pr; });
      expect(screen.getByRole('status')).toBe(t);
      expect(t).toHaveTextContent('Sealed 3 batches');
      expect(t).toHaveAttribute('data-tone', 'success');
    });

    it('promise() morphs to an error alert when it rejects', async () => {
      render(<Toaster />);
      let no!: (e: Error) => void;
      const pr = new Promise<number>((_, r) => { no = r; });
      act(() => { toast.promise(pr, { loading: 'Sealing', success: 'Sealed', error: (e: Error) => e.message }).catch(() => {}); });
      const t = screen.getByRole('status');
      await act(async () => { no(new Error('Crucible too hot')); await pr.catch(() => {}); });
      expect(screen.getByRole('alert')).toBe(t);
      expect(t).toHaveTextContent('Crucible too hot');
      expect(t).toHaveAttribute('data-tone', 'error');
    });

    it('shows at most max toasts and the rest queue', async () => {
      const onC = vi.fn();
      render(<Toaster max={2} />);
      let a = '';
      act(() => { a = toast('One'); toast('Two'); toast('Three'); toast('Four', { onDismiss: onC }); });
      expect(items()).toEqual(['One', 'Two']);
      // dismiss() drains the shown ones and drops the queued ones (calling their onDismiss).
      act(() => { toast.dismiss(); });
      expect(onC).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(items()).toEqual([]), { timeout: 4000 });
      act(() => { a = toast('Five'); toast('Six'); toast('Seven'); });
      expect(items()).toEqual(['Five', 'Six']);
      act(() => { toast.dismiss(a); });
      await waitFor(() => expect(items()).toEqual(['Six', 'Seven']), { timeout: 4000 });
    });

    it('removes a queued toast at once when dismissed', () => {
      render(<Toaster max={1} />);
      let b = '';
      act(() => { toast('One'); b = toast('Two'); toast('Three'); });
      act(() => { toast.dismiss(b); });
      expect(items()).toEqual(['One']);
      act(() => { toast.dismiss(); });
    });

    it('lists toasts oldest first in every placement', () => {
      render(<Toaster placement="top-start" />);
      act(() => { toast('One'); toast('Two'); });
      expect(items()).toEqual(['One', 'Two']);
      expect(screen.getByRole('region')).toHaveClass('ga-toaster--top-start');
    });
  });
}
