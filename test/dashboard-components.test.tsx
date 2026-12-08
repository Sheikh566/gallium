import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { installWebGL } from './gl';
import { DataTable, type DataTableColumn, type DataTableSort } from '../src/components/DataTable';
import { Combobox } from '../src/components/Combobox';
import { DateRangePicker, isValidISO, type DateRange } from '../src/components/DateRangePicker';
import { CommandPalette, type CommandItem } from '../src/components/CommandPalette';
import { Toaster, toast } from '../src/components/Toaster';
import { reset } from '../src/components/toastStore';
import { Dialog } from '../src/components/Dialog';
import { getActiveModal } from '../src/components/modal';
import { GalliumProvider } from '../src/provider';
import { expectNoAxeViolations } from './a11y.suite';

installWebGL(false);

interface Batch { id: string; name: string; mass: number; status: string }
const BATCHES: Batch[] = [
  { id: 'b1', name: 'Crucible', mass: 40, status: 'Sealed' },
  { id: 'b2', name: 'Anvil', mass: 120, status: 'Cooling' },
  { id: 'b3', name: 'Bellows', mass: 8, status: 'Pouring' }
];
const COLS: Array<DataTableColumn<Batch>> = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'mass', header: 'Mass', sortable: true, align: 'end' },
  { key: 'status', header: 'Status' },
  { key: 'actions', header: 'Actions', accessor: (r) => <button type="button">Open {r.name}</button>, pinned: 'end' }
];
const bodyNames = () => Array.from(document.querySelectorAll('tbody .ga-table__tr')).map((tr) => tr.querySelectorAll('td')[0].textContent);

