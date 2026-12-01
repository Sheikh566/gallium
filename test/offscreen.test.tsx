// Surfaces off screen are not drawn. A Toast or liquid Dialog that closes while off screen must still finish closing,
// and an off-screen animation must not keep the frame loop running.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import * as React from 'react';
import { installWebGL } from './gl';
import { Toast, Dialog, Spinner, supported } from '../src';

installWebGL(true);

// An IntersectionObserver the test drives by hand.
const observers: Array<{ cb: IntersectionObserverCallback; targets: Set<Element> }> = [];
(globalThis as any).IntersectionObserver = class {
  cb: IntersectionObserverCallback;
  targets = new Set<Element>();
  constructor(cb: IntersectionObserverCallback) { this.cb = cb; observers.push(this); }
  observe(t: Element) { this.targets.add(t); }
  unobserve(t: Element) { this.targets.delete(t); }
  disconnect() {}
  takeRecords() { return []; }
};
function setOnScreen(el: Element, on: boolean) {
  for (const o of observers) if (o.targets.has(el)) {
    act(() => o.cb([{ target: el, isIntersecting: on } as unknown as IntersectionObserverEntry], o as unknown as IntersectionObserver));
  }
}

describe('off-screen surfaces', () => {
  it('uses the WebGL2 renderer', () => {
    render(<Spinner />);
    expect(supported()).toBe(true);
  });

  it('a Toast closed while off screen still drains and calls onClosed', async () => {
    const onClosed = vi.fn();
    const ui = (open: boolean) => <Toast open={open} onClosed={onClosed}>Saved</Toast>;
    const { rerender } = render(ui(true));
    const t = screen.getByRole('status');
    await new Promise((r) => setTimeout(r, 1200)); // let it finish landing
    setOnScreen(t, false);
    rerender(ui(false));
    await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(1), { timeout: 4000 });
    expect(t).toHaveClass('is-closed');
  });

  it('a Toast scrolled off screen while draining still finishes', async () => {
    const onClosed = vi.fn();
    const ui = (open: boolean) => <Toast open={open} onClosed={onClosed}>Saved</Toast>;
    const { rerender } = render(ui(true));
    const t = screen.getByRole('status');
    await new Promise((r) => setTimeout(r, 1200));
    rerender(ui(false));
    await new Promise((r) => setTimeout(r, 100));
    setOnScreen(t, false);
    await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(1), { timeout: 4000 });
  });

  it('a liquid Dialog closed before it was ever reported on screen still closes', async () => {
    const onClosed = vi.fn();
    const ui = (open: boolean) => <Dialog open={open} title="Discard?" onClosed={onClosed}>Body</Dialog>;
    const { rerender, container } = render(ui(false));
    const surface = container.ownerDocument.querySelector('.ga-dialog__surface')!;
    setOnScreen(surface, false); // a closed <dialog> is display: none
    rerender(ui(true));
    const dlg = screen.getByRole('dialog');
    expect(dlg).toHaveAttribute('open');
    rerender(ui(false)); // closed again before the observer reports it visible
    await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(1), { timeout: 4000 });
    expect(dlg).not.toHaveAttribute('open');
  });

  it('an off-screen Spinner does not keep the frame loop running', async () => {
    const { container } = render(<Spinner />);
    await new Promise((r) => setTimeout(r, 100));
    const raf = vi.spyOn(window, 'requestAnimationFrame');
    setOnScreen(container.querySelector('.ga-spinner')!, false);
    await new Promise((r) => setTimeout(r, 150)); // the loop notices on its next frame
    const after = raf.mock.calls.length;
    await new Promise((r) => setTimeout(r, 300));
    expect(raf.mock.calls.length).toBe(after);
    raf.mockRestore();
  });
});
