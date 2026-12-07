// Dialog (alertdialog, sizes, uncontrolled), Drawer, Alert and Card: roles, keyboard, focus and axe, in both renderer modes.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { Dialog } from '../src/components/Dialog';
import { Drawer } from '../src/components/Drawer';
import { Alert } from '../src/components/Alert';
import { Card } from '../src/components/Card';
import { GalliumProvider } from '../src/provider';
import { expectNoAxeViolations, type Mode } from './a11y.suite';

function escape(dlg: HTMLElement) {
  const cancel = new Event('cancel', { cancelable: true });
  act(() => { dlg.dispatchEvent(cancel); });
  return cancel;
}
function backdrop(dlg: HTMLElement) {
  fireEvent.pointerDown(dlg);
  fireEvent.click(dlg);
}

export function surfaceSuite(mode: Mode) {
  const flat = mode === 'flat';

  describe(`Dialog upgrades (${mode})`, () => {
    it('forwards its ref to the <dialog>, passes attributes through and shows data-state', () => {
      const ref = React.createRef<HTMLDialogElement>();
      const { rerender } = render(<Dialog ref={ref} open title="Discard batch?" data-testid="d" style={{ color: 'red' }} onClose={() => {}}>Body</Dialog>);
      const dlg = screen.getByRole('dialog', { name: 'Discard batch?' });
      expect(ref.current).toBe(dlg);
      expect(dlg).toHaveAttribute('data-testid', 'd');
      expect(dlg.style.color).toBe('red');
      expect(dlg).toHaveAttribute('data-state', 'open');
      rerender(<Dialog ref={ref} open={false} title="Discard batch?" data-testid="d">Body</Dialog>);
      expect(dlg).toHaveAttribute('data-state', 'closed');
    });

    it('alertdialog: describes itself by its content and ignores the backdrop unless dismissible', () => {
      const onClose = vi.fn();
      const { rerender } = render(<Dialog open role="alertdialog" title="Discard batch?" onClose={onClose}>It cannot be recovered.</Dialog>);
      const dlg = screen.getByRole('alertdialog', { name: 'Discard batch?' });
      expect(dlg).toHaveAccessibleDescription('It cannot be recovered.');
      backdrop(dlg);
      expect(onClose).not.toHaveBeenCalled();
      escape(dlg);
      expect(onClose).toHaveBeenCalledTimes(1);
      rerender(<Dialog open role="alertdialog" dismissible title="Discard batch?" onClose={onClose}>It cannot be recovered.</Dialog>);
      backdrop(dlg);
      expect(onClose).toHaveBeenCalledTimes(2);
    });

    it('wires description with aria-describedby, keeping the user\'s own', () => {
      render(
        <>
          <p id="own">Extra</p>
          <Dialog open title="Pour" description="Pours 40 g at 30 °C." aria-describedby="own">Body</Dialog>
        </>
      );
      const dlg = screen.getByRole('dialog', { name: 'Pour' });
      expect(dlg).toHaveAccessibleDescription('Extra Pours 40 g at 30 °C.');
    });

    it('takes a size class, and width still overrides', () => {
      for (const size of ['sm', 'md', 'lg', 'full'] as const) {
        const { unmount } = render(<Dialog open size={size} aria-label={'S ' + size}>Body</Dialog>);
        const dlg = screen.getByRole('dialog', { name: 'S ' + size });
        expect(dlg).toHaveClass('ga-dialog--' + size);
        expect(dlg).toHaveAttribute('data-size', size);
        unmount();
      }
      render(<Dialog open size="sm" width={300} aria-label="W">Body</Dialog>);
      expect(screen.getByRole('dialog', { name: 'W' }).querySelector('.ga-dialog__surface')).toHaveStyle({ width: '300px' });
    });

    for (const surface of ['liquid', 'matte'] as const) {
      it(`${surface}: uncontrolled with a trigger: opens, closes through close(), Escape and the backdrop, and refocuses the trigger`, async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn(), onClosed = vi.fn();
        render(
          <Dialog surface={surface} title="Discard batch?" onOpenChange={onOpenChange} onClosed={onClosed}
            trigger={<button type="button">Discard</button>}
            actions={(close) => <button type="button" onClick={close}>Keep</button>}>It cannot be recovered.</Dialog>
        );
        const trig = screen.getByRole('button', { name: 'Discard' });
        expect(trig).toHaveAttribute('aria-haspopup', 'dialog');
        expect(trig).toHaveAttribute('aria-expanded', 'false');
        const dlg = document.querySelector('dialog')!;
        expect(dlg).not.toHaveAttribute('open');

        await user.click(trig);
        expect(onOpenChange).toHaveBeenLastCalledWith(true);
        expect(dlg).toHaveAttribute('open');
        expect(trig).toHaveAttribute('aria-expanded', 'true');
        expect(trig).toHaveAttribute('aria-controls', dlg.id);

        // close() from inside: focus was in the dialog, so it returns to the trigger.
        const keep = screen.getByRole('button', { name: 'Keep' });
        await user.click(keep);
        expect(onOpenChange).toHaveBeenLastCalledWith(false);
        await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(1), { timeout: 4000 });
        expect(dlg).not.toHaveAttribute('open');
        expect(trig).toHaveFocus();

        await user.click(trig);
        escape(dlg);
        await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(2), { timeout: 4000 });

        await user.click(trig);
        backdrop(dlg);
        await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(3), { timeout: 4000 });
        expect(onOpenChange.mock.calls.map((c) => c[0])).toEqual([true, false, true, false, true, false]);
      });
    }

    it('opens from defaultOpen, and stays controlled when open is given', async () => {
      const onOpenChange = vi.fn();
      const { unmount } = render(<Dialog defaultOpen aria-label="Notes">Body</Dialog>);
      expect(screen.getByRole('dialog', { name: 'Notes' })).toHaveAttribute('open');
      unmount();
      const user = userEvent.setup();
      render(<Dialog open={false} onOpenChange={onOpenChange} aria-label="Ctl" trigger={<button type="button">Open</button>}>Body</Dialog>);
      await user.click(screen.getByRole('button', { name: 'Open' }));
      expect(onOpenChange).toHaveBeenCalledWith(true);
      expect(document.querySelector('dialog')).not.toHaveAttribute('open'); // the owner did not set open
    });

    it('has no axe violations as an alertdialog with a description', async () => {
      const { baseElement } = render(
        <main>
          <Dialog open role="alertdialog" title="Discard batch?" description="It cannot be recovered."
            actions={<button type="button">Discard</button>} />
          <Dialog open size="full" surface="matte" title="Notes">Long content.</Dialog>
        </main>
      );
      await expectNoAxeViolations(baseElement);
    });
  });

  describe(`modal content scrolling (${mode})`, () => {
    it('marks the content of a Drawer and a Dialog once it has scrolled, for the hairline under the head', () => {
      render(<>
        <Drawer open title="Batch details"><p>Mass 40 g</p></Drawer>
        <Dialog open surface="matte" title="Notes"><p>Long content.</p></Dialog>
      </>);
      for (const id of ['Batch details', 'Notes']) {
        const content = screen.getByRole('dialog', { name: id }).querySelector<HTMLElement>('.ga-drawer__content, .ga-dialog__content')!;
        expect(content.hasAttribute('data-scrolled'), id).toBe(false);
        content.scrollTop = 40;
        fireEvent.scroll(content);
        expect(content.hasAttribute('data-scrolled'), id).toBe(true);
        content.scrollTop = 0;
        fireEvent.scroll(content);
        expect(content.hasAttribute('data-scrolled'), id).toBe(false);
      }
    });
  });

  describe(`modal focus without an opener (${mode})`, () => {
    it('leaves no focus in a closed Dialog whose opener has unmounted, so onClosed can place it', async () => {
      let seen: Element | null = null;
      const onClosed = vi.fn(() => { seen = document.activeElement; });
      const ui = (open: boolean, opener: boolean) => (
        <>
          {opener && <button type="button">Discard 2</button>}
          <Dialog open={open} surface="matte" title="Discard 2 batches?" onClosed={onClosed}
            actions={<button type="button">Keep</button>} />
        </>
      );
      const { rerender } = render(ui(false, true));
      screen.getByRole('button', { name: 'Discard 2' }).focus();
      rerender(ui(true, true));
      screen.getByRole('button', { name: 'Keep' }).focus();
      rerender(ui(true, false));
      rerender(ui(false, false));
      await waitFor(() => expect(onClosed).toHaveBeenCalled());
      expect(seen).toBe(document.body);
    });
  });

  describe(`Drawer (${mode})`, () => {
    const ui = (extra: Partial<React.ComponentProps<typeof Drawer>> = {}) => (
      <Drawer title="Batch details" description="Ga-2026-11, poured at 30 °C." trigger={<button type="button">Details</button>}
        actions={(close) => <button type="button" onClick={close}>Done</button>} {...extra}>
        <p>Mass 40 g</p>
      </Drawer>
    );

    it('opens from its trigger as a named, described modal with a close button, and returns focus on close', async () => {
      const user = userEvent.setup();
      const onClosed = vi.fn(), onOpenChange = vi.fn();
      render(ui({ onClosed, onOpenChange }));
      const trig = screen.getByRole('button', { name: 'Details' });
      await user.click(trig);
      const dlg = screen.getByRole('dialog', { name: 'Batch details' });
      expect(dlg).toHaveAttribute('open');
      expect(dlg).toHaveAttribute('data-state', 'open');
      expect(dlg).toHaveAttribute('data-side', 'end');
      expect(dlg).toHaveAccessibleDescription('Ga-2026-11, poured at 30 °C.');
      await waitFor(() => expect(dlg).toHaveClass('is-open'));
      const closeBtn = screen.getByRole('button', { name: 'Close' });
      await user.click(closeBtn);
      expect(closeBtn).toHaveFocus();
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(dlg).toHaveAttribute('data-state', 'closed');
      await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(1), { timeout: 4000 });
      expect(dlg).not.toHaveAttribute('open');
      expect(dlg).not.toHaveClass('is-open');
      expect(trig).toHaveFocus();
    });

    it('closes on Escape and on a backdrop press, but not on a press inside the panel', async () => {
      const user = userEvent.setup();
      const onClosed = vi.fn();
      render(ui({ onClosed }));
      await user.click(screen.getByRole('button', { name: 'Details' }));
      const dlg = screen.getByRole('dialog');
      const cancel = escape(dlg);
      expect(cancel.defaultPrevented).toBe(true);
      await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(1), { timeout: 4000 });

      await user.click(screen.getByRole('button', { name: 'Details' }));
      fireEvent.pointerDown(screen.getByText('Mass 40 g'));
      fireEvent.click(dlg);
      expect(dlg).toHaveAttribute('data-state', 'open');
      backdrop(dlg);
      await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(2), { timeout: 4000 });
    });

    it('ignores the backdrop when not dismissible', async () => {
      const onClose = vi.fn();
      render(<Drawer open aria-label="Filters" dismissible={false} onClose={onClose}>Body</Drawer>);
      const dlg = screen.getByRole('dialog', { name: 'Filters' });
      backdrop(dlg);
      expect(onClose).not.toHaveBeenCalled();
    });

    it('closes when a controlled open turns false, and takes side and size', async () => {
      const onClosed = vi.fn();
      const ref = React.createRef<HTMLDialogElement>();
      const d = (open: boolean) => <Drawer ref={ref} open={open} side="bottom" size={320} aria-label="Sheet" onClosed={onClosed}>Body</Drawer>;
      const { rerender } = render(d(true));
      const dlg = screen.getByRole('dialog', { name: 'Sheet' });
      expect(ref.current).toBe(dlg);
      expect(dlg).toHaveClass('ga-drawer--bottom');
      expect(dlg).toHaveAttribute('data-side', 'bottom');
      expect(dlg.querySelector('.ga-drawer__frame')).toHaveStyle({ height: '320px' });
      rerender(d(false));
      await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(1), { timeout: 4000 });
      expect(dlg).not.toHaveAttribute('open');
    });

    it(flat ? 'without WebGL2 closes with no drain and shows a flat edge' : 'pours the edge with WebGL2 and drains it before closing', async () => {
      const onClosed = vi.fn();
      const d = (open: boolean) => <Drawer open={open} aria-label="Edge" onClosed={onClosed}>Body</Drawer>;
      const { rerender } = render(d(true));
      const dlg = screen.getByRole('dialog', { name: 'Edge' });
      const edge = dlg.querySelector('.ga-drawer__edge')!;
      expect(edge.querySelector('canvas.ga-metal')).toHaveAttribute('aria-hidden', 'true');
      await waitFor(() => expect(edge.classList.contains('ga-flat')).toBe(flat));
      // Let the thread pour (it waits for the panel to arrive), so closing has something to drain.
      await act(() => new Promise((r) => setTimeout(r, 450)));
      rerender(d(false));
      expect(dlg).toHaveAttribute('data-state', 'closed');
      expect(dlg).toHaveAttribute('open'); // still draining or sliding out
      await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(1), { timeout: 4000 });
    });

    it('takes the close label from the provider', async () => {
      render(<GalliumProvider strings={{ close: 'Schliessen' }}><Drawer open aria-label="Filter">Body</Drawer></GalliumProvider>);
      expect(screen.getByRole('button', { name: 'Schliessen' })).toBeInTheDocument();
    });

    it('has no axe violations open, on every side', async () => {
      const { baseElement } = render(
        <main>
          {(['end', 'start', 'bottom', 'top'] as const).map((s) => (
            <Drawer key={s} open side={s} title={'Side ' + s} description="Settings">
              <p>Body</p>
            </Drawer>
          ))}
        </main>
      );
      await expectNoAxeViolations(baseElement);
    });
  });

  describe(`Alert (${mode})`, () => {
    it('uses role alert for error and warning and status otherwise, overridable', () => {
      render(
        <>
          <Alert tone="error" title="Pour failed">The crucible is cold.</Alert>
          <Alert tone="warning" title="Cooling">Wait 2 min.</Alert>
          <Alert tone="success" title="Saved">Batch saved.</Alert>
          <Alert title="Note">Gallium melts at 29.8 °C.</Alert>
          <Alert tone="error" role="status" title="Quiet">Soft error.</Alert>
        </>
      );
      expect(screen.getAllByRole('alert').map((e) => e.getAttribute('data-tone'))).toEqual(['error', 'warning']);
      expect(screen.getAllByRole('status').map((e) => e.getAttribute('data-tone'))).toEqual(['success', 'info', 'error']);
      expect(screen.getByText('Saved').closest('.ga-alert')).toHaveClass('ga-alert--success');
    });

    it('forwards its ref, passes attributes, and dismisses with a named close button', async () => {
      const user = userEvent.setup();
      const onDismiss = vi.fn(), ref = React.createRef<HTMLDivElement>();
      render(<Alert ref={ref} id="a1" tone="success" title="Saved" onDismiss={onDismiss} action={<button type="button">Undo</button>}>Batch saved.</Alert>);
      const el = screen.getByRole('status');
      expect(ref.current).toBe(el);
      expect(el).toHaveAttribute('id', 'a1');
      expect(el).toHaveTextContent('SavedBatch saved.');
      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(onDismiss).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument();
    });

    it('has a gallium bead (flat without WebGL2) and no axe violations', async () => {
      const { container } = render(
        <main>
          {(['info', 'success', 'warning', 'error'] as const).map((t) => <Alert key={t} tone={t} title={t} onDismiss={() => {}}>Detail</Alert>)}
        </main>
      );
      const beads = container.querySelectorAll('.ga-alert__bead');
      expect(beads.length).toBe(4);
      await waitFor(() => expect(container.querySelectorAll('.ga-alert__bead.ga-flat').length).toBe(flat ? 4 : 0));
      await expectNoAxeViolations(container);
    });
  });

  describe(`Card (${mode})`, () => {
    it('is a section with a heading when titled, else a div; as and headingLevel override', () => {
      const ref = React.createRef<HTMLElement>();
      const { container } = render(
        <>
          <Card ref={ref} title="Batch Ga-2026-11" description="40 g at 30 °C" data-x="1">Body</Card>
          <Card>Plain</Card>
          <Card as="article" title="Article" headingLevel={2} />
        </>
      );
      expect(ref.current!.tagName).toBe('SECTION');
      expect(ref.current).toHaveAttribute('data-x', '1');
      expect(screen.getByRole('heading', { level: 3, name: 'Batch Ga-2026-11' })).toBeInTheDocument();
      expect(screen.getByText('Plain').closest('.ga-card')!.tagName).toBe('DIV');
      expect(screen.getByRole('heading', { level: 2, name: 'Article' }).closest('.ga-card')!.tagName).toBe('ARTICLE');
      expect(container.querySelectorAll('canvas').length).toBe(0); // no accent, no metal
    });

    it('with href: the title is the link, and an action button works without following it', async () => {
      const user = userEvent.setup();
      const onAction = vi.fn(), onLink = vi.fn((e: Event) => e.preventDefault());
      render(<Card href="/batches/11" title="Batch 11" description="Poured" actions={<button type="button" onClick={onAction}>Archive</button>} />);
      const link = screen.getByRole('link', { name: 'Batch 11' });
      expect(link).toHaveAttribute('href', '/batches/11');
      expect(link.closest('h3')).not.toBeNull();
      link.addEventListener('click', onLink);
      const btn = screen.getByRole('button', { name: 'Archive' });
      expect(link.contains(btn)).toBe(false); // no interactive content nested in the link
      await user.click(btn);
      expect(onAction).toHaveBeenCalledTimes(1);
      expect(onLink).not.toHaveBeenCalled();
      await user.click(link);
      expect(onLink).toHaveBeenCalledTimes(1);
      expect(link.closest('.ga-card')).toHaveClass('ga-card--interactive', 'ga-card--link');
    });

    it('draws one decorative accent drop (flat without WebGL2), and has no axe violations', async () => {
      const { container } = render(
        <main>
          <Card accent title="Hero" media={<img src="data:," alt="Crucible" />} actions={<button type="button">Open</button>}>Body</Card>
          <Card href="#b" title="Linked">Body</Card>
        </main>
      );
      const acc = container.querySelectorAll('.ga-card__accent');
      expect(acc.length).toBe(1);
      expect(acc[0]).toHaveAttribute('aria-hidden', 'true');
      await waitFor(() => expect(acc[0].classList.contains('ga-flat')).toBe(flat));
      await expectNoAxeViolations(container);
    });
  });
}