describe('DataTable', () => {
  it('renders a captioned native table with column headers', async () => {
    const { container } = render(<DataTable caption="Batches" columns={COLS} data={BATCHES} />);
    const table = screen.getByRole('table', { name: 'Batches' });
    expect(table).toHaveClass('ga-table');
    expect(container.firstChild).toHaveClass('ga-table-wrap');
    expect(within(table).getAllByRole('columnheader')).toHaveLength(4);
    expect(screen.getByRole('columnheader', { name: 'Actions' })).toHaveClass('ga-table__pin-end');
    expect(screen.getByRole('columnheader', { name: 'Status' })).not.toHaveAttribute('aria-sort');
    expect(bodyNames()).toEqual(['Crucible', 'Anvil', 'Bellows']);
    await expectNoAxeViolations(container);
  });

  it('sorts on the client, cycling ascending, descending and unsorted, with aria-sort', async () => {
    const user = userEvent.setup();
    render(<DataTable caption="Batches" columns={COLS} data={BATCHES} />);
    const th = screen.getByRole('columnheader', { name: 'Mass' });
    expect(th).toHaveAttribute('aria-sort', 'none');
    const btn = within(th).getByRole('button', { name: 'Mass' });
    await user.click(btn);
    expect(th).toHaveAttribute('aria-sort', 'ascending');
    expect(bodyNames()).toEqual(['Bellows', 'Crucible', 'Anvil']);
    await user.click(btn);
    expect(th).toHaveAttribute('aria-sort', 'descending');
    expect(bodyNames()).toEqual(['Anvil', 'Crucible', 'Bellows']);
    await user.click(btn);
    expect(th).toHaveAttribute('aria-sort', 'none');
    expect(bodyNames()).toEqual(['Crucible', 'Anvil', 'Bellows']);
    await user.click(screen.getByRole('button', { name: 'Name' }));
    expect(bodyNames()).toEqual(['Anvil', 'Bellows', 'Crucible']);
  });

  it('leaves server-side sorting to manualSort', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    const { rerender } = render(<DataTable caption="Batches" columns={COLS} data={BATCHES} sort={null} onSortChange={onSortChange} manualSort />);
    await user.click(screen.getByRole('button', { name: 'Mass' }));
    expect(onSortChange).toHaveBeenCalledWith({ key: 'mass', direction: 'asc' });
    expect(bodyNames()).toEqual(['Crucible', 'Anvil', 'Bellows']);
    const sort: DataTableSort = { key: 'mass', direction: 'asc' };
    rerender(<DataTable caption="Batches" columns={COLS} data={BATCHES} sort={sort} onSortChange={onSortChange} manualSort />);
    expect(screen.getByRole('columnheader', { name: 'Mass' })).toHaveAttribute('aria-sort', 'ascending');
    expect(bodyNames()).toEqual(['Crucible', 'Anvil', 'Bellows']);
    await user.click(screen.getByRole('button', { name: 'Mass' }));
    expect(onSortChange).toHaveBeenLastCalledWith({ key: 'mass', direction: 'desc' });
  });

  it('selects rows, shows an indeterminate select-all and bulk actions', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(<DataTable caption="Batches" columns={COLS} data={BATCHES} selectable onSelectionChange={onSelectionChange}
      bulkActions={(ids, clear) => <button type="button" onClick={clear}>Delete {ids.length}</button>} toolbar={<span>Filters</span>} />);
    const all = screen.getByRole('checkbox', { name: 'Select all rows' }) as HTMLInputElement;
    expect(screen.queryByRole('button', { name: /Delete/ })).toBeNull();
    expect(document.querySelector('.ga-table-toolbar')).toHaveTextContent('Filters');
    await user.click(screen.getByRole('checkbox', { name: 'Select row b2' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['b2']);
    expect(all.indeterminate).toBe(true);
    expect(all.checked).toBe(false);
    expect(document.querySelector('[data-row-id="b2"]')).toHaveClass('is-selected');
    expect(screen.getByRole('button', { name: 'Delete 1' })).toBeInTheDocument();
    await user.click(all);
    expect(onSelectionChange).toHaveBeenLastCalledWith(['b2', 'b1', 'b3']);
    expect(all.checked).toBe(true);
    expect(all.indeterminate).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Delete 3' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith([]);
    expect(screen.queryByRole('button', { name: /Delete/ })).toBeNull();
    await user.click(screen.getByRole('checkbox', { name: 'Select row b1' }));
    await user.click(all);
    expect(onSelectionChange).toHaveBeenLastCalledWith(['b1', 'b2', 'b3']);
    await user.click(all);
    expect(onSelectionChange).toHaveBeenLastCalledWith([]);
  });

  it('calls onRowClick for the row but not for its controls', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(<DataTable caption="Batches" columns={COLS} data={BATCHES} onRowClick={onRowClick} />);
    const row = document.querySelector('[data-row-id="b3"]') as HTMLElement;
    await user.click(within(row).getByText('Pouring'));
    expect(onRowClick).toHaveBeenCalledWith(BATCHES[2], 'b3');
    await user.click(screen.getByRole('button', { name: 'Open Anvil' }));
    expect(onRowClick).toHaveBeenCalledTimes(1);
    row.focus();
    fireEvent.keyDown(row, { key: 'Enter' });
    expect(onRowClick).toHaveBeenCalledTimes(2);
  });

  it('shows busy skeleton rows while loading, and an empty state', () => {
    const { rerender } = render(<DataTable caption="Batches" columns={COLS} data={BATCHES} loading loadingRows={3} />);
    const table = screen.getByRole('table');
    expect(table).toHaveAttribute('aria-busy', 'true');
    expect(document.querySelectorAll('.ga-table__loading')).toHaveLength(3);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    rerender(<DataTable caption="Batches" columns={COLS} data={[]} />);
    expect(table).not.toHaveAttribute('aria-busy');
    expect(document.querySelector('.ga-table__empty')).toHaveTextContent('No results');
    expect(document.querySelector('.ga-table__empty')).toHaveAttribute('colspan', '4');
    rerender(<DataTable caption="Batches" columns={COLS} data={[]} emptyState="No batches yet" />);
    expect(screen.getByText('No batches yet')).toHaveClass('ga-table__empty');
  });

  it('renders the pagination footer', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<DataTable caption="Batches" columns={COLS} data={BATCHES} pagination={{ page: 2, pageCount: 5, onPageChange, summary: '4–6 of 15' }} />);
    const footer = document.querySelector('.ga-table__footer') as HTMLElement;
    expect(footer).toHaveTextContent('4–6 of 15');
    expect(within(footer).getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    await user.click(within(footer).getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('takes sticky and compact classes, and density from the provider', () => {
    const { rerender } = render(<DataTable caption="B" columns={COLS} data={BATCHES} stickyHeader density="compact" />);
    expect(screen.getByRole('table')).toHaveClass('ga-table--sticky', 'ga-table--compact');
    rerender(<DataTable caption="B" columns={COLS} data={BATCHES} />);
    expect(screen.getByRole('table')).not.toHaveClass('ga-table--sticky');
    expect(screen.getByRole('table')).not.toHaveClass('ga-table--compact');
    rerender(<GalliumProvider density="compact"><DataTable caption="B" columns={COLS} data={BATCHES} /></GalliumProvider>);
    expect(screen.getByRole('table')).toHaveClass('ga-table--compact');
  });

  it('virtualizes 200 rows into a window with spacers', () => {
    const data = Array.from({ length: 200 }, (_, i) => ({ id: 'r' + i, name: 'Row ' + i, mass: i, status: 'ok' }));
    render(<DataTable caption="Many" columns={COLS} data={data} virtualize={{ rowHeight: 40, overscan: 2, maxHeight: 400 }} />);
    const table = screen.getByRole('table');
    expect(table).toHaveAttribute('aria-rowcount', '201');
    let rows = document.querySelectorAll('tbody tr[data-row-id]');
    expect(rows.length).toBe(12);
    expect(rows[0]).toHaveAttribute('aria-rowindex', '2');
    const spacers = () => Array.from(document.querySelectorAll('.ga-table__spacer td')).map((td) => (td as HTMLElement).style.height);
    expect(spacers()).toEqual([(188 * 40) + 'px']);
    const sc = document.querySelector('.ga-table-scroll') as HTMLElement;
    expect(sc).toHaveAttribute('role', 'region');
    act(() => { sc.scrollTop = 4000; fireEvent.scroll(sc); });
    rows = document.querySelectorAll('tbody tr[data-row-id]');
    expect(rows[0]).toHaveAttribute('data-row-id', 'r98');
    expect(rows.length).toBe(14);
    expect(spacers()).toEqual([(98 * 40) + 'px', (88 * 40) + 'px']);
  });

  it('re-renders a virtualized table only when the row window changes', () => {
    const data = Array.from({ length: 200 }, (_, i) => ({ id: 'r' + i, name: 'Row ' + i, mass: i, status: 'ok' }));
    let cells = 0;
    const columns = [{ key: 'name', header: 'Name', accessor: (row: { name: string }) => { cells++; return row.name; } }];
    render(<DataTable caption="Many" columns={columns} data={data} virtualize={{ rowHeight: 40, overscan: 0, maxHeight: 400 }} />);
    const sc = document.querySelector('.ga-table-scroll') as HTMLElement;
    const ids = () => Array.from(document.querySelectorAll('tbody tr[data-row-id]')).map((tr) => tr.getAttribute('data-row-id'));
    act(() => { sc.scrollTop = 4010; fireEvent.scroll(sc); });
    expect(ids()).toEqual(Array.from({ length: 11 }, (_, i) => 'r' + (100 + i)));
    const before = cells;
    act(() => { sc.scrollTop = 4030; fireEvent.scroll(sc); });
    expect(cells).toBe(before);
    act(() => { sc.scrollTop = 4040; fireEvent.scroll(sc); });
    expect(ids()).toEqual(Array.from({ length: 10 }, (_, i) => 'r' + (101 + i)));
  });

  it('keeps sorting on the client when onSortChange only listens', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    render(<DataTable caption="Batches" columns={COLS} data={BATCHES} onSortChange={onSortChange} />);
    const th = screen.getByRole('columnheader', { name: 'Mass' });
    await user.click(within(th).getByRole('button', { name: 'Mass' }));
    expect(onSortChange).toHaveBeenCalledWith({ key: 'mass', direction: 'asc' });
    expect(th).toHaveAttribute('aria-sort', 'ascending');
    expect(bodyNames()).toEqual(['Bellows', 'Crucible', 'Anvil']);
    await user.click(within(th).getByRole('button', { name: 'Mass' }));
    expect(th).toHaveAttribute('aria-sort', 'descending');
    expect(bodyNames()).toEqual(['Anvil', 'Crucible', 'Bellows']);
  });

  it('manualSort keeps the order the data arrives in', () => {
    render(<DataTable caption="Batches" columns={COLS} data={BATCHES} sort={{ key: 'mass', direction: 'asc' }} manualSort />);
    expect(screen.getByRole('columnheader', { name: 'Mass' })).toHaveAttribute('aria-sort', 'ascending');
    expect(bodyNames()).toEqual(['Crucible', 'Anvil', 'Bellows']);
  });

  it('moves focus to the scroll region when windowing unmounts the focused row', () => {
    const data = Array.from({ length: 200 }, (_, i) => ({ id: 'r' + i, name: 'Row ' + i, mass: i, status: 'ok' }));
    render(<DataTable caption="Many" columns={COLS} data={data} selectable virtualize={{ rowHeight: 40, overscan: 2, maxHeight: 400 }} />);
    const sc = document.querySelector('.ga-table-scroll') as HTMLElement;
    expect(sc).toHaveAttribute('tabindex', '0');
    const box = screen.getByRole('checkbox', { name: 'Select row r1' });
    act(() => { box.focus(); });
    expect(box).toHaveFocus();
    act(() => { sc.scrollTop = 120; fireEvent.scroll(sc); });
    expect(box).toHaveFocus();
    act(() => { sc.scrollTop = 4000; fireEvent.scroll(sc); });
    expect(box.isConnected).toBe(false);
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement).toBe(sc);
  });

  it('pins columns to the start or the end', () => {
    const cols: Array<DataTableColumn<Batch>> = [{ key: 'name', header: 'Name', pinned: 'start' }, ...COLS.slice(1)];
    render(<DataTable caption="Batches" columns={cols} data={BATCHES} loading={false} />);
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveClass('ga-table__pin-start');
    expect(screen.getByRole('columnheader', { name: 'Name' })).not.toHaveClass('ga-table__pin-end');
    expect(screen.getByRole('cell', { name: 'Crucible' })).toHaveClass('ga-table__pin-start');
    expect(screen.getByRole('columnheader', { name: 'Actions' })).toHaveClass('ga-table__pin-end');
  });
});

