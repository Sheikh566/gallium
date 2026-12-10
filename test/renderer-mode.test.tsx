import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Button, Badge, Toggle, GalliumProvider, useGallium } from '../src';
import { E, readThemeFor } from '../src/renderer/engine';
import { lin, parseColor } from '../src/renderer/color';
import { opaquePixel } from './gl';

const calls = { webgl2: 0, uniforms: [] as Array<[string, number[]]> };
const blits = new Map<HTMLCanvasElement, number>();
function noop() { return {}; }
function fakeGL(): WebGL2RenderingContext {
  const consts: Record<string, unknown> = {
    COMPILE_STATUS: 1, LINK_STATUS: 2, VERTEX_SHADER: 3, FRAGMENT_SHADER: 4, ARRAY_BUFFER: 5, STATIC_DRAW: 6, FLOAT: 7,
    COLOR_BUFFER_BIT: 8, TRIANGLES: 9,
    getShaderParameter: () => true, getProgramParameter: () => true, getAttribLocation: () => 0,
    getUniformLocation: (_p: unknown, n: string) => n,
    uniform3fv: (n: string, v: ArrayLike<number>) => { calls.uniforms.push([n, Array.from(v)]); }
  };
  return new Proxy(consts, { get: (t, k: string) => (k in t ? t[k] : k === 'then' ? undefined : noop) }) as unknown as WebGL2RenderingContext;
}
(HTMLCanvasElement.prototype as any).getContext = function (this: HTMLCanvasElement, type: string) {
  if (type === 'webgl2') { calls.webgl2++; return fakeGL(); }
  if (type === '2d') {
    const cv = this;
    return new Proxy({} as Record<string, unknown>, {
      get: (t, k: string) => k === 'drawImage' ? () => { blits.set(cv, (blits.get(cv) || 0) + 1); } : k in t ? t[k] : k === 'then' ? undefined : k === 'getImageData' ? opaquePixel : noop,
      set: (t, k: string, v) => { t[k] = v; return true; }
    });
  }
  return null;
};

const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const canvasOf = (el: Element) => el.querySelector('canvas.ga-metal') as HTMLCanvasElement;
const blitsOf = (el: Element) => blits.get(canvasOf(el)) || 0;
const registered = (el: Element) => !!(el as any).__gaItem;

describe('flat mode', () => {
  it('keeps every surface matte and never creates a WebGL2 context', async () => {
    render(
      <GalliumProvider mode="flat">
        <Button>Go</Button>
        <Toggle aria-label="Night" />
        <Badge>Ok</Badge>
      </GalliumProvider>
    );
    await wait(50);
    expect(screen.getByRole('button', { name: 'Go' })).toHaveClass('ga-flat');
    expect(document.querySelector('.ga-toggle__track')).toHaveClass('ga-flat');
    expect(document.querySelector('.ga-badge__bead')).toHaveClass('ga-flat');
    expect(registered(screen.getByRole('button', { name: 'Go' }))).toBe(false);
    expect(E.ok).toBe(null);
    expect(calls.webgl2).toBe(0);
  });

  it('is flat on the server and in the first client render', () => {
    const html = renderToString(<GalliumProvider mode="flat"><Button>Go</Button></GalliumProvider>);
    expect(html).toMatch(/ga-flat/);
  });

  it('exposes mode, roomTracking and density through useGallium, inherited by nested providers', () => {
    const seen: unknown[] = [];
    function Probe() { const g = useGallium(); seen.push([g.mode, g.roomTracking, g.density]); return null; }
    render(
      <>
        <Probe />
        <GalliumProvider mode="flat" roomTracking={false} density="compact">
          <Probe />
          <GalliumProvider alloy="gilt"><Probe /></GalliumProvider>
          <GalliumProvider mode="metal" roomTracking density="comfortable"><Probe /></GalliumProvider>
        </GalliumProvider>
      </>
    );
    expect(seen).toEqual([
      ['metal', true, 'comfortable'],
      ['flat', false, 'compact'],
      ['flat', false, 'compact'],
      ['metal', true, 'comfortable']
    ]);
  });
});

