// Tabs, ToggleGroup and Accordion: roles, keyboard, controlled and uncontrolled use, form submission, refs and axe.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { Tabs } from '../src/components/Tabs';
import { ToggleGroup } from '../src/components/ToggleGroup';
import { Accordion } from '../src/components/Accordion';
import { GalliumProvider } from '../src/provider';
import { expectNoAxeViolations, type Mode } from './a11y.suite';

function formValues(form: HTMLFormElement) {
  const out: Record<string, string[]> = {};
  new FormData(form).forEach((v, k) => { (out[k] ||= []).push(String(v)); });
  return out;
}

const TABS = [
  { value: 'melt', label: 'Melt', content: <p>Melt body</p> },
  { value: 'pour', label: 'Pour', content: <p>Pour body</p>, disabled: true },
  { value: 'cool', label: 'Cool', content: <p>Cool body</p> },
  { value: 'cast', label: 'Cast', content: <p>Cast body</p> }
];

const ITEMS = [
  { value: 'a', title: 'Alloy', content: <p>Alloy body</p> },
  { value: 'b', title: 'Batch', content: <p>Batch body</p>, disabled: true },
  { value: 'c', title: 'Crucible', content: <p>Crucible body</p> },
  { value: 'd', title: 'Data', content: <p>Data body</p> }
];

