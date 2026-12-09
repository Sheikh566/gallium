import { describe, it, expect, afterEach, beforeAll } from 'vitest';
import { render, screen, act, cleanup, fireEvent } from '@testing-library/react';
import * as React from 'react';
import {
  Accordion, Button, Card, Combobox, CommandPalette, DateRangePicker, Dialog, Drawer, GalliumProvider, Glyph, Menu, NavList,
  Pagination, Pool, Popover, Progress, ScrollArea, Select, Spinner, Stepper, Tabs, Toast, ToggleGroup
} from '../src';
import type { Alloy, ButtonProps, GalliumDefaults, PoolProps } from '../src';
import { INK_ATTR, ON_METAL, METAL_FILL } from '../src/renderer/ink';
import { installWebGL } from './gl';

installWebGL(true);
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, get() { return 120; } });
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get() { return 40; } });
});

const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));

const DAY = { '--ground': '#e7e4df', '--env-zenith': '#c9c9ca', '--ink': '#15171a' };
const COPPER_FLAT = '#d2b89f', ROSE_FLAT = '#e0c4bd';
const ALLOY_TOKENS = { '--copper-f0': '#fbcbaa', '--copper-flat': COPPER_FLAT, '--rose-f0': '#f9cfc4', '--rose-flat': ROSE_FLAT, '--obsidian-f0': '#4a4d52', '--obsidian-flat': '#34373e' };

afterEach(() => { cleanup(); });

function Scope(p: { children: React.ReactNode; style?: Record<string, string> }) {
  return <div data-theme="light" data-testid="scope" style={{ ...DAY, ...ALLOY_TOKENS, ...p.style } as React.CSSProperties}>{p.children}</div>;
}

const fillOf = (el: Element) => (el as HTMLElement).style.getPropertyValue(METAL_FILL);
interface Surface { name: string; ui: (alloy?: Alloy) => React.ReactElement; open?: () => void; flatOpensLate?: boolean; idleInMetal?: boolean; others?: string }

const hosts = (s: Surface) => Array.from(document.querySelectorAll('canvas.ga-metal')).map((c) => c.parentElement!).filter((el) => !s.others || !el.matches(s.others));

const ITEMS = [{ value: 'a', label: 'Alpha', content: 'A' }, { value: 'b', label: 'Beta', content: 'B' }];
const SURFACES: Surface[] = [
  { name: 'Button', ui: (a) => <Button alloy={a}>Pour</Button> },
  { name: 'Pool', ui: (a) => <Pool alloy={a}>Basin</Pool> },
  { name: 'Glyph', ui: (a) => <Glyph alloy={a} shape="star" /> },
  { name: 'Progress', ui: (a) => <Progress alloy={a} value={40} label="Fill" /> },
  { name: 'Spinner', ui: (a) => <Spinner alloy={a} /> },
  { name: 'Toast', ui: (a) => <Toast alloy={a}>Saved</Toast> },
  { name: 'Dialog', ui: (a) => <Dialog alloy={a} defaultOpen title="Pour" /> },
  { name: 'Drawer', ui: (a) => <Drawer alloy={a} defaultOpen title="Pour" />, idleInMetal: true },
  { name: 'Card', ui: (a) => <Card alloy={a} accent title="Batch" /> },
  { name: 'Menu', ui: (a) => <Menu alloy={a} defaultOpen label="Actions" items={[{ label: 'Seal' }, { label: 'Pour' }]} />, others: '.ga-btn', idleInMetal: true },
  { name: 'Select', ui: (a) => <Select alloy={a} label="Vessel" options={['Glass', 'Steel']} />, idleInMetal: true },
  { name: 'Popover', ui: (a) => <Popover alloy={a} defaultOpen aria-label="Details" trigger={<button type="button">More</button>}>Body</Popover> },
  { name: 'ScrollArea', ui: (a) => <ScrollArea alloy={a} type="always" scrollbars="both">Rows</ScrollArea> },
  { name: 'Tabs', ui: (a) => <Tabs alloy={a} aria-label="Stages" tabs={ITEMS} /> },
  { name: 'ToggleGroup', ui: (a) => <ToggleGroup alloy={a} aria-label="Marks" options={['Bold', 'Italic']} defaultValue={['Bold']} /> },
  { name: 'Accordion', ui: (a) => <Accordion alloy={a} items={[{ value: 'a', title: 'Alpha', content: 'A' }, { value: 'b', title: 'Beta', content: 'B' }]} /> },
  { name: 'NavList', ui: (a) => <NavList alloy={a} aria-label="Main" value="#a" items={[{ label: 'A', href: '#a' }, { label: 'B', href: '#b' }]} /> },
  { name: 'Pagination', ui: (a) => <Pagination alloy={a} count={5} defaultPage={2} /> },
  { name: 'Stepper', ui: (a) => <Stepper alloy={a} current={1} steps={[{ label: 'Melt' }, { label: 'Pour' }, { label: 'Cool' }]} /> },
  { name: 'Combobox', ui: (a) => <Combobox alloy={a} label="Vessel" options={['Glass', 'Steel']} />, idleInMetal: true },
  { name: 'CommandPalette', ui: (a) => <CommandPalette alloy={a} defaultOpen items={[{ id: 'a', label: 'Seal', onSelect: () => {} }]} />, idleInMetal: true },
  {
    name: 'DateRangePicker', ui: (a) => <DateRangePicker alloy={a} label="Dates" mode="range" defaultValue={{ start: '2026-11-10', end: '2026-11-14' }} />,
    open: () => { fireEvent.click(screen.getByRole('button', { name: /Dates/ })); }, flatOpensLate: true
  }
];

