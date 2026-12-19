import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import * as React from 'react';
import { installWebGL } from './gl';
import { Spinner, diagnostics } from '../src';

installWebGL(true);

describe('diagnostics', () => {
  it('reports a running renderer, its surfaces and recent frames', async () => {
    render(<><Spinner /><Spinner /></>);
    await new Promise((r) => setTimeout(r, 300));
    const d = diagnostics();
    expect(d.metal).toBe(true);
    expect(d.off).toBeNull();
    expect(d.readsBack).toBe(false);
    expect(d.software).toBe(false);
    expect(d.contextLosses).toBe(0);
    expect(d.surfaces).toBe(2);
    expect(d.atlas).not.toBeNull();
    expect(d.frames!.frames).toBeGreaterThan(0);
    expect(d.frames!.workMs.worst).toBeGreaterThanOrEqual(d.frames!.workMs.p95);
    expect(d.frames!.mostSurfaces).toBeGreaterThan(0);
  });
});