export function disclosureSuite(mode: Mode) {
  const flat = mode === 'flat';

  describe(`disclosure renderer (${mode})`, () => {
    it(flat ? 'gives every metal host the flat class' : 'gives no metal host the flat class', async () => {
      const { container } = render(
        <main>
          <Tabs aria-label="Steps" tabs={TABS} />
          <ToggleGroup aria-label="Marks" options={['x', 'y']} defaultValue={['x']} />
          <Accordion items={ITEMS} defaultValue={['a']} />
        </main>
      );
      const metal = container.querySelectorAll('canvas.ga-metal');
      expect(metal.length).toBe(1 + 1 + ITEMS.length);
      metal.forEach((c) => expect(c).toHaveAttribute('aria-hidden', 'true'));
      await waitFor(() => expect(container.querySelectorAll('.ga-flat').length).toBe(flat ? metal.length : 0));
      metal.forEach((c) => expect(c.parentElement!.classList.contains('ga-flat')).toBe(flat));
    });

    it('has no axe violations', async () => {
      const { container } = render(
        <main>
          <h1>Kit</h1>
          <Tabs aria-label="Steps" tabs={TABS} />
          <Tabs aria-label="Steps kept" tabs={TABS} keepMounted activation="manual" size="sm" />
          <ToggleGroup aria-label="Marks" options={['Bold', { value: 'i', label: 'I', 'aria-label': 'Italic' }, { value: 'u', label: 'U', disabled: true }]} defaultValue={['Bold']} name="marks" />
          <ToggleGroup aria-label="Align" type="single" options={['Left', 'Right']} disabled />
          <Accordion items={ITEMS} type="multiple" defaultValue={['a', 'c']} headingLevel={2} />
          <Accordion items={ITEMS.map((x) => ({ ...x, title: x.title + ' notes' }))} defaultValue={['a']} />
          <Accordion items={ITEMS.map((x) => ({ ...x, title: x.title + ' log' }))} collapsible={false} defaultValue={['c']} />
        </main>
      );
      await expectNoAxeViolations(container);
    });
  });

  describe(`Tabs (${mode})`, () => {
    it('wires tabs to panels and shows only the selected panel', () => {
      render(<Tabs aria-label="Steps" tabs={TABS} />);
      const list = screen.getByRole('tablist', { name: 'Steps' });
      const tabs = within(list).getAllByRole('tab');
      expect(tabs.map((t) => t.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false', 'false']);
      expect(tabs.map((t) => t.tabIndex)).toEqual([0, -1, -1, -1]);
      expect(tabs.map((t) => t.getAttribute('data-state'))).toEqual(['active', 'inactive', 'inactive', 'inactive']);
      tabs.forEach((t) => {
        const panel = document.getElementById(t.getAttribute('aria-controls')!)!;
        expect(panel).toHaveAttribute('role', 'tabpanel');
        expect(panel).toHaveAttribute('aria-labelledby', t.id);
      });
      const panel = screen.getByRole('tabpanel');
      expect(panel).toHaveAccessibleName('Melt');
      expect(panel).toHaveAttribute('tabindex', '0');
      expect(panel).toHaveTextContent('Melt body');
      // Hidden panels render nothing by default.
      expect(screen.queryByText('Cool body')).toBeNull();
      expect(tabs[1]).toBeDisabled();
    });

    it('keepMounted keeps hidden panels rendered', () => {
      render(<Tabs aria-label="Steps" tabs={TABS} keepMounted />);
      expect(screen.getByText('Cool body')).not.toBeVisible();
      expect(screen.getByText('Melt body')).toBeVisible();
    });

    it('defaults to the first enabled tab and never puts the tab stop on a disabled tab', () => {
      const t = [{ value: 'x', label: 'X', content: 'x', disabled: true }, { value: 'y', label: 'Y', content: 'y body' }];
      render(<Tabs aria-label="Steps" tabs={t} />);
      const tabs = screen.getAllByRole('tab');
      expect(tabs.map((x) => x.tabIndex)).toEqual([-1, 0]);
      expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByRole('tabpanel')).toHaveTextContent('y body');
    });

    it('has one tab stop: Tab moves from the selected tab into the panel', async () => {
      const user = userEvent.setup();
      render(<><Tabs aria-label="Steps" tabs={TABS} defaultValue="cool" /><button type="button">After</button></>);
      await user.tab();
      expect(screen.getByRole('tab', { name: 'Cool' })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole('tabpanel')).toHaveFocus();
      await user.tab();
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
      await user.tab({ shift: true });
      await user.tab({ shift: true });
      expect(screen.getByRole('tab', { name: 'Cool' })).toHaveFocus();
    });

    it('auto activation: arrows, Home and End select, skip disabled tabs and wrap', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Tabs aria-label="Steps" tabs={TABS} onChange={onChange} />);
      const [melt, , cool, cast] = screen.getAllByRole('tab');
      melt.focus();
      await user.keyboard('{ArrowRight}');
      expect(cool).toHaveFocus();
      expect(cool).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByRole('tabpanel')).toHaveTextContent('Cool body');
      await user.keyboard('{ArrowRight}');
      expect(cast).toHaveFocus();
      await user.keyboard('{ArrowRight}');
      expect(melt).toHaveFocus();
      await user.keyboard('{ArrowLeft}');
      expect(cast).toHaveFocus();
      await user.keyboard('{Home}');
      expect(melt).toHaveFocus();
      await user.keyboard('{End}');
      expect(cast).toHaveFocus();
      expect(onChange.mock.calls.map((x) => x[0])).toEqual(['cool', 'cast', 'melt', 'cast', 'melt', 'cast']);
      expect(onChange).not.toHaveBeenCalledWith('pour');
      expect(cast.tabIndex).toBe(0);
    });

    it('manual activation: arrows move focus only; Enter and Space select', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Tabs aria-label="Steps" tabs={TABS} activation="manual" onChange={onChange} />);
      const [melt, , cool, cast] = screen.getAllByRole('tab');
      melt.focus();
      await user.keyboard('{ArrowRight}');
      expect(cool).toHaveFocus();
      expect(cool).toHaveAttribute('aria-selected', 'false');
      expect(melt).toHaveAttribute('aria-selected', 'true');
      expect(melt.tabIndex).toBe(0);
      expect(onChange).not.toHaveBeenCalled();
      await user.keyboard('{Enter}');
      expect(cool).toHaveAttribute('aria-selected', 'true');
      await user.keyboard('{ArrowRight}');
      expect(cast).toHaveFocus();
      await user.keyboard(' ');
      expect(cast).toHaveAttribute('aria-selected', 'true');
      expect(onChange.mock.calls).toEqual([['cool'], ['cast']]);
    });

    it('clicks select; a disabled tab ignores clicks', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Tabs aria-label="Steps" tabs={TABS} onChange={onChange} />);
      await user.click(screen.getByRole('tab', { name: 'Pour' }));
      expect(onChange).not.toHaveBeenCalled();
      await user.click(screen.getByRole('tab', { name: 'Cast' }));
      expect(onChange).toHaveBeenCalledWith('cast');
      expect(screen.getByRole('tabpanel')).toHaveTextContent('Cast body');
    });

    it('controlled: follows value and reports changes', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { rerender } = render(<Tabs aria-label="Steps" tabs={TABS} value="cool" onChange={onChange} />);
      await user.click(screen.getByRole('tab', { name: 'Cast' }));
      expect(onChange).toHaveBeenCalledWith('cast');
      expect(screen.getByRole('tab', { name: 'Cool' })).toHaveAttribute('aria-selected', 'true');
      rerender(<Tabs aria-label="Steps" tabs={TABS} value="cast" onChange={onChange} />);
      expect(screen.getByRole('tab', { name: 'Cast' })).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByRole('tabpanel')).toHaveTextContent('Cast body');
    });

    it('forwards the ref and attributes to the root, aria-label to the list', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<Tabs ref={ref} id="steps" data-x="1" aria-label="Steps" tabs={TABS} size="sm" />);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
      expect(ref.current).toHaveAttribute('id', 'steps');
      expect(ref.current).toHaveAttribute('data-x', '1');
      expect(ref.current).toHaveClass('ga-tabs', 'ga-tabs--sm');
      expect(ref.current).not.toHaveAttribute('aria-label');
      expect(ref.current!.querySelector('[role="tablist"]')).toHaveAttribute('aria-label', 'Steps');
    });
  });

  describe(`ToggleGroup (${mode})`, () => {
    const opts = ['Bold', { value: 'i', label: 'I', 'aria-label': 'Italic' }, { value: 'u', label: 'U', disabled: true, 'aria-label': 'Underline' }, 'Strike'];

    it('is a named group of toggle buttons', () => {
      render(<ToggleGroup aria-label="Marks" options={opts} defaultValue={['i']} />);
      const group = screen.getByRole('group', { name: 'Marks' });
      const btns = within(group).getAllByRole('button');
      expect(btns.map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false', 'false']);
      expect(btns.map((b) => b.getAttribute('data-state'))).toEqual(['off', 'on', 'off', 'off']);
      expect(screen.getByRole('button', { name: 'Italic' })).toBe(btns[1]);
      // One tab stop, on the first pressed option.
      expect(btns.map((b) => b.tabIndex)).toEqual([-1, 0, -1, -1]);
      expect(btns[2]).toBeDisabled();
    });

    it('multiple: toggles each option on its own, reporting values in option order', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<ToggleGroup aria-label="Marks" options={opts} onChange={onChange} />);
      await user.click(screen.getByRole('button', { name: 'Strike' }));
      await user.click(screen.getByRole('button', { name: 'Bold' }));
      await user.click(screen.getByRole('button', { name: 'Underline' }));
      await user.click(screen.getByRole('button', { name: 'Strike' }));
      expect(onChange.mock.calls).toEqual([[['Strike']], [['Bold', 'Strike']], [['Bold']]]);
      expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
    });

    it('single: pressing one releases the other; pressing it again releases it', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<ToggleGroup aria-label="Align" type="single" options={['Left', 'Center', 'Right']} defaultValue={['Left', 'Right']} onChange={onChange} />);
      const [l, c] = screen.getAllByRole('button');
      expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false']);
      await user.click(c);
      expect(c).toHaveAttribute('aria-pressed', 'true');
      expect(l).toHaveAttribute('aria-pressed', 'false');
      await user.click(c);
      expect(c).toHaveAttribute('aria-pressed', 'false');
      expect(onChange.mock.calls).toEqual([[['Center']], [[]]]);
    });

    it('arrow keys move focus (skipping disabled, wrapping); Space and Enter toggle', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<ToggleGroup aria-label="Marks" options={opts} onChange={onChange} />);
      const [b, i, , s] = screen.getAllByRole('button');
      await user.tab();
      expect(b).toHaveFocus();
      await user.keyboard('{ArrowRight}');
      expect(i).toHaveFocus();
      await user.keyboard('{ArrowRight}');
      expect(s).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      expect(b).toHaveFocus();
      await user.keyboard('{ArrowLeft}');
      expect(s).toHaveFocus();
      await user.keyboard('{Home}');
      expect(b).toHaveFocus();
      await user.keyboard('{End}');
      expect(s).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();
      expect(s.tabIndex).toBe(0);
      expect(b.tabIndex).toBe(-1);
      await user.keyboard(' ');
      await user.keyboard('{ArrowUp}');
      await user.keyboard('{ArrowUp}');
      expect(b).toHaveFocus();
      await user.keyboard('{Enter}');
      expect(onChange.mock.calls).toEqual([[['Strike']], [['Bold', 'Strike']]]);
    });

    it('roving focus keeps one tab stop', async () => {
      const user = userEvent.setup();
      render(<><ToggleGroup aria-label="Marks" options={opts} /><button type="button">After</button></>);
      await user.tab();
      await user.keyboard('{ArrowRight}');
      await user.tab();
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
      await user.tab({ shift: true });
      expect(screen.getByRole('button', { name: 'Italic' })).toHaveFocus();
    });

    it('controlled: follows value and reports changes', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { rerender } = render(<ToggleGroup aria-label="Marks" options={opts} value={['Bold']} onChange={onChange} />);
      await user.click(screen.getByRole('button', { name: 'Italic' }));
      expect(onChange).toHaveBeenCalledWith(['Bold', 'i']);
      expect(screen.getByRole('button', { name: 'Italic' })).toHaveAttribute('aria-pressed', 'false');
      rerender(<ToggleGroup aria-label="Marks" options={opts} value={['i']} onChange={onChange} />);
      expect(screen.getByRole('button', { name: 'Italic' })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'false');
    });

    it('submits one value per pressed option under the same name', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <form>
          <ToggleGroup aria-label="Marks" name="marks" options={opts} defaultValue={['Bold', 'Strike']} />
          <ToggleGroup aria-label="Align" name="align" type="single" options={['Left', 'Right']} />
        </form>
      );
      const form = container.querySelector('form')!;
      expect(formValues(form)).toEqual({ marks: ['Bold', 'Strike'] });
      await user.click(screen.getByRole('button', { name: 'Italic' }));
      await user.click(screen.getByRole('button', { name: 'Right' }));
      expect(formValues(form)).toEqual({ marks: ['Bold', 'i', 'Strike'], align: ['Right'] });
    });

    it('submits to a form elsewhere by id, and not while disabled', () => {
      const { container } = render(
        <>
          <form id="f" />
          <ToggleGroup aria-label="Marks" name="marks" form="f" options={opts} defaultValue={['Bold']} />
          <ToggleGroup aria-label="Off" name="off" form="f" options={opts} defaultValue={['Bold']} disabled />
        </>
      );
      expect(formValues(container.querySelector('form')!)).toEqual({ marks: ['Bold'] });
      const off = screen.getByRole('group', { name: 'Off' });
      expect(off).toHaveAttribute('aria-disabled', 'true');
      within(off).getAllByRole('button').forEach((b) => expect(b).toBeDisabled());
    });

    it('past eight pressed options, the extras get a matte fill', () => {
      const many = Array.from({ length: 10 }, (_, i) => 'o' + i);
      render(<ToggleGroup aria-label="Many" options={many} defaultValue={many} />);
      const btns = screen.getAllByRole('button');
      expect(btns.map((b) => b.classList.contains('is-matte'))).toEqual([false, false, false, false, false, false, false, false, true, true]);
    });

    it('forwards the ref and attributes to the group and takes the provider size', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<GalliumProvider size="sm"><ToggleGroup ref={ref} id="tg" data-x="1" aria-label="Marks" options={opts} /></GalliumProvider>);
      expect(ref.current).toBe(screen.getByRole('group', { name: 'Marks' }));
      expect(ref.current).toHaveAttribute('id', 'tg');
      expect(ref.current).toHaveAttribute('data-x', '1');
      expect(ref.current).toHaveClass('ga-tgroup--sm');
    });
  });

  describe(`Accordion (${mode})`, () => {
    it('wraps each header button in a level 3 heading, wired to a labelled region', () => {
      render(<Accordion items={ITEMS} defaultValue={['a']} />);
      const heads = screen.getAllByRole('heading', { level: 3 });
      expect(heads).toHaveLength(4);
      const btns = screen.getAllByRole('button');
      expect(btns.map((b) => b.getAttribute('aria-expanded'))).toEqual(['true', 'false', 'false', 'false']);
      btns.forEach((b, i) => {
        expect(heads[i]).toContainElement(b);
        const panel = document.getElementById(b.getAttribute('aria-controls')!)!;
        expect(panel).toHaveAttribute('role', 'region');
        expect(panel).toHaveAttribute('aria-labelledby', b.id);
      });
      const region = screen.getByRole('region', { name: 'Alloy' });
      expect(region).toBeVisible();
      expect(screen.getByText('Crucible body')).not.toBeVisible();
      expect(btns[1]).toBeDisabled();
      expect(btns[0]).toHaveAttribute('data-state', 'open');
    });

    it('headingLevel sets the heading level', () => {
      render(<Accordion items={ITEMS} headingLevel={5} />);
      expect(screen.getAllByRole('heading', { level: 5 })).toHaveLength(4);
      expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(0);
    });

    it('single: opening one closes the other; the open one closes again (collapsible)', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Accordion items={ITEMS} onChange={onChange} />);
      const [a, , c] = screen.getAllByRole('button');
      await user.click(a);
      expect(a).toHaveAttribute('aria-expanded', 'true');
      await user.click(c);
      expect(c).toHaveAttribute('aria-expanded', 'true');
      expect(a).toHaveAttribute('aria-expanded', 'false');
      await user.click(c);
      expect(c).toHaveAttribute('aria-expanded', 'false');
      expect(onChange.mock.calls).toEqual([[['a']], [['c']], [[]]]);
    });

    it('single, not collapsible: the open header is aria-disabled and stays open', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Accordion items={ITEMS} collapsible={false} defaultValue={['a']} onChange={onChange} />);
      const [a, , c] = screen.getAllByRole('button');
      expect(a).toHaveAttribute('aria-disabled', 'true');
      await user.click(a);
      expect(a).toHaveAttribute('aria-expanded', 'true');
      expect(onChange).not.toHaveBeenCalled();
      await user.click(c);
      expect(c).toHaveAttribute('aria-disabled', 'true');
      expect(a).not.toHaveAttribute('aria-disabled');
      expect(onChange.mock.calls).toEqual([[['c']]]);
    });

    it('multiple: each section opens and closes on its own', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Accordion items={ITEMS} type="multiple" defaultValue={['d']} onChange={onChange} />);
      const [a, b, c, d] = screen.getAllByRole('button');
      await user.click(c);
      await user.click(a);
      await user.click(b);
      expect([a, b, c, d].map((x) => x.getAttribute('aria-expanded'))).toEqual(['true', 'false', 'true', 'true']);
      await user.click(d);
      expect(onChange.mock.calls).toEqual([[['c', 'd']], [['a', 'c', 'd']], [['a', 'c']]]);
      expect(screen.getAllByRole('region')).toHaveLength(2);
    });

    it('arrow keys, Home and End move between headers, skipping disabled ones; Enter and Space toggle', async () => {
      const user = userEvent.setup();
      render(<Accordion items={ITEMS} type="multiple" />);
      const [a, , c, d] = screen.getAllByRole('button');
      await user.tab();
      expect(a).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      expect(c).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      expect(d).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      expect(a).toHaveFocus();
      await user.keyboard('{ArrowUp}');
      expect(d).toHaveFocus();
      await user.keyboard('{Home}');
      expect(a).toHaveFocus();
      await user.keyboard('{End}');
      expect(d).toHaveFocus();
      await user.keyboard('{Enter}');
      expect(d).toHaveAttribute('aria-expanded', 'true');
      await user.keyboard('{Home}');
      await user.keyboard(' ');
      expect(a).toHaveAttribute('aria-expanded', 'true');
      // Every enabled header is its own tab stop.
      await user.tab();
      expect(c).toHaveFocus();
    });

    it('controlled: follows value and reports changes', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { rerender } = render(<Accordion items={ITEMS} value={['a']} onChange={onChange} />);
      await user.click(screen.getByRole('button', { name: 'Crucible' }));
      expect(onChange).toHaveBeenCalledWith(['c']);
      expect(screen.getByRole('button', { name: 'Alloy' })).toHaveAttribute('aria-expanded', 'true');
      rerender(<Accordion items={ITEMS} value={['c']} onChange={onChange} />);
      expect(screen.getByRole('button', { name: 'Crucible' })).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('button', { name: 'Alloy' })).toHaveAttribute('aria-expanded', 'false');
    });

    it('forwards the ref and attributes to the root; one bead per header', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<Accordion ref={ref} id="acc" data-x="1" items={ITEMS} />);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
      expect(ref.current).toHaveAttribute('id', 'acc');
      expect(ref.current).toHaveAttribute('data-x', '1');
      expect(ref.current).toHaveClass('ga-acc');
      screen.getAllByRole('button').forEach((b) => expect(b.querySelectorAll('canvas.ga-metal')).toHaveLength(1));
    });
  });
}
