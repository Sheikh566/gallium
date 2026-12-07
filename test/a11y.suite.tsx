// Keyboard, ARIA and axe checks, run once with a working WebGL2 context and once without (the .ga-flat fallback).
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import * as React from 'react';
import {
  Button, Toggle, Segmented, Slider, Pool, Glyph, Badge, TextField, Checkbox, RadioGroup, Progress, Spinner, Toast,
  Dialog, Menu, Tooltip, Popover, Select, Tabs, ToggleGroup, Accordion, Alert, Card, Textarea, Field, NumberInput,
  Skeleton, Avatar, Breadcrumbs, Pagination, Stepper, ScrollArea, supported
} from '../src';

export type Mode = 'webgl' | 'flat';

export async function expectNoAxeViolations(el: Element) {
  const res = await axe.run(el, {
    rules: {
      'color-contrast': { enabled: false }, // jsdom does no layout or painting
      region: { enabled: false } // the fixture is a fragment, not a page
    }
  });
  const found = res.violations.map((v) => `${v.id}: ${v.help}\n  ${v.nodes.map((n) => n.html).join('\n  ')}`);
  expect(found).toEqual([]);
}

/** Every component in one form, the way the demo uses them. */
function Kit() {
  return (
    <main>
      <h1>Kit</h1>
      <Button>Start pour</Button>
      <Button variant="quiet">Cancel</Button>
      <Button shape="circle" aria-label="Add">+</Button>
      <Toggle defaultChecked>Auto-calibrate</Toggle>
      <Toggle aria-label="Night mode" />
      <Segmented aria-label="Alloy" options={['Gallium', { value: 'gilt', label: 'Gilt' }, { value: 'tin', label: 'Tin', disabled: true }]} />
      <Slider label="Temperature" defaultValue={30} format={(v) => v + ' °C'} />
      <Slider aria-label="Volume" defaultValue={5} />
      <Pool droplets={2}><p>Melting point 29.8 °C</p></Pool>
      <Glyph shape="star" label="Featured" />
      <Glyph shape="heart" />
      <Badge tone="patina">Stable</Badge>
      <TextField label="Batch name" hint="Letters and digits" />
      <TextField label="Mass" error="Enter a number" />
      <Checkbox defaultChecked>Seal the crucible</Checkbox>
      <Checkbox aria-label="Select row" indeterminate />
      <RadioGroup aria-label="Crucible" defaultValue="glass" options={['glass', { value: 'steel', label: 'Steel', hint: 'Slower' }, { value: 'tin', label: 'Tin', disabled: true }]} />
      <Progress label="Pouring" value={40} />
      <Progress aria-label="Cooling" />
      <Spinner />
      <Toast onDismiss={() => {}}>Batch saved</Toast>
      <Menu label="Actions" items={[{ label: 'Copy' }, { separator: true }, { label: 'Delete', tone: 'rust' }]} />
      <Tooltip content="Pours at 30 °C"><button type="button">Info</button></Tooltip>
      <Popover title="Filter" trigger={<button type="button">Filter</button>}><Checkbox>Sealed only</Checkbox></Popover>
      <Select label="Crucible" options={['glass', 'steel']} placeholder="Choose" />
      <Tabs aria-label="Steps" tabs={[{ value: 'melt', label: 'Melt', content: <p>Melt</p> }, { value: 'pour', label: 'Pour', content: <p>Pour</p> }]} />
      <ToggleGroup aria-label="Marks" options={['Bold', 'Italic']} defaultValue={['Bold']} />
      <Accordion headingLevel={2} items={[{ value: 'a', title: 'Alloy', content: <p>Gallium</p> }, { value: 'b', title: 'Batch', content: <p>Ga-11</p> }]} />
      <Alert tone="warning" title="Cooling">Wait two minutes.</Alert>
      <Card title="Batch Ga-11" description="40 g at 30 °C">Ready to pour.</Card>
      <Textarea label="Notes" showCount maxLength={200} />
      <Field label="Batch code" hint="Six digits"><input /></Field>
      <NumberInput label="Mass" defaultValue={40} />
      <Skeleton lines={2} />
      <Avatar alt="Ada Lovelace" status="online" />
      <Breadcrumbs items={[{ label: 'Home', href: '#' }, { label: 'Batches', href: '#' }, { label: 'Ga-11' }]} />
      <Pagination count={12} defaultPage={4} />
      <Stepper aria-label="Pour" steps={[{ label: 'Melt' }, { label: 'Pour' }, { label: 'Cool' }]} current={1} />
      <ScrollArea aria-label="Log" type="always" style={{ height: 80 }}><p>Ga-11 poured</p></ScrollArea>
    </main>
  );
}