const METALS = ['Gallium', 'Indium', 'Tin', { value: 'bi', label: 'Bismuth', hint: 'Bi' }, { value: 'pb', label: 'Lead', disabled: true }];

describe('Combobox', () => {
  it('filters as you type and picks with the keyboard (single)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<Combobox label="Metal" options={METALS} onChange={onChange} hint="Pick one" />);
    const input = screen.getByRole('combobox', { name: 'Metal' });
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).toHaveAttribute('aria-autocomplete', 'list');
    await user.type(input, 'IU');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    const opts = screen.getAllByRole('option');
    expect(opts.map((o) => o.textContent)).toEqual(['Gallium', 'Indium']);
    expect(input).toHaveAttribute('aria-activedescendant', opts[0].id);
    expect(opts[0]).toHaveClass('is-active');
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[1].id);
    await user.keyboard('{Home}');
    expect(screen.getAllByRole('option')[0]).toHaveClass('is-active');
    await user.keyboard('{End}');
    expect(screen.getAllByRole('option')[1]).toHaveClass('is-active');
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('Indium');
    expect(input).toHaveValue('Indium');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{ArrowDown}');
    expect(screen.getAllByRole('option')).toHaveLength(5);
    expect(screen.getByRole('option', { name: 'Indium' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'Indium' })).toHaveClass('is-active', 'is-selected');
    await user.keyboard('{Escape}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await expectNoAxeViolations(container);
  });

  it('skips disabled options and shows an empty message', async () => {
    const user = userEvent.setup();
    render(<Combobox label="Metal" options={METALS} emptyText="No metal" />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{End}');
    expect(screen.getByRole('option', { name: /Bismuth/ })).toHaveClass('is-active');
    expect(screen.getByRole('option', { name: 'Lead' })).toHaveAttribute('aria-disabled', 'true');
    await user.type(input, 'zz');
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByText('No metal')).toHaveClass('ga-combo__empty');
  });

  it('picks several values as tags; Backspace removes the last', async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(<Combobox label="Metals" options={METALS} multiple defaultValues={['Tin']} onValuesChange={onValuesChange} />);
    const input = screen.getByRole('combobox');
    expect(document.querySelectorAll('.ga-combo__tag')).toHaveLength(1);
    await user.click(input);
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
    await user.type(input, 'gal{Enter}');
    expect(onValuesChange).toHaveBeenLastCalledWith(['Tin', 'Gallium']);
    expect(input).toHaveValue('');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(Array.from(document.querySelectorAll('.ga-combo__tag')).map((t) => t.getAttribute('data-value'))).toEqual(['Tin', 'Gallium']);
    await user.keyboard('{Backspace}');
    expect(onValuesChange).toHaveBeenLastCalledWith(['Tin']);
    await user.click(screen.getByRole('button', { name: 'Remove Tin' }));
    expect(onValuesChange).toHaveBeenLastCalledWith([]);
    expect(document.querySelectorAll('.ga-combo__tag')).toHaveLength(0);
  });

  it('supports async search with filter={false}, loading and renderOption', async () => {
    const user = userEvent.setup();
    function Async() {
      const [q, setQ] = React.useState('');
      const [loading, setLoading] = React.useState(false);
      const opts = q ? [{ value: 'srv-' + q, label: 'Server ' + q }] : [];
      return <Combobox label="Search" options={opts} filter={false} loading={loading} inputValue={q}
        onInputChange={(v) => { setQ(v); setLoading(v === 'wait'); }}
        renderOption={(o, s) => <span data-testid="custom">{o.label}{s.active ? ' (active)' : ''}</span>} />;
    }
    render(<Async />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'wait');
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(document.querySelector('.ga-combo__loading')).toBeInTheDocument();
    await user.clear(input);
    await user.type(input, 'xyz');
    expect(screen.queryByText('Loading')).toBeNull();
    expect(screen.getByTestId('custom')).toHaveTextContent('Server xyz (active)');
  });

  it('submits hidden inputs, blocks a required empty submit, and resets', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(<form onSubmit={onSubmit}>
      <Combobox label="Metal" name="metal" options={METALS} defaultValue="Tin" clearable required />
      <Combobox label="Metals" name="metals" options={METALS} multiple defaultValues={['Tin', 'bi']} />
      <button type="reset">Reset</button>
    </form>);
    const form = document.querySelector('form')!;
    const single = screen.getByRole('combobox', { name: 'Metal' }) as HTMLInputElement;
    expect(single).toHaveValue('Tin');
    let fd = new FormData(form);
    expect(fd.get('metal')).toBe('Tin');
    expect(fd.getAll('metals')).toEqual(['Tin', 'bi']);
    expect(single.validity.valid).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Clear selection' }));
    fd = new FormData(form);
    expect(fd.get('metal')).toBe('');
    expect(single.validity.valid).toBe(false);
    expect(form.checkValidity()).toBe(false);
    await user.click(single);
    await user.type(single, 'bis{Enter}');
    expect(new FormData(form).get('metal')).toBe('bi');
    expect(single).toHaveValue('Bismuth');
    expect(single.validity.valid).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(new FormData(form).get('metal')).toBe('Tin'));
    expect(single).toHaveValue('Tin');
  });
});

