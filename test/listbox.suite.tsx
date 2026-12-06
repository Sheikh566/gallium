// Menu (trigger, checkable items, groups, typeahead, open state) and Select (APG select-only combobox), in both renderer modes.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { Menu } from '../src/components/Menu';
import { Select } from '../src/components/Select';
import { Button } from '../src/components/Button';
import type { MenuItem } from '../src/types';
import { expectNoAxeViolations } from './a11y.suite';

export type Mode = 'webgl' | 'flat';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function listboxSuite(mode: Mode) {
  const flat = mode === 'flat';

  describe(`Menu upgrade (${mode})`, () => {
    it('forwards ref and attributes to the outer element and reports data-state', async () => {
      const user = userEvent.setup();
      const ref = React.createRef<HTMLDivElement>();
      render(<Menu ref={ref} label="Actions" data-testid="m" id="menu-root" style={{ marginTop: 4 }} items={[{ label: 'Copy' }]} />);
      const root = screen.getByTestId('m');
      expect(ref.current).toBe(root);
      expect(root).toHaveAttribute('id', 'menu-root');
      expect(root).toHaveClass('ga-menu');
      expect(root).toHaveAttribute('data-state', 'closed');
      await user.click(screen.getByRole('button', { name: 'Actions' }));
      expect(root).toHaveAttribute('data-state', 'open');
      expect(screen.getByRole('menu')).toHaveAttribute('data-state', 'open');
      const canvas = root.querySelector('canvas.ga-metal')!;
      await waitFor(() => expect(canvas.parentElement!.classList.contains('ga-flat')).toBe(flat));
    });

    it('positions the panel with fixed positioning when open', async () => {
      const user = userEvent.setup();
      render(<Menu label="Actions" side="top" align="end" items={[{ label: 'Copy' }]} />);
      await user.click(screen.getByRole('button', { name: 'Actions' }));
      const menu = screen.getByRole('menu');
      await waitFor(() => expect(menu.style.position).toBe('fixed'));
      expect(menu).toHaveAttribute('data-side', 'top');
    });

    it('uses a custom trigger, chaining its handlers, and is named by aria-label', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Menu
          aria-label="Row actions"
          trigger={<Button shape="circle" aria-label="More" onClick={onClick}>…</Button>}
          items={[{ label: 'Copy' }, { label: 'Rename' }]}
        />
      );
      const trig = screen.getByRole('button', { name: 'More' });
      expect(trig).toHaveAttribute('aria-haspopup', 'menu');
      expect(trig).toHaveAttribute('aria-expanded', 'false');
      await user.click(trig);
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(trig).toHaveAttribute('aria-expanded', 'true');
      const menu = screen.getByRole('menu', { name: 'Row actions' });
      expect(trig).toHaveAttribute('aria-controls', menu.id);
      await user.keyboard('{Escape}');
      expect(trig).toHaveFocus();
      expect(trig).toHaveAttribute('aria-expanded', 'false');
    });

    it('with a custom trigger and no aria-label, the menu is labelled by the trigger', async () => {
      const user = userEvent.setup();
      render(<Menu trigger={<button type="button" aria-label="Options">⋯</button>} items={[{ label: 'Copy' }]} />);
      const trig = screen.getByRole('button', { name: 'Options' });
      trig.focus();
      await user.keyboard('{ArrowDown}');
      expect(screen.getByRole('menu', { name: 'Options' })).toBeVisible();
      expect(screen.getByRole('menuitem', { name: 'Copy' })).toHaveFocus();
    });

    function Checkable(props: { onChange?: (s: string) => void }) {
      const [grid, setGrid] = React.useState(false);
      const [units, setUnits] = React.useState('si');
      const items: MenuItem[] = [
        { group: 'View' },
        { type: 'checkbox', label: 'Show grid', checked: grid, onCheckedChange: (v) => { setGrid(v); props.onChange && props.onChange('grid:' + v); } },
        { separator: true },
        { group: 'Units' },
        { type: 'radio', label: 'Metric', checked: units === 'si', onCheckedChange: () => setUnits('si') },
        { type: 'radio', label: 'Imperial', checked: units === 'us', onCheckedChange: () => setUnits('us'), icon: <svg aria-hidden="true" width="20" height="20" /> },
        { separator: true },
        { label: 'Reset', onSelect: () => props.onChange && props.onChange('reset') }
      ];
      return <Menu label="View" items={items} />;
    }

    it('checkbox and radio items have their roles and toggle aria-checked without closing', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Checkable onChange={onChange} />);
      const trig = screen.getByRole('button', { name: 'View' });
      await user.click(trig);
      const grid = screen.getByRole('menuitemcheckbox', { name: 'Show grid' });
      expect(grid).toHaveAttribute('aria-checked', 'false');
      await user.click(grid);
      expect(onChange).toHaveBeenLastCalledWith('grid:true');
      expect(screen.getByRole('menuitemcheckbox', { name: 'Show grid' })).toHaveAttribute('aria-checked', 'true');
      expect(grid).toHaveAttribute('data-state', 'checked');
      expect(grid.querySelector('.ga-menu__check svg')).not.toBeNull();
      expect(trig).toHaveAttribute('aria-expanded', 'true');
      const metric = screen.getByRole('menuitemradio', { name: 'Metric' }), imp = screen.getByRole('menuitemradio', { name: 'Imperial' });
      expect(metric).toHaveAttribute('aria-checked', 'true');
      expect(imp).toHaveAttribute('aria-checked', 'false');
      // Keyboard: Space toggles the active radio and the menu stays open.
      await user.keyboard('{End}{ArrowUp}');
      expect(imp).toHaveFocus();
      await user.keyboard(' ');
      expect(imp).toHaveAttribute('aria-checked', 'true');
      expect(metric).toHaveAttribute('aria-checked', 'false');
      expect(trig).toHaveAttribute('aria-expanded', 'true');
      await user.keyboard('{Enter}');
      expect(trig).toHaveAttribute('aria-expanded', 'true');
      // An action still closes.
      await user.keyboard('{End}{Enter}');
      await waitFor(() => expect(onChange).toHaveBeenLastCalledWith('reset'));
      expect(trig).toHaveAttribute('aria-expanded', 'false');
    });

    it('closeOnSelect overrides the default for checkable items', async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(<Menu label="View" items={[{ type: 'checkbox', label: 'Wrap', checked: false, onCheckedChange, closeOnSelect: true }]} />);
      const trig = screen.getByRole('button', { name: 'View' });
      await user.click(trig);
      await user.click(screen.getByRole('menuitemcheckbox', { name: 'Wrap' }));
      await waitFor(() => expect(onCheckedChange).toHaveBeenCalledWith(true));
      expect(trig).toHaveAttribute('aria-expanded', 'false');
    });

    it('group labels name their groups and keyboard navigation skips them', async () => {
      const user = userEvent.setup();
      render(<Checkable />);
      const trig = screen.getByRole('button', { name: 'View' });
      trig.focus();
      await user.keyboard('{ArrowDown}');
      const groups = screen.getAllByRole('group');
      expect(groups.map((g) => g.getAttribute('aria-labelledby') && document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent)).toEqual(['View', 'Units']);
      expect(screen.getByRole('group', { name: 'Units' })).toContainElement(screen.getByRole('menuitemradio', { name: 'Metric' }));
      expect(screen.getByRole('menuitemcheckbox', { name: 'Show grid' })).toHaveFocus();
      await user.keyboard('{ArrowUp}');
      expect(screen.getByRole('menuitem', { name: 'Reset' })).toHaveFocus();
      await user.keyboard('{Home}');
      expect(screen.getByRole('menuitemcheckbox', { name: 'Show grid' })).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      expect(screen.getByRole('menuitemradio', { name: 'Metric' })).toHaveFocus();
      expect(document.activeElement).not.toHaveClass('ga-menu__group');
    });

    it('typeahead moves to the next matching enabled item and the buffer resets', async () => {
      const user = userEvent.setup();
      const items: MenuItem[] = [
        { label: 'Copy' }, { label: 'Cut', disabled: true }, { label: 'Crop' }, { label: 'Paste' }, { label: <b>Print</b>, textValue: 'Print' }
      ];
      render(<Menu label="Edit" items={items} />);
      screen.getByRole('button', { name: 'Edit' }).focus();
      await user.keyboard('{ArrowDown}');
      expect(screen.getByRole('menuitem', { name: 'Copy' })).toHaveFocus();
      await user.keyboard('c');
      expect(screen.getByRole('menuitem', { name: 'Crop' })).toHaveFocus();
      await user.keyboard('c');
      expect(screen.getByRole('menuitem', { name: 'Copy' })).toHaveFocus();
      await sleep(600);
      await user.keyboard('pr');
      expect(screen.getByRole('menuitem', { name: 'Print' })).toHaveFocus();
      await sleep(600);
      await user.keyboard('x');
      expect(screen.getByRole('menuitem', { name: 'Print' })).toHaveFocus();
    });

    it('open, defaultOpen and onOpenChange', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      const { rerender } = render(<Menu label="Actions" open={false} onOpenChange={onOpenChange} items={[{ label: 'Copy' }]} />);
      const trig = screen.getByRole('button', { name: 'Actions' });
      await user.click(trig);
      expect(onOpenChange).toHaveBeenLastCalledWith(true);
      expect(trig).toHaveAttribute('aria-expanded', 'false');
      rerender(<Menu label="Actions" open onOpenChange={onOpenChange} items={[{ label: 'Copy' }]} />);
      expect(trig).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('menu')).toBeVisible();
      await user.click(document.body);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      rerender(<Menu label="Actions" open={false} onOpenChange={onOpenChange} items={[{ label: 'Copy' }]} />);
      expect(screen.getByRole('menu', { hidden: true })).not.toBeVisible();
    });

    it('defaultOpen starts open and onOpenChange reports the close', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(<Menu label="Actions" defaultOpen onOpenChange={onOpenChange} items={[{ label: 'Copy' }]} />);
      expect(screen.getByRole('menu')).toBeVisible();
      await user.click(screen.getByRole('button', { name: 'Actions' }));
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(screen.getByRole('menu', { hidden: true })).not.toBeVisible();
    });

    it('has no axe violations open, with groups, checkable items and icons', async () => {
      const user = userEvent.setup();
      const { container } = render(<main><Checkable /></main>);
      await expectNoAxeViolations(container);
      await user.click(screen.getByRole('button', { name: 'View' }));
      await expectNoAxeViolations(container);
    });
  });

  describe(`Select (${mode})`, () => {
    const OPTS = [
      'Gallium',
      { value: 'gilt', label: 'Gilt', hint: 'Warm' },
      { value: 'tin', label: 'Tin', disabled: true },
      { value: 'indium', label: 'Indium' },
      { value: 'bismuth', label: 'Bismuth' },
      { value: 'brass', label: <i>Brass</i>, textValue: 'Brass' }
    ];
    const setup = (extra: Record<string, unknown> = {}) => {
      const onChange = vi.fn();
      const ref = React.createRef<HTMLButtonElement>();
      const utils = render(<Select ref={ref} label="Alloy" hint="Pick one" options={OPTS} placeholder="Choose" onChange={onChange} data-testid="root" {...extra} />);
      const box = screen.getByRole('combobox', { name: 'Alloy' });
      return { onChange, ref, box, root: screen.getByTestId('root'), ...utils };
    };
    const listbox = () => screen.getByRole('listbox', { hidden: true });
    const activeId = (box: HTMLElement) => box.getAttribute('aria-activedescendant');
    const activeText = (box: HTMLElement) => { const id = activeId(box); return id ? document.getElementById(id)!.textContent : null; };

    it('wires the combobox, listbox and options with ARIA', async () => {
      const { box, ref, root } = setup();
      expect(ref.current).toBe(box);
      expect(box.tagName).toBe('BUTTON');
      expect(box).toHaveAttribute('aria-haspopup', 'listbox');
      expect(box).toHaveAttribute('aria-expanded', 'false');
      expect(box).toHaveAttribute('aria-controls', listbox().id);
      expect(box).not.toHaveAttribute('aria-activedescendant');
      expect(box).toHaveAccessibleDescription('Pick one');
      expect(box).toHaveTextContent('Choose');
      expect(root).toHaveAttribute('data-state', 'closed');
      expect(root).toHaveClass('ga-field');
      expect(listbox()).not.toBeVisible();
      expect(listbox()).toHaveAccessibleName('Alloy');
      const opts = screen.getAllByRole('option', { hidden: true });
      expect(opts).toHaveLength(6);
      opts.forEach((o) => expect(o).toHaveAttribute('aria-selected', 'false'));
      expect(screen.getByRole('option', { name: 'Tin', hidden: true })).toHaveAttribute('aria-disabled', 'true');
      const panel = root.querySelector('.ga-select__panel')!;
      expect(panel.querySelector(':scope > canvas.ga-metal')).not.toBeNull();
      await waitFor(() => expect(panel.classList.contains('ga-flat')).toBe(flat));
    });

    it('a click opens on the selected option; clicking an option selects and closes; focus stays on the button', async () => {
      const user = userEvent.setup();
      const { box, onChange, root } = setup({ defaultValue: 'indium' });
      expect(box).toHaveTextContent('Indium');
      await user.click(box);
      expect(box).toHaveAttribute('aria-expanded', 'true');
      expect(root).toHaveAttribute('data-state', 'open');
      expect(listbox()).toBeVisible();
      expect(activeText(box)).toBe('Indium');
      expect(screen.getByRole('option', { name: 'Indium' })).toHaveAttribute('aria-selected', 'true');
      await user.click(screen.getByRole('option', { name: /Gilt/ }));
      expect(onChange).toHaveBeenCalledWith('gilt');
      expect(box).toHaveAttribute('aria-expanded', 'false');
      expect(box).toHaveTextContent('Gilt');
      expect(box).toHaveFocus();
      // A disabled option does nothing.
      await user.click(box);
      await user.click(screen.getByRole('option', { name: 'Tin' }));
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(box).toHaveAttribute('aria-expanded', 'true');
    });

    it('opening keys: Enter, Space, ArrowDown, ArrowUp, Home and End', async () => {
      const user = userEvent.setup();
      const { box } = setup({ defaultValue: 'indium' });
      box.focus();
      for (const k of ['{Enter}', ' ', '{ArrowDown}', '{ArrowUp}']) {
        await user.keyboard(k);
        expect(box).toHaveAttribute('aria-expanded', 'true');
        expect(activeText(box)).toBe('Indium');
        await user.keyboard('{Escape}');
        expect(box).toHaveAttribute('aria-expanded', 'false');
      }
      await user.keyboard('{Home}');
      expect(activeText(box)).toBe('Gallium');
      await user.keyboard('{Escape}{End}');
      expect(activeText(box)).toBe('Brass');
      expect(box).toHaveFocus();
    });

    it('arrows move the active option, skipping disabled ones without wrapping; Home and End', async () => {
      const user = userEvent.setup();
      const { box } = setup();
      box.focus();
      await user.keyboard('{ArrowDown}');
      expect(activeText(box)).toBe('Gallium');
      expect(screen.getByRole('option', { name: 'Gallium' })).toHaveClass('is-active');
      await user.keyboard('{ArrowDown}');
      expect(activeText(box)).toBe('GiltWarm');
      await user.keyboard('{ArrowDown}');
      expect(activeText(box)).toBe('Indium');
      await user.keyboard('{ArrowUp}');
      expect(activeText(box)).toBe('GiltWarm');
      await user.keyboard('{End}{ArrowDown}');
      expect(activeText(box)).toBe('Brass');
      await user.keyboard('{Home}{ArrowUp}');
      expect(activeText(box)).toBe('Gallium');
      await user.keyboard('{PageDown}');
      expect(activeText(box)).toBe('Brass');
      expect(box).toHaveFocus();
    });

    it('Enter and Space select and close; Escape closes without changing', async () => {
      const user = userEvent.setup();
      const { box, onChange } = setup();
      box.focus();
      await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
      expect(onChange).toHaveBeenLastCalledWith('gilt');
      expect(box).toHaveAttribute('aria-expanded', 'false');
      expect(box).toHaveTextContent('Gilt');
      await user.keyboard('{ArrowDown}{ArrowDown} ');
      expect(onChange).toHaveBeenLastCalledWith('indium');
      expect(box).toHaveAttribute('aria-expanded', 'false');
      await user.keyboard('{ArrowDown}{ArrowDown}{Escape}');
      expect(onChange).toHaveBeenCalledTimes(2);
      expect(box).toHaveTextContent('Indium');
      expect(box).toHaveAttribute('aria-expanded', 'false');
      expect(box).toHaveFocus();
    });

    it('Tab selects the active option, closes and moves focus on', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<><Select label="Alloy" options={OPTS} onChange={onChange} /><button type="button">Next</button></>);
      const box = screen.getByRole('combobox', { name: 'Alloy' });
      box.focus();
      await user.keyboard('{ArrowDown}{ArrowDown}');
      await user.tab();
      expect(onChange).toHaveBeenCalledWith('gilt');
      expect(box).toHaveAttribute('aria-expanded', 'false');
      expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    });

    it('typeahead moves the active option while open and selects directly while closed', async () => {
      const user = userEvent.setup();
      const { box, onChange } = setup();
      box.focus();
      await user.keyboard('b');
      expect(onChange).toHaveBeenLastCalledWith('bismuth');
      expect(box).toHaveAttribute('aria-expanded', 'false');
      expect(box).toHaveTextContent('Bismuth');
      await user.keyboard('b');
      expect(onChange).toHaveBeenLastCalledWith('brass');
      await sleep(600);
      await user.keyboard('t');
      // Tin is disabled: nothing matches.
      expect(onChange).toHaveBeenCalledTimes(2);
      await sleep(600);
      await user.keyboard('{ArrowDown}');
      expect(activeText(box)).toBe('Brass');
      await user.keyboard('in');
      expect(activeText(box)).toBe('Indium');
      expect(onChange).toHaveBeenCalledTimes(2);
      await sleep(600);
      await user.keyboard('g');
      expect(activeText(box)).toBe('Gallium');
      await user.keyboard('i');
      expect(activeText(box)).toBe('GiltWarm');
      expect(box).toHaveAttribute('aria-expanded', 'true');
    });

    it('is controlled by value', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { rerender } = render(<Select label="Alloy" options={OPTS} value="gilt" onChange={onChange} />);
      const box = screen.getByRole('combobox', { name: 'Alloy' });
      expect(box).toHaveTextContent('Gilt');
      await user.click(box);
      await user.click(screen.getByRole('option', { name: 'Indium' }));
      expect(onChange).toHaveBeenCalledWith('indium');
      expect(box).toHaveTextContent('Gilt');
      rerender(<Select label="Alloy" options={OPTS} value="indium" onChange={onChange} />);
      expect(box).toHaveTextContent('Indium');
      expect(screen.getByRole('option', { name: 'Indium', hidden: true })).toHaveAttribute('aria-selected', 'true');
    });

    it('closes on a press outside and on blur', async () => {
      const user = userEvent.setup();
      render(<><Select label="Alloy" options={OPTS} /><button type="button">Elsewhere</button></>);
      const box = screen.getByRole('combobox', { name: 'Alloy' });
      await user.click(box);
      expect(box).toHaveAttribute('aria-expanded', 'true');
      await user.click(document.body);
      expect(box).toHaveAttribute('aria-expanded', 'false');
      await user.click(box);
      act(() => { screen.getByRole('button', { name: 'Elsewhere' }).focus(); });
      expect(box).toHaveAttribute('aria-expanded', 'false');
    });

    it('a label click focuses the button without opening it', async () => {
      const user = userEvent.setup();
      const { box } = setup();
      await user.click(screen.getByText('Alloy'));
      expect(box).toHaveFocus();
      expect(box).toHaveAttribute('aria-expanded', 'false');
    });

    it('disabled: no opening, no typeahead', async () => {
      const user = userEvent.setup();
      const { box, onChange, root } = setup({ disabled: true });
      expect(box).toBeDisabled();
      expect(root).toHaveAttribute('data-disabled');
      await user.click(box);
      fireEvent.keyDown(box, { key: 'ArrowDown' });
      fireEvent.keyDown(box, { key: 'b' });
      expect(box).toHaveAttribute('aria-expanded', 'false');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('submits its value with a native form, under name and form', () => {
      render(
        <>
          <form data-testid="f"><Select label="Alloy" name="alloy" options={OPTS} defaultValue="gilt" /></form>
          <form id="other" data-testid="g" />
          <Select label="Metal" name="metal" form="other" options={OPTS} defaultValue="indium" />
        </>
      );
      expect(new FormData(screen.getByTestId('f') as HTMLFormElement).get('alloy')).toBe('gilt');
      expect(new FormData(screen.getByTestId('g') as HTMLFormElement).get('metal')).toBe('indium');
    });

    it('submits the newly chosen value', async () => {
      const user = userEvent.setup();
      render(<form data-testid="f"><Select label="Alloy" name="alloy" options={OPTS} /></form>);
      const form = screen.getByTestId('f') as HTMLFormElement;
      expect(new FormData(form).get('alloy')).toBe('');
      screen.getByRole('combobox').focus();
      await user.keyboard('i');
      expect(new FormData(form).get('alloy')).toBe('indium');
    });

    it('required with no value blocks submission and redirects focus to the button', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
      render(<form data-testid="f" onSubmit={onSubmit}><Select label="Alloy" name="alloy" required options={OPTS} /><button type="submit">Save</button></form>);
      const form = screen.getByTestId('f') as HTMLFormElement, box = screen.getByRole('combobox', { name: 'Alloy' });
      expect(box).toHaveAttribute('aria-required', 'true');
      expect(form.checkValidity()).toBe(false);
      const native = form.querySelector('select')!;
      expect(native.validity.valueMissing).toBe(true);
      expect(native).toHaveAttribute('aria-hidden', 'true');
      expect(native).toHaveAttribute('tabindex', '-1');
      await user.click(screen.getByRole('button', { name: 'Save' }));
      expect(onSubmit).not.toHaveBeenCalled();
      act(() => { native.focus(); });
      expect(box).toHaveFocus();
      await user.keyboard('g');
      expect(form.checkValidity()).toBe(true);
      await user.click(screen.getByRole('button', { name: 'Save' }));
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it('error and invalid mark the field', () => {
      render(<Select label="Alloy" options={OPTS} error="Pick an alloy" />);
      const box = screen.getByRole('combobox', { name: 'Alloy' });
      expect(box).toHaveAttribute('aria-invalid', 'true');
      expect(box).toHaveAccessibleDescription('Pick an alloy');
      expect(box.closest('.ga-field')).toHaveClass('is-error');
    });

    it('has no axe violations closed and open', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <main>
          <Select label="Alloy" hint="Pick one" options={OPTS} placeholder="Choose" name="alloy" required />
          <Select label="Metal" size="sm" error="Required" options={OPTS} defaultValue="gilt" />
        </main>
      );
      await expectNoAxeViolations(container);
      await user.click(screen.getByRole('combobox', { name: 'Alloy' }));
      await user.keyboard('{ArrowDown}');
      await expectNoAxeViolations(container);
    });
  });
}
