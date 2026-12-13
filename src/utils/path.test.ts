/**
 * @jest-environment @shopify/react-native-skia/jestEnv.js
 */
import { Skia } from '@shopify/react-native-skia';

import { ensureVisible, formatCoord, pathToSvg, svgLineTo, svgMoveTo, svgToPath } from './path';

describe('formatCoord', () => {
  it.each([
    [10, '10'],
    [10.04, '10'],
    [10.06, '10.1'],
    [-3.25, '-3.2'],
  ])('formats %d as %s', (value, expected) => {
    expect(formatCoord(value)).toBe(expected);
  });
});

describe('svg commands', () => {
  it('builds move and line commands', () => {
    expect(svgMoveTo(1.23, 4) + svgLineTo(5, 6.78)).toBe('M1.2 4 L5 6.8');
  });
});

describe('ensureVisible', () => {
  it('turns a single point into a tiny segment', () => {
    expect(ensureVisible('M10 20')).toBe('M10 20 L10.1 20');
  });

  it('leaves real strokes and empty paths unchanged', () => {
    expect(ensureVisible('M0 0 L10 10')).toBe('M0 0 L10 10');
    expect(ensureVisible('')).toBe('');
  });
});

describe('svgToPath / pathToSvg', () => {
  it('parses a stroke path', () => {
    const path = svgToPath('M0 0 L10 10 L20 0');

    expect(path).not.toBeNull();
    expect(path!.getBounds()).toMatchObject({ x: 0, y: 0, width: 20, height: 10 });
  });

  it('returns null for empty or invalid strings', () => {
    expect(svgToPath('')).toBeNull();
    expect(svgToPath('not a path')).toBeNull();
  });

  it('round-trips through Skia', () => {
    const built = Skia.PathBuilder.Make().moveTo(0, 0).lineTo(10, 10).build();

    const svg = pathToSvg(built);

    expect(svgToPath(svg)!.toSVGString()).toBe(built.toSVGString());
  });
});
