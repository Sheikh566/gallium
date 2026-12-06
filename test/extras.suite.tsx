// NumberInput, Skeleton, Avatar, Breadcrumbs, Pagination and Stepper: roles, keyboard, state and axe, in both modes.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { NumberInput, parseNumber } from '../src/components/NumberInput';
import { Skeleton } from '../src/components/Skeleton';
import { Avatar, initials } from '../src/components/Avatar';
import { Breadcrumbs } from '../src/components/Breadcrumbs';
import { Pagination, pageItems } from '../src/components/Pagination';
import { Stepper } from '../src/components/Stepper';
import { expectNoAxeViolations } from './a11y.suite';

export type Mode = 'webgl' | 'flat';

const crumbs = [
  { label: 'Home', href: '/' },
  { label: 'Lab', href: '/lab' },
  { label: 'Batches', href: '/lab/batches' },
  { label: 'Gallium', href: '/lab/batches/ga' },
  { label: 'Batch 31' }
];
const steps = [{ label: 'Weigh' }, { label: 'Melt', description: '29.8 °C' }, { label: 'Pour' }, { label: 'Cool' }];

function Kit() {
  return (
    <main>
      <h1>Extras</h1>
      <NumberInput label="Mass" defaultValue={12} min={0} max={100} hint="Grams" />
      <NumberInput label="Price" defaultValue={4.5} format={{ style: 'currency', currency: 'USD' }} locale="en-US" error="Too high" />
      <div aria-busy="true"><Skeleton lines={3} /><Skeleton variant="circle" width={40} /><Skeleton variant="rect" height={80} /></div>
      <Avatar alt="Ada Lovelace" status="online" />
      <Avatar alt="" name="Grace Hopper" size="sm" shape="rounded" status="busy" />
      <Avatar alt="Marie Curie" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" size={56} />
      <Breadcrumbs items={crumbs} maxItems={3} />
      <Pagination count={20} defaultPage={6} />
      <Pagination count={5} page={2} href={(n) => '?page=' + n} aria-label="Results pages" />
      <Stepper aria-label="Pour" steps={steps} current={2} onStepClick={() => {}} />
      <Stepper aria-label="Cooling" steps={steps} current={1} orientation="vertical" />
    </main>
  );
}

