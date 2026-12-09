import { test, expect } from '@playwright/test';
import { VS, FS } from '../../src/renderer/shaders';
import { LEGACY_FS } from './fixtures/legacyShader';

type Uniforms = Record<string, number[]>;
interface Scene { name: string; w: number; h: number; uniforms: Uniforms }

const LIGHT = { uZen: [0.58, 0.58, 0.59], uWall: [0.17, 0.18, 0.19], uKey: [1, 0.94, 0.86], uWin: [0.79, 0.86, 1], uShade: [0.011, 0.013, 0.015], uFloor: [0.79, 0.77, 0.74] };
const DARK = { uZen: [0.068, 0.072, 0.08], uWall: [0.15, 0.16, 0.18], uKey: [0.85, 0.9, 1], uWin: [0.54, 0.64, 0.84], uShade: [0.0012, 0.0012, 0.0015], uFloor: [0.33, 0.35, 0.39] };
const GALLIUM_F0 = [0.77, 0.78, 0.79], GILT_F0 = [0.87, 0.58, 0.19];

function prims(list: number[][]): Uniforms {
  const A: number[] = [], B: number[] = [], C: number[] = [];
  for (let i = 0; i < 8; i++) {
    const p = list[i] || [];
    for (let j = 0; j < 4; j++) { A.push(p[j] || 0); B.push(p[4 + j] || 0); C.push(p[8 + j] || 0); }
  }
  return { uN: [list.length], uA: A, uB: B, uC: C };
}

function ripples(list: number[][]): number[] {
  const out: number[] = [];
  for (let i = 0; i < 6; i++) out.push(...(list[i] || [0, 0, 0, 0]));
  return out;
}

function scene(name: string, w: number, h: number, theme: typeof LIGHT, f0: number[], parts: Uniforms): Scene {
  return {
    name, w, h,
    uniforms: Object.assign({
      uRes: [w, h], uDpr: [1], uOrg: [0, 0], uK: [8], uR: ripples([]), uRot: [0.42, -0.18], uF0: f0,
      uMisc: [0, 0, 0, 0.3], uCtr: [w / 2, h / 2], uAlpha: [1], uCeil: [1]
    }, theme, parts)
  };
}

const SCENES: Scene[] = [
  scene('button pill, Daylight', 200, 88, LIGHT, GALLIUM_F0, {
    ...prims([[0, 100, 44, 78, 22, 22, 0.95, 12, 0, 0.18, 0, 0]]), uK: [8], uMisc: [0.9, 37.4, 0.00022, 0.3],
    uR: ripples([[70, 40, 0.35, 2.4]])
  }),
  scene('button pill, Night, gilt', 200, 88, DARK, GILT_F0, {
    ...prims([[0, 100, 44, 78, 22, 22, 0.95, 12, 0, 0.18, 0, 0]]), uK: [8], uMisc: [0.9, 12.1, 0.00022, 0.62], uRot: [-0.2, 0.15]
  }),
  scene('pool with wobble and ripples', 380, 260, LIGHT, GALLIUM_F0, {
    ...prims([[0, 190, 130, 150, 96, 28, 0.85, 16, 0, 0.16, 0, 0], [1, 30, 70, 30, 70, 9, 1, 9, 0, 0, 0, 0], [1, 350, 200, 350, 200, 6, 1, 6, 0, 0, 0, 0], [1, 120, 236, 120, 236, 11, 1, 11, 0, 0, 0, 0]]),
    uK: [10], uMisc: [1.5, 51.3, 0.00006, 0.3], uR: ripples([[150, 110, 0.3, 1.6], [240, 160, 0.8, 1.6]])
  }),
  scene('small bead, Night', 48, 48, DARK, GALLIUM_F0, {
    ...prims([[1, 24, 24, 24, 24, 8, 1, 8, 0, 0, 0, 0]]), uK: [1], uMisc: [0, 0, 0, 0.6 * 0.62], uCeil: [3], uFloor: [0.24, 0.26, 0.29]
  }),
  scene('glyph star, Daylight', 96, 96, LIGHT, GALLIUM_F0, {
    ...prims([[2, 48, 48, 30, 6, 2.7, 0.85, -32, 0.3, 0, 0, 1.3]]), uK: [4], uMisc: [0, 21, 0, 0.8 * 0.3], uCeil: [1.1]
  }),
  scene('glyph blob, Night', 96, 96, DARK, GALLIUM_F0, {
    ...prims([[5, 48, 48, 22, 0, 0, 1.1, -38, 0, 0.3, 0, 0]]), uK: [4], uMisc: [0, 7, 0, 0.8 * 0.62], uCeil: [3.4], uFloor: [0.33, 0.35, 0.4]
  })
];

