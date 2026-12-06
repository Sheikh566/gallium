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
        <G.GalliumProvider alloy="gilt" strings={{ close: 'Fermer' }}>
          <G.Popover title="Filter" trigger={<button>Filter</button>}>Body</G.Popover>
          <G.Select label="Alloy" options={['gallium', 'gilt']} />
          <G.Toaster />
          <G.Tabs aria-label="Steps" tabs={[{ value: 'a', label: 'A', content: 'A body' }, { value: 'b', label: 'B', content: 'B body' }]} />
          <G.ToggleGroup aria-label="Marks" options={['x', 'y']} />
          <G.Accordion items={[{ value: 'a', title: 'Alloy', content: 'Body' }]} />
          <G.Drawer open title="Details">Body</G.Drawer>
          <G.Alert title="Note">Body</G.Alert>
          <G.Card title="Batch">Body</G.Card>
          <G.Textarea label="Notes" />
          <G.Field label="Code"><input /></G.Field>
          <G.NumberInput label="Mass" />
          <G.Skeleton lines={2} />
          <G.Avatar alt="Ada Lovelace" />
          <G.Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Here' }]} />
          <G.Pagination count={5} />
          <G.Stepper aria-label="Pour" steps={[{ label: 'A' }, { label: 'B' }]} current={0} />
        </G.GalliumProvider>
      </main>
    );
    for (const cls of ['ga-btn', 'ga-toggle', 'ga-seg', 'ga-slider', 'ga-pool', 'ga-glyph', 'ga-badge', 'ga-field', 'ga-check',
      'ga-radios', 'ga-progress', 'ga-spinner', 'ga-toast', 'ga-dialog', 'ga-menu', 'ga-tip']) expect(html).toContain(cls);
    expect(html).not.toContain('ga-flat'); // the flat class is decided on the client, after hydration
    expect(err).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
});
