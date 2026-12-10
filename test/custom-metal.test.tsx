import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import * as React from 'react';
import { Button, Toggle, Pool, Glyph, Badge, Checkbox, GalliumProvider } from '../src';
import { init, add, remove } from '../src/renderer/engine';
import { readThemeFor, materialOf, scopeRoot, parseNumber, parseStudio } from '../src/renderer/theme';
import { chooseInk, applyLabel, forgetLabel, INK_ATTR, ON_METAL, METAL_FILL, type MetalLabel } from '../src/renderer/ink';
import { lin, parseColor, type RGBA } from '../src/renderer/color';
import type { Item, Model } from '../src/renderer/types';
import { opaquePixel } from './gl';

const uniforms: Array<[string, number[]]> = [];
function noop() { return {}; }
function fakeGL(): WebGL2RenderingContext {
  const consts: Record<string, unknown> = {
    COMPILE_STATUS: 1, LINK_STATUS: 2, VERTEX_SHADER: 3, FRAGMENT_SHADER: 4, ARRAY_BUFFER: 5, STATIC_DRAW: 6, FLOAT: 7, TRIANGLES: 9,
    getShaderParameter: () => true, getProgramParameter: () => true, getAttribLocation: () => 0,
    getUniformLocation: (_p: unknown, n: string) => n,
    uniform3fv: (n: string, v: ArrayLike<number>) => { uniforms.push([n, Array.from(v)]); },
    uniform4f: (n: string, ...v: number[]) => { uniforms.push([n, v]); }
  };
  return new Proxy(consts, { get: (t, k: string) => (k in t ? t[k] : k === 'then' ? undefined : noop) }) as unknown as WebGL2RenderingContext;
}
(HTMLCanvasElement.prototype as any).getContext = function (type: string) {
  if (type === 'webgl2') return fakeGL();
  if (type === '2d') return new Proxy({} as Record<string, unknown>, { get: (t, k: string) => (k in t ? t[k] : k === 'then' ? undefined : k === 'getImageData' ? opaquePixel : noop), set: (t, k: string, v) => { t[k] = v; return true; } });
  return null;
};

const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const linHex = (hex: string) => lin(parseColor(hex, [0, 0, 0, 1]));
const last = (name: string) => { for (let i = uniforms.length - 1; i >= 0; i--) if (uniforms[i][0] === name) return uniforms[i][1]; return null; };
const drawnWith = (name: string) => uniforms.filter(([n]) => n === name).map(([, v]) => v);
const rgba = (hex: string): RGBA => parseColor(hex, [0, 0, 0, 1]);
const inkState = (el: Element) => ({
  ink: el.getAttribute(INK_ATTR), on: (el as HTMLElement).style.getPropertyValue(ON_METAL), fill: (el as HTMLElement).style.getPropertyValue(METAL_FILL)
});
const untouched = { ink: null, on: '', fill: '' };

const NIGHT = { '--ground': '#0e0f11', '--env-zenith': '#4a4c50', '--env-wall': '#6c7077', '--env-shade': '#040405', '--ink': '#eef0f2' } as React.CSSProperties;
const DAY = { '--ground': '#e7e4df', '--env-zenith': '#c9c9ca', '--env-wall': '#73767a', '--env-shade': '#1c1e21', '--ink': '#15171a' } as React.CSSProperties;
const OBSIDIAN = { '--obsidian-f0': '#4a4d52', '--obsidian-flat': '#34373e' } as React.CSSProperties;

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, get() { return 120; } });
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get() { return 40; } });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

function scope(style: Record<string, string>, attrs: Record<string, string> = { 'data-theme': 'light' }): HTMLElement {
  const el = document.createElement('div');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  for (const [k, v] of Object.entries(style)) el.style.setProperty(k, v);
  document.body.appendChild(el);
  return el;
}