async function surfaceFills(s: Surface, ui: React.ReactElement, defaults: GalliumDefaults): Promise<string[]> {
  render(<GalliumProvider {...defaults}><Scope>{ui}</Scope></GalliumProvider>);
  if (s.open) act(() => { s.open!(); });
  await wait(defaults.mode === 'flat' ? 20 : 80);
  const found = hosts(s);
  expect(found.length, s.name + ' surfaces').toBeGreaterThan(0);
  return found.map(fillOf);
}

const every = (s: Surface, fill: string) => hosts(s).map(() => fill);

describe('Model.alloy', () => {
  for (const mode of ['flat', 'metal'] as const) {
    for (const s of SURFACES) {
      if (mode === 'flat' ? s.flatOpensLate : s.idleInMetal) continue;
      describe(s.name + ' (' + mode + ')', () => {
        it('comes from the alloy prop on every surface', async () => {
          expect(await surfaceFills(s, s.ui('copper'), { mode })).toEqual(every(s, COPPER_FLAT));
        });

        it('comes from the provider when the prop is unset, and the prop beats the provider', async () => {
          expect(await surfaceFills(s, s.ui(), { mode, alloy: 'copper' })).toEqual(every(s, COPPER_FLAT));
          cleanup();
          expect(await surfaceFills(s, s.ui('rose'), { mode, alloy: 'copper' })).toEqual(every(s, ROSE_FLAT));
        });

        it('stays unset without either, so the scope decides', async () => {
          expect(await surfaceFills(s, s.ui(), { mode, alloy: undefined })).toEqual(every(s, ''));
        });
      });
    }
  }
});

describe('flat mode labels', () => {
  const inkState = (el: Element) => ({ ink: el.getAttribute(INK_ATTR), on: (el as HTMLElement).style.getPropertyValue(ON_METAL), fill: fillOf(el) });

  it('gives an explicit alloy with a -flat token its fill', async () => {
    render(<GalliumProvider mode="flat"><Scope><Button alloy="copper">Copper</Button></Scope></GalliumProvider>);
    await wait(20);
    expect(inkState(screen.getByRole('button', { name: 'Copper' }))).toEqual({ ink: null, on: '', fill: COPPER_FLAT });
  });

  it('turns the label light on obsidian by day', async () => {
    render(<GalliumProvider mode="flat"><Scope><Button alloy="obsidian">Noir</Button></Scope></GalliumProvider>);
    await wait(20);
    expect(inkState(screen.getByRole('button', { name: 'Noir' }))).toEqual({ ink: 'light', on: '', fill: '#34373e' });
  });

  it('leaves the default untouched', async () => {
    render(<GalliumProvider mode="flat"><Scope><Button>Plain</Button><Pool>Basin</Pool></Scope></GalliumProvider>);
    await wait(20);
    expect(document.querySelectorAll('[' + INK_ATTR + '], [style*="' + ON_METAL + '"], [style*="' + METAL_FILL + '"]')).toHaveLength(0);
  });
});

describe('Alloy', () => {
  it('accepts the seven built-in names and any name a token defines', () => {
    const builtIn: Alloy[] = ['gallium', 'gilt', 'copper', 'rose', 'obsidian', 'bismuth', 'pearl'];
    const custom: Alloy = 'brandium';
    const button: ButtonProps = { children: 'Pour', alloy: 'brandium' };
    const pool: PoolProps = { children: 'Basin', alloy: custom };
    const defaults: GalliumDefaults = { alloy: 'brandium' };
    expect([...builtIn, button.alloy, pool.alloy, defaults.alloy]).toHaveLength(10);
    expect(<Button alloy="brandium">Pour</Button>).toBeTruthy();
  });
});
