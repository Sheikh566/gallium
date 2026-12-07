import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { installWebGL } from './gl';
import { NumberInput, parseNumber } from '../src/components/NumberInput';
import { Select } from '../src/components/Select';
import { Popover } from '../src/components/Popover';
import { Menu } from '../src/components/Menu';
import { Tooltip } from '../src/components/Tooltip';
import { Checkbox } from '../src/components/Checkbox';
import { Button } from '../src/components/Button';
import { Toggle } from '../src/components/Toggle';
import { RadioGroup } from '../src/components/RadioGroup';
import { Slider } from '../src/components/Slider';
import { getElementRef, isDisabledEl } from '../src/renderer/util';
import type { MenuItem } from '../src/types';

installWebGL(true);

afterEach(() => { vi.restoreAllMocks(); });

function scene(el: Element | null, w = 48, hh = 32, B = 0): any {
  const it = el && (el as any).__gaItem;
  if (!it) throw new Error('no metal registered on this element');
  return it.model.scene(w, hh, B, 0);
}

function settle(el: Element) {
  const m = (el as any).__gaItem.model;
  for (let i = 0; i < 400; i++) m.step(1 / 60, i * 16);
}

describe('parseNumber', () => {
  it('rejects malformed numbers instead of dropping the junk', () => {
    expect(parseNumber('12e3', 'en-US')).toBeNaN();
    expect(parseNumber('1e3', 'en-US')).toBeNaN();
    expect(parseNumber('1a2', 'en-US')).toBeNaN();
    expect(parseNumber('12x4', 'en-US')).toBeNaN();
    expect(parseNumber('abc', 'en-US')).toBeNaN();
    expect(parseNumber('12.34.56', 'en-US')).toBeNaN();
    expect(parseNumber('1-2', 'en-US')).toBeNaN();
    expect(parseNumber('12..', 'en-US')).toBeNaN();
    expect(parseNumber('--5', 'en-US')).toBeNaN();
    expect(parseNumber('1.234,5', 'en-US')).toBeNaN();
    expect(parseNumber('', 'en-US')).toBeNaN();
  });

  it('still reads currency, units, percent, signs and locale separators', () => {
    expect(parseNumber('$1,234.50', 'en-US')).toBe(1234.5);
    expect(parseNumber('1.234,5 €', 'de-DE')).toBe(1234.5);
    expect(parseNumber('42 kg', 'en-US')).toBe(42);
    expect(parseNumber('50%', 'en-US', { style: 'percent' })).toBeCloseTo(0.5);
    expect(parseNumber('45 %', 'en-US', { style: 'percent' })).toBeCloseTo(0.45);
    expect(parseNumber('(1,234)', 'en-US')).toBe(-1234);
    expect(parseNumber('-5', 'en-US')).toBe(-5);
    expect(parseNumber('−5', 'en-US')).toBe(-5);
    expect(parseNumber('+5', 'en-US')).toBe(5);
    expect(parseNumber('−3.5 dB', 'en-US')).toBe(-3.5);
    expect(parseNumber('1 234,5', 'fr-FR')).toBe(1234.5);
    expect(parseNumber('1\u00a0234,5', 'fr-FR')).toBe(1234.5);
    expect(parseNumber('1\u202f234,5 €', 'fr-FR')).toBe(1234.5);
    expect(parseNumber(new Intl.NumberFormat('fr-FR').format(1234.5), 'fr-FR')).toBe(1234.5);
    expect(parseNumber('USD 12', 'en-US')).toBe(12);
    expect(parseNumber('.5', 'en-US')).toBe(0.5);
    expect(parseNumber('12.', 'en-US')).toBe(12);
    expect(parseNumber('١٢٣', 'ar-EG')).toBe(123);
  });

  it('reads back what its own formatter wrote', () => {
    const cases: Array<[string, Intl.NumberFormatOptions, number]> = [
      ['en-US', { style: 'currency', currency: 'USD' }, -1234.5],
      ['de-DE', { style: 'currency', currency: 'EUR' }, 1234.5],
      ['en-US', { style: 'unit', unit: 'kilogram' }, 1234.5],
      ['en-US', { style: 'currency', currency: 'USD', currencySign: 'accounting' }, -1234.5],
      ['en-US', { style: 'percent' }, 0.25]
    ];
    for (const [loc, f, n] of cases) expect(parseNumber(new Intl.NumberFormat(loc, f).format(n), loc, f)).toBeCloseTo(n);
  });
});

