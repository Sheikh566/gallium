// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { FS } from '../src/renderer/shaders';
import { LEGACY_FS } from './browser/fixtures/legacyShader';

function fn(src: string, name: string): string {
  const start = src.indexOf('vec3 ' + name + '(vec3 r){');
  expect(start, name).toBeGreaterThanOrEqual(0);
  return src.slice(start, src.indexOf('\n return c;}', start));
}

describe('fragment shader', () => {
  it('keeps the loft studio as the pre-custom-metal room(), line for line', () => {
    expect(fn(FS, 'loft').replace('vec3 loft(', 'vec3 room(')).toBe(fn(LEGACY_FS, 'room'));
  });

  it('takes the blur and film paths only when finish or film is above 0', () => {
    expect(FS).toContain('return uLook.x>0.0?loftSoft(r):loft(r);');
    expect(FS).toContain('vec3 col=(uLook.x>0.0?satin(rv):room(rv))*F;if(uLook.y>0.0)col*=film(ct,rv);');
  });

  it('offsets the noise lattice corners in integers, so neighbouring cells hash the corner they share to one value', () => {
    const vnoise = FS.slice(FS.indexOf('float vnoise('), FS.indexOf('float dot2('));
    expect(vnoise.match(/hash\(vec2\(i(\+ivec2\([01],[01]\))?\)\)/g)).toHaveLength(4);
    expect(vnoise).not.toContain('+vec2(');
  });

  it('blurs with at most eight extra room() samples', () => {
    const satin = FS.slice(FS.indexOf('vec3 satin('), FS.indexOf('vec3 film('));
    expect(satin).toContain('for(int i=0;i<8;i++)');
    expect(satin.match(/room\(/g)).toHaveLength(2);
  });
});