describe('with the renderer', () => {
  beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, get() { return 120; } });
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get() { return 40; } });
  });

  it('a metal provider inside a flat one draws its surfaces; the flat ones stay unregistered', async () => {
    render(
      <GalliumProvider mode="flat">
        <Button>Row</Button>
        <GalliumProvider mode="metal"><Button>Hero</Button></GalliumProvider>
      </GalliumProvider>
    );
    await wait(80);
    const row = screen.getByRole('button', { name: 'Row' }), hero = screen.getByRole('button', { name: 'Hero' });
    expect(E.ok).toBe(true);
    expect(calls.webgl2).toBe(1);
    expect(row).toHaveClass('ga-flat');
    expect(registered(row)).toBe(false);
    expect(hero).not.toHaveClass('ga-flat');
    expect(registered(hero)).toBe(true);
    expect(hero).toHaveAttribute('data-ga-painted');
    expect(row).not.toHaveAttribute('data-ga-painted');
  });

  it('a flat provider inside the default metal one keeps its surfaces matte', async () => {
    render(
      <>
        <Button>Hero</Button>
        <GalliumProvider mode="flat"><Button>Dense</Button></GalliumProvider>
      </>
    );
    await wait(50);
    const hero = screen.getByRole('button', { name: 'Hero' }), dense = screen.getByRole('button', { name: 'Dense' });
    expect(registered(hero)).toBe(true);
    expect(hero).not.toHaveClass('ga-flat');
    expect(registered(dense)).toBe(false);
    expect(dense).toHaveClass('ga-flat');
    expect(blitsOf(dense)).toBe(0);
  });

  it('switching mode at runtime unregisters and re-registers the surface', async () => {
    const ui = (mode: 'metal' | 'flat') => <GalliumProvider mode={mode}><Button>Go</Button></GalliumProvider>;
    const { rerender } = render(ui('metal'));
    await wait(50);
    const b = screen.getByRole('button', { name: 'Go' });
    const n = E.items.length;
    expect(registered(b)).toBe(true);
    expect(b).toHaveAttribute('data-ga-painted');
    rerender(ui('flat'));
    await wait(20);
    expect(registered(b)).toBe(false);
    expect(E.items.length).toBe(n - 1);
    expect(b).toHaveClass('ga-flat');
    expect(b).not.toHaveAttribute('data-ga-painted');
    rerender(ui('metal'));
    await wait(50);
    expect(registered(b)).toBe(true);
    expect(b).not.toHaveClass('ga-flat');
    expect(b).toHaveAttribute('data-ga-painted');
  });

  it('roomTracking={false} skips room redraws inside the provider but not outside it', async () => {
    render(
      <>
        <Button>Out</Button>
        <GalliumProvider roomTracking={false}><Button>In</Button></GalliumProvider>
      </>
    );
    const out = screen.getByRole('button', { name: 'Out' }), inside = screen.getByRole('button', { name: 'In' });
    expect((inside as any).__gaItem.roomTracking).toBe(false);
    await wait(1500);
    const o0 = blitsOf(out), i0 = blitsOf(inside);
    expect(o0).toBeGreaterThan(0);
    expect(i0).toBeGreaterThan(0);
    act(() => { window.dispatchEvent(new MouseEvent('pointermove', { clientX: 900, clientY: 700 })); });
    await wait(200);
    expect(blitsOf(out)).toBeGreaterThan(o0);
    expect(blitsOf(inside)).toBe(i0);
  });

  it('a pointer move does not wake the frame loop when every surface ignores the room', async () => {
    render(<GalliumProvider roomTracking={false}><Button>Calm</Button></GalliumProvider>);
    await wait(1500);
    const raf = vi.spyOn(window, 'requestAnimationFrame');
    act(() => { window.dispatchEvent(new MouseEvent('pointermove', { clientX: 10, clientY: 10 })); });
    await wait(100);
    expect(raf).not.toHaveBeenCalled();
    raf.mockRestore();
  });

  it('marks a surface painted only after its first draw, and clears the mark when the context is lost', async () => {
    expect(renderToString(<Button>Go</Button>)).not.toMatch(/data-ga-painted/);
    render(<Button>Go</Button>);
    const b = screen.getByRole('button', { name: 'Go' });
    expect(registered(b)).toBe(true);
    expect(b).not.toHaveAttribute('data-ga-painted');
    await wait(50);
    expect(b).toHaveAttribute('data-ga-painted');

    const lost = new Event('webglcontextlost', { cancelable: true });
    act(() => { E.cv!.dispatchEvent(lost); });
    expect(b).not.toHaveAttribute('data-ga-painted');
    expect(b).toHaveClass('ga-flat');
    act(() => { E.cv!.dispatchEvent(new Event('webglcontextrestored')); });
    await wait(50);
    expect(E.ok).toBe(true);
    expect(b).not.toHaveClass('ga-flat');
    expect(b).toHaveAttribute('data-ga-painted');
  });

  it('a frame already queued when the context is lost does not mark surfaces painted again', async () => {
    render(<Button>Queued</Button>);
    const b = screen.getByRole('button', { name: 'Queued' });
    await wait(50);
    expect(b).toHaveAttribute('data-ga-painted');

    act(() => {
      window.dispatchEvent(new MouseEvent('pointermove', { clientX: 40, clientY: 40 }));
      E.cv!.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
    });
    expect(E.raf).not.toBe(0);
    await wait(50);
    expect(b).not.toHaveAttribute('data-ga-painted');
    expect(b).toHaveClass('ga-flat');

    act(() => { E.cv!.dispatchEvent(new Event('webglcontextrestored')); });
    await wait(50);
    expect(b).toHaveAttribute('data-ga-painted');
  });

  it('a surface inside a scoped [data-theme] reads that container\'s tokens', async () => {
    const zen = (hex: string) => lin(parseColor(hex, [0, 0, 0, 1]));
    render(
      <>
        <Button>Light</Button>
        <div data-theme="dark" data-testid="dark" style={{ ['--ground' as any]: '#111111', ['--env-zenith' as any]: '#202020' }}>
          <div><Button>Dark</Button></div>
        </div>
        <div data-theme="dark" data-testid="prefixed" style={{ ['--ga-ground' as any]: '#101010', ['--ga-env-zenith' as any]: '#303030' }}>
          <Button>Prefixed</Button>
        </div>
      </>
    );
    await wait(80);
    const dark = screen.getByTestId('dark'), prefixed = screen.getByTestId('prefixed');
    expect((screen.getByRole('button', { name: 'Dark' }) as any).__gaItem.themeEl).toBe(dark);
    expect((screen.getByRole('button', { name: 'Prefixed' }) as any).__gaItem.themeEl).toBe(prefixed);
    expect((screen.getByRole('button', { name: 'Light' }) as any).__gaItem.themeEl).toBe(document.documentElement);
    expect(readThemeFor(document.documentElement).dark).toBe(false);
    expect(readThemeFor(dark).dark).toBe(true);
    expect(readThemeFor(prefixed).dark).toBe(true);
    expect(readThemeFor(prefixed).zen).toEqual(zen('#303030'));

    const drawn = calls.uniforms.filter(([n]) => n === 'uZen').map(([, v]) => v);
    expect(drawn).toContainEqual(zen('#202020'));
    expect(drawn).toContainEqual(zen('#303030'));
    expect(drawn).toContainEqual(readThemeFor(document.documentElement).zen);

    act(() => { dark.style.setProperty('--env-zenith', '#404040'); });
    await wait(80);
    expect(readThemeFor(dark).zen).toEqual(zen('#404040'));
    expect(calls.uniforms.filter(([n]) => n === 'uZen').map(([, v]) => v)).toContainEqual(zen('#404040'));
  });
});