describe('NumberInput validation', () => {
  function form(el: React.ReactElement) {
    render(<form data-testid="f">{el}</form>);
    return { f: screen.getByTestId('f') as HTMLFormElement, sb: screen.getByRole('spinbutton') as HTMLInputElement };
  }

  it('fails a required field holding text with no number, and says so', async () => {
    const user = userEvent.setup();
    const { f, sb } = form(<NumberInput label="Mass" name="mass" required />);
    expect(f.checkValidity()).toBe(false);
    await user.type(sb, 'abc');
    expect(f.checkValidity()).toBe(false);
    expect(sb.validationMessage).toBe('Enter a valid number');
    expect(sb).toHaveAttribute('aria-invalid', 'true');
    expect(sb.closest('.ga-number')).toHaveAttribute('data-invalid', '');
    expect(new FormData(f).get('mass')).toBe('');
    await user.clear(sb);
    await user.type(sb, '12');
    expect(f.checkValidity()).toBe(true);
    expect(sb).not.toHaveAttribute('aria-invalid');
    expect(new FormData(f).get('mass')).toBe('12');
  });

  it('never turns 12e3 into 123: it blocks submission and Enter keeps the text', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn(), onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(<form data-testid="f" onSubmit={onSubmit}><NumberInput label="Mass" name="mass" onChange={onChange} invalidMessage="Numbers only" /></form>);
    const f = screen.getByTestId('f') as HTMLFormElement, sb = screen.getByRole('spinbutton') as HTMLInputElement;
    await user.type(sb, '12e3');
    expect(new FormData(f).get('mass')).not.toBe('123');
    expect(new FormData(f).get('mass')).toBe('');
    expect(f.checkValidity()).toBe(false);
    expect(sb.validationMessage).toBe('Numbers only');
    await user.keyboard('{Enter}');
    expect(sb.value).toBe('12e3');
    expect(onChange).not.toHaveBeenCalled();
    expect(sb).toHaveAttribute('aria-invalid', 'true');
  });

  it('accepts and submits documented locale, currency, unit, accounting and percent formats', async () => {
    const user = userEvent.setup();
    const cases: Array<[React.ReactElement, string, string]> = [
      [<NumberInput label="N" name="n" locale="en-US" format={{ style: 'currency', currency: 'USD' }} />, '$1,234.50', '1234.5'],
      [<NumberInput label="N" name="n" locale="de-DE" format={{ style: 'currency', currency: 'EUR' }} />, '1.234,5 €', '1234.5'],
      [<NumberInput label="N" name="n" locale="en-US" />, '(1,234)', '-1234'],
      [<NumberInput label="N" name="n" locale="en-US" format={{ style: 'percent' }} />, '50%', '0.5'],
      [<NumberInput label="N" name="n" locale="en-US" format={{ style: 'unit', unit: 'kilogram' }} />, '42 kg', '42']
    ];
    for (const [el, text, sent] of cases) {
      const { unmount } = render(<form data-testid="f">{React.cloneElement(el, { required: true })}</form>);
      const f = screen.getByTestId('f') as HTMLFormElement, sb = screen.getByRole('spinbutton') as HTMLInputElement;
      await user.type(sb, text);
      expect(f.checkValidity()).toBe(true);
      expect(sb).not.toHaveAttribute('aria-invalid');
      expect(new FormData(f).get('n')).toBe(sent);
      await user.keyboard('{Enter}');
      expect(new FormData(f).get('n')).toBe(sent);
      expect(f.checkValidity()).toBe(true);
      unmount();
    }
  });

  it('clears the error when the text is committed back to a valid value on blur', async () => {
    const user = userEvent.setup();
    render(<><form data-testid="f"><NumberInput label="Mass" name="mass" defaultValue={5} /></form><button>Next</button></>);
    const f = screen.getByTestId('f') as HTMLFormElement, sb = screen.getByRole('spinbutton') as HTMLInputElement;
    await user.clear(sb);
    await user.type(sb, '1x2');
    expect(f.checkValidity()).toBe(false);
    await user.tab();
    expect(sb.value).toBe('5');
    expect(f.checkValidity()).toBe(true);
    expect(sb.validationMessage).toBe('');
  });
});