const DEFAULT_LOOK: Uniforms = { uLook: [0, 0, 0, 1], uAcc: [1, 0, 1], uAcc2: [0, 1, 0] };

test('the default look renders the same pixels as the frozen pre-custom-metal shader', async ({ page }) => {
  await page.goto('about:blank');
  const results = await page.evaluate(({ vs, legacy, current, scenes, look }) => {
    const cv = document.createElement('canvas');
    const gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true, antialias: false });
    if (!gl) return null;
    function program(fs: string): WebGLProgram {
      const pr = gl!.createProgram()!;
      for (const [type, src] of [[gl!.VERTEX_SHADER, vs], [gl!.FRAGMENT_SHADER, fs]] as Array<[number, string]>) {
        const sh = gl!.createShader(type)!;
        gl!.shaderSource(sh, src); gl!.compileShader(sh);
        if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(sh) || 'compile failed');
        gl!.attachShader(pr, sh);
      }
      gl!.linkProgram(pr);
      if (!gl!.getProgramParameter(pr, gl!.LINK_STATUS)) throw new Error(gl!.getProgramInfoLog(pr) || 'link failed');
      return pr;
    }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    function draw(pr: WebGLProgram, s: { w: number; h: number; uniforms: Record<string, number[]> }, extra: Record<string, number[]>): Uint8Array {
      cv.width = s.w; cv.height = s.h;
      gl!.viewport(0, 0, s.w, s.h);
      gl!.useProgram(pr);
      const loc = gl!.getAttribLocation(pr, 'aP'); gl!.enableVertexAttribArray(loc); gl!.vertexAttribPointer(loc, 2, gl!.FLOAT, false, 0, 0);
      const all = Object.assign({}, s.uniforms, extra);
      for (const name of Object.keys(all)) {
        const u = gl!.getUniformLocation(pr, name), v = all[name];
        if (!u) continue;
        if (name === 'uN') gl!.uniform1i(u, v[0]);
        else if (name === 'uA' || name === 'uB' || name === 'uC' || name === 'uR') gl!.uniform4fv(u, v);
        else if (v.length === 1) gl!.uniform1f(u, v[0]);
        else if (v.length === 2) gl!.uniform2fv(u, v);
        else if (v.length === 3) gl!.uniform3fv(u, v);
        else gl!.uniform4fv(u, v);
      }
      gl!.clearColor(0, 0, 0, 0); gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      const px = new Uint8Array(s.w * s.h * 4);
      gl!.readPixels(0, 0, s.w, s.h, gl!.RGBA, gl!.UNSIGNED_BYTE, px);
      return px;
    }
    const before = program(legacy), after = program(current);
    return scenes.map((s) => {
      const a = draw(before, s, {}), b = draw(after, s, look);
      let maxDiff = 0, differing = 0, opaque = 0;
      for (let i = 0; i < a.length; i++) {
        const d = Math.abs(a[i] - b[i]);
        if (d) differing++;
        if (d > maxDiff) maxDiff = d;
        if (i % 4 === 3 && a[i] > 250) opaque++;
      }
      return { name: s.name, maxDiff, differing, opaque, pixels: s.w * s.h };
    });
  }, { vs: VS, legacy: LEGACY_FS, current: FS, scenes: SCENES, look: DEFAULT_LOOK });
  test.skip(results === null, 'needs WebGL2');
  for (const r of results!) {
    test.info().annotations.push({ type: 'pixels', description: `${r.name}: max channel difference ${r.maxDiff}, ${r.differing} differing channels, ${r.opaque} opaque pixels` });
    expect(r.opaque, `${r.name} draws metal`).toBeGreaterThan(r.pixels * 0.05);
    expect(r.maxDiff, `${r.name}: max channel difference`).toBe(0);
  }
});
