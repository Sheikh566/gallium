// @vitest-environment node
// Server rendering of Tabs, ToggleGroup and Accordion: no DOM, no warnings, no flat class.
import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import { renderToString } from 'react-dom/server';

describe('disclosure server rendering', () => {
  it('renders to HTML without a DOM or warnings', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { Tabs } = await import('../src/components/Tabs');
    const { ToggleGroup } = await import('../src/components/ToggleGroup');
    const { Accordion } = await import('../src/components/Accordion');
    const html = renderToString(
      <main>
        <Tabs aria-label="Steps" tabs={[{ value: 'a', label: 'A', content: 'Panel A' }, { value: 'b', label: 'B', content: 'Panel B' }]} />
        <ToggleGroup aria-label="Marks" name="m" options={['x', 'y']} defaultValue={['x']} />
        <Accordion items={[{ value: 'a', title: 'A', content: 'Body A' }]} defaultValue={['a']} />
      </main>
    );
    for (const cls of ['ga-tabs', 'ga-tgroup', 'ga-acc']) expect(html).toContain(cls);
    expect(html).toContain('Panel A');
    expect(html).not.toContain('Panel B');
    expect(html).not.toContain('ga-flat');
    expect(err).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
});
