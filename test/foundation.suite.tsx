import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { Toggle } from '../src/components/Toggle';
import { Segmented } from '../src/components/Segmented';
import { Checkbox } from '../src/components/Checkbox';
import { RadioGroup } from '../src/components/RadioGroup';
import { TextField } from '../src/components/TextField';
import { Progress } from '../src/components/Progress';
import { Spinner } from '../src/components/Spinner';
import { Badge } from '../src/components/Badge';
import { Glyph } from '../src/components/Glyph';
import { Pool } from '../src/components/Pool';
import { GalliumProvider } from '../src/provider';
import { expectNoAxeViolations, type Mode } from './a11y.suite';

function formValues(form: HTMLFormElement) {
  const out: Record<string, string[]> = {};
  new FormData(form).forEach((v, k) => { (out[k] ||= []).push(String(v)); });
  return out;
}

export function foundationSuite(mode: Mode) {
  describe(`refs and passthrough (${mode})`, () => {
    it('forwards refs to the native control or the outer element', () => {
      const r = {
        toggle: React.createRef<HTMLButtonElement>(), seg: React.createRef<HTMLDivElement>(), check: React.createRef<HTMLInputElement>(),
        radios: React.createRef<HTMLDivElement>(), field: React.createRef<HTMLInputElement>(), prog: React.createRef<HTMLDivElement>(),
        spin: React.createRef<HTMLSpanElement>(), badge: React.createRef<HTMLSpanElement>(), glyph: React.createRef<HTMLSpanElement>(),
        pool: React.createRef<HTMLElement>()
      };
      render(
        <>
          <Toggle ref={r.toggle} aria-label="T" />
          <Segmented ref={r.seg} aria-label="S" options={['a', 'b']} />
          <Checkbox ref={r.check} aria-label="C" />
          <RadioGroup ref={r.radios} aria-label="R" options={['x']} />
          <TextField ref={r.field} label="F" />
          <Progress ref={r.prog} aria-label="P" value={2} />
          <Spinner ref={r.spin} />
          <Badge ref={r.badge}>B</Badge>
          <Glyph ref={r.glyph} shape="star" />
          <Pool ref={r.pool}>Pool</Pool>
        </>
      );
      expect(r.toggle.current).toBe(screen.getByRole('switch'));
      expect(r.seg.current).toBe(screen.getByRole('radiogroup', { name: 'S' }));
      expect(r.check.current).toBe(screen.getByRole('checkbox'));
      expect(r.radios.current).toBe(screen.getByRole('radiogroup', { name: 'R' }));
      expect(r.field.current).toBe(screen.getByRole('textbox'));
      expect(r.prog.current).toHaveClass('ga-progress');
      expect(r.spin.current).toBe(screen.getByRole('status'));
      expect(r.badge.current).toHaveClass('ga-badge');
      expect(r.glyph.current).toHaveClass('ga-glyph');
      expect(r.pool.current).toHaveClass('ga-pool');
    });

    it('passes id, style, data-* and handlers to the outer element', async () => {
      const user = userEvent.setup();
      const onToggleClick = vi.fn(), onSegKey = vi.fn();
      render(
        <>
          <Toggle aria-label="T" data-testid="t" style={{ marginTop: 3 }} onClick={onToggleClick} />
          <Segmented aria-label="S" options={['a', 'b']} data-testid="s" id="seg" onKeyDown={onSegKey} />
          <Badge data-testid="b" title="Status">B</Badge>
          <Spinner data-testid="sp" style={{ color: 'red' }} />
        </>
      );
      expect(screen.getByTestId('t')).toHaveStyle({ marginTop: '3px' });
      await user.click(screen.getByTestId('t'));
      expect(onToggleClick).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId('t')).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByTestId('s')).toHaveAttribute('id', 'seg');
      screen.getAllByRole('radio')[0].focus();
      await user.keyboard('{ArrowRight}');
      expect(onSegKey).toHaveBeenCalled();
      expect(screen.getAllByRole('radio')[1]).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByTestId('b')).toHaveAttribute('title', 'Status');
      expect(screen.getByTestId('sp')).toHaveStyle({ color: 'rgb(255, 0, 0)', width: '40px' });
    });

    it('shows state as data-state', async () => {
      const user = userEvent.setup();
      render(
        <>
          <Toggle aria-label="T" />
          <Checkbox aria-label="C" />
          <Checkbox aria-label="I" indeterminate data-testid="ind" />
          <Segmented aria-label="S" options={['a', 'b']} />
          <Progress aria-label="P" data-testid="p" />
        </>
      );
      const t = screen.getByRole('switch');
      expect(t).toHaveAttribute('data-state', 'unchecked');
      await user.click(t);
      expect(t).toHaveAttribute('data-state', 'checked');
      const c = screen.getByRole('checkbox', { name: 'C' }).closest('label')!;
      expect(c).toHaveAttribute('data-state', 'unchecked');
      await user.click(c);
      expect(c).toHaveAttribute('data-state', 'checked');
      expect(screen.getByTestId('ind')).toHaveAttribute('data-state', 'indeterminate');
      expect(screen.getAllByRole('radio').map((r) => r.getAttribute('data-state'))).toEqual(['on', 'off']);
      expect(screen.getByTestId('p')).toHaveAttribute('data-state', 'indeterminate');
    });
  });

  describe.skipIf(mode === 'flat')(`Progress metal in right-to-left (${mode})`, () => {
    const scenes = (props: { value?: number }, now: number) => {
      const { container } = render(<><Progress aria-label="Left" {...props} /><div dir="rtl"><Progress aria-label="Right" {...props} /></div></>);
      return Array.from(container.querySelectorAll('.ga-progress__rail')).map((rail) => (rail as any).__gaItem.model.scene(200, 16, 0, now).prims as number[][]);
    };
    const mirror = (p: number[]) => [p[0], 200 - p[3], p[2], 200 - p[1], ...p.slice(4)];

    it('fills from the right', () => {
      const [ltr, rtl] = scenes({ value: 30 }, 0);
      const [fill, lead] = rtl;
      expect(fill[1]).toBeCloseTo(194 - 188 * 0.3);
      expect(fill[3]).toBeCloseTo(194);
      expect(lead[1]).toBeCloseTo(fill[1]);
      rtl.forEach((p, i) => p.forEach((v, j) => expect(v).toBeCloseTo(mirror(ltr[i])[j])));
    });

    it('sweeps the indeterminate drops from the right, inside the track', () => {
      const [ltr, rtl] = scenes({}, 1200);
      expect(rtl.length).toBeGreaterThan(0);
      rtl.forEach((p, i) => {
        p.forEach((v, j) => expect(v).toBeCloseTo(mirror(ltr[i])[j]));
        expect(p[1] - p[5]).toBeGreaterThanOrEqual(0);
        expect(p[3] + p[5]).toBeLessThanOrEqual(200);
      });
    });
  });

  describe(`forms (${mode})`, () => {
    it('submits Toggle, Segmented, Checkbox and RadioGroup values with a native form', async () => {
      const user = userEvent.setup();
      render(
        <form data-testid="f">
          <Toggle name="auto" aria-label="Auto" />
          <Toggle name="night" value="yes" aria-label="Night" defaultChecked />
          <Segmented name="alloy" aria-label="Alloy" options={['gallium', 'gilt']} defaultValue="gilt" />
          <Checkbox name="seal" value="1" aria-label="Seal" defaultChecked />
          <RadioGroup name="crucible" aria-label="Crucible" options={['glass', 'steel']} defaultValue="steel" />
        </form>
      );
      const form = screen.getByTestId('f') as HTMLFormElement;
      expect(formValues(form)).toEqual({ night: ['yes'], alloy: ['gilt'], seal: ['1'], crucible: ['steel'] });
      await user.click(screen.getByRole('switch', { name: 'Auto' }));
      await user.click(screen.getByRole('switch', { name: 'Night' }));
      await user.click(screen.getByRole('radio', { name: 'gallium' }));
      expect(formValues(form)).toEqual({ auto: ['on'], alloy: ['gallium'], seal: ['1'], crucible: ['steel'] });
    });

    it('marks required and invalid controls', () => {
      render(
        <>
          <Toggle aria-label="T" required invalid />
          <Checkbox aria-label="C" required invalid />
          <RadioGroup aria-label="R" options={['a']} required invalid />
          <TextField label="Name" required invalid />
        </>
      );
      const t = screen.getByRole('switch');
      expect(t).toHaveAttribute('aria-required', 'true');
      expect(t).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByRole('checkbox')).toBeRequired();
      expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByRole('radio')).toBeRequired();
      expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true');
      const name = screen.getByRole('textbox', { name: /Name/ });
      expect(name).toBeRequired();
      expect(name).toHaveAttribute('aria-invalid', 'true');
    });

    it('read-only Toggle and Checkbox do not change', async () => {
      const user = userEvent.setup();
      const onT = vi.fn(), onC = vi.fn();
      render(<><Toggle aria-label="T" readOnly onChange={onT} /><Checkbox aria-label="C" readOnly onChange={onC} /></>);
      await user.click(screen.getByRole('switch'));
      await user.click(screen.getByRole('checkbox'));
      expect(onT).not.toHaveBeenCalled();
      expect(onC).not.toHaveBeenCalled();
      expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
      expect(screen.getByRole('checkbox')).not.toBeChecked();
    });

    it('disables a whole Segmented or RadioGroup', () => {
      render(<><Segmented aria-label="S" options={['a', 'b']} disabled /><RadioGroup aria-label="R" options={['x', 'y']} disabled /></>);
      screen.getAllByRole('radio').forEach((r) => expect(r).toBeDisabled());
    });

    it('Segmented never puts its tab stop on a disabled option', () => {
      render(<Segmented aria-label="S" options={[{ value: 'a', label: 'A', disabled: true }, 'b', 'c']} />);
      const radios = screen.getAllByRole('radio');
      expect(radios.map((r) => r.tabIndex)).toEqual([-1, 0, -1]);
      expect(radios[1]).toHaveAttribute('aria-checked', 'true');
    });

    it('TextField takes prefix and suffix and keeps its own describedby', () => {
      render(
        <>
          <span id="extra">Extra</span>
          <TextField label="Mass" prefix="≈" suffix="kg" hint="Net" aria-describedby="extra" />
        </>
      );
      const mass = screen.getByRole('textbox', { name: 'Mass' });
      expect(mass).toHaveAccessibleDescription('Extra Net');
      expect(screen.getByText('kg')).toHaveClass('ga-field__affix--end');
    });
  });

  describe(`GalliumProvider (${mode})`, () => {
    it('supplies strings, and nested providers override their parent', () => {
      render(
        <GalliumProvider strings={{ loading: 'Laden' }} alloy="gilt">
          <Spinner />
          <GalliumProvider strings={{ loading: 'Chargement' }}>
            <Spinner data-testid="inner" />
          </GalliumProvider>
          <Spinner label="Saving" />
        </GalliumProvider>
      );
      expect(screen.getByRole('status', { name: 'Laden' })).toBeInTheDocument();
      expect(screen.getByTestId('inner')).toHaveAccessibleName('Chargement');
      expect(screen.getByRole('status', { name: 'Saving' })).toBeInTheDocument();
    });

    it('has no axe violations', async () => {
      const { container } = render(
        <main>
          <form>
            <Toggle name="a" aria-label="A" required />
            <Segmented name="s" aria-label="S" options={['a', 'b']} />
            <TextField label="Mass" suffix="kg" required />
            <Checkbox name="c" invalid>Seal</Checkbox>
          </form>
        </main>
      );
      await expectNoAxeViolations(container);
    });
  });
}
