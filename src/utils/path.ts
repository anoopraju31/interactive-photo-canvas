import { Skia, type SkPath } from '@shopify/react-native-skia';

/**
 * Stroke paths are stored as SVG path strings (serializable) and turned into Skia paths only when
 * drawn. These helpers are worklets so the pen tool can build the live path on the UI thread.
 */

/** One decimal place: sub-pixel precision without bloating the stored string. */
export function formatCoord(value: number): string {
  'worklet';
  return String(Math.round(value * 10) / 10);
}

export function svgMoveTo(x: number, y: number): string {
  'worklet';
  return `M${formatCoord(x)} ${formatCoord(y)}`;
}

export function svgLineTo(x: number, y: number): string {
  'worklet';
  return ` L${formatCoord(x)} ${formatCoord(y)}`;
}

/**
 * A tap produces only a move command, which draws nothing. Add a tiny segment so the round cap
 * renders a dot. Returns other paths unchanged.
 */
export function ensureVisible(svg: string): string {
  'worklet';
  if (svg === '' || svg.includes('L')) return svg;
  const match = /^M(-?[\d.]+) (-?[\d.]+)$/.exec(svg);
  if (!match) return svg;
  return `${svg}${svgLineTo(Number(match[1]) + 0.1, Number(match[2]))}`;
}

/** Parses an SVG path string. Returns `null` for an empty or invalid string. */
export function svgToPath(svg: string): SkPath | null {
  'worklet';
  if (svg === '') return null;
  return Skia.Path.MakeFromSVGString(svg);
}

export function pathToSvg(path: SkPath): string {
  return path.toSVGString();
}
