// @vitest-environment node
// Server rendering of the extras: no window or document, no warnings, no flat class in the HTML.
import { it, expect, vi } from 'vitest';
import * as React from 'react';
import { renderToString } from 'react-dom/server';

it('renders the extras to HTML without a DOM or warnings', async () => {
  const err = vi.spyOn(console, 'error').mockImplementation(() => {});
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const { NumberInput } = await import('../src/components/NumberInput');
  const { Skeleton } = await import('../src/components/Skeleton');
  const { Avatar } = await import('../src/components/Avatar');
  const { Breadcrumbs } = await import('../src/components/Breadcrumbs');
  const { Pagination } = await import('../src/components/Pagination');
  const { Stepper } = await import('../src/components/Stepper');
  const html = renderToString(
    <main>
      <NumberInput label="Mass" name="mass" defaultValue={3} format={{ style: 'unit', unit: 'gram' }} />
      <Skeleton lines={2} />
      <Avatar alt="Ada Lovelace" status="online" />
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Here' }]} />
      <Pagination count={9} />
      <Stepper aria-label="Pour" steps={[{ label: 'A' }, { label: 'B' }]} current={1} />
    </main>
  );
  expect(html).toContain('role="spinbutton"');
  expect(html).toContain('aria-current="step"');
  expect(html).not.toContain('ga-flat');
  expect(err).not.toHaveBeenCalled();
  expect(warn).not.toHaveBeenCalled();
});