describe('DateRangePicker', () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] as any }); vi.setSystemTime(new Date(2026, 11, 7, 12)); });
  afterEach(() => { vi.useRealTimers(); });

  it('picks one date in single mode and shows it in the trigger', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<DateRangePicker label="Pour date" mode="single" locale="en-US" onChange={onChange} />);
    const trigger = screen.getByRole('button', { name: /Pour date/ });
    expect(trigger).toHaveTextContent('Choose a date');
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const grid = screen.getByRole('grid', { name: 'December 2026' });
    const today = within(grid).getByRole('button', { name: 'Monday, December 7, 2026' });
    expect(today).toHaveFocus();
    expect(today).toHaveClass('is-today');
    expect(today).toHaveAttribute('aria-current', 'date');
    expect(within(grid).getAllByRole('columnheader')[0]).toHaveTextContent('Sun');
    await expectNoAxeViolations(container);
    await user.click(within(grid).getByRole('button', { name: 'Thursday, December 10, 2026' }));
    expect(onChange).toHaveBeenCalledWith('2026-12-10');
    expect(trigger).toHaveTextContent('Dec 10, 2026');
    expect(trigger).toHaveFocus();
    expect(screen.queryByRole('grid')).toBeNull();
  });

  it('picks a range in two steps, highlighting the days between', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker label="Window" locale="en-US" weekStartsOn={1} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /Window/ }));
    expect(screen.getAllByRole('columnheader')[0]).toHaveTextContent('Mon');
    const day = (d: number) => document.querySelector(`[data-date="2026-12-${String(d).padStart(2, '0')}"]`) as HTMLElement;
    await user.click(day(12));
    expect(screen.getByText('Choose an end date')).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
    await user.click(day(4));
    expect(onChange).toHaveBeenCalledWith({ start: '2026-12-04', end: '2026-12-12' });
    await user.click(screen.getByRole('button', { name: /Window/ }));
    expect(day(4)).toHaveClass('is-range-start', 'is-selected');
    expect(day(12)).toHaveClass('is-range-end', 'is-selected');
    expect(day(8)).toHaveClass('is-in-range');
    expect(day(3)).not.toHaveClass('is-in-range');
    expect(day(1)).not.toHaveClass('is-outside');
    expect(document.querySelector('[data-date="2026-11-30"]')).toHaveClass('is-outside');
  });

  it('applies presets', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker label="Window" locale="en-US" presets onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /Window/ }));
    await user.click(screen.getByRole('button', { name: 'Last 7 days' }));
    expect(onChange).toHaveBeenCalledWith({ start: '2026-12-01', end: '2026-12-07' });
    await user.click(screen.getByRole('button', { name: /Window/ }));
    expect(screen.getByRole('button', { name: 'Last 7 days' })).toHaveClass('is-active');
    expect(screen.getByRole('button', { name: 'Last 7 days' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'This month' }));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-01', end: '2026-12-07' });
    render(<DateRangePicker label="Custom" presets={[{ label: 'Q1', value: { start: '2026-01-01', end: '2026-03-31' } }]} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /Custom/ }));
    await user.click(screen.getByRole('button', { name: 'Q1' }));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-01-01', end: '2026-03-31' });
  });

  it('moves through the grid with arrows, Page Up/Down, Home/End, and Escape returns focus', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker label="Pour date" mode="single" locale="en-US" defaultValue="2026-03-15" onChange={onChange} />);
    const trigger = screen.getByRole('button', { name: /Pour date/ });
    await user.click(trigger);
    const focused = () => (document.activeElement as HTMLElement).getAttribute('data-date');
    expect(focused()).toBe('2026-03-15');
    await user.keyboard('{ArrowRight}');
    expect(focused()).toBe('2026-03-16');
    await user.keyboard('{ArrowDown}');
    expect(focused()).toBe('2026-03-23');
    await user.keyboard('{ArrowUp}{ArrowLeft}');
    expect(focused()).toBe('2026-03-15');
    await user.keyboard('{PageDown}');
    expect(focused()).toBe('2026-04-15');
    expect(screen.getByRole('grid', { name: 'April 2026' })).toBeInTheDocument();
    await user.keyboard('{PageUp}{PageUp}');
    expect(focused()).toBe('2026-02-15');
    await user.keyboard('{Home}');
    expect(focused()).toBe('2026-02-15');
    await user.keyboard('{End}');
    expect(focused()).toBe('2026-02-21');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('grid')).toBeNull();
    expect(trigger).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
    await user.click(trigger);
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onChange).toHaveBeenCalledWith('2026-03-16');
  });

  it('disables days outside min and max', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker label="Pour date" mode="single" min="2026-12-05" max="2026-12-20" onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /Pour date/ }));
    const early = document.querySelector('[data-date="2026-12-04"]') as HTMLElement;
    expect(early).toHaveAttribute('aria-disabled', 'true');
    expect(document.querySelector('[data-date="2026-12-21"]')).toHaveAttribute('aria-disabled', 'true');
    expect(document.querySelector('[data-date="2026-12-05"]')).not.toHaveAttribute('aria-disabled');
    await user.click(early);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
  });

  it('submits the value and restores the default on reset', async () => {
    const user = userEvent.setup();
    render(<form>
      <DateRangePicker label="Window" name="window" defaultValue={{ start: '2026-12-01', end: '2026-12-03' }} />
      <DateRangePicker label="Day" name="day" mode="single" required />
      <button type="reset">Reset</button>
    </form>);
    const form = document.querySelector('form')!;
    let fd = new FormData(form);
    expect(fd.get('window')).toBe('2026-12-01/2026-12-03');
    expect(fd.get('windowStart')).toBe('2026-12-01');
    expect(fd.get('windowEnd')).toBe('2026-12-03');
    expect(fd.get('day')).toBe('');
    expect(form.checkValidity()).toBe(false);
    await user.click(screen.getByRole('button', { name: /Window/ }));
    await user.click(document.querySelector('[data-date="2026-12-10"]') as HTMLElement);
    await user.click(document.querySelector('[data-date="2026-12-14"]') as HTMLElement);
    fd = new FormData(form);
    expect(fd.get('window')).toBe('2026-12-10/2026-12-14');
    await user.click(screen.getByRole('button', { name: /^Day/ }));
    await user.click(document.querySelector('[data-date="2026-12-09"]') as HTMLElement);
    expect(new FormData(form).get('day')).toBe('2026-12-09');
    expect(form.checkValidity()).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(new FormData(form).get('window')).toBe('2026-12-01/2026-12-03'));
    expect(new FormData(form).get('day')).toBe('');
  });

  it('treats impossible calendar dates as empty: never shown, never submitted', async () => {
    expect(isValidISO('2026-02-28')).toBe(true);
    expect(isValidISO('2024-02-29')).toBe(true);
    expect(isValidISO('2026-02-29')).toBe(false);
    expect(isValidISO('2026-02-31')).toBe(false);
    expect(isValidISO('2026-13-01')).toBe(false);
    expect(isValidISO('2026-2-1')).toBe(false);
    expect(isValidISO(null)).toBe(false);
    const { rerender } = render(<form>
      <DateRangePicker label="Day" name="day" mode="single" locale="en-US" defaultValue="2026-02-31" />
      <DateRangePicker label="Window" name="window" locale="en-US" value={{ start: '2026-02-31', end: '2026-03-05' }} onChange={() => {}} />
    </form>);
    const form = document.querySelector('form')!;
    const day = screen.getByRole('button', { name: /^Day/ });
    expect(day).not.toHaveTextContent(/Mar/);
    expect(day).toHaveTextContent('Choose a date');
    expect(screen.getByRole('button', { name: /^Window/ })).toHaveTextContent('Choose a date range');
    let fd = new FormData(form);
    expect(fd.get('day')).toBe('');
    expect(fd.get('window')).toBe('');
    expect(fd.get('windowStart')).toBe('');
    rerender(<form>
      <DateRangePicker label="Day" name="day" mode="single" locale="en-US" value="2026-02-31" onChange={() => {}} />
      <DateRangePicker label="Window" name="window" locale="en-US" value={{ start: '2026-02-28', end: '2026-03-05' }} onChange={() => {}} />
    </form>);
    fd = new FormData(form);
    expect(fd.get('day')).toBe('');
    expect(screen.getByRole('button', { name: /^Day/ })).not.toHaveTextContent(/Mar 3/);
    expect(fd.get('window')).toBe('2026-02-28/2026-03-05');
  });

  it('disables presets outside min and max, and never commits them', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<form>
      <DateRangePicker label="Window" name="window" locale="en-US" presets min="2026-12-01" onChange={onChange} />
    </form>);
    const form = document.querySelector('form')!;
    await user.click(screen.getByRole('button', { name: /Window/ }));
    const last30 = screen.getByRole('button', { name: 'Last 30 days' });
    expect(last30).toBeDisabled();
    await user.click(last30);
    fireEvent.click(last30);
    expect(onChange).not.toHaveBeenCalled();
    expect(new FormData(form).get('window')).toBe('');
    expect(screen.getByRole('button', { name: 'Last 7 days' })).not.toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Last 7 days' }));
    expect(onChange).toHaveBeenCalledWith({ start: '2026-12-01', end: '2026-12-07' });
    expect(new FormData(form).get('window')).toBe('2026-12-01/2026-12-07');
  });

  it('disables custom and single-mode presets past max', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker label="Day" mode="single" presets max="2026-12-06" onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /Day/ }));
    expect(screen.getByRole('button', { name: 'Today' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Yesterday' }));
    expect(onChange).toHaveBeenCalledWith('2026-12-06');
    render(<DateRangePicker label="Custom" presets={[{ label: 'Late November', value: { start: '2026-11-25', end: '2026-11-30' } },
      { label: 'Bad', value: { start: '2026-02-31', end: '2026-03-02' } }]} min="2026-12-01" onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /Custom/ }));
    expect(screen.getByRole('button', { name: 'Late November' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Bad' })).toBeDisabled();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('fails form validation for a controlled value outside min and max', () => {
    const { rerender } = render(<form>
      <DateRangePicker label="Day" name="day" mode="single" locale="en-US" min="2026-12-01" value="2026-11-30" onChange={() => {}} />
    </form>);
    const form = document.querySelector('form')!;
    const native = document.querySelector('input[name="day"]') as HTMLInputElement;
    expect(form.checkValidity()).toBe(false);
    expect(native.validationMessage).toBe('Choose Dec 1, 2026 or later.');
    expect(screen.getByRole('button', { name: /^Day/ })).toHaveAttribute('aria-invalid', 'true');
    rerender(<form>
      <DateRangePicker label="Day" name="day" mode="single" locale="en-US" min="2026-12-01" max="2026-12-20" value="2026-12-21" onChange={() => {}} />
    </form>);
    expect(native.validationMessage).toBe('Choose Dec 20, 2026 or earlier.');
    rerender(<form>
      <DateRangePicker label="Day" name="day" mode="single" locale="en-US" min="2026-12-01" max="2026-12-20" value="2026-12-10" onChange={() => {}} />
    </form>);
    expect(form.checkValidity()).toBe(true);
    expect(screen.getByRole('button', { name: /^Day/ })).not.toHaveAttribute('aria-invalid');
  });

  it('types value and onChange by mode', () => {
    const single: (next: string | null) => void = vi.fn();
    const ranged: (next: DateRange) => void = vi.fn();
    render(<>
      <DateRangePicker label="A" mode="single" value="2026-12-01" onChange={single} />
      <DateRangePicker label="B" value={{ start: null, end: null }} onChange={ranged} />
      <DateRangePicker label="C" mode="range" onChange={(r) => { const s: string | null = r.start; void s; }} />
      <DateRangePicker label="D" mode="single" onChange={(d) => { const s: string | null = d; void s; }} />
    </>);
    // @ts-expect-error single mode does not call a DateRange handler
    void <DateRangePicker label="E" mode="single" onChange={ranged} />;
    // @ts-expect-error range mode does not call a string handler
    void <DateRangePicker label="F" onChange={single} />;
    // @ts-expect-error single mode takes an ISO string, not a DateRange
    void <DateRangePicker label="G" mode="single" value={{ start: null, end: null }} />;
    expect(screen.getAllByRole('button', { name: /^[ABCD]/ })).toHaveLength(4);
  });

  it('accepts a controlled value', () => {
    const v: DateRange = { start: '2026-01-02', end: '2026-01-09' };
    render(<DateRangePicker label="Window" locale="en-US" value={v} onChange={() => {}} />);
    expect(screen.getByRole('button', { name: /Window/ })).toHaveTextContent(/Jan 2.*9, 2026/);
  });
});