describe('Select', () => {
  const opts = [{ value: 'ga', label: 'Gallium' }, { value: 'in', label: 'Indium', hint: 'In' }, { value: 'sn', label: 'Tin' }];

  it('puts the caller\'s aria-describedby on the combobox, merged with its hint, not on the wrapper', () => {
    render(<><p id="ext">Used for the alloy</p><Select data-testid="wrap" label="Metal" hint="Pick one" aria-describedby="ext" options={opts} /></>);
    const cb = screen.getByRole('combobox');
    const ids = (cb.getAttribute('aria-describedby') || '').split(' ');
    expect(ids[0]).toBe('ext');
    expect(ids).toHaveLength(2);
    expect(cb).toHaveAccessibleDescription('Used for the alloy Pick one');
    expect(screen.getByTestId('wrap')).not.toHaveAttribute('aria-describedby');
  });

  it('merges with the error, and stands alone without a note', () => {
    const { rerender } = render(<><p id="ext">Instructions</p><Select label="Metal" error="Required" aria-describedby="ext" options={opts} /></>);
    expect(screen.getByRole('combobox')).toHaveAccessibleDescription('Instructions Required');
    rerender(<><p id="ext">Instructions</p><Select label="Metal" aria-describedby="ext" options={opts} /></>);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-describedby', 'ext');
    rerender(<><p id="ext">Instructions</p><Select label="Metal" options={opts} /></>);
    expect(screen.getByRole('combobox')).not.toHaveAttribute('aria-describedby');
  });

  it('renders custom option rows with renderOption and keeps roles, state and typeahead', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const renderOption = vi.fn((o: { value: string; label: React.ReactNode }, s: { selected: boolean; active: boolean }) => (
      <span className="row" data-selected={s.selected} data-active={s.active}><b>{o.label}</b><small>{o.value.toUpperCase()}</small></span>
    ));
    render(<Select label="Metal" defaultValue="in" options={opts} onChange={onChange} renderOption={renderOption} />);
    const cb = screen.getByRole('combobox');
    await user.click(cb);
    const rows = screen.getAllByRole('option');
    expect(rows).toHaveLength(3);
    expect(rows[1].querySelector('.row')).toHaveAttribute('data-selected', 'true');
    expect(rows[1].querySelector('.row')).toHaveAttribute('data-active', 'true');
    expect(rows[0].querySelector('.row')).toHaveAttribute('data-selected', 'false');
    expect(rows[1].querySelector('small')).toHaveTextContent('IN');
    expect(rows[1].querySelector('.ga-select__check')).toBeNull();
    expect(rows[1]).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('sn');
    await user.keyboard('g');
    expect(onChange).toHaveBeenLastCalledWith('ga');
  });
});

describe('trigger refs (getElementRef)', () => {
  it('reads props.ref on React 19-shaped elements without touching the warning getter', () => {
    const ref = React.createRef<HTMLButtonElement>();
    const warn = vi.fn();
    const el: any = { type: 'button', props: { ref } };
    Object.defineProperty(el, 'ref', { get() { warn(); return ref; } });
    expect(getElementRef(el)).toBe(ref);
    expect(warn).not.toHaveBeenCalled();
  });

  it('reads element.ref on React 18 elements without touching the props.ref getter', () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const ref = React.createRef<HTMLButtonElement>();
    const cb = () => {};
    expect(getElementRef(<button ref={ref} />)).toBe(ref);
    expect(getElementRef(<button ref={cb} />)).toBe(cb);
    expect(getElementRef(<button />)).toBeUndefined();
    const warn = vi.fn();
    const props: any = {};
    Object.defineProperty(props, 'ref', { get() { warn(); return undefined; } });
    expect(getElementRef({ props, ref } as any)).toBe(ref);
    expect(warn).not.toHaveBeenCalled();
    expect(getElementRef(null)).toBeUndefined();
    expect(err).not.toHaveBeenCalled();
  });

  it('Popover keeps the trigger\'s own object and callback refs, with no console errors', async () => {
    const err = vi.spyOn(console, 'error');
    const user = userEvent.setup();
    const obj = React.createRef<HTMLButtonElement>();
    let got: HTMLButtonElement | null = null;
    const { unmount } = render(<>
      <Popover title="A" trigger={<button ref={obj}>One</button>}>Body</Popover>
      <Popover title="B" trigger={<button ref={(el) => { got = el; }}>Two</button>}>Body</Popover>
    </>);
    expect(obj.current).toBe(screen.getByRole('button', { name: 'One' }));
    expect(got).toBe(screen.getByRole('button', { name: 'Two' }));
    await user.click(obj.current!);
    expect(obj.current).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog', { name: 'A' })).toBeVisible();
    unmount();
    expect(got).toBeNull();
    expect(err).not.toHaveBeenCalled();
  });

  it('Menu and Tooltip keep a ref on the element they clone', () => {
    const err = vi.spyOn(console, 'error');
    const m = React.createRef<HTMLButtonElement>(), t = React.createRef<HTMLButtonElement>();
    render(<>
      <Menu aria-label="Actions" trigger={<button ref={m}>Menu</button>} items={[{ label: 'Copy' }]} />
      <Tooltip content="Help"><button ref={t}>Tip</button></Tooltip>
    </>);
    expect(m.current).toBe(screen.getByRole('button', { name: 'Menu' }));
    expect(t.current).toBe(screen.getByRole('button', { name: 'Tip' }));
    expect(err).not.toHaveBeenCalled();
  });
});

