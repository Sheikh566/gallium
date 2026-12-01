// Switches the canvas between a working WebGL2 context (a do-nothing fake that compiles and links) and none at all.
// The renderer caches its first answer, so call this before the first component in a test file mounts.

function noop() { return {}; }

function fakeWebGL2(): WebGL2RenderingContext {
  const consts: Record<string, number> = {
    COMPILE_STATUS: 0x8b81, LINK_STATUS: 0x8b82, VERTEX_SHADER: 0x8b31, FRAGMENT_SHADER: 0x8b30,
    ARRAY_BUFFER: 0x8892, STATIC_DRAW: 0x88e4, FLOAT: 0x1406, COLOR_BUFFER_BIT: 0x4000, TRIANGLES: 0x0004
  };
  return new Proxy(consts, {
    get(t, k: string) {
      if (k in t) return t[k];
      if (k === 'getShaderParameter' || k === 'getProgramParameter') return () => true;
      if (k === 'getAttribLocation') return () => 0;
      if (k === 'then') return undefined;
      return noop;
    }
  }) as unknown as WebGL2RenderingContext;
}

function fake2d(): CanvasRenderingContext2D {
  const state: Record<string, unknown> = {};
  return new Proxy(state, {
    get(t, k: string) { return k in t ? t[k] : k === 'then' ? undefined : noop; },
    set(t, k: string, v) { t[k] = v; return true; }
  }) as unknown as CanvasRenderingContext2D;
}

export const glCalls = { webgl2: 0 };

export function installWebGL(available: boolean): void {
  (HTMLCanvasElement.prototype as any).getContext = function (type: string) {
    if (type === 'webgl2') { glCalls.webgl2++; return available ? fakeWebGL2() : null; }
    if (type === '2d') return fake2d();
    return null;
  };
}