describe('tokens', () => {
  it('parses and clamps numbers, and falls back on junk', () => {
    expect(parseNumber('1.2', 1, 0.6, 1.5)).toBe(1.2);
    expect(parseNumber('3', 1, 0.6, 1.5)).toBe(1.5);
    expect(parseNumber('0.1', 1, 0.6, 1.5)).toBe(0.6);
    expect(parseNumber('wide', 1, 0.6, 1.5)).toBe(1);
    expect(parseNumber('', 1, 0.6, 1.5)).toBe(1);
  });

  it('names the five studios and reads anything else as loft', () => {
    expect(['loft', 'noir', 'horizon', 'aurora', 'neon', 'disco', ''].map(parseStudio)).toEqual([0, 1, 2, 3, 4, 0, 0]);
  });

  it('reads studio, meniscus-scale, alloy and accents from a scope, --name before --ga-name', () => {
    const el = scope({ '--studio': 'neon', '--ga-studio': 'noir', '--ga-meniscus-scale': '9', '--alloy': '"copper"', '--env-accent': '#ff0000', '--ga-env-accent-2': '#0000ff' });
    const T = readThemeFor(el);
    expect(T.studio).toBe(4);
    expect(T.meniscus).toBe(1.5);
    expect(T.alloy).toBe('copper');
    expect(T.accent).toEqual(linHex('#ff0000'));
    expect(T.accent2).toEqual(linHex('#0000ff'));
    el.remove();
  });

  it('defaults to gallium in the loft at scale 1', () => {
    const T = readThemeFor(scope({}));
    expect([T.alloy, T.studio, T.meniscus]).toEqual(['gallium', 0, 1]);
  });
});

describe('scope roots', () => {
  it('is the nearest [data-theme] or [data-look], else <html>', () => {
    const outer = scope({}, { 'data-theme': 'dark' }), look = document.createElement('section'), inner = document.createElement('span'), bare = document.createElement('b');
    look.setAttribute('data-look', 'noir'); outer.appendChild(look); look.appendChild(inner); document.body.appendChild(bare);
    expect(scopeRoot(inner)).toBe(look);
    expect(scopeRoot(look)).toBe(look);
    expect(scopeRoot(outer)).toBe(outer);
    expect(scopeRoot(bare)).toBe(document.documentElement);
    outer.remove(); bare.remove();
  });
});

describe('alloys', () => {
  it('reads f0, finish and film, clamps them, and treats a missing finish or film as 0', () => {
    const T = readThemeFor(scope({ '--teal-f0': '#00ffee', '--teal-finish': '4', '--teal-film': '-1', '--copper-f0': '#fbcbaa', '--copper-flat': '#d2b89f' }));
    expect(materialOf(T, 'teal')).toMatchObject({ name: 'teal', f0: linHex('#00ffee'), finish: 1, film: 0, flat: null, on: null });
    expect(materialOf(T, 'copper')).toMatchObject({ finish: 0, film: 0, flat: rgba('#d2b89f') });
  });

  it('keeps built-in gallium and gilt reflectance when no tokens are loaded', () => {
    const T = readThemeFor(scope({}));
    expect(materialOf(T, 'gallium').f0).toEqual(lin([0.89, 0.89, 0.9, 1]));
    expect(materialOf(T, 'gilt').f0).toEqual(lin([0.94, 0.79, 0.48, 1]));
  });

  it('renders an unknown alloy as gallium and warns once per name', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const T = readThemeFor(scope({ '--gallium-f0': '#e3e4e6' }));
    expect(materialOf(T, 'unobtainium').f0).toEqual(materialOf(T, 'gallium').f0);
    expect(materialOf(readThemeFor(scope({})), 'unobtainium').f0).toEqual(lin([0.89, 0.89, 0.9, 1]));
    materialOf(T, 'vibranium');
    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn.mock.calls[0][0]).toMatch(/unobtainium/);
  });

  it('reads --on-<alloy> as a label override, except --on-gilt, which names text on the gilt fill', () => {
    const T = readThemeFor(scope({ '--teal-f0': '#00ffee', '--on-teal': '#102030', '--on-gilt': '#1d1607' }));
    expect(materialOf(T, 'teal').on).toEqual(rgba('#102030'));
    expect(materialOf(T, 'gilt').on).toBeNull();
  });
});