describe('Menu', () => {
  it('renders custom rows with renderItem and keeps roles, keys and choices', async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn(), onWrap = vi.fn();
    const items: MenuItem[] = [
      { label: 'Copy', textValue: 'Copy', onSelect: onCopy },
      { separator: true },
      { label: 'Wrap', type: 'checkbox', checked: true, textValue: 'Wrap', onCheckedChange: onWrap }
    ];
    const renderItem = vi.fn((it: any, s: { active: boolean; checked: boolean }) => (
      <span className="custom" data-active={s.active} data-checked={s.checked}><i>{it.label}</i></span>
    ));
    render(<Menu label="Edit" items={items} renderItem={renderItem} />);
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const copy = screen.getByRole('menuitem', { name: 'Copy' });
    const wrap = screen.getByRole('menuitemcheckbox', { name: 'Wrap' });
    expect(copy.querySelector('.custom')).not.toBeNull();
    expect(copy.querySelector('.ga-menu__label')).toBeNull();
    expect(wrap.querySelector('.custom')).toHaveAttribute('data-checked', 'true');
    expect(wrap).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{ArrowDown}');
    expect(copy).toHaveFocus();
    expect(copy.querySelector('.custom')).toHaveAttribute('data-active', 'true');
    await user.keyboard('w');
    expect(wrap).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onWrap).toHaveBeenCalledWith(false);
  });

  it('scrolls a long list to keep the active item in view, and the bead stays inside the visible band', async () => {
    const user = userEvent.setup();
    const ROW = 38, VIEW = 114;
    const isRow = (el: HTMLElement) => el.classList.contains('ga-menu__item');
    const index = (el: HTMLElement) => Number((el.id.match(/-i(\d+)$/) || [])[1]);
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) { return isRow(this) ? index(this) * ROW : 0; });
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) { return isRow(this) ? ROW : 0; });
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) { return isRow(this) ? 200 : 0; });
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (this: HTMLElement) { return this.classList.contains('ga-menu__list') ? VIEW : 0; });
    const items: MenuItem[] = Array.from({ length: 10 }, (_, i) => ({ label: 'Item ' + i }));
    render(<Menu label="Many" items={items} />);
    const trigger = screen.getByRole('button', { name: 'Many' });
    trigger.focus();
    await user.keyboard('{ArrowUp}');
    const menu = screen.getByRole('menu'), list = menu.querySelector('.ga-menu__list') as HTMLElement;
    expect(screen.getByRole('menuitem', { name: 'Item 9' })).toHaveFocus();
    expect(list.scrollTop).toBe(10 * ROW - VIEW);
    expect(menu.style.display).toBe('flex');
    settle(menu);
    const bead = scene(menu, 212, 200).prims[0] as number[];
    const top = bead[2] - bead[4], bottom = bead[2] + bead[4];
    expect(top).toBeGreaterThanOrEqual(0);
    expect(bottom).toBeLessThanOrEqual(VIEW + 0.5);
    expect(bottom).toBeGreaterThan(VIEW - 1);
    list.scrollTop = 0;
    fireEvent.scroll(list);
    expect(scene(menu, 212, 200).prims).toEqual([]);
    await user.keyboard('{Home}');
    expect(list.scrollTop).toBe(0);
    expect(screen.getByRole('menuitem', { name: 'Item 0' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(menu.style.display).toBe('');
    expect(menu).not.toBeVisible();
  });

  it('caps its height to the viewport like Select', async () => {
    const user = userEvent.setup();
    render(<Menu label="Cap" items={[{ label: 'One' }]} />);
    await user.click(screen.getByRole('button', { name: 'Cap' }));
    await waitFor(() => expect(screen.getByRole('menu').style.maxHeight).not.toBe(''));
  });
});

