import type { StrokeElement } from '@/types/editor';
import { createId } from '@/utils/id';
import { ensureVisible } from '@/utils/path';

/** Builds the stroke element committed when the finger lifts. `null` if nothing was drawn. */
export function buildStroke(svgPath: string, color: string, width: number): StrokeElement | null {
  const visible = ensureVisible(svgPath);
  if (visible === '') return null;
  return {
    id: createId(),
    type: 'stroke',
    createdAt: Date.now(),
    svgPath: visible,
    color,
    width,
  };
}

/** Keeps a touch point inside the canvas so strokes never extend past the photo. */
export function clampToCanvas(value: number, max: number): number {
  'worklet';
  return Math.min(Math.max(value, 0), max);
}