export function extrasSuite(mode: Mode) {
  const flat = mode === 'flat';

  describe(`extras: ${mode}`, () => {
    it('has no axe violations', async () => {
      const { container } = render(<Kit />);
      await expectNoAxeViolations(container);
    });

    it(flat ? 'marks every metal surface flat' : 'leaves metal surfaces live', async () => {
      const { container } = render(<Kit />);
      const metal = container.querySelectorAll('canvas.ga-metal');
      // Two avatar beads, two paginations, two steppers. Nothing else here is metal.
      expect(metal.length).toBe(6);
      await waitFor(() => expect(container.querySelectorAll('.ga-flat').length).toBe(flat ? metal.length : 0));
      metal.forEach((c) => expect(c).toHaveAttribute('aria-hidden', 'true'));
    });
  });

  describe(`NumberInput (${mode})`, () => {
    it('is a labelled spinbutton with value, min, max and text', () => {
      render(<NumberInput label="Mass" defaultValue={1234.5} min={0} max={5000} locale="en-US" format={{ style: 'unit', unit: 'kilogram' }} />);
      const sb = screen.getByRole('spinbutton', { name: 'Mass' }) as HTMLInputElement;
      expect(sb).toHaveAttribute('aria-valuenow', '1234.5');
      expect(sb).toHaveAttribute('aria-valuemin', '0');
      expect(sb).toHaveAttribute('aria-valuemax', '5000');
      expect(sb).toHaveAttribute('aria-valuetext', '1,234.5 kg');
      expect(sb).toHaveAttribute('inputmode', 'decimal');
      expect(sb.value).toBe('1,234.5 kg');
    });

    it('steps with the arrows, page keys, Home and End, and clamps', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<NumberInput label="Mass" defaultValue={5} min={0} max={30} step={2} onChange={onChange} />);
      const sb = screen.getByRole('spinbutton') as HTMLInputElement;
      sb.focus();
      await user.keyboard('{ArrowUp}');
      expect(sb).toHaveAttribute('aria-valuenow', '7');
      await user.keyboard('{ArrowDown}{ArrowDown}');
      expect(sb).toHaveAttribute('aria-valuenow', '3');
      await user.keyboard('{PageUp}');
      expect(sb).toHaveAttribute('aria-valuenow', '23');
      await user.keyboard('{PageUp}');
      expect(sb).toHaveAttribute('aria-valuenow', '30');
      await user.keyboard('{Home}');
      expect(sb).toHaveAttribute('aria-valuenow', '0');
      await user.keyboard('{ArrowDown}');
      expect(sb).toHaveAttribute('aria-valuenow', '0');
      await user.keyboard('{End}');
      expect(sb).toHaveAttribute('aria-valuenow', '30');
      expect(onChange.mock.calls.map((c) => c[0])).toEqual([7, 5, 3, 23, 30, 0, 30]);
    });

    it('steps decimals without floating-point drift', async () => {
      const user = userEvent.setup();
      render(<NumberInput label="Dose" defaultValue={0.1} step={0.1} />);
      const sb = screen.getByRole('spinbutton');
      sb.focus();
      await user.keyboard('{ArrowUp}{ArrowUp}');
      expect(sb).toHaveAttribute('aria-valuenow', '0.3');
    });

    it('parses typed text leniently, clamps and formats on blur', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<><NumberInput label="Price" max={2000} locale="en-US" format={{ style: 'currency', currency: 'USD' }} onChange={onChange} /><button>Next</button></>);
      const sb = screen.getByRole('spinbutton') as HTMLInputElement;
      await user.type(sb, '$1,234.5 ');
      expect(onChange).not.toHaveBeenCalled();
      await user.tab();
      expect(onChange).toHaveBeenLastCalledWith(1234.5);
      expect(sb.value).toBe('$1,234.50');
      await user.clear(sb);
      await user.type(sb, '9999');
      await user.keyboard('{Enter}');
      expect(onChange).toHaveBeenLastCalledWith(2000);
      expect(sb.value).toBe('$2,000.00');
      // Text with no number in it puts the last value back; empty text clears it.
      await user.clear(sb);
      await user.type(sb, 'abc');
      await user.tab();
      expect(sb.value).toBe('$2,000.00');
      await user.clear(sb);
      await user.tab();
      expect(onChange).toHaveBeenLastCalledWith(null);
      expect(sb).not.toHaveAttribute('aria-valuenow');
    });

    it('parses other locales and accounting signs', () => {
      expect(parseNumber('1.234,5 €', 'de-DE')).toBe(1234.5);
      expect(parseNumber('−3.5 dB', 'en-US')).toBe(-3.5);
      expect(parseNumber('(1,200)', 'en-US')).toBe(-1200);
      expect(parseNumber('45 %', 'en-US', { style: 'percent' })).toBeCloseTo(0.45);
      expect(parseNumber('kg', 'en-US')).toBeNaN();
    });

    it('has buttons outside the tab order that step and keep focus in the field', async () => {
      const user = userEvent.setup();
      render(<NumberInput label="Mass" defaultValue={1} max={2} />);
      const sb = screen.getByRole('spinbutton');
      const up = screen.getByRole('button', { name: 'Increase' }), down = screen.getByRole('button', { name: 'Decrease' });
      expect(up.tabIndex).toBe(-1);
      expect(down.tabIndex).toBe(-1);
      await user.tab();
      expect(sb).toHaveFocus();
      await user.tab();
      expect(sb).not.toHaveFocus();
      await user.click(up);
      expect(sb).toHaveAttribute('aria-valuenow', '2');
      expect(sb).toHaveFocus();
      expect(up).toBeDisabled();
      await user.click(down);
      expect(sb).toHaveAttribute('aria-valuenow', '1');
    });

    it('is controlled by value', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { rerender } = render(<NumberInput label="Mass" value={3} onChange={onChange} />);
      const sb = screen.getByRole('spinbutton') as HTMLInputElement;
      sb.focus();
      await user.keyboard('{ArrowUp}');
      expect(onChange).toHaveBeenCalledWith(4);
      expect(sb).toHaveAttribute('aria-valuenow', '3');
      rerender(<NumberInput label="Mass" value={8} onChange={onChange} />);
      expect(sb).toHaveAttribute('aria-valuenow', '8');
      expect(sb.value).toBe('8');
    });

    it('submits the raw number with a native form, including text typed but not yet committed', async () => {
      const user = userEvent.setup();
      render(<form data-testid="f"><NumberInput label="Mass" name="mass" defaultValue={1500} locale="en-US" /></form>);
      const form = screen.getByTestId('f') as HTMLFormElement;
      expect(new FormData(form).get('mass')).toBe('1500');
      const sb = screen.getByRole('spinbutton') as HTMLInputElement;
      expect(sb.value).toBe('1,500');
      expect(sb).not.toHaveAttribute('name');
      await user.clear(sb);
      await user.type(sb, '2,750.25');
      expect(new FormData(form).get('mass')).toBe('2750.25');
    });

    it('does not step when readOnly or disabled', async () => {
      const user = userEvent.setup();
      render(<><NumberInput label="A" defaultValue={1} readOnly /><NumberInput label="B" defaultValue={1} disabled /></>);
      const a = screen.getByRole('spinbutton', { name: 'A' });
      a.focus();
      await user.keyboard('{ArrowUp}');
      expect(a).toHaveAttribute('aria-valuenow', '1');
      expect(screen.getByRole('spinbutton', { name: 'B' })).toBeDisabled();
      screen.getAllByRole('button', { hidden: true }).forEach((b) => expect(b).toBeDisabled());
    });

    it('describes the field with its hint or error and forwards the ref to the input', () => {
      const ref = React.createRef<HTMLInputElement>();
      render(<NumberInput ref={ref} label="Mass" error="Enter a mass" />);
      const sb = screen.getByRole('spinbutton');
      expect(ref.current).toBe(sb);
      expect(sb).toHaveAttribute('aria-invalid', 'true');
      expect(sb).toHaveAccessibleDescription('Enter a mass');
    });
  });

  describe(`Skeleton (${mode})`, () => {
    it('is hidden from assistive technology and draws lines', () => {
      const ref = React.createRef<HTMLDivElement>();
      const { container } = render(<Skeleton ref={ref} lines={3} width="80%" data-testid="s" />);
      const s = screen.getByTestId('s');
      expect(ref.current).toBe(s);
      expect(s).toHaveAttribute('aria-hidden', 'true');
      expect(s).toHaveAttribute('data-animate');
      expect(s.style.width).toBe('80%');
      expect(container.querySelectorAll('.ga-skeleton__line').length).toBe(3);
    });

    it('sizes circles from width and can stop the shimmer', () => {
      render(<Skeleton variant="circle" width={48} animate={false} data-testid="s" />);
      const s = screen.getByTestId('s');
      expect(s.style.width).toBe('48px');
      expect(s.style.height).toBe('48px');
      expect(s).not.toHaveAttribute('data-animate');
      expect(s).toHaveAttribute('data-variant', 'circle');
    });
  });

  describe(`Avatar (${mode})`, () => {
    it('shows the image with its alt text', () => {
      render(<Avatar alt="Ada Lovelace" src="/ada.png" />);
      expect(screen.getByRole('img', { name: 'Ada Lovelace' }).tagName).toBe('IMG');
    });

    it('falls back to initials when the image fails, and retries a new src', () => {
      const { container, rerender } = render(<Avatar alt="Ada Lovelace" src="/missing.png" />);
      fireEvent.error(container.querySelector('img')!);
      const fb = screen.getByRole('img', { name: 'Ada Lovelace' });
      expect(fb.tagName).toBe('SPAN');
      expect(fb).toHaveTextContent('AL');
      expect(container.firstElementChild).toHaveAttribute('data-state', 'fallback');
      rerender(<Avatar alt="Ada Lovelace" src="/ada.png" />);
      expect(container.querySelector('img')).toBeInTheDocument();
    });

    it('takes initials from name, and is decorative with an empty alt', () => {
      const { container } = render(<Avatar alt="" name="Grace Brewster Hopper" />);
      expect(screen.queryByRole('img')).toBeNull();
      expect(container.textContent).toBe('GH');
      expect(initials('marie')).toBe('M');
      expect(initials('  ')).toBe('');
    });

    it('announces its status in words beside a bead', () => {
      const ref = React.createRef<HTMLSpanElement>();
      const { container } = render(<Avatar ref={ref} alt="Ada Lovelace" status="away" size="lg" />);
      expect(ref.current).toBe(container.firstElementChild);
      expect(ref.current).toHaveAttribute('data-status', 'away');
      expect(screen.getByText('Away')).toHaveClass('ga-avatar__sr');
      expect(container.querySelector('.ga-avatar__bead canvas.ga-metal')).toBeInTheDocument();
      expect(ref.current!.style.width).toBe('56px');
    });
  });

  describe(`Breadcrumbs (${mode})`, () => {
    it('is a navigation landmark with an ordered list and the current page last', () => {
      const ref = React.createRef<HTMLElement>();
      render(<Breadcrumbs ref={ref} items={crumbs} />);
      const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
      expect(ref.current).toBe(nav);
      const list = within(nav).getByRole('list');
      expect(list.tagName).toBe('OL');
      expect(within(list).getAllByRole('listitem').length).toBe(5);
      expect(within(nav).getAllByRole('link').length).toBe(4);
      const cur = within(nav).getByText('Batch 31');
      expect(cur).toHaveAttribute('aria-current', 'page');
      expect(cur.closest('a')).toBeNull();
    });

    it('collapses the middle into a button that expands and moves focus to the first revealed item', async () => {
      const user = userEvent.setup();
      render(<Breadcrumbs items={crumbs} maxItems={3} />);
      expect(screen.getAllByRole('link').map((l) => l.textContent)).toEqual(['Home', 'Gallium']);
      const more = screen.getByRole('button', { name: 'Show 2 more levels' });
      expect(more).toHaveAttribute('aria-expanded', 'false');
      more.focus();
      await user.keyboard('{Enter}');
      expect(screen.getAllByRole('link').map((l) => l.textContent)).toEqual(['Home', 'Lab', 'Batches', 'Gallium']);
      expect(screen.queryByRole('button')).toBeNull();
      expect(screen.getByRole('link', { name: 'Lab' })).toHaveFocus();
    });

    it('renders buttons for items with onClick and no href', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(<Breadcrumbs aria-label="Path" items={[{ label: 'Root', onClick }, { label: 'Here' }]} />);
      await user.click(screen.getByRole('button', { name: 'Root' }));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('navigation', { name: 'Path' })).toBeInTheDocument();
    });
  });

  describe(`Pagination (${mode})`, () => {
    it('computes pages with ellipses', () => {
      expect(pageItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
      expect(pageItems(1, 10)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 10]);
      expect(pageItems(6, 20)).toEqual([1, 'start-ellipsis', 5, 6, 7, 'end-ellipsis', 20]);
      expect(pageItems(20, 20)).toEqual([1, 'start-ellipsis', 16, 17, 18, 19, 20]);
      expect(pageItems(5, 10, 2, 2)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); // a gap of one shows the page
      expect(pageItems(10, 30, 2, 2)).toEqual([1, 2, 'start-ellipsis', 8, 9, 10, 11, 12, 'end-ellipsis', 29, 30]);
      expect(pageItems(1, 1)).toEqual([1]);
      expect(pageItems(1, 0)).toEqual([]);
    });

    it('is a navigation landmark with the current page marked', () => {
      const ref = React.createRef<HTMLElement>();
      render(<Pagination ref={ref} count={20} defaultPage={6} />);
      const nav = screen.getByRole('navigation', { name: 'Pagination' });
      expect(ref.current).toBe(nav);
      const cur = within(nav).getByRole('button', { name: 'Page 6' });
      expect(cur).toHaveAttribute('aria-current', 'page');
      expect(within(nav).getAllByRole('button').filter((b) => b.hasAttribute('aria-current')).length).toBe(1);
      expect(within(nav).getByRole('list')).toBeInTheDocument();
    });

    it('moves with previous, next and page buttons from the keyboard, uncontrolled', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Pagination count={3} onChange={onChange} />);
      const prev = screen.getByRole('button', { name: 'Previous page' }), next = screen.getByRole('button', { name: 'Next page' });
      expect(prev).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
      next.focus();
      await user.keyboard('{Enter}');
      expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
      await user.keyboard(' ');
      expect(screen.getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page');
      expect(next).toBeDisabled();
      await user.tab({ shift: true });
      expect(screen.getByRole('button', { name: 'Page 3' })).toHaveFocus();
      await user.tab({ shift: true });
      await user.keyboard('{Enter}');
      expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
      expect(onChange.mock.calls.map((c) => c[0])).toEqual([2, 3, 2]);
    });

    it('is controlled by page', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { rerender } = render(<Pagination count={10} page={4} onChange={onChange} />);
      await user.click(screen.getByRole('button', { name: 'Next page' }));
      expect(onChange).toHaveBeenCalledWith(5);
      expect(screen.getByRole('button', { name: 'Page 4' })).toHaveAttribute('aria-current', 'page');
      rerender(<Pagination count={10} page={9} onChange={onChange} />);
      expect(screen.getByRole('button', { name: 'Page 9' })).toHaveAttribute('aria-current', 'page');
    });

    it('renders links with href', () => {
      render(<Pagination count={5} page={1} href={(n) => '/batches?page=' + n} pageLabel={(n) => 'Batch page ' + n} />);
      expect(screen.getByRole('link', { name: 'Batch page 3' })).toHaveAttribute('href', '/batches?page=3');
      expect(screen.getByRole('link', { name: 'Batch page 1' })).toHaveAttribute('aria-current', 'page');
      const prev = screen.getByRole('link', { name: 'Previous page' });
      expect(prev).toHaveAttribute('aria-disabled', 'true');
      expect(prev).not.toHaveAttribute('href');
      expect(screen.getByRole('link', { name: 'Next page' })).toHaveAttribute('href', '/batches?page=2');
    });
  });

  describe(`Stepper (${mode})`, () => {
    it('is an ordered list with the current step marked and states on each step', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<Stepper ref={ref} aria-label="Pour" steps={steps} current={2} />);
      const list = screen.getByRole('list', { name: 'Pour' });
      expect(list.tagName).toBe('OL');
      const items = within(list).getAllByRole('listitem');
      expect(items.map((li) => li.getAttribute('data-state'))).toEqual(['complete', 'complete', 'current', 'upcoming']);
      expect(items[2]).toHaveAttribute('aria-current', 'step');
      expect(items.filter((li) => li.hasAttribute('aria-current')).length).toBe(1);
      expect(items[0]).toHaveTextContent('Weigh, completed');
      expect(ref.current).toHaveAttribute('data-orientation', 'horizontal');
      expect(ref.current!.contains(list)).toBe(true);
      expect(screen.queryByRole('button')).toBeNull();
    });

    it('makes completed steps buttons with onStepClick', async () => {
      const user = userEvent.setup();
      const onStepClick = vi.fn();
      render(<Stepper aria-label="Pour" steps={steps} current={2} onStepClick={onStepClick} orientation="vertical" />);
      const btns = screen.getAllByRole('button');
      expect(btns.length).toBe(2);
      await user.tab();
      expect(btns[0]).toHaveFocus();
      await user.tab();
      await user.keyboard('{Enter}');
      expect(onStepClick).toHaveBeenCalledWith(1);
      expect(screen.getByRole('list').closest('[data-orientation]')).toHaveAttribute('data-orientation', 'vertical');
    });

    it('marks every step complete when current is past the end', () => {
      const { rerender } = render(<Stepper aria-label="Pour" steps={steps} current={0} />);
      expect(screen.getAllByRole('listitem')[0]).toHaveAttribute('aria-current', 'step');
      rerender(<Stepper aria-label="Pour" steps={steps} current={4} />);
      expect(screen.getAllByRole('listitem').every((li) => li.getAttribute('data-state') === 'complete')).toBe(true);
      expect(screen.getAllByRole('listitem').some((li) => li.hasAttribute('aria-current'))).toBe(false);
    });
  });
}