describe('the ink rule', () => {
  const T = () => readThemeFor(scope({ ...DAY } as Record<string, string>));
  const gallium = (t: ReturnType<typeof T>) => materialOf(t, 'gallium');

  it('keeps the natural ink when it reaches 7:1', () => {
    const t = T();
    expect(chooseInk(t, gallium(t), [rgba('#c4c4c4'), rgba('#d0d0d0')])).toMatchObject({ side: null, color: t.ink, override: null });
  });

  it('switches to ink-on-dark on dark metal, judged by the worst top', () => {
    const t = T();
    const pick = chooseInk(t, gallium(t), [rgba('#c4c4c4'), rgba('#303030')]);
    expect(pick.side).toBe('light');
    expect(pick.color).toEqual(rgba('#eef0f2'));
  });

  it('marks no side when the better ink is the natural one, even below 7:1', () => {
    const t = T();
    expect(chooseInk(t, gallium(t), [rgba('#a8a8a8')])).toMatchObject({ side: null, color: t.ink });
  });

  it('uses --on-<alloy> and picks its side by luminance', () => {
    const t = readThemeFor(scope({ ...DAY, '--teal-f0': '#00ffee', '--on-teal': '#fff0f0' } as Record<string, string>));
    expect(chooseInk(t, materialOf(t, 'teal'), [rgba('#c4c4c4')])).toMatchObject({ side: 'light', color: rgba('#fff0f0'), override: rgba('#fff0f0') });
  });

  it('warns once per alloy when even the best ink stays under 4.5:1', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const t = readThemeFor(scope({ ...DAY, '--mid-f0': '#808080' } as Record<string, string>));
    chooseInk(t, materialOf(t, 'mid'), [rgba('#767676'), rgba('#7a7a7a')]);
    chooseInk(t, materialOf(t, 'mid'), [rgba('#767676')]);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toMatch(/"mid"/);
  });
});

describe('label DOM contract', () => {
  const light: MetalLabel = { ink: { side: 'light', color: rgba('#eef0f2'), override: null, best: 12 }, fill: rgba('#34373e') };
  const natural: MetalLabel = { ink: { side: null, color: rgba('#15171a'), override: null, best: 10 }, fill: null };

  it('writes the side and fill, and clears them again', () => {
    const host = scope({});
    applyLabel(host, light);
    expect(inkState(host)).toEqual({ ink: 'light', on: '', fill: '#34373e' });
    applyLabel(host, natural);
    expect(inkState(host)).toEqual(untouched);
    forgetLabel(host); host.remove();
  });

  it('writes an override colour with its side', () => {
    const host = scope({});
    applyLabel(host, { ink: { side: 'dark', color: rgba('#202a10'), override: rgba('#202a10'), best: 9 }, fill: null });
    expect(inkState(host)).toEqual({ ink: 'dark', on: '#202a10', fill: '' });
    forgetLabel(host); host.remove();
  });

  it('pins a nested natural surface so it does not inherit the outer one, in either order', () => {
    const outer = scope({}), inner = document.createElement('button');
    outer.appendChild(inner);
    applyLabel(inner, natural);
    expect(inkState(inner)).toEqual(untouched);
    applyLabel(outer, light);
    expect(inkState(inner)).toEqual({ ink: 'dark', on: '#15171a', fill: 'initial' });
    applyLabel(outer, natural);
    expect(inkState(inner)).toEqual(untouched);
    forgetLabel(inner); forgetLabel(outer); outer.remove();
  });

  it('clears what it wrote when a host stops being metal, and leaves every other inline value', () => {
    const host = scope({});
    host.style.setProperty('--own', '1px'); host.style.color = 'red';
    applyLabel(host, { ink: { side: 'dark', color: rgba('#202a10'), override: rgba('#202a10'), best: 9 }, fill: rgba('#34373e') });
    forgetLabel(host);
    expect(inkState(host)).toEqual(untouched);
    expect(host.style.getPropertyValue('--own')).toBe('1px');
    expect(host.style.color).toBe('red');
    host.remove();
  });

  it('keeps a value someone else set after it, and lets only the latest writer clear the host', () => {
    const host = scope({}), stale = {}, engine = {};
    applyLabel(host, light, stale);
    applyLabel(host, light, engine);
    forgetLabel(host, stale);
    expect(inkState(host)).toEqual({ ink: 'light', on: '', fill: '#34373e' });
    host.style.setProperty(METAL_FILL, '#123456');
    forgetLabel(host, engine);
    expect(inkState(host)).toEqual({ ink: null, on: '', fill: '#123456' });
    host.remove();
  });

  it('unpins a nested surface when the outer one stops being metal', () => {
    const outer = scope({}), inner = document.createElement('button');
    outer.appendChild(inner);
    applyLabel(inner, natural);
    applyLabel(outer, light);
    forgetLabel(outer);
    expect(inkState(inner)).toEqual(untouched);
    forgetLabel(inner); outer.remove();
  });
});

