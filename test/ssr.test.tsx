// @vitest-environment node
// Server rendering: importing the library and rendering every component must work without window or document.
import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import { renderToString } from 'react-dom/server';

describe('server rendering', () => {
  it('runs without a DOM', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
  });

  it('imports and renders every component to HTML without warnings', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const G = await import('../src');
    expect(G.supported()).toBe(false);
    G.setRoomTracking(false);
    G.refreshTheme();
    const html = renderToString(
      <main>
        <G.Button>Start pour</G.Button>
        <G.Toggle aria-label="Night" />
        <G.Segmented aria-label="Alloy" options={['a', 'b']} />
        <G.Slider label="Temp" />
        <G.Pool><p>Pool</p></G.Pool>
        <G.Glyph shape="knot" />
        <G.Badge>Ok</G.Badge>
        <G.TextField label="Name" />
        <G.Checkbox>Seal</G.Checkbox>
        <G.RadioGroup aria-label="Pick" options={['x', 'y']} defaultValue="x" />
        <G.Progress value={3} aria-label="Load" />
        <G.Spinner />
        <G.Toast>Saved</G.Toast>
        <G.Dialog open title="Hi">Body</G.Dialog>
        <G.Menu label="More" items={[{ label: 'One' }, { separator: true }]} />
        <G.Tooltip content="Tip"><button>i</button></G.Tooltip>
      </main>
    );
    for (const cls of ['ga-btn', 'ga-toggle', 'ga-seg', 'ga-slider', 'ga-pool', 'ga-glyph', 'ga-badge', 'ga-field', 'ga-check',
      'ga-radios', 'ga-progress', 'ga-spinner', 'ga-toast', 'ga-dialog', 'ga-menu', 'ga-tip']) expect(html).toContain(cls);
    expect(html).not.toContain('ga-flat'); // the flat class is decided on the client, after hydration
    expect(err).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
});