describe('matte components', () => {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '../src');
  function graph(file: string, seen = new Set<string>()): Set<string> {
    if (seen.has(file)) return seen;
    seen.add(file);
    const src = readFileSync(file, 'utf8');
    for (const m of src.matchAll(/^\s*(?:import|export)\s+(?!type\b)(?:[^'";]*?\bfrom\s+)?['"](\.[^'"]+)['"]/gm)) {
      graph(resolve(dirname(file), m[1] + '.ts'), seen);
    }
    return seen;
  }

  it.each(['components/TextField', 'components/Textarea', 'components/Field', 'components/Skeleton', 'components/Breadcrumbs', 'provider', 'renderer/domHooks'])(
    '%s never reaches the WebGL renderer',
    (f) => {
      const mods = [...graph(resolve(root, f + '.ts'))].map((p) => p.slice(root.length + 1));
      expect(mods.length).toBeGreaterThan(0);
      for (const banned of ['renderer/engine.ts', 'renderer/shaders.ts', 'renderer/spring.ts', 'renderer/motion.ts', 'renderer/hooks.ts']) {
        expect(mods).not.toContain(banned);
      }
    }
  );

  it('the import scan does find the renderer from a metal component', () => {
    const mods = [...graph(resolve(root, 'components/Card.ts'))].map((p) => p.slice(root.length + 1));
    expect(mods).toContain('renderer/engine.ts');
    expect(mods).toContain('renderer/shaders.ts');
  });
});
