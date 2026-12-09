import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { Combobox } from '../src/components/Combobox';
import { DateRangePicker } from '../src/components/DateRangePicker';
import { CommandPalette, type CommandItem } from '../src/components/CommandPalette';
import { GalliumProvider } from '../src/provider';
import { E } from '../src/renderer/engine';

export type Mode = 'webgl' | 'flat';

const COMMANDS: CommandItem[] = [
  { id: 'seal', label: 'Seal batch', onSelect: () => {} },
  { id: 'pour', label: 'Pour batch', onSelect: () => {} }
];

function metalHost(selector: string): HTMLElement {
  const host = document.querySelector<HTMLElement>(selector)!;
  expect(host.querySelector(':scope > canvas.ga-metal')).not.toBeNull();
  return host;
}

export function pickerMetalSuite(mode: Mode) {
  const flat = mode === 'flat';

  describe(`Picker metal (${mode})`, () => {
    it('Combobox draws its bead in the option panel', async () => {
      const user = userEvent.setup();
      render(<Combobox label="Alloy" options={['Gallium', 'Indium', 'Tin']} />);
      await user.click(screen.getByRole('combobox', { name: 'Alloy' }));
      await user.keyboard('{ArrowDown}');
      const panel = metalHost('.ga-combo__panel');
      await waitFor(() => expect(panel.classList.contains('ga-flat')).toBe(flat));
      expect(screen.getByRole('option', { name: 'Gallium' })).toHaveClass('is-active');
    });

    it('CommandPalette draws its bead on the surface and releases it when closed', async () => {
      const user = userEvent.setup();
      render(<CommandPalette defaultOpen items={COMMANDS} />);
      const surface = metalHost('.ga-cmd__surface');
      await waitFor(() => expect(surface.classList.contains('ga-flat')).toBe(flat));
      if (!flat) expect(E.items.some((it) => it.host === surface)).toBe(true);
      await user.keyboard('{Escape}');
      await waitFor(() => expect(document.querySelector('.ga-cmd__surface')).toBeNull());
      expect(E.items.some((it) => it.host === surface)).toBe(false);
    });

    it('DateRangePicker draws its beads on the calendar', async () => {
      const user = userEvent.setup();
      render(<DateRangePicker label="Pour dates" defaultValue={{ start: '2026-03-04', end: '2026-03-18' }} />);
      await user.click(screen.getByRole('button', { name: /Pour dates/ }));
      const cal = metalHost('.ga-date__cal');
      await waitFor(() => expect(cal.classList.contains('ga-flat')).toBe(flat));
    });

    it('stays flat inside a flat provider', async () => {
      const user = userEvent.setup();
      render(<GalliumProvider mode="flat"><Combobox label="Alloy" options={['Gallium']} /></GalliumProvider>);
      await user.click(screen.getByRole('combobox', { name: 'Alloy' }));
      expect(metalHost('.ga-combo__panel')).toHaveClass('ga-flat');
    });
  });
}