describe('<fieldset disabled>', () => {
  it('isDisabledEl follows the prop, the control and the fieldset, but not its legend', () => {
    render(<fieldset disabled data-testid="fs"><legend><input data-testid="in-legend" /></legend><input data-testid="in" /><span data-testid="span" /></fieldset>);
    expect(isDisabledEl(screen.getByTestId('in'))).toBe(true);
    expect(isDisabledEl(screen.getByTestId('span'))).toBe(true);
    expect(isDisabledEl(screen.getByTestId('in-legend'))).toBe(false);
    expect(isDisabledEl(null)).toBe(false);
    expect(isDisabledEl(null, true)).toBe(true);
    screen.getByTestId('fs').removeAttribute('disabled');
    expect(isDisabledEl(screen.getByTestId('in'))).toBe(false);
  });

  function hosts() {
    return {
      check: document.querySelector('.ga-check__box')!,
      button: screen.getByRole('button', { name: 'Pour' }),
      toggle: document.querySelector('.ga-toggle__track')!,
      radios: screen.getByRole('radiogroup'),
      slider: document.querySelector('.ga-slider__rail')!
    };
  }
  const controls = <>
    <Checkbox>Agree</Checkbox>
    <Button>Pour</Button>
    <Toggle>Heat</Toggle>
    <RadioGroup aria-label="Metal" options={['Ga', 'In']} defaultValue="Ga" />
    <Slider label="Temp" defaultValue={30} />
  </>;

  it('dims every metal control inside it without a disabled prop, and lifts the dimming when it is enabled', async () => {
    render(<form><fieldset disabled data-testid="fs">{controls}</fieldset></form>);
    let h = hosts();
    for (const [name, el] of Object.entries(h)) expect([name, scene(el).alpha]).toEqual([name, 0.45]);
    expect(screen.getByRole('checkbox').closest('.ga-check')).toHaveAttribute('data-disabled', '');
    expect(h.button).toHaveAttribute('data-disabled', '');
    expect(h.button).not.toHaveAttribute('disabled');
    expect(screen.getByRole('switch')).toHaveAttribute('data-disabled', '');
    expect(h.radios).toHaveAttribute('data-disabled', '');
    expect(document.querySelector('.ga-slider')).toHaveAttribute('data-disabled', '');
    act(() => { screen.getByTestId('fs').removeAttribute('disabled'); });
    h = hosts();
    await waitFor(() => { for (const [name, el] of Object.entries(h)) expect([name, scene(el).alpha]).toEqual([name, 1]); });
    expect(h.button).not.toHaveAttribute('data-disabled');
    expect(screen.getByRole('switch')).not.toHaveAttribute('data-disabled');
    act(() => { screen.getByTestId('fs').setAttribute('disabled', ''); });
    await waitFor(() => { for (const [name, el] of Object.entries(hosts())) expect([name, scene(el).alpha]).toEqual([name, 0.45]); });
  });

  it('leaves controls outside a disabled fieldset, or in its legend, at full strength', () => {
    render(<>
      <fieldset disabled><legend><Checkbox>In legend</Checkbox></legend></fieldset>
      {controls}
    </>);
    const legendBox = screen.getByRole('checkbox', { name: 'In legend' }).closest('.ga-check__box');
    expect(scene(legendBox).alpha).toBe(1);
    for (const [name, el] of Object.entries(hosts())) expect([name, scene(el).alpha]).toEqual([name, 1]);
  });

  it('blocks the press effects of an inherited-disabled switch and button', () => {
    const onChange = vi.fn(), onClick = vi.fn();
    render(<fieldset disabled><Toggle onChange={onChange}>Heat</Toggle><Button onClick={onClick}>Pour</Button></fieldset>);
    fireEvent.click(screen.getByRole('switch'));
    fireEvent.click(screen.getByRole('button', { name: 'Pour' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
  });
});