describe('surfaces', () => {
  it('leave the DOM untouched by default, by day and by night, metal and flat', async () => {
    render(
      <>
        <div data-theme="light" style={DAY} data-testid="day">
          <Button>Day</Button><Pool>Day</Pool><Toggle aria-label="Day toggle" /><Glyph shape="star" /><Badge>Ok</Badge><Checkbox defaultChecked>Day</Checkbox>
        </div>
        <div data-theme="dark" style={NIGHT} data-testid="night">
          <Button>Night</Button><Pool>Night</Pool><Toggle aria-label="Night toggle" /><Glyph shape="star" /><Badge>Ok</Badge><Checkbox defaultChecked>Night</Checkbox>
        </div>
        <GalliumProvider mode="flat">
          <div data-theme="dark" style={NIGHT}><Button>Flat night</Button><Toggle aria-label="Flat toggle" /></div>
          <Button>Flat day</Button>
        </GalliumProvider>
      </>
    );
    await wait(100);
    expect(screen.getByRole('button', { name: 'Night' })).toHaveAttribute('data-ga-painted');
    expect(document.querySelectorAll('[' + INK_ATTR + ']')).toHaveLength(0);
    expect(document.querySelectorAll('[style*="--ga-on-metal"], [style*="--ga-metal-fill"]')).toHaveLength(0);
    const look = drawnWith('uLook');
    expect(look.length).toBeGreaterThan(0);
    for (const v of look) expect(v).toEqual([0, 0, 0, 1]);
  });

  it('follow --alloy when they pass no alloy: a Toggle bead turns copper', async () => {
    render(<div data-theme="light" data-testid="s" style={{ ...DAY, '--alloy': 'copper', '--copper-f0': '#fbcbaa' } as React.CSSProperties}><Toggle aria-label="Copper" /></div>);
    await wait(80);
    expect(drawnWith('uF0')).toContainEqual(linHex('#fbcbaa'));
  });

  it('let an explicit alloy beat --alloy', async () => {
    render(
      <div data-theme="light" style={{ ...DAY, '--alloy': 'copper', '--copper-f0': '#fbcbaa', '--gilt-f0': '#f0c97a' } as React.CSSProperties}>
        <GalliumProvider alloy="gilt"><Button>Gilt</Button></GalliumProvider>
      </div>
    );
    await wait(80);
    expect(last('uF0')).toEqual(linHex('#f0c97a'));
  });

  it('use Model.alloy when the scene names none, ahead of --alloy', async () => {
    expect(init()).toBe(true);
    const host = scope({ ...DAY, '--alloy': 'copper', '--copper-f0': '#fbcbaa', '--rose-f0': '#f9cfc4' } as Record<string, string>);
    const canvas = document.createElement('canvas');
    host.appendChild(canvas);
    const model: Model = { alloy: 'rose', scene: (w, h, B) => ({ prims: [[0, B + w / 2, B + h / 2, w / 2, h / 2, h / 2, 1, 12, 0, 0, 0, 0]] }) };
    const it: Item = { host, canvas, model };
    add(it);
    await wait(80);
    expect(last('uF0')).toEqual(linHex('#f9cfc4'));
    remove(it); host.remove();
  });

  it('send finish, film, studio, meniscus scale and accents to the shader', async () => {
    render(
      <div data-theme="light" style={{ ...DAY, '--alloy': 'pearl', '--pearl-f0': '#f1eaf1', '--pearl-finish': '0.75', '--pearl-film': '0.3', '--studio': 'aurora', '--meniscus-scale': '1.35', '--env-accent': '#ffb8d9', '--env-accent-2': '#a8e6ff' } as React.CSSProperties}>
        <Button>Pearl</Button>
      </div>
    );
    await wait(80);
    expect(last('uLook')).toEqual([0.75, 0.3, 3, 1.35]);
    expect(last('uAcc')).toEqual(linHex('#ffb8d9'));
    expect(last('uAcc2')).toEqual(linHex('#a8e6ff'));
  });

  it('flip a label to ink-on-dark on black chrome by day and set the alloy fill', async () => {
    render(<div data-theme="light" style={{ ...DAY, ...OBSIDIAN, '--alloy': 'obsidian' } as React.CSSProperties}><Button>Noir</Button><Badge>Dot</Badge></div>);
    await wait(80);
    expect(inkState(screen.getByRole('button', { name: 'Noir' }))).toEqual({ ink: 'light', on: '', fill: '#34373e' });
    const bead = document.querySelector('.ga-badge__bead')!;
    expect(bead.getAttribute(INK_ATTR)).toBeNull();
    expect((bead as HTMLElement).style.getPropertyValue(METAL_FILL)).toBe('#34373e');
  });

  it('keep the natural ink on black chrome at night', async () => {
    render(<div data-theme="dark" style={{ ...NIGHT, ...OBSIDIAN, '--alloy': 'obsidian' } as React.CSSProperties}><Button>Noir</Button></div>);
    await wait(80);
    expect(inkState(screen.getByRole('button', { name: 'Noir' }))).toEqual({ ink: null, on: '', fill: '#34373e' });
  });

  it('apply the rule in flat mode against the alloy fill, and follow a token change', async () => {
    render(
      <GalliumProvider mode="flat">
        <div data-theme="light" data-testid="s" style={{ ...DAY, ...OBSIDIAN } as React.CSSProperties}><Button>Flat</Button></div>
      </GalliumProvider>
    );
    await wait(30);
    const btn = screen.getByRole('button', { name: 'Flat' });
    expect(inkState(btn)).toEqual(untouched);
    act(() => { screen.getByTestId('s').style.setProperty('--alloy', 'obsidian'); });
    await wait(30);
    expect(inkState(btn)).toEqual({ ink: 'light', on: '', fill: '#34373e' });
  });

  it('set the override colour from --on-<alloy>', async () => {
    render(<div data-theme="light" style={{ ...DAY, '--alloy': 'teal', '--teal-f0': '#00ffee', '--on-teal': '#0a2a28' } as React.CSSProperties}><Button>Teal</Button></div>);
    await wait(80);
    expect(inkState(screen.getByRole('button', { name: 'Teal' }))).toEqual({ ink: 'dark', on: '#0a2a28', fill: '' });
  });

  it('pick up a look set on a plain ancestor after mount, and drop it when the attribute goes', async () => {
    const sheet = document.createElement('style');
    sheet.textContent = '[data-look="warm"] { --alloy: copper; --copper-f0: #ffd2a0; --studio: horizon; }';
    document.head.appendChild(sheet);
    render(<div data-testid="plain" style={DAY}><Toggle aria-label="Late" /></div>);
    await wait(80);
    expect(last('uF0')).toEqual(lin([0.89, 0.89, 0.9, 1]));
    act(() => { screen.getByTestId('plain').setAttribute('data-look', 'warm'); });
    await wait(80);
    expect(last('uF0')).toEqual(linHex('#ffd2a0'));
    expect(last('uLook')![2]).toBe(2);
    act(() => { screen.getByTestId('plain').removeAttribute('data-look'); });
    await wait(80);
    expect(last('uF0')).toEqual(lin([0.89, 0.89, 0.9, 1]));
    expect(last('uLook')![2]).toBe(0);
    sheet.remove();
  });

  it('pin a gallium Button inside a black chrome Pool to its own ink', async () => {
    render(
      <div data-theme="light" style={{ ...DAY, ...OBSIDIAN, '--alloy': 'obsidian' } as React.CSSProperties}>
        <Pool data-testid="pool"><GalliumProvider alloy="gallium"><Button>Inner</Button></GalliumProvider></Pool>
      </div>
    );
    await wait(100);
    expect(inkState(screen.getByTestId('pool'))).toEqual({ ink: 'light', on: '', fill: '#34373e' });
    expect(inkState(screen.getByRole('button', { name: 'Inner' }))).toEqual({ ink: 'dark', on: '#15171a', fill: 'initial' });
  });
});
