import { describe, it, expect } from 'vitest';
import { installWebGL } from './gl';
import { diagnostics } from '../src';

installWebGL(false);

describe('diagnostics without WebGL2', () => {
  it('says why the metal is off', () => {
    const d = diagnostics();
    expect(d.metal).toBe(false);
    expect(d.off).toBe('no-webgl2');
    expect(d.readsBack).toBe(false);
    expect(d.software).toBeNull();
    expect(d.gpu).toBeNull();
    expect(d.frames).toBeNull();
  });
});
