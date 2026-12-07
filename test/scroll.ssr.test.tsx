// @vitest-environment node
// ScrollArea renders on the server: no window, no warnings, no bars until the client has measured.
import { it, expect, vi } from 'vitest';
import * as React from 'react';
import { renderToString } from 'react-dom/server';

it('renders a ScrollArea to HTML without a DOM or warnings', async () => {
  const err = vi.spyOn(console, 'error').mockImplementation(() => {});
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const { ScrollArea } = await import('../src/components/ScrollArea');
  const html = renderToString(
    <ScrollArea aria-label="Activity" scrollbars="both" style={{ height: 120 }}>
      <p>Ga-2026-046 started</p>
    </ScrollArea>
  );
  expect(html).toContain('class="ga-scroll__viewport ga-scroll__viewport--both"');
  expect(html).toContain('role="region"');
  expect(html).toContain('Ga-2026-046 started');
  expect(html).not.toContain('ga-scroll__bar');
  expect(html).not.toContain('ga-flat');
  expect(err).not.toHaveBeenCalled();
  expect(warn).not.toHaveBeenCalled();
});
