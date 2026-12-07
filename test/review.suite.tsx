// Regressions for the 0.3.0 review findings (Codex GPT-6.2 Sol and Gemini 4 Neon), in both renderer modes.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, act, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { Toggle } from '../src/components/Toggle';
import { Segmented } from '../src/components/Segmented';
import { ToggleGroup } from '../src/components/ToggleGroup';
import { Select } from '../src/components/Select';
import { NumberInput } from '../src/components/NumberInput';
import { Popover } from '../src/components/Popover';
import { Button } from '../src/components/Button';
import { Menu } from '../src/components/Menu';
import { Slider } from '../src/components/Slider';
import { Checkbox } from '../src/components/Checkbox';
import { RadioGroup } from '../src/components/RadioGroup';
import { Textarea } from '../src/components/Textarea';
import { E } from '../src/renderer/engine';
import { LEAD, ROOM, readSprings } from '../src/renderer/spring';
import type { Mode } from './a11y.suite';

export function reviewSuite(mode: Mode) {
  describe(`review fixes (${mode})`, () => {
    it('a required Toggle blocks native validation while off', async () => {
      const user = userEvent.setup();
      const { container } = render(<form><Toggle name="terms" aria-label="Accept" required /></form>);
      const form = container.querySelector('form')!;
      expect(form.checkValidity()).toBe(false);
      await user.click(screen.getByRole('switch'));
      expect(form.checkValidity()).toBe(true);
      expect(new FormData(form).get('terms')).toBe('on');
    });

    it('a required Segmented with no value blocks validation, and its carrier is not a tab stop', () => {
      const { container } = render(<form><Segmented name="s" aria-label="S" options={['a', 'b']} value={null as any} required /></form>);
      const form = container.querySelector('form')!;
      expect(form.checkValidity()).toBe(false);
      const carrier = container.querySelector('input')!;
      expect(carrier.tabIndex).toBe(-1);
      expect(carrier).toHaveAttribute('aria-hidden', 'true');
    });

    it('Segmented moves its tab stop off a selected option that becomes disabled', () => {
      const { rerender } = render(<Segmented aria-label="S" options={['a', 'b', 'c']} value="b" />);
      rerender(<Segmented aria-label="S" options={['a', { value: 'b', label: 'b', disabled: true }, 'c']} value="b" />);
      expect(screen.getAllByRole('radio').map((r) => r.tabIndex)).toEqual([0, -1, -1]);
    });

    it('ToggleGroup accepts option values that are Object.prototype names', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<ToggleGroup aria-label="Odd" options={['__proto__', 'constructor', 'toString']} onChange={onChange} />);
      await user.click(screen.getByRole('button', { name: '__proto__' }));
      await user.click(screen.getByRole('button', { name: 'constructor' }));
      expect(onChange).toHaveBeenLastCalledWith(['__proto__', 'constructor']);
    });

    it('Select returns to its defaultValue on form reset', async () => {
      const user = userEvent.setup();
      const { container } = render(<form><Select label="Metal" name="m" options={['tin', 'zinc']} defaultValue="tin" /></form>);
      const form = container.querySelector('form')!;
      await user.click(screen.getByRole('combobox'));
      await user.click(screen.getByRole('option', { name: 'zinc' }));
      expect(new FormData(form).get('m')).toBe('zinc');
      act(() => { form.reset(); });
      await waitFor(() => expect(new FormData(form).get('m')).toBe('tin'));
      expect(screen.getByRole('combobox')).toHaveTextContent('tin');
      // Reset again while already at the default: the native select must still hold the value.
      act(() => { form.reset(); });
      await new Promise((r) => setTimeout(r, 20));
      expect(new FormData(form).get('m')).toBe('tin');
    });

    it('Select closes and takes no choice once disabled', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { rerender } = render(<Select label="Metal" options={['tin', 'zinc']} onChange={onChange} />);
      await user.click(screen.getByRole('combobox'));
      const zinc = screen.getByRole('option', { name: 'zinc' });
      rerender(<Select label="Metal" options={['tin', 'zinc']} onChange={onChange} disabled />);
      fireEvent.click(zinc);
      expect(onChange).not.toHaveBeenCalled();
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
    });

    it('NumberInput puts its visible input in the named form', () => {
      render(<><form id="pay" /><NumberInput label="Amount" name="amt" form="pay" required /></>);
      expect(screen.getByRole('spinbutton')).toHaveAttribute('form', 'pay');
    });

    it('Popover keeps a caller aria-labelledby and focuses the first element that takes focus', async () => {
      const user = userEvent.setup();
      render(
        <>
          <h2 id="pt">Filters</h2>
          <Popover aria-labelledby="pt" trigger={<button type="button">Open</button>}>
            <div style={{ display: 'none' }}><button type="button">Hidden</button></div>
            <button type="button" disabled>Off</button>
            <button type="button">Apply</button>
          </Popover>
        </>
      );
      await user.click(screen.getByRole('button', { name: 'Open' }));
      expect(screen.getByRole('dialog')).toHaveAccessibleName('Filters');
      // jsdom has no layout, so a display:none button still takes focus there; the disabled one never does.
      expect(document.activeElement).not.toBe(screen.getByRole('button', { name: 'Off' }));
    });

    it('Button switches between <button> and <a> and keeps its metal', () => {
      const { rerender, container } = render(<Button>Go</Button>);
      rerender(<Button href="#x">Go</Button>);
      const a = container.querySelector('a.ga-btn')!;
      expect(a).not.toBeNull();
      expect(a.querySelector('canvas.ga-metal')).not.toBeNull();
      if (mode === 'flat') expect(a.querySelector('.ga-flat, canvas.ga-flat') || a.classList.contains('ga-flat')).toBeTruthy();
    });

    it('a press outside right after choosing a menu item runs it without pulling focus back', async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      render(<><Menu label="Actions" items={[{ label: 'Copy', onSelect }]} /><input aria-label="Elsewhere" /></>);
      await user.click(screen.getByRole('button', { name: 'Actions' }));
      await user.click(screen.getByRole('menuitem', { name: 'Copy' }));
      await user.click(screen.getByRole('textbox', { name: 'Elsewhere' }));
      await new Promise((r) => setTimeout(r, 200));
      expect(onSelect).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Elsewhere' }));
    });

    it('checkValidity() on a form with an empty required Toggle does not move focus', () => {
      const { container } = render(<form><input aria-label="First" /><Toggle name="t" aria-label="T" required /></form>);
      const first = screen.getByRole('textbox');
      first.focus();
      container.querySelector('form')!.checkValidity();
      expect(document.activeElement).toBe(first);
    });

    it('Escape during the pause after a choice runs the choice once', async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      render(<Menu label="Actions" items={[{ label: 'Copy', onSelect }]} />);
      await user.click(screen.getByRole('button', { name: 'Actions' }));
      fireEvent.click(screen.getByRole('menuitem', { name: 'Copy' }));
      await user.keyboard('{Escape}');
      await new Promise((r) => setTimeout(r, 200));
      expect(onSelect).toHaveBeenCalledTimes(1);
    });

    it('a Toggle follows form reset back to defaultChecked', async () => {
      const user = userEvent.setup();
      const { container } = render(<form><Toggle name="t" aria-label="T" /></form>);
      const form = container.querySelector('form')!;
      await user.click(screen.getByRole('switch'));
      expect(new FormData(form).get('t')).toBe('on');
      act(() => { form.reset(); });
      await waitFor(() => expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false'));
      expect(new FormData(form).get('t')).toBeNull();
    });

    it('every stateful form control follows form reset back to its default', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <form>
          <Checkbox name="c">Assay</Checkbox>
          <NumberInput label="Mass" name="n" defaultValue={2.4} step={0.1} />
          <RadioGroup aria-label="Unit" name="r" options={['C', 'F']} defaultValue="C" />
          <Textarea label="Notes" name="t" showCount maxLength={50} />
          <Segmented aria-label="Shift" name="s" options={['A', 'B']} defaultValue="A" />
          <Slider label="Temp" name="sl" min={0} max={10} defaultValue={3} />
          <ToggleGroup aria-label="Days" name="g" type="multiple" options={['Mon', 'Tue']} defaultValue={['Mon']} />
        </form>
      );
      const form = container.querySelector('form')!;
      const data = () => { const d = new FormData(form); return { c: d.get('c'), n: d.get('n'), r: d.get('r'), t: d.get('t'), s: d.get('s'), sl: d.get('sl'), g: d.getAll('g') }; };
      const start = data();
      await user.click(screen.getByRole('checkbox'));
      fireEvent.keyDown(screen.getByRole('spinbutton'), { key: 'ArrowUp' });
      await user.click(screen.getByRole('radio', { name: 'F' }));
      await user.type(screen.getByRole('textbox', { name: 'Notes' }), 'Mould set 4');
      await user.click(screen.getByRole('radio', { name: 'B' }));
      fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
      await user.click(screen.getByRole('button', { name: 'Tue' }));
      expect(data()).not.toEqual(start);
      expect(screen.getByText('11/50')).toBeTruthy();
      act(() => { form.reset(); });
      await waitFor(() => expect(data()).toEqual(start));
      expect(start).toEqual({ c: null, n: '2.4', r: 'C', t: '', s: 'A', sl: '3', g: ['Mon'] });
      expect(screen.getByRole('checkbox')).not.toBeChecked();
      // The drawn state, not only the native one: data-state comes from React state.
      expect(container.querySelector('.ga-check')).toHaveAttribute('data-state', 'unchecked');
      expect(screen.getByRole('radio', { name: 'C' }).closest('label')).toHaveAttribute('data-state', 'checked');
      expect(screen.getByRole('spinbutton')).toHaveValue('2.4');
      expect(screen.getByRole('slider')).toHaveValue('3');
      expect(screen.getByRole('radio', { name: 'C' })).toBeChecked();
      expect(screen.getByRole('radio', { name: 'A' })).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('button', { name: 'Tue' })).toHaveAttribute('aria-pressed', 'false');
      expect(screen.getByText('0/50')).toBeTruthy();
    });

    it('a Segmented outside its form follows that form reset through the form attribute', async () => {
      const user = userEvent.setup();
      const { container } = render(<div><form id="f1" /><Segmented aria-label="Shift" name="s" form="f1" options={['A', 'B']} defaultValue="A" /></div>);
      const form = container.querySelector('form')!;
      await user.click(screen.getByRole('radio', { name: 'B' }));
      expect(new FormData(form).get('s')).toBe('B');
      act(() => { form.reset(); });
      await waitFor(() => expect(new FormData(form).get('s')).toBe('A'));
    });

    it('a Segmented whose form attribute names no form ignores the reset of the form around it', async () => {
      const user = userEvent.setup();
      const { container } = render(<form><Segmented aria-label="Shift" name="s" form="nowhere" options={['A', 'B']} defaultValue="A" /></form>);
      await user.click(screen.getByRole('radio', { name: 'B' }));
      act(() => { container.querySelector('form')!.reset(); });
      await new Promise((r) => setTimeout(r, 20));
      expect(screen.getByRole('radio', { name: 'B' })).toHaveAttribute('aria-checked', 'true');
    });

    it('form reset keeps an indeterminate Checkbox indeterminate and a controlled Textarea on its value', async () => {
      const { container } = render(
        <form>
          <Checkbox name="all" indeterminate>All batches</Checkbox>
          <Textarea label="Notes" name="t" value="Pour at 14:32" onChange={() => {}} />
        </form>
      );
      const box = screen.getByRole('checkbox') as HTMLInputElement, notes = screen.getByRole('textbox', { name: 'Notes' }) as HTMLTextAreaElement;
      expect(box.indeterminate).toBe(true);
      // The native reset clears the flag and puts back the textarea's first text, whatever React holds.
      notes.defaultValue = 'stale';
      act(() => { container.querySelector('form')!.reset(); });
      await waitFor(() => expect(box.indeterminate).toBe(true));
      await waitFor(() => expect(notes.value).toBe('Pour at 14:32'));
    });

    it('a cancelled form reset leaves Select alone', async () => {
      const user = userEvent.setup();
      const { container } = render(<form onReset={(e) => e.preventDefault()}><Select label="Metal" name="m" options={['tin', 'zinc']} defaultValue="tin" /></form>);
      const form = container.querySelector('form')!;
      await user.click(screen.getByRole('combobox'));
      await user.click(screen.getByRole('option', { name: 'zinc' }));
      act(() => { form.reset(); });
      await new Promise((r) => setTimeout(r, 20));
      expect(screen.getByRole('combobox')).toHaveTextContent('zinc');
      expect(new FormData(form).get('m')).toBe('zinc');
    });

    it('Segmented arrows start from the tab stop when the selection is disabled', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Segmented aria-label="S" options={['a', { value: 'b', label: 'b', disabled: true }, 'c', 'd']} value="b" onChange={onChange} />);
      screen.getAllByRole('radio')[0].focus();
      await user.keyboard('{ArrowRight}');
      expect(onChange).toHaveBeenLastCalledWith('c');
    });

    it('Slider still reports onChangeEnd when the parent clamps the value', async () => {
      const onChangeEnd = vi.fn();
      function Clamped() { const [v, setV] = React.useState(10); return <Slider aria-label="L" value={v} onChange={(x) => setV(Math.min(x as number, 60))} onChangeEnd={onChangeEnd} />; }
      render(<Clamped />);
      const input = screen.getByRole('slider');
      fireEvent.change(input, { target: { value: '80' } });
      await waitFor(() => expect(onChangeEnd).toHaveBeenCalledWith(60));
    });

    it('reads the spring tokens from the root, and falls back to the default on a bad value', () => {
      const root = document.documentElement;
      try {
        root.style.setProperty('--spring-lead', '500 0.6');
        root.style.setProperty('--spring-room', '40 0.8');
        readSprings(true);
        expect(LEAD).toEqual([500, 0.6]);
        expect(ROOM).toEqual([40, 0.8]);
        root.style.setProperty('--spring-lead', 'fast');
        readSprings(true);
        expect(LEAD).toEqual([420, 0.52]);
      } finally {
        root.style.removeProperty('--spring-lead');
        root.style.removeProperty('--spring-room');
        readSprings(true);
      }
      expect(ROOM).toEqual([28, 0.9]);
    });

    if (mode === 'webgl') {
      it('a component mounted while the context is lost turns to metal when it is restored', async () => {
        act(() => { E.cv!.dispatchEvent(new Event('webglcontextlost')); });
        const { container } = render(<Toggle aria-label="Late" />);
        const track = container.querySelector('.ga-toggle__track')!;
        await waitFor(() => expect(track).toHaveClass('ga-flat'));
        act(() => { E.cv!.dispatchEvent(new Event('webglcontextrestored')); });
        await waitFor(() => expect(track).not.toHaveClass('ga-flat'));
      });

      it('a lost context shows the flat fallback, and a restored one brings the metal back', async () => {
        const { container } = render(<Toggle aria-label="T" />);
        const track = container.querySelector('.ga-toggle__track')!;
        expect(track).not.toHaveClass('ga-flat');
        act(() => { E.cv!.dispatchEvent(new Event('webglcontextlost')); });
        await waitFor(() => expect(track).toHaveClass('ga-flat'));
        act(() => { E.cv!.dispatchEvent(new Event('webglcontextrestored')); });
        await waitFor(() => expect(track).not.toHaveClass('ga-flat'));
      });
    }
  });
}