describe('CommandPalette', () => {
  function items(spy: (id: string) => void): CommandItem[] {
    return [
      { id: 'new', label: 'New batch', group: 'Batches', shortcut: '⌘ N', onSelect: () => spy('new') },
      { id: 'seal', label: 'Seal batch', group: 'Batches', keywords: ['close'], description: 'Seal the open batch', onSelect: () => spy('seal') },
      { id: 'theme', label: 'Toggle theme', group: 'Settings', onSelect: () => spy('theme') },
      { id: 'off', label: 'Archive everything', group: 'Settings', disabled: true, onSelect: () => spy('off') }
    ];
  }

  it('opens with Cmd+K and Ctrl+K, focusing the search', async () => {
    const user = userEvent.setup();
    render(<><button type="button">Start</button><CommandPalette items={items(() => {})} /></>);
    expect(screen.queryByRole('dialog')).toBeNull();
    screen.getByRole('button', { name: 'Start' }).focus();
    await user.keyboard('{Meta>}k{/Meta}');
    const dlg = screen.getByRole('dialog', { name: 'Command palette' });
    expect(dlg).toHaveClass('ga-cmd');
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(getActiveModal()).toBe(dlg);
    await user.keyboard('{Control>}k{/Control}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Start' })).toHaveFocus();
    expect(getActiveModal()).toBeNull();
    await user.keyboard('{Control>}k{/Control}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('filters across groups by label, description and keywords', async () => {
    const user = userEvent.setup();
    const { container } = render(<CommandPalette defaultOpen items={items(() => {})} footer="Enter to run" />);
    expect(screen.getAllByRole('group').map((g) => g.getAttribute('aria-labelledby') && document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent))
      .toEqual(['Batches', 'Settings']);
    expect(document.querySelector('.ga-cmd__footer')).toHaveTextContent('Enter to run');
    await expectNoAxeViolations(container);
    await user.type(screen.getByRole('combobox'), 'close');
    expect(screen.getAllByRole('option').map((o) => o.querySelector('.ga-cmd__label')!.textContent)).toEqual(['Seal batch']);
    expect(screen.getAllByRole('group')).toHaveLength(1);
    await user.clear(screen.getByRole('combobox'));
    await user.type(screen.getByRole('combobox'), 'theme');
    expect(screen.getByRole('group', { name: 'Settings' })).toBeInTheDocument();
    await user.type(screen.getByRole('combobox'), 'zzz');
    expect(screen.getByText('No matching commands')).toHaveClass('ga-cmd__empty');
  });

  it('ArrowDown and Enter run a command and close; disabled ones are skipped', async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    const onOpenChange = vi.fn();
    render(<CommandPalette defaultOpen items={items(spy)} onOpenChange={onOpenChange} />);
    const input = screen.getByRole('combobox');
    expect(screen.getAllByRole('option')[0]).toHaveClass('is-active');
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[1].id);
    await user.keyboard('{End}');
    expect(screen.getAllByRole('option')[2]).toHaveClass('is-active');
    await user.keyboard('{Home}{ArrowDown}{Enter}');
    expect(spy).toHaveBeenCalledWith('seal');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Escape closes and returns focus; clicks run items', async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    function App() {
      const [open, setOpen] = React.useState(false);
      return <><button type="button" onClick={() => setOpen(true)}>Commands</button>
        <CommandPalette open={open} onOpenChange={setOpen} items={items(spy)} shortcut={false} /></>;
    }
    render(<App />);
    const opener = screen.getByRole('button', { name: 'Commands' });
    await user.click(opener);
    expect(screen.getByRole('combobox')).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(opener).toHaveFocus();
    await user.keyboard('{Meta>}k{/Meta}');
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(opener);
    await user.click(screen.getByRole('option', { name: /Toggle theme/ }));
    expect(spy).toHaveBeenCalledWith('theme');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('GalliumProvider: density and strings', () => {
  it('density sets data-density in the DOM through a display: contents wrapper', () => {
    const { container, rerender } = render(<GalliumProvider density="compact"><span data-testid="in" /></GalliumProvider>);
    const wrap = screen.getByTestId('in').parentElement!;
    expect(wrap).toHaveAttribute('data-density', 'compact');
    expect(wrap.style.display).toBe('contents');
    expect(screen.getByTestId('in').closest('[data-density="compact"]')).toBe(wrap);
    rerender(<GalliumProvider alloy="gilt"><span data-testid="in" /></GalliumProvider>);
    expect(container.firstChild).toBe(screen.getByTestId('in'));
  });

  const FR = {
    loading: 'Chargement…', selectAllRows: 'Tout sélectionner', selectRow: 'Sélectionner la ligne {n}', noResults: 'Aucun résultat',
    loadingTable: 'Chargement du tableau', clearSelection: 'Effacer la sélection', removeItem: 'Retirer {item}', noOptions: 'Aucune option',
    selectOption: 'Choisissez une option.', previousMonth: 'Mois précédent', nextMonth: 'Mois suivant', chooseDate: 'Choisir une date',
    chooseDateRange: 'Choisir une période', chooseStartDate: 'Choisir le début', chooseEndDate: 'Choisir la fin', datePresets: 'Raccourcis',
    presetToday: "Aujourd'hui", presetYesterday: 'Hier', presetLast7Days: '7 derniers jours', presetLast30Days: '30 derniers jours',
    presetThisMonth: 'Ce mois-ci', clearDate: 'Effacer', dateTooEarly: 'Au plus tôt le {date}.', dateTooLate: 'Au plus tard le {date}.',
    commandPalette: 'Palette de commandes', searchCommands: 'Tapez une commande…', noCommands: 'Aucune commande'
  };
  const ENGLISH = ['Select all rows', 'Select row', 'No results', 'Loading', 'Clear', 'Remove', 'No matching', 'Select an option',
    'Previous month', 'Next month', 'Choose a', 'Choose an', 'Presets', 'Today', 'Yesterday', 'Last 7 days', 'Last 30 days', 'This month',
    'Command palette', 'Type a command', 'Search commands', 'or later', 'or earlier'];
  const english = () => ENGLISH.filter((w) => document.body.innerHTML.indexOf(w) >= 0);

  it('translates every built-in string in DataTable, Combobox, DateRangePicker and CommandPalette', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<GalliumProvider strings={FR}>
      <DataTable caption="Lots" columns={COLS} data={BATCHES} selectable />
      <DataTable caption="Vide" columns={COLS} data={[]} />
      <DataTable caption="Attente" columns={COLS} data={BATCHES} loading />
      <Combobox label="Métaux" options={METALS} multiple clearable defaultValues={['Tin']} />
      <Combobox label="Métal" options={METALS} required name="metal" />
      <DateRangePicker label="Période" locale="fr-FR" presets defaultValue={{ start: '2026-12-01', end: '2026-12-03' }} />
      <DateRangePicker label="Jour" locale="fr-FR" mode="single" name="jour" min="2026-12-01" value="2026-11-30" onChange={() => {}} />
      <DateRangePicker label="Fenêtre" locale="fr-FR" />
    </GalliumProvider>);
    expect(screen.getByRole('checkbox', { name: 'Tout sélectionner' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Sélectionner la ligne b1' })).toBeInTheDocument();
    expect(screen.getByText('Aucun résultat')).toHaveClass('ga-table__empty');
    expect(screen.getByRole('status')).toHaveTextContent('Chargement du tableau');
    expect(screen.getByRole('button', { name: 'Retirer Tin' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Effacer la sélection' })).toBeInTheDocument();
    expect((screen.getByRole('combobox', { name: 'Métal' }) as HTMLInputElement).validationMessage).toBe('Choisissez une option.');
    expect((document.querySelector('input[name="jour"]') as HTMLInputElement).validationMessage).toMatch(/^Au plus tôt le /);
    expect(screen.getByRole('button', { name: /^Jour/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Fenêtre/ })).toHaveTextContent('Choisir une période');
    await user.type(screen.getByRole('combobox', { name: 'Métaux' }), 'zz');
    expect(screen.getByText('Aucune option')).toHaveClass('ga-combo__empty');
    expect(english()).toEqual([]);
    await user.click(screen.getByRole('button', { name: /^Période/ }));
    expect(screen.getByRole('button', { name: 'Mois précédent' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mois suivant' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Raccourcis' })).toBeInTheDocument();
    for (const name of ["Aujourd'hui", '7 derniers jours', '30 derniers jours', 'Ce mois-ci', 'Effacer']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    }
    expect(screen.getByText('Choisir le début')).toHaveClass('ga-date__status');
    expect(english()).toEqual([]);
    unmount();

    render(<GalliumProvider strings={FR}>
      <DateRangePicker label="Jour" locale="fr-FR" mode="single" presets />
      <CommandPalette defaultOpen shortcut={false} items={[{ id: 'a', label: 'Couler', onSelect: () => {} }]} />
    </GalliumProvider>);
    expect(screen.getByRole('dialog', { name: 'Palette de commandes' })).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveAttribute('placeholder', 'Tapez une commande…');
    await user.type(screen.getByRole('combobox'), 'zzz');
    expect(screen.getByText('Aucune commande')).toHaveClass('ga-cmd__empty');
    expect(screen.getByRole('button', { name: /^Jour/, hidden: true })).toHaveTextContent('Choisir une date');
    expect(english()).toEqual([]);
  });
});

describe('Toaster over a modal Dialog', () => {
  beforeEach(() => { act(() => reset()); });

  it('renders inside the open dialog so its buttons take clicks, then returns', async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    function App() {
      const [open, setOpen] = React.useState(false);
      return <><Toaster /><button type="button" onClick={() => setOpen(true)}>Open</button>
        <Dialog open={open} onOpenChange={setOpen} surface="matte" title="Edit batch">
          <button type="button" onClick={() => setOpen(false)}>Done</button>
        </Dialog></>;
    }
    render(<App />);
    const region = () => screen.getByRole('region', { name: 'Notifications', hidden: true });
    expect(region().closest('dialog')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dlg = screen.getByRole('dialog', { name: 'Edit batch' });
    expect(getActiveModal()).toBe(dlg);
    await waitFor(() => expect(region().closest('dialog')).toBe(dlg));
    act(() => { toast('Batch deleted', { action: { label: 'Undo', onClick: onUndo } }); });
    const undo = within(dlg).getByRole('button', { name: 'Undo' });
    expect(dlg.contains(undo)).toBe(true);
    await user.click(undo);
    expect(onUndo).toHaveBeenCalledTimes(1);
    act(() => { toast('Saved'); });
    await user.click(within(dlg).getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(getActiveModal()).toBeNull());
    await waitFor(() => expect(region().closest('dialog')).toBeNull());
    expect(within(region()).getByText('Saved')).toBeInTheDocument();
    expect(screen.getAllByRole('region', { name: 'Notifications', hidden: true })).toHaveLength(1);
  });

  it('returns when the dialog unmounts while open', async () => {
    const { rerender } = render(<><Toaster /><Dialog open surface="matte" aria-label="Quick edit">Body</Dialog></>);
    const dlg = screen.getByRole('dialog');
    await waitFor(() => expect(document.querySelector('.ga-toaster')!.closest('dialog')).toBe(dlg));
    rerender(<><Toaster /></>);
    await waitFor(() => expect(document.querySelector('.ga-toaster')!.closest('dialog')).toBeNull());
    expect(document.querySelector('.ga-toaster')).toBeInTheDocument();
    expect(getActiveModal()).toBeNull();
  });
});