export function a11ySuite(mode: Mode) {
  const flat = mode === 'flat';

  describe(`renderer: ${mode}`, () => {
    it(flat ? 'falls back to flat fills' : 'runs the WebGL2 renderer', async () => {
      const { container } = render(<Kit />);
      expect(supported()).toBe(!flat);
      // Every metal surface either has the flat class or none of them do.
      const metal = container.querySelectorAll('canvas.ga-metal');
      expect(metal.length).toBeGreaterThan(15);
      await waitFor(() => expect(container.querySelectorAll('.ga-flat').length).toBe(flat ? metal.length : 0));
      metal.forEach((c) => expect(c).toHaveAttribute('aria-hidden', 'true'));
    });

    it('has no axe violations', async () => {
      const { container } = render(<Kit />);
      await expectNoAxeViolations(container);
    });

    it('has no axe violations with a dialog open', async () => {
      const { baseElement } = render(
        <main>
          <Dialog open title="Discard batch?" actions={<Button>Discard</Button>}>It cannot be recovered.</Dialog>
          <Dialog open surface="matte" aria-label="Notes">Long content.</Dialog>
        </main>
      );
      await expectNoAxeViolations(baseElement);
    });
  });

  describe(`Button (${mode})`, () => {
    it('is a native button that activates from the keyboard', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(<Button onClick={onClick}>Start pour</Button>);
      const b = screen.getByRole('button', { name: 'Start pour' });
      expect(b).toHaveAttribute('type', 'button');
      await user.tab();
      expect(b).toHaveFocus();
      await user.keyboard('{Enter}');
      await user.keyboard(' ');
      expect(onClick).toHaveBeenCalledTimes(2);
    });

    it('does not fire when disabled', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(<Button disabled onClick={onClick}>Start pour</Button>);
      await user.click(screen.getByRole('button'));
      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe(`Toggle (${mode})`, () => {
    it('is a switch that flips with Space and click', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Toggle onChange={onChange}>Auto-calibrate</Toggle>);
      const sw = screen.getByRole('switch', { name: 'Auto-calibrate' });
      expect(sw).toHaveAttribute('aria-checked', 'false');
      sw.focus();
      await user.keyboard(' ');
      expect(sw).toHaveAttribute('aria-checked', 'true');
      await user.click(sw);
      expect(sw).toHaveAttribute('aria-checked', 'false');
      expect(onChange.mock.calls).toEqual([[true], [false]]);
    });

    it('takes aria-label when it has no visible label', () => {
      render(<Toggle aria-label="Night mode" />);
      expect(screen.getByRole('switch', { name: 'Night mode' })).toBeInTheDocument();
    });
  });

  describe(`Segmented (${mode})`, () => {
    const opts = ['A', { value: 'B', label: 'B', disabled: true }, 'C', { value: 'D', label: 'D', disabled: true }];

    it('is a radio group with one tab stop on the selected option', () => {
      render(<Segmented aria-label="Letters" options={opts} defaultValue="C" />);
      expect(screen.getByRole('radiogroup', { name: 'Letters' })).toBeInTheDocument();
      const radios = screen.getAllByRole('radio');
      expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'false', 'true', 'false']);
      expect(radios.map((r) => r.tabIndex)).toEqual([-1, -1, 0, -1]);
    });

    it('arrow keys, Home and End skip disabled options and wrap', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Segmented aria-label="Letters" options={opts} onChange={onChange} />);
      const [a, , c] = screen.getAllByRole('radio');
      a.focus();
      await user.keyboard('{ArrowRight}');
      expect(c).toHaveFocus();
      expect(c).toHaveAttribute('aria-checked', 'true');
      await user.keyboard('{ArrowDown}');
      expect(a).toHaveFocus();
      await user.keyboard('{ArrowLeft}');
      expect(c).toHaveFocus();
      await user.keyboard('{Home}');
      expect(a).toHaveFocus();
      await user.keyboard('{End}');
      expect(c).toHaveFocus();
      expect(onChange.mock.calls.map((x) => x[0])).toEqual(['C', 'A', 'C', 'A', 'C']);
      expect(onChange).not.toHaveBeenCalledWith('B');
      expect(onChange).not.toHaveBeenCalledWith('D');
    });

    it('ignores clicks on a disabled option', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Segmented aria-label="Letters" options={opts} onChange={onChange} />);
      await user.click(screen.getByRole('radio', { name: 'B' }));
      expect(onChange).not.toHaveBeenCalled();
      expect(screen.getByRole('radio', { name: 'A' })).toHaveAttribute('aria-checked', 'true');
    });
  });

  describe(`Slider (${mode})`, () => {
    it('is a labelled native range input with a formatted value text', () => {
      const onChange = vi.fn();
      render(<Slider label="Temperature" defaultValue={30} format={(v) => v + ' °C'} onChange={onChange} />);
      const s = screen.getByRole('slider', { name: 'Temperature' });
      expect(s).toHaveAttribute('aria-valuetext', '30 °C');
      fireEvent.change(s, { target: { value: '42' } });
      expect(onChange).toHaveBeenCalledWith(42);
      expect(s).toHaveAttribute('aria-valuetext', '42 °C');
      expect(screen.getByText('42 °C')).toBeInTheDocument();
    });
  });

  describe(`Checkbox and RadioGroup (${mode})`, () => {
    it('Checkbox is a native checkbox named by its label', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Checkbox onChange={onChange}>Seal the crucible</Checkbox>);
      const cb = screen.getByRole('checkbox', { name: 'Seal the crucible' });
      await user.click(screen.getByText('Seal the crucible'));
      expect(cb).toBeChecked();
      cb.focus();
      await user.keyboard(' ');
      expect(cb).not.toBeChecked();
      expect(onChange.mock.calls).toEqual([[true], [false]]);
    });

    it('Checkbox reflects indeterminate on the input', () => {
      render(<Checkbox aria-label="Select all" indeterminate />);
      expect((screen.getByRole('checkbox', { name: 'Select all' }) as HTMLInputElement).indeterminate).toBe(true);
    });

    it('RadioGroup uses native radios sharing one name, and skips disabled options', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<RadioGroup aria-label="Crucible" defaultValue="glass" onChange={onChange}
        options={['glass', { value: 'steel', label: 'Steel' }, { value: 'tin', label: 'Tin', disabled: true }]} />);
      expect(screen.getByRole('radiogroup', { name: 'Crucible' })).toBeInTheDocument();
      const radios = screen.getAllByRole('radio') as HTMLInputElement[];
      expect(new Set(radios.map((r) => r.name)).size).toBe(1);
      expect(radios[0]).toBeChecked();
      await user.click(screen.getByText('Steel'));
      expect(screen.getByRole('radio', { name: 'Steel' })).toBeChecked();
      await user.click(screen.getByText('Tin'));
      expect(screen.getByRole('radio', { name: 'Tin' })).not.toBeChecked();
      expect(onChange.mock.calls).toEqual([['steel']]);
    });
  });

  describe(`Progress, Spinner, Glyph, TextField (${mode})`, () => {
    it('Progress is a named progressbar; indeterminate has no value', () => {
      render(<><Progress label="Pouring" value={40} format={(v) => v + ' of 100 g'} /><Progress aria-label="Cooling" /></>);
      const p = screen.getByRole('progressbar', { name: 'Pouring' });
      expect(p).toHaveAttribute('aria-valuenow', '40');
      expect(p).toHaveAttribute('aria-valuemax', '100');
      expect(p).toHaveAttribute('aria-valuetext', '40 of 100 g');
      const ind = screen.getByRole('progressbar', { name: 'Cooling' });
      expect(ind).not.toHaveAttribute('aria-valuenow');
    });

    it('Spinner is a status named Loading by default', () => {
      render(<><Spinner /><Spinner label="Saving" /></>);
      expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
      expect(screen.getByRole('status', { name: 'Saving' })).toBeInTheDocument();
    });

    it('Glyph is an image only when labelled', () => {
      const { container } = render(<><Glyph shape="star" label="Featured" /><Glyph shape="heart" /></>);
      expect(screen.getByRole('img', { name: 'Featured' })).toBeInTheDocument();
      expect(container.querySelectorAll('.ga-glyph')[1]).toHaveAttribute('aria-hidden', 'true');
    });

    it('TextField links its label and note, and marks errors invalid', () => {
      render(<><TextField label="Batch" hint="Letters only" /><TextField label="Mass" error="Enter a number" /></>);
      const batch = screen.getByRole('textbox', { name: 'Batch' });
      expect(batch).toHaveAccessibleDescription('Letters only');
      expect(batch).not.toHaveAttribute('aria-invalid');
      const mass = screen.getByRole('textbox', { name: 'Mass' });
      expect(mass).toHaveAttribute('aria-invalid', 'true');
      expect(mass).toHaveAccessibleDescription('Enter a number');
    });
  });

  describe(`Dialog (${mode})`, () => {
    for (const surface of ['liquid', 'matte'] as const) {
      it(`${surface}: opens modal, asks to close on Escape, and closes when open turns false`, async () => {
        const onClose = vi.fn(), onClosed = vi.fn();
        const ui = (open: boolean) => (
          <Dialog open={open} surface={surface} title="Discard batch?" onClose={onClose} onClosed={onClosed}
            actions={<Button variant="quiet">Keep</Button>}>It cannot be recovered.</Dialog>
        );
        const { rerender } = render(ui(true));
        const dlg = screen.getByRole('dialog', { name: 'Discard batch?' });
        expect(dlg).toHaveAttribute('open');
        expect(dlg).toHaveClass('is-open');
        // The browser fires "cancel" on Escape; the dialog leaves closing to its owner.
        const cancel = new Event('cancel', { cancelable: true });
        act(() => { dlg.dispatchEvent(cancel); });
        expect(cancel.defaultPrevented).toBe(true);
        expect(onClose).toHaveBeenCalledTimes(1);
        rerender(ui(false));
        expect(dlg).not.toHaveClass('is-open');
        await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(1), { timeout: 4000 });
        expect(dlg).not.toHaveAttribute('open');
      });
    }

    it('closes on a backdrop press, but not on a drag that starts inside', () => {
      const onClose = vi.fn();
      render(<Dialog open title="Discard batch?" onClose={onClose}>Body text</Dialog>);
      const dlg = screen.getByRole('dialog');
      fireEvent.pointerDown(screen.getByText('Body text'));
      fireEvent.click(dlg);
      expect(onClose).not.toHaveBeenCalled();
      fireEvent.pointerDown(dlg);
      fireEvent.click(dlg);
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('ignores the backdrop when not dismissible', () => {
      const onClose = vi.fn();
      render(<Dialog open dismissible={false} aria-label="Confirm" onClose={onClose}>Body</Dialog>);
      const dlg = screen.getByRole('dialog', { name: 'Confirm' });
      fireEvent.pointerDown(dlg);
      fireEvent.click(dlg);
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe(`Toast (${mode})`, () => {
    it('is a polite status with a named dismiss button, and closes when open turns false', async () => {
      const user = userEvent.setup();
      const onDismiss = vi.fn(), onClosed = vi.fn();
      const ui = (open: boolean) => <Toast open={open} onDismiss={onDismiss} onClosed={onClosed}>Batch saved</Toast>;
      const { rerender } = render(ui(true));
      const t = screen.getByRole('status');
      expect(t).toHaveAttribute('aria-live', 'polite');
      expect(t).toHaveTextContent('Batch saved');
      await user.click(screen.getByRole('button', { name: 'Dismiss' }));
      expect(onDismiss).toHaveBeenCalledTimes(1);
      rerender(ui(false));
      await waitFor(() => expect(onClosed).toHaveBeenCalledTimes(1), { timeout: 4000 });
      expect(t).toHaveClass('is-closed');
    });
  });

  describe(`Menu (${mode})`, () => {
    const setup = () => {
      const onCopy = vi.fn(), onPaste = vi.fn(), onDelete = vi.fn();
      const items = [
        { label: 'Copy', onSelect: onCopy }, { separator: true as const },
        { label: 'Paste', onSelect: onPaste, disabled: true }, { separator: true as const },
        { label: 'Delete', onSelect: onDelete, tone: 'rust' as const }
      ];
      render(<Menu label="Actions" items={items} />);
      const trigger = screen.getByRole('button', { name: 'Actions' });
      return { onCopy, onPaste, onDelete, trigger };
    };

    it('wires the trigger to the menu with ARIA', () => {
      const { trigger } = setup();
      expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      const menu = screen.getByRole('menu', { hidden: true });
      expect(trigger).toHaveAttribute('aria-controls', menu.id);
      expect(menu).not.toBeVisible();
      expect(screen.getAllByRole('separator', { hidden: true })).toHaveLength(2);
      expect(screen.getByRole('menuitem', { name: 'Paste', hidden: true })).toHaveAttribute('aria-disabled', 'true');
    });

    it('arrow keys, Home and End skip separators and disabled items', async () => {
      const user = userEvent.setup();
      const { trigger } = setup();
      trigger.focus();
      await user.keyboard('{ArrowDown}');
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('menu', { name: 'Actions' })).toBeVisible();
      const copy = screen.getByRole('menuitem', { name: 'Copy' }), del = screen.getByRole('menuitem', { name: 'Delete' });
      expect(copy).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      expect(del).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      expect(copy).toHaveFocus();
      await user.keyboard('{ArrowUp}');
      expect(del).toHaveFocus();
      await user.keyboard('{Home}');
      expect(copy).toHaveFocus();
      await user.keyboard('{End}');
      expect(del).toHaveFocus();
      expect(document.activeElement).not.toHaveAttribute('role', 'separator');
    });

    it('ArrowUp on the trigger opens on the last enabled item', async () => {
      const user = userEvent.setup();
      const { trigger } = setup();
      trigger.focus();
      await user.keyboard('{ArrowUp}');
      expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
    });

    it('Escape closes a menu opened by a click and returns focus to the trigger', async () => {
      const user = userEvent.setup();
      const { trigger } = setup();
      await user.click(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('menu')).toBeVisible();
      await user.keyboard('{Escape}');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(screen.getByRole('menu', { hidden: true })).not.toBeVisible();
      expect(trigger).toHaveFocus();
    });

    it('Escape inside the menu closes it and refocuses the trigger', async () => {
      const user = userEvent.setup();
      const { trigger } = setup();
      trigger.focus();
      await user.keyboard('{Enter}');
      expect(screen.getByRole('menuitem', { name: 'Copy' })).toHaveFocus();
      await user.keyboard('{Escape}');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(trigger).toHaveFocus();
    });

    it('Enter selects the active item once, closes, and refocuses the trigger', async () => {
      const user = userEvent.setup();
      const { trigger, onCopy, onDelete } = setup();
      trigger.focus();
      await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
      await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
      expect(onCopy).not.toHaveBeenCalled();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(trigger).toHaveFocus();
    });

    it('a double click selects once; a disabled item does nothing', async () => {
      const user = userEvent.setup();
      const { trigger, onCopy, onPaste } = setup();
      await user.click(trigger);
      await user.click(screen.getByRole('menuitem', { name: 'Paste' }));
      expect(screen.getByRole('menu')).toBeVisible();
      await user.dblClick(screen.getByRole('menuitem', { name: 'Copy' }));
      await waitFor(() => expect(onCopy).toHaveBeenCalledTimes(1));
      await new Promise((r) => setTimeout(r, 200));
      expect(onCopy).toHaveBeenCalledTimes(1);
      expect(onPaste).not.toHaveBeenCalled();
    });

    it('closes on a press outside', async () => {
      const user = userEvent.setup();
      const { trigger } = setup();
      await user.click(trigger);
      await user.click(document.body);
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe(`Tooltip (${mode})`, () => {
    it('describes its anchor, keeping the anchor\'s own description, and shows on focus', async () => {
      const user = userEvent.setup();
      render(
        <>
          <span id="own">Opens settings</span>
          <Tooltip content="Pours at 30 °C" delay={0}><button type="button" aria-describedby="own">Info</button></Tooltip>
        </>
      );
      const btn = screen.getByRole('button', { name: 'Info' });
      const tip = screen.getByRole('tooltip', { hidden: true });
      expect(btn.getAttribute('aria-describedby')!.split(' ')).toEqual(['own', tip.id]);
      expect(btn).toHaveAccessibleDescription('Opens settings Pours at 30 °C');
      expect(tip).not.toHaveClass('is-open');
      await user.tab();
      expect(btn).toHaveFocus();
      await waitFor(() => expect(tip).toHaveClass('is-open'));
      await user.keyboard('{Escape}');
      expect(tip).not.toHaveClass('is-open');
    });
  });
}
