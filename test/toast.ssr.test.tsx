// @vitest-environment node
// The toast store and Toaster must import and render on the server, where there is no window.
import { it, expect, vi } from 'vitest';
import * as React from 'react';
import { renderToString } from 'react-dom/server';

it('imports, queues and renders without a DOM', async () => {
  const err = vi.spyOn(console, 'error').mockImplementation(() => {});
  const { Toaster, toast } = await import('../src/components/Toaster');
  const { Toast } = await import('../src/components/Toast');
  expect(typeof window).toBe('undefined');
  toast('Queued before hydration');
  const html = renderToString(<main><Toaster /><Toast tone="loading">Sealing</Toast><Toast tone="error">Seal failed</Toast></main>);
  expect(html).toContain('ga-toaster');
  expect(html).toContain('aria-label="Notifications"');
  expect(html).not.toContain('Queued before hydration'); // the server snapshot is empty, so hydration matches
  expect(html).toContain('role="alert"');
  expect(html).not.toContain('ga-flat');
  expect(err).not.toHaveBeenCalled();
});
