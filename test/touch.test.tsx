import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import * as React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { installWebGL } from './gl';
import { NumberInput } from '../src/components/NumberInput';
import { Combobox } from '../src/components/Combobox';
import { trackModal, releaseModal } from '../src/components/modal';

installWebGL(false);

const css = readFileSync(resolve(__dirname, '../dist/gallium.css'), 'utf8');

function rule(selector: string): string {
  const at = css.indexOf('\n' + selector + ' {');
  if (at < 0) throw new Error('No rule for ' + selector);
  return css.slice(at, css.indexOf('}', at));
}

afterEach(cleanup);

describe('NumberInput steppers', () => {
  function tap(pointerType: string) {
    render(<NumberInput label="Mass" defaultValue={2} />);
    const up = screen.getByRole('button', { name: 'Increase', hidden: true });
    fireEvent.pointerDown(up, { pointerType });
    fireEvent.click(up);
    return screen.getByRole('spinbutton', { name: 'Mass' });
  }

  it('step without focusing the field on touch, so no keyboard opens', () => {
    const input = tap('touch');
    expect(input).toHaveValue('3');
    expect(input).not.toHaveFocus();
  });

  it('focus the field when pressed with a mouse', () => {
    const input = tap('mouse');
    expect(input).toHaveValue('3');
    expect(input).toHaveFocus();
  });
});

describe('Combobox chevron', () => {
  it('opens and closes the list', () => {
    const { container } = render(<Combobox label="Metal" options={['Gallium', 'Indium']} />);
    const input = screen.getByRole('combobox', { name: 'Metal' });
    const chevron = container.querySelector('.ga-combo__chevron')!;
    fireEvent.mouseDown(chevron);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveFocus();
    fireEvent.mouseDown(chevron);
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('receives pointer events', () => {
    expect(rule('.ga-combo__chevron')).not.toMatch(/pointer-events:\s*none/);
  });
});

describe('modal scroll lock', () => {
  it('holds the page still while any modal is open and restores what was there', () => {
    const root = document.documentElement;
    root.style.overflow = 'clip';
    const a = document.createElement('dialog'), b = document.createElement('dialog');
    trackModal(a);
    expect(root.style.overflow).toBe('hidden');
    trackModal(b);
    releaseModal(a);
    expect(root.style.overflow).toBe('hidden');
    releaseModal(b);
    expect(root.style.overflow).toBe('clip');
    root.style.overflow = '';
  });
});

describe('touch CSS', () => {
  it('gives text controls a 16px font on coarse pointers, which keeps iOS Safari from zooming on focus', () => {
    const block = css.slice(css.indexOf('@media (pointer: coarse)'));
    const selectors = block.slice(0, block.indexOf('{', block.indexOf('{') + 1));
    for (const s of ['.ga-field__input', '.ga-number__input', '.ga-combo__input']) expect(selectors).toContain(s);
    expect(block.slice(0, block.indexOf('}'))).toContain('font-size: 16px');
  });

  it('turns off double-tap zoom on controls', () => {
    expect(css).toMatch(/:where\(button, a, input, textarea, label, summary, \[role\], \[tabindex\]\) \{ touch-action: manipulation; \}/);
  });
});
