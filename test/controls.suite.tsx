// Button (loading, links, icons), Slider (forms, commits, marks, ranges), Textarea and Field.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { Button } from '../src/components/Button';
import { Slider } from '../src/components/Slider';
import { Textarea } from '../src/components/Textarea';
import { Field } from '../src/components/Field';
import { Toggle } from '../src/components/Toggle';
import { GalliumProvider } from '../src/provider';
import { expectNoAxeViolations, type Mode } from './a11y.suite';

function formValues(form: HTMLFormElement) {
  const out: Record<string, string[]> = {};
  new FormData(form).forEach((v, k) => { (out[k] ||= []).push(String(v)); });
  return out;
}

const Icon = () => <svg data-testid="icon" viewBox="0 0 20 20"><path d="M4 10h12" /></svg>;

export function controlsSuite(mode: Mode) {
  const flat = mode === 'flat';

  describe(`Button upgrades (${mode})`, () => {
    it('forwards its ref to the <button> and takes provider defaults', () => {
      const ref = React.createRef<HTMLButtonElement | HTMLAnchorElement>();
      render(<GalliumProvider size="lg" alloy="gilt"><Button ref={ref}>Start pour</Button></GalliumProvider>);
      const b = screen.getByRole('button', { name: 'Start pour' });
      expect(ref.current).toBe(b);
      expect(b).toHaveClass('ga-btn--lg');
      expect(b).not.toHaveAttribute('data-loading');
    });

    for (const variant of ['liquid', 'quiet'] as const) {
      it(`${variant}: loading sets aria-busy, blocks clicks and stays focusable`, async () => {
        const user = userEvent.setup();
        const onClick = vi.fn(), onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
        const ui = (loading: boolean) => (
          <form onSubmit={onSubmit}><Button variant={variant} type="submit" loading={loading} onClick={onClick}>Save batch</Button></form>
        );
        const { rerender } = render(ui(true));
        const b = screen.getByRole('button', { name: /Save batch/ });
        expect(b).toHaveAttribute('aria-busy', 'true');
        expect(b).toHaveAttribute('aria-disabled', 'true');
        expect(b).toHaveAttribute('data-loading', '');
        expect(b).not.toBeDisabled();
        expect(b).toHaveAccessibleName('Save batch, Loading');
        await user.tab();
        expect(b).toHaveFocus();
        await user.click(b);
        await user.keyboard('{Enter}');
        expect(onClick).not.toHaveBeenCalled();
        expect(onSubmit).not.toHaveBeenCalled();
        rerender(ui(false));
        expect(b).not.toHaveAttribute('aria-busy');
        expect(b).toHaveAccessibleName('Save batch');
        await user.click(b);
        expect(onClick).toHaveBeenCalledTimes(1);
        expect(onSubmit).toHaveBeenCalledTimes(1);
      });
    }

    it('loading text comes from loadingText or the provider', () => {
      render(<>
        <Button loading loadingText="Saving">Save</Button>
        <GalliumProvider strings={{ loading: 'Chargement' }}><Button variant="quiet" loading>Annuler</Button></GalliumProvider>
      </>);
      expect(screen.getByRole('button', { name: 'Save, Saving' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Annuler, Chargement' })).toBeInTheDocument();
    });

    it('shows a Spinner while loading when the puddle cannot pulse', () => {
      const { container } = render(<><Button loading>Liquid</Button><Button variant="quiet" loading>Quiet</Button></>);
      const [liquid, quiet] = container.querySelectorAll('.ga-btn');
      expect(quiet.querySelector('.ga-spinner')).not.toBeNull();
      // With a live renderer the puddle itself pulses; the flat fallback shows a Spinner instead.
      expect(!!liquid.querySelector('.ga-spinner')).toBe(flat);
      // The spinner is decoration here: the button's own name says it is loading.
      expect(screen.queryByRole('status')).toBeNull();
    });

    it('href renders a link with the same metal and classes', async () => {
      const user = userEvent.setup();
      const ref = React.createRef<HTMLButtonElement | HTMLAnchorElement>();
      const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
      const { container } = render(<Button ref={ref} href="/docs" target="_blank" rel="noreferrer" shape="rect" onClick={onClick}>Read docs</Button>);
      const a = screen.getByRole('link', { name: 'Read docs' });
      expect(a.tagName).toBe('A');
      expect(ref.current).toBe(a);
      expect(a).toHaveAttribute('href', '/docs');
      expect(a).toHaveAttribute('target', '_blank');
      expect(a).toHaveAttribute('rel', 'noreferrer');
      expect(a).not.toHaveAttribute('type');
      expect(a).toHaveClass('ga-btn', 'ga-btn--liquid', 'ga-btn--rect');
      expect(a.querySelector('canvas.ga-metal')).not.toBeNull();
      await waitFor(() => expect(a.classList.contains('ga-flat')).toBe(flat));
      await user.click(a);
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(container.querySelector('button')).toBeNull();
    });

    it('a disabled link is inert', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(<><Button href="/docs" disabled onClick={onClick}>Read docs</Button><Button variant="quiet" href="/x" loading onClick={onClick}>Busy link</Button></>);
      const a = screen.getByRole('link', { name: 'Read docs' });
      expect(a).not.toHaveAttribute('href');
      expect(a).toHaveAttribute('aria-disabled', 'true');
      expect(a).toHaveAttribute('data-disabled', '');
      await user.click(a);
      expect(onClick).not.toHaveBeenCalled();
      const busy = screen.getByRole('link', { name: /Busy link/ });
      expect(busy).toHaveAttribute('href', '/x');
      expect(busy).toHaveAttribute('aria-disabled', 'true');
      const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
      busy.dispatchEvent(ev);
      expect(ev.defaultPrevented).toBe(true);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('renders icons around the label, hidden from assistive tech', () => {
      render(<Button iconStart={<Icon />} iconEnd={<Icon />}>Add batch</Button>);
      const b = screen.getByRole('button', { name: 'Add batch' });
      const icons = b.querySelectorAll('.ga-btn__icon');
      expect(icons).toHaveLength(2);
      icons.forEach((i) => expect(i).toHaveAttribute('aria-hidden', 'true'));
      expect(icons[1]).toHaveClass('ga-btn__icon--end');
      expect(screen.getAllByTestId('icon')).toHaveLength(2);
    });

    it('still passes handlers and attributes through, and keeps disabled native', async () => {
      const user = userEvent.setup();
      const onKeyDown = vi.fn(), onPointerEnter = vi.fn();
      render(<><Button data-x="1" onKeyDown={onKeyDown} onPointerEnter={onPointerEnter}>Go</Button><Button disabled>Stop</Button></>);
      const go = screen.getByRole('button', { name: 'Go' });
      expect(go).toHaveAttribute('data-x', '1');
      go.focus();
      await user.keyboard('a');
      expect(onKeyDown).toHaveBeenCalled();
      fireEvent.pointerEnter(go, { pointerType: 'touch' });
      expect(onPointerEnter).toHaveBeenCalled();
      const stop = screen.getByRole('button', { name: 'Stop' });
      expect(stop).toBeDisabled();
      expect(stop).toHaveAttribute('data-disabled', '');
    });
  });

  describe(`Slider upgrades (${mode})`, () => {
    it('forwards its ref to the range input and submits under name', () => {
      const ref = React.createRef<HTMLInputElement>();
      const { container } = render(<form><Slider ref={ref} label="Temperature" name="temp" defaultValue={30} /></form>);
      const s = screen.getByRole('slider', { name: 'Temperature' });
      expect(ref.current).toBe(s);
      expect(formValues(container.querySelector('form')!)).toEqual({ temp: ['30'] });
      fireEvent.change(s, { target: { value: '55' } });
      expect(formValues(container.querySelector('form')!)).toEqual({ temp: ['55'] });
    });

    it('onChangeEnd fires once per commit (release, key up or the change event)', async () => {
      const onChange = vi.fn(), onChangeEnd = vi.fn();
      render(<Slider aria-label="Volume" defaultValue={10} onChange={onChange} onChangeEnd={onChangeEnd} />);
      const s = screen.getByRole('slider', { name: 'Volume' });
      fireEvent.pointerDown(s);
      fireEvent.change(s, { target: { value: '20' } });
      fireEvent.change(s, { target: { value: '25' } });
      fireEvent.pointerUp(s);
      expect(onChange.mock.calls).toEqual([[20], [25]]);
      expect(onChangeEnd.mock.calls).toEqual([[25]]);
      fireEvent.keyDown(s, { key: 'ArrowRight' });
      fireEvent.change(s, { target: { value: '26' } });
      fireEvent.keyUp(s, { key: 'ArrowRight' });
      expect(onChangeEnd.mock.calls).toEqual([[25], [26]]);
      // A change from assistive tech, with no pointer or key: the native change event commits it.
      fireEvent.change(s, { target: { value: '40' } });
      await waitFor(() => expect(onChangeEnd.mock.calls).toEqual([[25], [26], [40]]));
      await new Promise((r) => setTimeout(r, 10));
      expect(onChangeEnd).toHaveBeenCalledTimes(3);
    });

    it('renders matte marks with labels, and names a marked value', () => {
      const { container } = render(<Slider label="Speed" defaultValue={50} marks={[0, { value: 50, label: 'Half' }, { value: 100, label: 'Full' }, 200]} />);
      expect(container.querySelectorAll('.ga-slider__tick')).toHaveLength(3);
      const labels = container.querySelectorAll('.ga-slider__mark-label');
      expect(Array.from(labels).map((l) => l.textContent)).toEqual(['Half', 'Full']);
      expect(container.querySelector('.ga-slider__marks')).toHaveAttribute('aria-hidden', 'true');
      expect(container.querySelector('.ga-slider__scale')).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getByRole('slider', { name: 'Speed' })).toHaveAttribute('aria-valuetext', 'Half');
      // Ticks are DOM, not metal: still one canvas.
      expect(container.querySelectorAll('canvas.ga-metal')).toHaveLength(1);
    });

    it('snapToMarks: a drag lands on the nearest mark, a key steps to the next one', () => {
      const onChange = vi.fn();
      render(<Slider aria-label="Size" defaultValue={0} marks={[0, 25, 50, 100]} snapToMarks onChange={onChange} />);
      const s = screen.getByRole('slider');
      fireEvent.pointerDown(s);
      fireEvent.change(s, { target: { value: '30' } });
      expect(onChange).toHaveBeenLastCalledWith(25);
      fireEvent.keyDown(s, { key: 'ArrowRight' });
      fireEvent.change(s, { target: { value: '26' } });
      expect(onChange).toHaveBeenLastCalledWith(50);
      fireEvent.keyDown(s, { key: 'ArrowLeft' });
      fireEvent.change(s, { target: { value: '49' } });
      expect(onChange).toHaveBeenLastCalledWith(25);
    });

    it('range: two named sliders in a group that cannot cross, with tuple onChange', () => {
      const onChange = vi.fn();
      const ref = React.createRef<HTMLInputElement>();
      const { container } = render(<form><Slider ref={ref} label="Price" name="price" defaultValue={[20, 60]} onChange={onChange} /></form>);
      const group = screen.getByRole('group', { name: 'Price' });
      const [lo, hi] = screen.getAllByRole('slider') as HTMLInputElement[];
      expect(lo).toHaveAccessibleName('Minimum');
      expect(hi).toHaveAccessibleName('Maximum');
      expect(group).toContainElement(lo);
      expect(ref.current).toBe(lo);
      expect(container.querySelectorAll('canvas.ga-metal')).toHaveLength(1);
      expect(formValues(container.querySelector('form')!)).toEqual({ price: ['20', '60'] });
      fireEvent.change(lo, { target: { value: '30' } });
      expect(onChange).toHaveBeenLastCalledWith([30, 60]);
      // The minimum cannot pass the maximum: it stops there.
      fireEvent.change(lo, { target: { value: '80' } });
      expect(onChange).toHaveBeenLastCalledWith([60, 60]);
      expect(lo.value).toBe('60');
      // Pushing further changes nothing, and the input is put back.
      onChange.mockClear();
      fireEvent.change(lo, { target: { value: '90' } });
      expect(onChange).not.toHaveBeenCalled();
      expect(lo.value).toBe('60');
      fireEvent.change(hi, { target: { value: '10' } });
      expect(onChange).not.toHaveBeenCalled();
      fireEvent.change(hi, { target: { value: '75' } });
      expect(onChange).toHaveBeenLastCalledWith([60, 75]);
      expect(screen.getByText('60 – 75')).toBeInTheDocument();
      expect(formValues(container.querySelector('form')!)).toEqual({ price: ['60', '75'] });
    });

    it('range: controlled, with custom thumb labels', () => {
      function Ctl() {
        const [v, setV] = React.useState<[number, number]>([2, 8]);
        return <Slider aria-label="Window" min={0} max={10} value={v} onChange={setV} thumbLabels={['From', 'To']} format={(n) => n + ' h'} />;
      }
      render(<Ctl />);
      expect(screen.getByRole('group', { name: 'Window' })).toBeInTheDocument();
      const from = screen.getByRole('slider', { name: 'From' }), to = screen.getByRole('slider', { name: 'To' });
      expect(from).toHaveAttribute('aria-valuetext', '2 h');
      fireEvent.change(to, { target: { value: '9' } });
      expect(to).toHaveAttribute('aria-valuetext', '9 h');
      fireEvent.change(from, { target: { value: '10' } });
      expect(from).toHaveAttribute('aria-valuetext', '9 h');
    });

    it('passes attributes to the outer element, and aria wiring to the input', () => {
      const { container } = render(<><p id="d">Hint</p><Slider id="s1" aria-label="Gain" aria-describedby="d" invalid data-x="1" className="mine" /></>);
      const s = screen.getByRole('slider', { name: 'Gain' });
      expect(s).toHaveAttribute('id', 's1');
      expect(s).toHaveAccessibleDescription('Hint');
      expect(s).toHaveAttribute('aria-invalid', 'true');
      const outer = container.querySelector('.ga-slider')!;
      expect(outer).toHaveAttribute('data-x', '1');
      expect(outer).toHaveClass('mine', 'is-invalid');
    });
  });

  describe(`Textarea (${mode})`, () => {
    it('links its label, hint and error, and marks required', () => {
      render(<><Textarea label="Notes" hint="Shown on the label" required /><Textarea label="Log" error="Too long" /></>);
      const notes = screen.getByRole('textbox', { name: 'Notes' });
      expect(notes.tagName).toBe('TEXTAREA');
      expect(notes).toBeRequired();
      expect(notes).toHaveAccessibleDescription('Shown on the label');
      expect(notes).not.toHaveAttribute('aria-invalid');
      const log = screen.getByRole('textbox', { name: 'Log' });
      expect(log).toHaveAttribute('aria-invalid', 'true');
      expect(log).toHaveAccessibleDescription('Too long');
      expect(log.closest('.ga-field')).toHaveClass('is-error');
    });

    it('forwards its ref, passes textarea attributes, and submits', () => {
      const ref = React.createRef<HTMLTextAreaElement>();
      const { container } = render(<form><Textarea ref={ref} label="Notes" name="notes" rows={5} defaultValue="Hot" className="mine" /></form>);
      const t = screen.getByRole('textbox');
      expect(ref.current).toBe(t);
      expect(t).toHaveAttribute('rows', '5');
      expect(t.closest('.ga-field')).toHaveClass('mine');
      expect(formValues(container.querySelector('form')!)).toEqual({ notes: ['Hot'] });
    });

    it('autoResize grows with content without crashing in jsdom', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Textarea label="Notes" autoResize maxRows={4} onChange={onChange} />);
      const t = screen.getByRole('textbox');
      await user.type(t, 'One{Enter}Two{Enter}Three');
      expect(t).toHaveValue('One\nTwo\nThree');
      expect(onChange).toHaveBeenCalled();
      expect(t).toHaveClass('ga-field__input--grow');
    });

    it('showCount shows a counter in the description and announces only near the limit', async () => {
      const user = userEvent.setup();
      const { container } = render(<Textarea label="Notes" showCount maxLength={30} defaultValue="Twelve chars" />);
      const t = screen.getByRole('textbox');
      const count = container.querySelector('.ga-field__count')!;
      expect(count).toHaveTextContent('12/30');
      expect(t).toHaveAccessibleDescription('12/30');
      const live = container.querySelector('[aria-live="polite"]')!;
      expect(live).toBeEmptyDOMElement();
      expect(count).not.toHaveClass('is-near');
      await user.type(t, '12345678901234');
      expect(count).toHaveTextContent('26/30');
      expect(live).toHaveTextContent('4 characters left');
      expect(count).toHaveClass('is-near');
    });

    it('counts a controlled value', () => {
      function Ctl() { const [v, setV] = React.useState('ab'); return <Textarea label="Notes" showCount value={v} onChange={(e) => setV(e.target.value)} />; }
      const { container } = render(<Ctl />);
      expect(container.querySelector('.ga-field__count')).toHaveTextContent('2');
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'abcd' } });
      expect(container.querySelector('.ga-field__count')).toHaveTextContent('4');
    });
  });

  describe(`Field (${mode})`, () => {
    it('wires a plain input: id, label, description (merged), invalid and required', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<>
        <span id="own">Own note</span>
        <Field ref={ref} label="Batch code" hint="Six digits" required data-x="1"><input aria-describedby="own" /></Field>
        <Field label="Mass" error="Enter a number"><input id="mass" /></Field>
      </>);
      const code = screen.getByRole('textbox', { name: 'Batch code' });
      expect(code.getAttribute('aria-describedby')!.split(' ')).toEqual(['own', expect.stringMatching(/-note$/)]);
      expect(code).toHaveAccessibleDescription('Own note Six digits');
      expect(code).toBeRequired();
      expect(code).not.toHaveAttribute('aria-invalid');
      expect(ref.current).toHaveClass('ga-field');
      expect(ref.current).toHaveAttribute('data-x', '1');
      const mass = screen.getByRole('textbox', { name: 'Mass' });
      expect(mass).toHaveAttribute('id', 'mass');
      expect(mass).toHaveAttribute('aria-invalid', 'true');
      expect(mass).toHaveAccessibleDescription('Enter a number');
      expect(document.querySelector('label[for="mass"]')).toHaveTextContent('Mass');
    });

    it('wires a Toggle', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Field label="Auto-calibrate" hint="Runs every hour" error={undefined} required><Toggle onChange={onChange} /></Field>);
      const sw = screen.getByRole('switch', { name: 'Auto-calibrate' });
      expect(sw).toHaveAccessibleDescription('Runs every hour');
      expect(sw).toHaveAttribute('aria-required', 'true');
      await user.click(screen.getByText('Auto-calibrate'));
      expect(onChange).toHaveBeenCalledWith(true);
    });

    it('marks a Toggle and a Slider invalid', () => {
      render(<>
        <Field label="Seal" error="Seal before pouring"><Toggle /></Field>
        <Field label="Level" hint="0 to 100"><Slider /></Field>
      </>);
      const sw = screen.getByRole('switch', { name: 'Seal' });
      expect(sw).toHaveAttribute('aria-invalid', 'true');
      expect(sw).toHaveAccessibleDescription('Seal before pouring');
      const s = screen.getByRole('slider', { name: 'Level' });
      expect(s).toHaveAccessibleDescription('0 to 100');
    });
  });

  describe(`axe (${mode})`, () => {
    it('has no violations', async () => {
      const { container } = render(
        <main>
          <h1>Controls</h1>
          <Button loading>Save batch</Button>
          <Button variant="quiet" loading iconStart={<Icon />}>Cancel</Button>
          <Button href="/docs" iconEnd={<Icon />}>Read docs</Button>
          <Button href="/docs" disabled>Archived</Button>
          <Slider label="Temperature" defaultValue={30} marks={[0, { value: 50, label: 'Half' }, 100]} />
          <Slider label="Price" defaultValue={[20, 60]} name="price" />
          <Slider aria-label="Window" defaultValue={[2, 8]} max={10} />
          <Textarea label="Notes" hint="Plain text" showCount maxLength={200} autoResize />
          <Textarea label="Log" error="Too long" required />
          <Field label="Batch code" hint="Six digits" required><input /></Field>
          <Field label="Night mode" error="Not available"><Toggle /></Field>
          <Field label="Level"><Slider /></Field>
        </main>
      );
      await expectNoAxeViolations(container);
    });
  });
}
