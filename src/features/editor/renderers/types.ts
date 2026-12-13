import type { ComponentType } from 'react';

import type { CanvasElement, CanvasElementOfType, CanvasElementType, Size } from '@/types/editor';

export type ElementRendererProps<T extends CanvasElement> = {
  element: T;
  isSelected: boolean;
  /** Canvas size in points, for elements sized relative to the canvas (stickers). */
  canvasSize: Size;
};

/** Draws one canvas element as Skia nodes. Must render inside a Skia `<Canvas>`. */
export type ElementRenderer<T extends CanvasElement> = ComponentType<ElementRendererProps<T>>;

/**
 * One renderer per element type. The mapped type makes the build fail if a new element type is
 * added to `CanvasElement` without a renderer (ARCHITECTURE.md §6).
 */
export type RendererRegistry = {
  [K in CanvasElementType]: ElementRenderer<CanvasElementOfType<K>>;
};
