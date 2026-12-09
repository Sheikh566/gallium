import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import * as React from 'react';
import { Glyph } from '../src/components/Glyph';
import { GalliumProvider } from '../src/provider';
import { SHAPES } from '../src/components/glyphShapes';
import { SILHOUETTES } from '../src/components/glyphSilhouettes';
import type { GlyphProps } from '../src/types';

const shapes = Object.keys(SHAPES) as GlyphProps['shape'][];
const outline = (props: GlyphProps) => {
  const { container } = render(<GalliumProvider mode="flat"><Glyph {...props} /></GalliumProvider>);
  return container.querySelector('.ga-glyph.ga-flat > svg.ga-glyph__flat > path');
};

describe('Glyph without metal', () => {
  it('has a silhouette for every shape the renderer draws', () => {
    expect(Object.keys(SILHOUETTES).sort()).toEqual(Object.keys(SHAPES).sort());
  });

  it('draws each shape as its own outline', () => {
    const paths = shapes.map((shape) => outline({ shape })!.getAttribute('d'));
    expect(paths.every((d) => !!d && /^M[-\d.]/.test(d) && !/NaN/.test(d))).toBe(true);
    expect(new Set(paths).size).toBe(shapes.length);
  });

  it('cuts the hole out of a ring and a knot', () => {
    expect(outline({ shape: 'ring' })).toHaveAttribute('fill-rule', 'evenodd');
    expect(outline({ shape: 'knot' })).toHaveAttribute('fill-rule', 'evenodd');
    expect(outline({ shape: 'heart' })).not.toHaveAttribute('fill-rule');
  });

  it('follows points and rotate', () => {
    expect(outline({ shape: 'star', points: 5 })!.getAttribute('d')).not.toBe(outline({ shape: 'star' })!.getAttribute('d'));
    expect(outline({ shape: 'drop', rotate: Math.PI / 2 })).toHaveAttribute('transform', 'rotate(90)');
    expect(outline({ shape: 'drop' })).not.toHaveAttribute('transform');
  });

  it('keeps the outline out of the accessibility tree', () => {
    const { container } = render(<GalliumProvider mode="flat"><Glyph shape="heart" label="Liked" /></GalliumProvider>);
    expect(container.querySelector('[role="img"]')).toHaveAccessibleName('Liked');
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
